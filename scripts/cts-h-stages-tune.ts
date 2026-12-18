import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { CANDLE_INTERVALS, HOUR_MS, isCandleInterval } from "../src/lib/desk/intervals.ts";
import type { Bar } from "../src/lib/desk/process.ts";
import { DEFAULT_STAGES, runStages, type StageGate, type StageReport } from "../src/lib/desk/stages.ts";
import { replayCosts, type Capture } from "./cts-h-replay.ts";
import { profitFactor } from "../src/lib/desk/math.ts";
import { REPLAY_WARMUP_BARS } from "../src/lib/desk/process.ts";

/** Walk-forward tuning of stage gates and direction mode. Parameters are chosen on older folds and scored on newer ones. */
const { values } = parseArgs({
  options: {
    input: { type: "string" },
    out: { type: "string" },
    intervals: { type: "string", default: "1m,5m,15m" },
    holds: { type: "string", default: "1,3,6,24" },
    folds: { type: "string", default: "9" },
    "min-trades": { type: "string", default: "25" },
    "baseline-only": { type: "boolean" },
    "slip-bps": { type: "string", default: "1" },
  },
});
if (!values.input || !values.out) throw new Error("Usage: node scripts/cts-h-stages-tune.ts --input m1.json --out tune.json [--intervals 1m,5m,15m] [--holds 1,3,6,24] [--folds 9]");

const capture = JSON.parse(readFileSync(values.input, "utf8")) as Capture;
const intervals = values.intervals!.split(",");
const holds = values.holds!.split(",").map(Number);
const foldLimit = Number(values.folds);
const minTrades = Number(values["min-trades"]);
const slipBps = Number(values["slip-bps"]);
if (intervals.some((interval) => !isCandleInterval(interval))) throw new Error("Unsupported replay interval.");
if (holds.some((hours) => !Number.isInteger(hours) || hours <= 0)) throw new Error("Holdout hours must be positive integers.");
if (!Number.isInteger(foldLimit) || foldLimit < 3) throw new Error("Use at least three folds.");
if (!Number.isInteger(minTrades) || minTrades < 1) throw new Error("Minimum training closes must be a positive integer.");
if (!Number.isFinite(slipBps) || slipBps < 0) throw new Error("Slippage must be finite and nonnegative.");
if (capture.interval && capture.interval !== "1m") throw new Error("Use a one-minute capture.");
const minute = 60_000;

function resample(bars: Bar[], step: number): Bar[] {
  if (step === minute) return bars;
  const out: Bar[] = [];
  let cur: Bar | undefined;
  for (const b of bars) {
    const t = Math.floor(b.t / step) * step;
    if (!cur || cur.t !== t) {
      if (cur && (cur as Bar & { n?: number }).n === step / minute) out.push(cur);
      cur = { ...b, t, closed: true };
      (cur as Bar & { n?: number }).n = 1;
    } else {
      cur.h = Math.max(cur.h, b.h);
      cur.l = Math.min(cur.l, b.l);
      cur.c = b.c;
      cur.v += b.v;
      (cur as Bar & { n?: number }).n! += 1;
    }
  }
  if (cur && (cur as Bar & { n?: number }).n === step / minute) out.push(cur);
  return out.map(({ t, o, h, l, c, v }) => ({ t, o, h, l, c, v, closed: true }));
}

type Params = { minPf: number; minZ: number; minSamples: number; minTpCost: number; directions: "split" | "both"; maxDd: number; window: number };
const grid: Params[] = [];
for (const minPf of [1.2, 1.5])
  for (const minZ of [0, 2])
    for (const minTpCost of [0, 3])
      for (const directions of ["split", "both"] as const)
        grid.push({ minPf, minZ, minSamples: 8, minTpCost, directions, maxDd: 0.04, window: 50 });

const stagesFor = (p: Params): StageGate[] =>
  DEFAULT_STAGES.map((s, k) => ({
    ...s,
    minPf: k === 2 ? p.minPf + 0.1 : p.minPf,
    maxDrawdown: p.maxDd,
    // Main keeps its short last-N range of 10.
    minSamples: k === 1 ? Math.min(p.minSamples, 8) : p.minSamples,
    window: k === 1 ? 10 : p.window,
    minZ: p.minZ,
  }));

type Score = { trades: number; net: number; wins: number; gp: number; gl: number; positiveFolds: number; folds: number; maxFoldDrawdown: number };
const blank = (): Score => ({ trades: 0, net: 0, wins: 0, gp: 0, gl: 0, positiveFolds: 0, folds: 0, maxFoldDrawdown: 0 });
function accumulate(score: Score, r: StageReport) {
  score.trades += r.book.trades;
  score.net += r.book.net;
  score.wins += r.book.wins;
  score.folds++;
  if (r.book.net > 0) score.positiveFolds++;
  score.gp += r.book.grossProfit;
  score.gl += r.book.grossLoss;
  score.maxFoldDrawdown = Math.max(score.maxFoldDrawdown, r.book.drawdown);
}
const view = (s: Score) => ({
  trades: s.trades, net: +s.net.toFixed(4), winRate: s.trades ? +(s.wins / s.trades).toFixed(3) : 0,
  pf: s.trades ? +profitFactor(s.gp, s.gl).toFixed(3) : null, grossProfit: s.gp, grossLoss: s.gl,
  maxFoldDrawdown: s.maxFoldDrawdown, positiveFolds: `${s.positiveFolds}/${s.folds}`,
});

const { costs, feesEstimated } = replayCosts(capture, slipBps);
const results: unknown[] = [];
for (const interval of intervals.filter(isCandleInterval)) {
  const step = CANDLE_INTERVALS[interval];
  const series = capture.books.filter((b) => !b.error).map((b) => ({ symbol: b.symbol, bars: resample(b.bars, step) }));
  if (!series.length || series.some((book) => !book.bars.length)) throw new Error("No usable candles for the requested interval.");
  const end = Math.min(...series.map((b) => b.bars.at(-1)!.t));
  for (const book of series) book.bars = book.bars.filter((bar) => bar.t <= end);
  const total = Math.min(...series.map((b) => b.bars.length));
  for (const book of series) {
    book.bars = book.bars.slice(-total);
    if (book.bars.some((bar, i) => bar.t !== end - (total - 1 - i) * step || bar.closed === false))
      throw new Error(`Incomplete synchronized tape for ${book.symbol} at ${interval}.`);
  }
  for (const hold of holds) {
    const preHours = hold >= 24 ? 48 : 24;
    const liveLen = (hold * HOUR_MS) / step;
    const need = REPLAY_WARMUP_BARS + (preHours * HOUR_MS) / step + liveLen;
    const room = total - need;
    const count = Math.min(foldLimit, Math.floor(room / liveLen) + 1);
    if (count < 3) {
      results.push({ interval, holdoutHours: hold, preHours, status: "insufficient-folds", availableFolds: Math.max(0, count) });
      continue;
    }
    const stride = count > 1 ? Math.floor(room / (count - 1) / liveLen) * liveLen || liveLen : 0;
    // Fold k ends at (total - (count-1-k)*stride): chronological, newest last.
    const folds = Array.from({ length: count }, (_, k) => total - (count - 1 - k) * stride).map((end) =>
      series.map((b) => ({ symbol: b.symbol, bars: b.bars.slice(0, end) })));
    const trainN = Math.max(1, Math.ceil(count * 2 / 3));
    const run = (p: Params | undefined, fold: number) =>
      runStages(folds[fold]!, { interval, hours: hold, preHours, costs,
        ...(p ? { stages: stagesFor(p), directions: p.directions, minTpCost: p.minTpCost } : {}) });
    const began = performance.now();
    const trained = (values["baseline-only"] ? [] : grid).map((p) => {
      const s = blank();
      for (let f = 0; f < trainN; f++) accumulate(s, run(p, f));
      return { p, s };
    });
    const trainOf = (p?: Params) => {
      const s = blank();
      for (let f = 0; f < trainN; f++) accumulate(s, run(p, f));
      return s;
    };
    const eligible = trained.filter(({ s }) => s.trades >= minTrades && s.net > 0 && s.positiveFolds > s.folds / 2);
    const pf = (s: Score) => profitFactor(s.gp, s.gl);
    const frontier = eligible.filter(({ s }) => !eligible.some(({ s: other }) =>
      pf(other) >= pf(s) && other.trades >= s.trades && other.maxFoldDrawdown <= s.maxFoldDrawdown &&
      (pf(other) > pf(s) || other.trades > s.trades || other.maxFoldDrawdown < s.maxFoldDrawdown)));
    frontier.sort((a, b) => pf(b.s) - pf(a.s) || b.s.trades - a.s.trades || a.s.maxFoldDrawdown - b.s.maxFoldDrawdown);
    const best = frontier[0];
    const testOf = (p?: Params) => {
      const s = blank();
      for (let f = trainN; f < count; f++) accumulate(s, run(p, f));
      return s;
    };
    const row = {
      interval, holdoutHours: hold, preHours, folds: count, trainFolds: trainN, testFolds: count - trainN,
      feesEstimated, slipBps, minTrades, trials: trained.length,
      status: values["baseline-only"] ? "baseline" : best ? "evaluated" : "no-training-candidate",
      trainingFrontier: frontier.map(({ p, s }) => ({ params: p, train: view(s) })),
      chosen: best?.p ?? null, train: best ? view(best.s) : null, test: best ? view(testOf(best.p)) : null,
      defaults: { train: view(trainOf()), test: view(testOf()) },
      gridMedianTrainNet: trained.length
        ? +trained.map((t) => t.s.net).sort((a, b) => a - b)[Math.floor(trained.length / 2)]!.toFixed(4)
        : null,
      seconds: +((performance.now() - began) / 1000).toFixed(1),
    };
    results.push(row);
    console.error(JSON.stringify(row));
  }
}
writeFileSync(values.out, JSON.stringify(results, null, 2));
