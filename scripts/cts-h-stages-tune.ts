import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { CANDLE_INTERVALS, HOUR_MS, type CandleInterval } from "../src/lib/desk/intervals.ts";
import type { Bar } from "../src/lib/desk/process.ts";
import { DEFAULT_STAGES, runStages, type StageGate, type StageReport } from "../src/lib/desk/stages.ts";
import type { Capture } from "./cts-h-replay.ts";

/** Walk-forward tuning of stage gates and direction mode. Parameters are chosen on older folds and scored on newer ones. */
const { values } = parseArgs({
  options: {
    input: { type: "string" },
    out: { type: "string" },
    intervals: { type: "string", default: "1m,5m,15m" },
    holds: { type: "string", default: "1,3,6,24" },
    folds: { type: "string", default: "9" },
    "slip-bps": { type: "string", default: "1" },
  },
});
if (!values.input || !values.out) throw new Error("Usage: node scripts/cts-h-stages-tune.ts --input m1.json --out tune.json [--intervals 1m,5m,15m] [--holds 1,3,6,24] [--folds 9]");

const capture = JSON.parse(readFileSync(values.input, "utf8")) as Capture;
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
const DEFAULT: Params = { minPf: 1.2, minZ: 0, minSamples: 6, minTpCost: 0, directions: "split", maxDd: 0.04, window: 50 };

const stagesFor = (p: Params): StageGate[] =>
  DEFAULT_STAGES.map((s, k) => ({
    ...s,
    minPf: k === 2 ? p.minPf + 0.1 : p.minPf,
    maxDrawdown: p.maxDd,
    window: p.window,
    // Main keeps its short last-N range of 10.
    minSamples: k === 1 ? Math.min(p.minSamples, 8) : p.minSamples,
    window: k === 1 ? 10 : p.window,
    minZ: p.minZ,
  }));

type Score = { trades: number; net: number; wins: number; gp: number; gl: number; positiveFolds: number; folds: number };
const blank = (): Score => ({ trades: 0, net: 0, wins: 0, gp: 0, gl: 0, positiveFolds: 0, folds: 0 });
function accumulate(score: Score, r: StageReport) {
  score.trades += r.book.trades;
  score.net += r.book.net;
  score.wins += r.book.wins;
  score.folds++;
  if (r.book.net > 0) score.positiveFolds++;
  const losses = r.book.pf > 0 && r.book.pf < 4 ? r.book.net / (r.book.pf - 1) : 0; // gross loss from net and PF
  if (r.book.pf >= 4) score.gp += r.book.net; else if (losses > 0) { score.gl += losses; score.gp += r.book.net + losses; }
}
const view = (s: Score) => ({
  trades: s.trades, net: +s.net.toFixed(4), winRate: s.trades ? +(s.wins / s.trades).toFixed(3) : 0,
  pf: s.gl > 1e-12 ? +(s.gp / s.gl).toFixed(3) : s.gp > 0 ? 4 : 0, positiveFolds: `${s.positiveFolds}/${s.folds}`,
});

const costs = Object.fromEntries(capture.books.map((b) => [b.symbol, 0.0012 + Number(values["slip-bps"]) * 2 / 10_000]));
const results: unknown[] = [];
for (const interval of values.intervals!.split(",") as CandleInterval[]) {
  const step = CANDLE_INTERVALS[interval];
  const series = capture.books.filter((b) => !b.error).map((b) => ({ symbol: b.symbol, bars: resample(b.bars, step) }));
  const total = Math.min(...series.map((b) => b.bars.length));
  for (const hold of values.holds!.split(",").map(Number)) {
    const preHours = hold >= 24 ? 48 : 24;
    const liveLen = (hold * HOUR_MS) / step;
    const need = 22 + (preHours * HOUR_MS) / step + liveLen;
    const room = total - need;
    if (room < 0) continue;
    const count = Math.min(Number(values.folds), Math.floor(room / liveLen) + 1);
    const stride = count > 1 ? Math.floor(room / (count - 1) / liveLen) * liveLen || liveLen : 0;
    // Fold k ends at (total - (count-1-k)*stride): chronological, newest last.
    const folds = Array.from({ length: count }, (_, k) => total - (count - 1 - k) * stride).map((end) =>
      series.map((b) => ({ symbol: b.symbol, bars: b.bars.slice(0, end) })));
    const trainN = Math.max(1, Math.ceil(count * 2 / 3));
    const run = (p: Params, fold: number) =>
      runStages(folds[fold]!, { interval, hours: hold, preHours, stages: stagesFor(p), directions: p.directions, minTpCost: p.minTpCost, costs });
    const began = performance.now();
    const trained = grid.map((p) => {
      const s = blank();
      for (let f = 0; f < trainN; f++) accumulate(s, run(p, f));
      return { p, s };
    });
    const trainOf = (p: Params) => {
      const s = blank();
      for (let f = 0; f < trainN; f++) accumulate(s, run(p, f));
      return s;
    };
    const eligible = trained.filter((t) => t.s.trades >= 5);
    const best = (eligible.length ? eligible : trained).sort((a, b) => b.s.net - a.s.net || b.s.positiveFolds - a.s.positiveFolds)[0]!;
    const testOf = (p: Params) => {
      const s = blank();
      for (let f = trainN; f < count; f++) accumulate(s, run(p, f));
      return s;
    };
    const row = {
      interval, holdoutHours: hold, preHours, folds: count, trainFolds: trainN, testFolds: count - trainN,
      chosen: best.p, train: view(best.s), test: view(testOf(best.p)),
      defaults: { params: DEFAULT, train: view(trainOf(DEFAULT)), test: view(testOf(DEFAULT)) },
      gridMedianTrainNet: +trained.map((t) => t.s.net).sort((a, b) => a - b)[Math.floor(trained.length / 2)]!.toFixed(4),
      seconds: +((performance.now() - began) / 1000).toFixed(1),
    };
    results.push(row);
    console.error(JSON.stringify(row));
  }
}
writeFileSync(values.out, JSON.stringify(results, null, 2));
