import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { DEFAULT_PREHISTORY_HOURS, INDICATIONS, MAX_LIVE_LEGS, type Indication } from "../src/lib/desk/constants.ts";
import { CANDLE_INTERVALS, HOUR_MS, isCandleInterval } from "../src/lib/desk/intervals.ts";
import { REPLAY_WARMUP_BARS } from "../src/lib/desk/process.ts";
import { DEFAULT_LAST_WINDOWS, DEFAULT_PERCENT_GRID, runStages, type BaseBracket } from "../src/lib/desk/stages.ts";
import type { Management } from "../src/lib/desk/portfolio-sizing.ts";
import { isStageProfile, STAGE_PROFILES, stageProfile, usesPathShadow } from "../src/lib/desk/stage-profiles.ts";
import { DEFAULT_STAGED_RANGE_PF, type RangePfFloors } from "../src/lib/desk/range-qualification.ts";
import { replayCosts, type Capture } from "./cts-h-replay.ts";

const { values } = parseArgs({
  options: {
    input: { type: "string" },
    "stage-profile": { type: "string", default: "baseline" },
    end: { type: "string" },
    hours: { type: "string", default: "24" },
    "pre-hours": { type: "string", default: String(DEFAULT_PREHISTORY_HOURS) },
    interval: { type: "string", default: "1m" },
    "min-pf": { type: "string" },
    "range-min-pf": { type: "string", default: JSON.stringify(DEFAULT_STAGED_RANGE_PF) },
    "bracket-min-pf": { type: "string", default: "{}" },
    "max-dd": { type: "string" },
    window: { type: "string" },
    "inherit-protection": { type: "boolean" },
    "max-open": { type: "string" },
    "one-per-symbol": { type: "boolean" },
    "tp-multipliers": { type: "string" },
    "sl-multipliers": { type: "string" },
    "base-brackets": { type: "string" },
    "native-percent-brackets": { type: "boolean" },
    indications: { type: "string" },
    "real-management": { type: "string" },
    "native-management": { type: "boolean" },
    "native-ranges": { type: "boolean" },
    "slip-bps": { type: "string", default: "1" },
    "min-target-cost-multiple": { type: "string", default: "3" },
    "last-range": { type: "string", default: "0,1,2,3,4,5" },
    "legacy-exec": { type: "boolean" },
    "batch-brackets": { type: "string" },
    progress: { type:"boolean" },
  },
});
if (!values.input) throw new Error("Usage: node scripts/cts-h-stages.ts --input candles.json [--stage-profile baseline] [--end ISO] [--hours 24] [--pre-hours 480] [--interval 1m] [--last-range 0,1,2,3,4,5] [--base-brackets brackets.json]");
const interval = values.interval!;
if (!isCandleInterval(interval)) throw new Error("Choose a supported candle interval.");
const end=values.end===undefined ? undefined : Date.parse(values.end);
if (end!==undefined && (!Number.isFinite(end) || end%CANDLE_INTERVALS[interval]!==0))
  throw new Error("The exclusive end must be a timestamp aligned to the candle interval.");
const hours=Number(values.hours), preHours=Number(values["pre-hours"]);
const requiredBars=REPLAY_WARMUP_BARS+(hours+preHours)*HOUR_MS/CANDLE_INTERVALS[interval];
const num = (v: string | undefined) => (v === undefined ? undefined : Number(v));
const multipliers = (raw: string | undefined, fallback: readonly number[]) => raw === undefined
  ? fallback : raw.split(",").map(value => Number(value));
if (values["native-percent-brackets"] && (values["tp-multipliers"] !== undefined || values["sl-multipliers"] !== undefined))
  throw new Error("Choose native percent brackets or set TP and SL multipliers.");
const percentGrid = values["native-percent-brackets"] || (values["base-brackets"] &&
    values["tp-multipliers"] === undefined && values["sl-multipliers"] === undefined) ? undefined : {
  tp: multipliers(values["tp-multipliers"], DEFAULT_PERCENT_GRID.tp),
  sl: multipliers(values["sl-multipliers"], DEFAULT_PERCENT_GRID.sl),
};
const brackets = values["base-brackets"] ? JSON.parse(readFileSync(values["base-brackets"], "utf8")) as BaseBracket[] : undefined;
if (brackets !== undefined && (!Array.isArray(brackets) || !brackets.length))
  throw new Error("Base brackets must be a nonempty JSON array.");
const indications = values.indications ? [...new Set(values.indications.split(",") as Indication[])] : undefined;
if (indications?.some(indication => !INDICATIONS.includes(indication))) throw new Error("Unknown staged indication.");
if (values["native-management"] && values["real-management"]) throw new Error("Choose native or custom Real management.");
const profile=values["stage-profile"]!;
if (!isStageProfile(profile)) throw new Error(`Choose a stage profile from ${STAGE_PROFILES.join(", ")}.`);
const management = values["real-management"] ? JSON.parse(readFileSync(values["real-management"], "utf8")) as Management[]
  : values["native-management"] ? null : undefined;
if (values["real-management"] && !Array.isArray(management)) throw new Error("Real management must be a JSON array.");
const stages=stageProfile(profile,management).filter(stage=>stage.name!=="Exec" || !values["legacy-exec"]).map(stage=>({
  ...stage, minPf:num(values["min-pf"]) ?? stage.minPf, maxDrawdown:num(values["max-dd"]) ?? stage.maxDrawdown,
  window:num(values.window) ?? stage.window,
  variants:stage.name==="Real" && values["inherit-protection"]
    ? stage.variants?.map(variant=>({...variant,inheritProtection:true}))
    : stage.variants,
}));
if (values.window!==undefined && (!Number.isSafeInteger(Number(values.window)) ||
    stages.some(stage => Number(values.window)<stage.minSamples)))
  throw new Error("The shared window must be a whole number at least as large as every stage's minimum sample count.");
const lastRange=values["last-range"]!.split(",").map(item=>item.trim());
if (lastRange.some(item=>!(/^[0-5]$/).test(item))) throw new Error("Choose Last windows from 0,1,2,3,4,5.");
const lastWindows=DEFAULT_LAST_WINDOWS.filter(window=>lastRange.includes(String(window.samples)));
const input = JSON.parse(readFileSync(values.input, "utf8")) as Capture | Capture[];
const captures = Array.isArray(input) ? input : [input];
const slipBps=Number(values["slip-bps"]);
if (!Number.isFinite(slipBps) || slipBps<0) throw new Error("Use nonnegative slippage per side in basis points.");
const minTpCost=Number(values["min-target-cost-multiple"]);
if (!Number.isFinite(minTpCost) || minTpCost<1) throw new Error("The TP cost multiple must be at least one.");
const rangePfFloors=JSON.parse(values["range-min-pf"]!) as RangePfFloors;
const bracketPfFloors=JSON.parse(values["bracket-min-pf"]!) as RangePfFloors;
console.log(JSON.stringify(captures.map(capture=>{
  const {costs,feesEstimated,feeSchedule}=replayCosts(capture,slipBps);
  const books=capture.books.filter(book=>!book.error).map(book=>{
    if (end===undefined) return book;
    const bars=book.bars.filter(bar=>bar.t<end);
    if (bars.at(-1)?.t!==end-CANDLE_INTERVALS[interval])
      throw new Error(`The requested end is missing a final candle for ${book.symbol}.`);
    if (bars.length<requiredBars)
      throw new Error(`The requested window requires ${requiredBars} candles for ${book.symbol}. Received ${bars.length}.`);
    return {...book,bars};
  });
  return {
  connection: capture.connection, profile,
  ...(end===undefined ? {} : {evaluationEnd:end}),
  feeSchedule,feesEstimated,slipBps,minTpCost,rangePfFloors,bracketPfFloors,lastWindows,
  ...runStages(books, {
    interval, hours, preHours, stages, brackets, percentGrid, indications, costs,
    fastBrackets:!values["native-ranges"],minTpCost,rangePfFloors,bracketPfFloors,lastWindows,
    batchBrackets:num(values["batch-brackets"]) ?? (usesPathShadow(profile) ? 2 : undefined),
    auditMarket:values.progress ? (symbol,completed)=>process.stderr.write(`Completed ${completed}/${capture.books.length} ${symbol}\n`) : undefined,
    ...(values["max-open"] !== undefined || values["one-per-symbol"]
      ? { portfolio: { maxPositions: Number(values["max-open"] ?? MAX_LIVE_LEGS), hedge: !values["one-per-symbol"] } }
      : {}),
  }),
  };
}), null, 2));
