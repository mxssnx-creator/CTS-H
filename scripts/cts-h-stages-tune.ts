import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { CANDLE_INTERVALS, HOUR_MS, isCandleInterval } from "../src/lib/desk/intervals.ts";
import type { Bar } from "../src/lib/desk/process.ts";
import { DEFAULT_LAST_WINDOWS, DEFAULT_PERCENT_GRID, runStages, type BaseBracket, type StageReport } from "../src/lib/desk/stages.ts";
import { isStageProfile, STAGE_PROFILES, stageProfile, type StageProfile } from "../src/lib/desk/stage-profiles.ts";
import { DEFAULT_STAGED_RANGE_PF } from "../src/lib/desk/range-qualification.ts";
import { DEFAULT_PREHISTORY_HOURS, INDICATIONS, LEGACY_INDICATIONS, MAX_LIVE_LEGS, type Indication } from "../src/lib/desk/constants.ts";
import { replayCosts, type Capture } from "./cts-h-replay.ts";
import { profitFactor } from "../src/lib/desk/math.ts";
import { REPLAY_WARMUP_BARS } from "../src/lib/desk/process.ts";

/** Walk-forward tuning of stage gates and direction mode. Parameters are chosen on older folds and scored on newer ones. */
const { values } = parseArgs({
  options: {
    input: { type: "string" },
    out: { type: "string" },
    end: { type: "string" },
    "pre-hours": { type: "string" },
    "auto-pf": {type:"boolean",default:true},
    "auto-pf-penalty": {type:"string",default:"0.05"},
    "auto-pf-samples": {type:"string",default:"4"},
    "auto-pf-recalc-samples": {type:"string",default:"5"},
    "stage-profiles": { type: "string", default: "baseline,responsive,inherited-protection" },
    "base-brackets": { type: "string" },
    indications: { type: "string" },
    "min-score-pf": { type: "string", default: "1.15" },
    "max-score-drawdown": { type: "string", default: "1" },
    progress: { type: "boolean" },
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
const cutoff = values.end === undefined ? undefined : Date.parse(values.end);
const preHoursOverride = values["pre-hours"] === undefined ? undefined : Number(values["pre-hours"]);
const autoPfPenalty=Number(values["auto-pf-penalty"]),autoPfSamples=Number(values["auto-pf-samples"]),
  autoPfRecalcSamples=Number(values["auto-pf-recalc-samples"]);
const profileNames = [...new Set(values["stage-profiles"]!.split(",").map(value => value.trim()))];
const brackets = values["base-brackets"] ? JSON.parse(readFileSync(values["base-brackets"], "utf8")) as BaseBracket[] : undefined;
const indications = values.indications === "all" ? [...INDICATIONS] : values.indications
  ? values.indications.split(",").map(value => value.trim()) as Indication[] : [...LEGACY_INDICATIONS];
const minScorePf = Number(values["min-score-pf"]);
const maxScoreDrawdown = Number(values["max-score-drawdown"]);
if (cutoff !== undefined && !Number.isSafeInteger(cutoff)) throw new Error("Specify a valid exclusive evaluation end.");
if (preHoursOverride !== undefined && (!Number.isSafeInteger(preHoursOverride) || preHoursOverride < 1))
  throw new Error("Prehistory hours must be a positive integer.");
if(!Number.isFinite(autoPfPenalty)||autoPfPenalty<0||autoPfPenalty>2||!Number.isSafeInteger(autoPfSamples)||autoPfSamples<1||
  !Number.isSafeInteger(autoPfRecalcSamples)||autoPfRecalcSamples<1)
  throw new Error("Auto PF needs a 0–2 margin and positive whole-number prior/recalculation sample counts.");
if (!profileNames.every(isStageProfile)) throw new Error(`Choose profiles from ${STAGE_PROFILES.join(",")}.`);
if (brackets !== undefined && (!Array.isArray(brackets) || !brackets.length)) throw new Error("Supply a nonempty bracket array.");
if (indications?.some(indication => !INDICATIONS.includes(indication))) throw new Error("Unknown staged indication.");
if (!(Number.isFinite(minScorePf) && minScorePf > 1 && Number.isFinite(maxScoreDrawdown) && maxScoreDrawdown > 0))
  throw new Error("Require PF above one and a positive finite drawdown bound.");
const profiles = profileNames.filter(isStageProfile);

function resample(bars: Bar[], step: number, symbol: string): Bar[] {
  if (bars.some((bar, i) => bar.closed === false || !Number.isSafeInteger(bar.t) ||
      bar.t % minute !== 0 || (i > 0 && bar.t !== bars[i-1]!.t + minute)))
    throw new Error(`Incomplete closed minute tape for ${symbol}.`);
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

type Score = { trades: number; net: number; wins: number; gp: number; gl: number; positiveFolds: number; folds: number; maxFoldDrawdown: number; qualifiers: number[]; last25Passed: number };
const blank = (): Score => ({ trades: 0, net: 0, wins: 0, gp: 0, gl: 0, positiveFolds: 0, folds: 0, maxFoldDrawdown: 0, qualifiers: [0,0,0,0], last25Passed: 0 });
function accumulate(score: Score, r: StageReport) {
  score.trades += r.book.trades;
  for (const [index, stage] of r.stages.entries()) score.qualifiers[index] += stage.everValid;
  score.last25Passed += r.execution.passed;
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
  maxFoldDrawdown: s.maxFoldDrawdown, stageQualifiers: s.qualifiers, last25Passed: s.last25Passed,
  positiveFolds: `${s.positiveFolds}/${s.folds}`,
});

const { costs, feesEstimated } = replayCosts(capture, slipBps);
const results: unknown[] = [];
for (const interval of intervals.filter(isCandleInterval)) {
  const step = CANDLE_INTERVALS[interval];
  if (cutoff !== undefined && cutoff % step !== 0) throw new Error(`Replay end must align to ${interval}.`);
  const series = capture.books.filter((b) => !b.error).map((b) => ({
    symbol: b.symbol, bars: resample(cutoff === undefined ? b.bars : b.bars.filter(bar => bar.t < cutoff), step, b.symbol),
  }));
  if (!series.length || series.some((book) => !book.bars.length)) throw new Error("No usable candles for the requested interval.");
  const end = Math.min(...series.map((b) => b.bars.at(-1)!.t));
  if (cutoff !== undefined && series.some(book => book.bars.at(-1)!.t !== cutoff-step))
    throw new Error(`Missing final closed ${interval} candle at the requested replay end.`);
  for (const book of series) book.bars = book.bars.filter((bar) => bar.t <= end);
  const total = Math.min(...series.map((b) => b.bars.length));
  for (const book of series) {
    book.bars = book.bars.slice(-total);
    if (book.bars.some((bar, i) => bar.t !== end - (total - 1 - i) * step || bar.closed === false))
      throw new Error(`Incomplete synchronized tape for ${book.symbol} at ${interval}.`);
  }
  for (const hold of holds) {
    const liveLen = (hold * HOUR_MS) / step;
    const availablePreHours=Math.floor(Math.max(0,total-REPLAY_WARMUP_BARS-liveLen*3)*step/HOUR_MS);
    const preHours = preHoursOverride ?? Math.min(DEFAULT_PREHISTORY_HOURS/HOUR_MS,availablePreHours);
    if(preHours<1){
      results.push({interval,holdoutHours:hold,preHours,status:"insufficient-prehistory",availablePreHours});
      continue;
    }
    const need = REPLAY_WARMUP_BARS + (preHours * HOUR_MS) / step + liveLen;
    const room = total - need;
    const count = Math.min(foldLimit, Math.floor(room / liveLen) + 1);
    if (count < 3) {
      results.push({ interval, holdoutHours: hold, preHours, status: "insufficient-folds", availableFolds: Math.max(0, count) });
      continue;
    }
    const stride = count > 1 ? Math.floor(room / (count - 1) / liveLen) * liveLen || liveLen : 0;
    // Fold k ends at (total - (count-1-k)*stride): chronological, newest last.
    const folds = Array.from({ length: count }, (_, k) => total - (count - 1 - k) * stride);
    const trainN = Math.floor(count * 2 / 3);
    const run = (profile: StageProfile, fold: number) => {
      const stop = folds[fold]!;
      const books = series.map(book => ({ symbol: book.symbol, bars: book.bars.slice(stop - need, stop) }));
      const stages=stageProfile(profile).map(stage=>({...stage,autoPfPenalty:values["auto-pf"]?autoPfPenalty:0,
        autoPfSamples,autoPfRecalcSamples}));
      const result = runStages(books, { interval, hours: hold, preHours, costs, stages,
        lastWindows: DEFAULT_LAST_WINDOWS, brackets, indications, fastBrackets: true, minTpCost: 3,
        percentGrid: brackets ? undefined : DEFAULT_PERCENT_GRID, rangePfFloors: DEFAULT_STAGED_RANGE_PF,
        portfolio: { maxPositions: MAX_LIVE_LEGS, hedge: true } });
      if (values.progress) console.error(`${interval} ${hold}h ${profile} fold ${fold + 1}/${count}: ${result.book.trades} executes`);
      return result;
    };
    const scoreFolds = (profile: StageProfile, start: number, stop: number) => {
      const score = blank();
      for (let fold = start; fold < stop; fold++) accumulate(score, run(profile, fold));
      return score;
    };
    const began = performance.now();
    const baseline = scoreFolds("baseline", 0, trainN);
    const trained = (values["baseline-only"] ? [] : profiles).map(profile => ({
      profile, score: profile === "baseline" ? baseline : scoreFolds(profile, 0, trainN),
    }));
    const pf = (s: Score) => profitFactor(s.gp, s.gl);
    const eligible = (s: Score) => s.trades >= minTrades && s.net > 0 && pf(s) >= minScorePf &&
      s.positiveFolds > s.folds / 2 && s.maxFoldDrawdown <= maxScoreDrawdown;
    const ranked = trained.filter(({ score }) => eligible(score)).sort((a, b) =>
      pf(b.score) - pf(a.score) || b.score.trades - a.score.trades || a.score.maxFoldDrawdown - b.score.maxFoldDrawdown ||
      a.profile.localeCompare(b.profile));
    const chosen = ranked[0];
    const baselineTest = scoreFolds("baseline", trainN, count);
    const test = chosen?.profile === "baseline" ? baselineTest : chosen && scoreFolds(chosen.profile, trainN, count);
    const row = {
      interval, markets: series.length, end: end + step, holdoutHours: hold, preHours, folds: count,
      trainFolds: trainN, testFolds: count - trainN,
      windows: folds.map(stop => ({ start: end - (total - stop + liveLen - 1) * step, end: end - (total - stop - 1) * step })),
      feesEstimated, slipBps, minTrades, minScorePf, maxScoreDrawdown, trials: trained.length,
      status: values["baseline-only"] ? "baseline" : !test ? "no-training-candidate" : eligible(test) ? "forward-pass" : "forward-fail",
      training: trained.map(({profile,score}) => ({ profile, eligible: eligible(score), score: view(score) })),
      chosen: chosen?.profile ?? null, train: chosen ? view(chosen.score) : null, test: test ? view(test) : null,
      defaults: { train: view(baseline), test: view(baselineTest) },
      seconds: +((performance.now() - began) / 1000).toFixed(1),
    };
    results.push(row);
    console.error(JSON.stringify(row));
  }
}
writeFileSync(values.out, JSON.stringify(results, null, 2));
