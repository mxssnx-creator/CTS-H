import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { DEFAULT_PREHISTORY_HOURS, INDICATIONS, LEGACY_INDICATIONS, MAX_LIVE_LEGS, type Indication } from "../src/lib/desk/constants.ts";
import { CANDLE_INTERVALS, HOUR_MS, isCandleInterval } from "../src/lib/desk/intervals.ts";
import { REPLAY_WARMUP_BARS } from "../src/lib/desk/process.ts";
import { DEFAULT_LAST_WINDOWS, DEFAULT_PERCENT_GRID, runStages, type BaseBracket, type StageAuditClose } from "../src/lib/desk/stages.ts";
import type { Management } from "../src/lib/desk/portfolio-sizing.ts";
import { isStageProfile, STAGE_PROFILES, stageProfile } from "../src/lib/desk/stage-profiles.ts";
import { DEFAULT_STAGED_RANGE_PF, type RangePfFloors } from "../src/lib/desk/range-qualification.ts";
import { replayCosts, type Capture } from "./cts-h-replay.ts";

const { values } = parseArgs({
  options: {
    input: { type: "string" },
    "stage-profile": { type: "string", default: "baseline" },
    seed: { type: "string", default: "fresh" },
    end: { type: "string" },
    hours: { type: "string", default: "24" },
    "pre-hours": { type: "string" },
    interval: { type: "string", default: "1m" },
    "min-pf": { type: "string" },
    "auto-pf": {type:"boolean",default:true},
    "auto-pf-penalty": {type:"string",default:"0.05"},
    "auto-pf-samples": {type:"string",default:"4"},
    "auto-pf-recalc-samples": {type:"string",default:"5"},
    "range-min-pf": { type: "string", default: JSON.stringify(DEFAULT_STAGED_RANGE_PF) },
    "bracket-min-pf": { type: "string", default: "{}" },
    "max-dd": { type: "string" },
    "min-z": { type: "string" },
    "base-min-samples": { type: "string" },
    "main-min-samples": { type: "string" },
    "real-min-samples": { type: "string" },
    "exec-min-samples": { type: "string" },
    window: { type: "string" },
    "inherit-protection": { type: "boolean" },
    "max-open": { type: "string" },
    "one-per-symbol": { type: "boolean" },
    "tp-multipliers": { type: "string" },
    "sl-multipliers": { type: "string" },
    "base-brackets": { type: "string" },
    "native-percent-brackets": { type: "boolean" },
    indications: { type: "string" },
    ranges: { type: "string", default: "micro" },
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
if (!values.input) throw new Error("Usage: node scripts/cts-h-stages.ts --input candles.json [--stage-profile baseline] [--end ISO] [--hours 24] [--pre-hours 480] [--interval 1m] [--ranges micro|atr,micro] [--last-range 0,1,2,3,4,5] [--base-brackets brackets.json]");
const interval = values.interval!;
if (!isCandleInterval(interval)) throw new Error("Choose a supported candle interval.");
const end=values.end===undefined ? undefined : Date.parse(values.end);
if (end!==undefined && (!Number.isFinite(end) || end%CANDLE_INTERVALS[interval]!==0))
  throw new Error("The exclusive end must be a timestamp aligned to the candle interval.");
const hours=Number(values.hours), requestedPreHours=Number(values["pre-hours"] ?? DEFAULT_PREHISTORY_HOURS);
const explicitPreHours=values["pre-hours"]!==undefined;
const autoPfPenalty=Number(values["auto-pf-penalty"]),autoPfSamples=Number(values["auto-pf-samples"]),
  autoPfRecalcSamples=Number(values["auto-pf-recalc-samples"]);
if(!Number.isFinite(autoPfPenalty)||autoPfPenalty<0||autoPfPenalty>2||!Number.isSafeInteger(autoPfSamples)||autoPfSamples<1||
  !Number.isSafeInteger(autoPfRecalcSamples)||autoPfRecalcSamples<1)
  throw new Error("Auto PF needs a 0–2 margin and positive whole-number prior/recalculation sample counts.");
const num = (v: string | undefined) => (v === undefined ? undefined : Number(v));
const minZ = num(values["min-z"]);
if (minZ !== undefined && (!Number.isFinite(minZ) || minZ < 0))
  throw new Error("The minimum confidence Z score must be a nonnegative finite number.");
const stageMinSamples = new Map<string, number>();
for (const [stage, option] of [["Base", "base-min-samples"], ["Main", "main-min-samples"],
  ["Real", "real-min-samples"], ["Exec", "exec-min-samples"]] as const) {
  const samples = num(values[option]);
  if (samples !== undefined && (!Number.isSafeInteger(samples) || samples < 1))
    throw new Error(`${stage} minimum samples must be a positive whole number.`);
  if (samples !== undefined) stageMinSamples.set(stage, samples);
}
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
const indications = values.indications === "all" ? [...INDICATIONS] : values.indications
  ? [...new Set(values.indications.split(",") as Indication[])] : [...LEGACY_INDICATIONS];
if (indications?.some(indication => !INDICATIONS.includes(indication))) throw new Error("Unknown staged indication.");
const ranges=[...new Set(values.ranges!.split(",") as ("atr"|"micro")[])];
if (!ranges.length || ranges.some(range=>range!=="atr"&&range!=="micro")) throw new Error("Choose staged ranges from micro, atr.");
if (values["native-management"] && values["real-management"]) throw new Error("Choose native or custom Real management.");
const profile=values["stage-profile"]!;
if (!isStageProfile(profile)) throw new Error(`Choose a stage profile from ${STAGE_PROFILES.join(", ")}.`);
if (values.seed !== "fresh" && values.seed !== "evals") throw new Error("Choose stage seeding from fresh or evals.");
const management = values["real-management"] ? JSON.parse(readFileSync(values["real-management"], "utf8")) as Management[]
  : values["native-management"] ? null : undefined;
if (values["real-management"] && !Array.isArray(management)) throw new Error("Real management must be a JSON array.");
const stages=stageProfile(profile,management).filter(stage=>stage.name!=="Exec" || !values["legacy-exec"]).map(stage=>({
  ...stage, minPf:num(values["min-pf"]) ?? stage.minPf, maxDrawdown:num(values["max-dd"]) ?? stage.maxDrawdown,
  minZ:minZ ?? stage.minZ, minSamples:stageMinSamples.get(stage.name) ?? stage.minSamples,
  autoPfPenalty:values["auto-pf"]?autoPfPenalty:0,autoPfSamples,autoPfRecalcSamples,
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
function closeMetrics(rows:readonly {t:number;pnl:number}[]) {
  let wins=0,grossProfit=0,grossLoss=0,net=0,peak=0,drawdown=0;
  for(const row of [...rows].sort((a,b)=>a.t-b.t)) {
    net+=row.pnl;
    if(row.pnl>0){wins++;grossProfit+=row.pnl;}else grossLoss-=row.pnl;
    peak=Math.max(peak,net);drawdown=Math.max(drawdown,peak-net);
  }
  return {closes:rows.length,wins,winRate:rows.length?wins/rows.length:0,grossProfit,grossLoss,net,
    pf:grossLoss>1e-12?grossProfit/grossLoss:grossProfit>1e-12?4:0,drawdown};
}
console.log(JSON.stringify(captures.map((capture,captureIndex)=>{
  const {costs,feesEstimated,feeSchedule}=replayCosts(capture,slipBps);
  const books=capture.books.filter(book=>!book.error).map(book=>{
    if (end===undefined) return book;
    const bars=book.bars.filter(bar=>bar.t<end);
    if (bars.at(-1)?.t!==end-CANDLE_INTERVALS[interval])
      throw new Error(`The requested end is missing a final candle for ${book.symbol}.`);
    return {...book,bars};
  });
  const liveBars=hours*HOUR_MS/CANDLE_INTERVALS[interval];
  const availablePreBars=books.map(book=>book.bars.length-REPLAY_WARMUP_BARS-liveBars).filter(n=>n>=1);
  if(!availablePreBars.length) throw new Error("No market has enough bars for warmup and evaluation.");
  const maxPreBars=Math.min(...availablePreBars);
  const maxPreHours=maxPreBars*CANDLE_INTERVALS[interval]/HOUR_MS;
  if(explicitPreHours&&requestedPreHours>maxPreHours)
    throw new Error(`Requested ${requestedPreHours}h prehistory exceeds the synchronized archive allowance of ${maxPreHours}h.`);
  const preHours=explicitPreHours?requestedPreHours:Math.min(requestedPreHours,maxPreHours);
  const requiredBars=REPLAY_WARMUP_BARS+(hours+preHours)*HOUR_MS/CANDLE_INTERVALS[interval];
  for(const book of books) if(book.bars.length<requiredBars)
    throw new Error(`The synchronized window requires ${requiredBars} candles for ${book.symbol}. Received ${book.bars.length}.`);
  const activeCloses:StageAuditClose[]=[],bookCloses:Omit<StageAuditClose,"stage">[]=[];
  const report=runStages(books, {
    interval, hours, preHours, stages, seed:values.seed as "fresh"|"evals", brackets, percentGrid, indications, ranges, costs,
    fastBrackets:!values["native-ranges"],minTpCost,rangePfFloors,bracketPfFloors,lastWindows,
    batchBrackets:num(values["batch-brackets"]),
    auditMarket:values.progress ? (symbol,completed)=>process.stderr.write(
      `[${captureIndex+1}/${captures.length}] ${new Date(capture.end ?? capture.books[0]?.bars.at(-1)?.t ?? 0).toISOString()} `+
      `completed ${completed}/${capture.books.length} ${symbol}\n`) : undefined,
    auditClose:row=>activeCloses.push(row),auditBook:row=>bookCloses.push(row),
    ...(values["max-open"] !== undefined || values["one-per-symbol"]
      ? { portfolio: { maxPositions: Number(values["max-open"] ?? MAX_LIVE_LEGS), hedge: !values["one-per-symbol"] } }
      : {}),
  });
  const step=CANDLE_INTERVALS[interval];
  const effectiveEnd=end??Math.min(...books.map(book=>book.bars.at(-1)!.t+step));
  const evaluationStart=effectiveEnd-hours*HOUR_MS;
  const fourHourBlocks=Array.from({length:Math.ceil(hours/4)},(_,index)=>{
    const start=evaluationStart+index*4*HOUR_MS,stop=Math.min(effectiveEnd,start+4*HOUR_MS);
    const within=(row:{t:number})=>row.t>=start&&row.t<stop;
    return {start:new Date(start).toISOString(),end:new Date(stop).toISOString(),stages:Object.fromEntries(
      report.stages.map((stage,stageIndex)=>[stage.stage,closeMetrics(activeCloses.filter(row=>row.stage===stageIndex&&within(row)))])
    ),book:closeMetrics(bookCloses.filter(within))};
  });
  const indicationGroups=new Map<string,StageAuditClose[]>();
  for(const row of activeCloses) {
    const key=JSON.stringify([row.stage,row.indication,row.range]);
    const group=indicationGroups.get(key)??[];
    group.push(row);
    indicationGroups.set(key,group);
  }
  const indicationResults=[...indicationGroups.entries()].map(([key,rows])=>{
    const [stage,indication,range]=JSON.parse(key) as [number,Indication,string];
    return {stage:report.stages[stage]?.stage,indication,range,...closeMetrics(rows),
      symbols:new Set(rows.map(row=>row.symbol)).size};
  }).sort((a,b)=>a.stage!.localeCompare(b.stage!)||b.net-a.net);
  return {
  connection: capture.connection, profile,
  evaluationEnd:effectiveEnd,
  feeSchedule,feesEstimated,slipBps,minTpCost,rangePfFloors,bracketPfFloors,lastWindows,
  ...report,fourHourBlocks,indicationResults,
  };
}), null, 2));
