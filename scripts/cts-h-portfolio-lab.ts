import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { DEFAULT_PREHISTORY_HOURS } from "../src/lib/desk/constants.ts";
import { TECHNICAL_CONFIG_IDS } from "../src/lib/desk/portfolio-indicators.ts";
import { DEFAULT_MANAGEMENT, validManagement, type ExposureRules, type Management, type RecoveryRules } from "../src/lib/desk/portfolio-sizing.ts";
import { createPaperPortfolio, PORTFOLIO_POLICY, type PortfolioPolicy } from "../src/lib/desk/portfolio-paper.ts";
import { createPortfolioRules, PORTFOLIO_TACTICS, POSITION_RANGES, type PositionRange, type ExitProfile, type ExternalSignal, type PortfolioIdea, type Tactic } from "../src/lib/desk/portfolio-signals.ts";
import type { Bar } from "../src/lib/desk/process.ts";
import { venueFeeSchedule } from "../src/lib/desk/venue-fees.ts";
import { DEFAULT_FAST_BRACKET_PF, type RangePfFloors } from "../src/lib/desk/range-qualification.ts";
import type { Capture } from "./cts-h-replay.ts";

const LOW_DRAWDOWN = {
  riskFraction:.005, directionalShare:.55, groupShare:.30,
  minSizeRatio:.05, maxSizeRatio:.80, maxExposure:96, axisRatio:.15,
};

const { values } = parseArgs({
  options: {
    input: { type: "string" },
    start: { type: "string" },
    end: { type: "string" },
    symbols: { type: "string" },
    signals: { type: "string" },
    funding: { type: "string" },
    "diagnostic-pre-hours": { type: "string" },
    "diagnostic-gates": { type: "boolean" },
    progress: { type: "boolean" },
    // Signal feeds were not present in the replay. Keep those sources opt-in until they have feed data.
    tactics: { type: "string", default: PORTFOLIO_TACTICS.filter(tactic=>!(["leader","flow","alert"] as string[]).includes(tactic)).join(",") },
    "indicator-configs": { type: "string" },
    "evidence-scope": { type: "string", default: "tactic" },
    "relation-evidence": { type: "string", default: "pooled" },
    "candidate-ranking": { type: "string", default: "pf" },
    "slip-bps": { type: "string", default: "1" },
    "fill-model": { type: "string", default: "taker" },
    "minimum-pf": { type: "string", default: "1.05" },
    "range-min-pf": { type: "string", default: '{"micro":1.15}' },
    "bracket-min-pf": { type: "string", default: JSON.stringify(DEFAULT_FAST_BRACKET_PF) },
    "recent-lane-pf": { type: "string", default: "1.05" },
    "slice-ratio": { type: "string", default: "0.25" },
    "dca-ratio": { type: "string", default: "0.15" },
    "portfolio-pf": { type: "string", default: "1.05" },
    "tactic-pf": { type: "string", default: "1.05" },
    "sparse-evidence-trial": { type: "boolean" },
    "hourly-profit": { type: "string", default: "0" },
    "range-scale": { type: "string", default: "1" },
    "hold-scale": { type: "string", default: "1" },
    "fast-bps": { type: "string", default: "49,50,52,60" },
    "directional-pauses": { type: "string", default: "1,3,1,4" },
    ranges: { type: "string", default: "micro" },
    management: { type: "string", default: "all" },
    "full-management-grid": { type: "boolean" },
    "relation-pf": { type: "string", default: "1.05" },
    "axis-ratio": { type: "string" },
    "axis-ratios": { type: "string" },
    "block-counts": { type: "string" },
    "block-ratios": { type: "string" },
    "block-modes": { type: "string" },
    "block-target-share": { type: "string", default: "0.60" },
    "relation-sizing": { type: "string" },
    "relation-exposure": { type: "string" },
    "axis-pf": { type: "string", default: "1.5" },
    "hourly-loss": { type: "string", default: "5" },
    "max-drawdown": { type: "string", default: "20" },
    "max-positions": { type: "string", default: "12" },
    "risk-profile": { type: "string", default: "low-drawdown" },
    "max-exposure": { type: "string" },
    "risk-fraction": { type: "string" },
    "directional-share": { type: "string" },
    "group-share": { type: "string" },
    "min-size-ratio": { type: "string" },
    "max-size-ratio": { type: "string" },
    notional: { type: "string", default: "12" },
    exits: { type: "string", default: "fixed,break-even,trail,runner" },
  },
});
if (!values.input || !values.start || !values.end)
  throw new Error("Usage: node scripts/cts-h-portfolio-lab.ts --input capture.json --start ISO --end ISO");
const requiredPreHours = Number(values["diagnostic-pre-hours"] ?? DEFAULT_PREHISTORY_HOURS);
if (!Number.isFinite(requiredPreHours) || requiredPreHours < 1 / 3)
  throw new Error("Diagnostic prehistory must be at least 20 minutes.");

type LabCapture = Pick<Capture,"interval"|"books"|"origin"> & Partial<Pick<Capture,"contracts">>;
const input = JSON.parse(readFileSync(values.input,"utf8")) as LabCapture | LabCapture[];
const capture = Array.isArray(input) ? input[0] : input;
if (!capture || (capture.interval && capture.interval !== "1m")) throw new Error("Supply a one-minute capture.");
const symbols = values.symbols ? new Set(values.symbols.split(",")) : undefined;
const books = capture.books.filter(b => !symbols || symbols.has(b.symbol)).sort((a,b) => a.symbol.localeCompare(b.symbol));
const index = books.find(b => b.symbol === "BTC-USDT" || b.symbol === "BTC");
if (!index || books.length < 2 || new Set(books.map(b => b.symbol)).size !== books.length ||
    (symbols && symbols.size !== books.length)) throw new Error("Supply distinct markets including BTC.");
const start = Date.parse(values.start);
const end = Date.parse(values.end);
const base = index.bars[0]?.t;
const minute = 60_000;
const first = (start - base!) / minute, until = (end - base!) / minute;
if (!Number.isInteger(first) || first < 16 || !Number.isInteger(until) || until <= first ||
    books.some(b => b.error || b.bars.length < until ||
      b.bars.slice(0, until).some((bar,i) => bar.t !== base! + i*minute || bar.closed === false)))
  throw new Error("The requested markets must share contiguous minute bars and prehistory.");
const prehistoryHours = first / 60;
if (prehistoryHours < requiredPreHours)
  throw new Error(`Need ${requiredPreHours} hours of continuous prehistory before the replay. Capture supplies ${prehistoryHours.toFixed(2)} hours.`);

const tactics = new Set(values.tactics!.split(",") as Tactic[]);
if ([...tactics].some(key => !PORTFOLIO_TACTICS.includes(key)))
  throw new Error("Unknown portfolio tactic.");
const technicalConfigs=values["indicator-configs"] ? new Set(values["indicator-configs"].split(",")) : undefined;
if (technicalConfigs && [...technicalConfigs].some(key=>!TECHNICAL_CONFIG_IDS.includes(key)))
  throw new Error(`Choose indicator configurations from ${TECHNICAL_CONFIG_IDS.join(", ")}.`);
const feeSchedule=venueFeeSchedule(capture.origin,capture.contracts ?? [],books.map(book=>book.symbol));
const fees=Object.fromEntries(Object.entries(feeSchedule).map(([symbol,rate])=>[symbol,rate.taker]));
const fillModel=values["fill-model"];
if (fillModel!=="taker" && fillModel!=="passive-target" && fillModel!=="maker-target")
  throw new Error("Choose taker, passive-target or maker-target fill model.");
const makerTargetFees=fillModel!=="taker" ? Object.fromEntries(Object.entries(feeSchedule)
  .flatMap(([symbol,rates])=>rates.maker===null ? [] : [[symbol,rates.maker] as const])) : undefined;
const evidenceScope=values["evidence-scope"];
if (evidenceScope!=="tactic" && evidenceScope!=="source") throw new Error("Choose tactic or source evidence scope.");
const relationEvidence=values["relation-evidence"];
if (relationEvidence!=="pooled" && relationEvidence!=="independent") throw new Error("Choose pooled or independent relation evidence.");
const candidateRanking=values["candidate-ranking"];
if (candidateRanking!=="pf" && candidateRanking!=="payoff") throw new Error("Choose pf or payoff candidate ranking.");
const riskProfile=values["risk-profile"];
if (riskProfile!=="low-drawdown" && riskProfile!=="standard") throw new Error("Choose low-drawdown or standard risk profile.");
const sizing=riskProfile==="low-drawdown" ? LOW_DRAWDOWN : PORTFOLIO_POLICY;
function relationRules<T>(value:string|undefined) {
  if (!value) return undefined;
  const parsed=JSON.parse(value) as T;
  if (!parsed || typeof parsed!=="object" || Array.isArray(parsed)) throw new Error("Provide a JSON object for relation controls.");
  return parsed;
}
const recovery = relationRules<RecoveryRules>(values["relation-sizing"]);
const relationExposure=relationRules<ExposureRules>(values["relation-exposure"]);
const pauses=values["directional-pauses"]!.split(",").map(item=>item.trim() ? Number(item) : NaN);
if (pauses.length!==4 || pauses.some(minutes=>!Number.isFinite(minutes)||minutes<0))
  throw new Error("Directional pauses are four nonnegative minute values: long win, long loss, short win, short loss.");
const [longWin,longLoss,shortWin,shortLoss]=pauses;
const policy: PortfolioPolicy = { ...PORTFOLIO_POLICY, evidenceScope, relationEvidence, candidateRanking, slippageBps: Number(values["slip-bps"]),
  recentLanePf: Number(values["recent-lane-pf"]),makerTargetFees,passiveAdmission:fillModel==="maker-target",
  rangePfFloors:relationRules<RangePfFloors>(values["range-min-pf"]),bracketPfFloors:relationRules<RangePfFloors>(values["bracket-min-pf"]),
  directionalPauses:{long:{win:longWin!,loss:longLoss!},short:{win:shortWin!,loss:shortLoss!}},
  minimumPf: Number(values["minimum-pf"]), portfolioPf: Number(values["portfolio-pf"]),
  tacticPf: Number(values["tactic-pf"]), relationPf: Number(values["relation-pf"]),
  axisRatio: Number(values["axis-ratio"] ?? sizing.axisRatio), axisPf: Number(values["axis-pf"]),
  hourlyLoss: Number(values["hourly-loss"]), maxDrawdown: Number(values["max-drawdown"]),
  maxPositions: Number(values["max-positions"]), maxExposure: Number(values["max-exposure"] ?? sizing.maxExposure),
  directionalShare:Number(values["directional-share"] ?? sizing.directionalShare), groupShare:Number(values["group-share"] ?? sizing.groupShare),
  riskFraction:Number(values["risk-fraction"] ?? sizing.riskFraction), minSizeRatio:Number(values["min-size-ratio"] ?? sizing.minSizeRatio),
  maxSizeRatio:Number(values["max-size-ratio"] ?? sizing.maxSizeRatio),
  notional: Number(values.notional), matureEvidence: !values["sparse-evidence-trial"], hourlyProfit: Number(values["hourly-profit"]), sliceRatio: Number(values["slice-ratio"]), dcaRatio: Number(values["dca-ratio"]), recovery, relationExposure };
if (!values["diagnostic-gates"] && (policy.portfolioPf <= 1 || policy.tacticPf <= 1 ||
    policy.relationPf <= 1 || !policy.matureEvidence))
  throw new Error("Portfolio, tactic, and relation PF gates must exceed 1 and require mature evidence. Use --diagnostic-gates for an explicit comparison.");
const external = values.signals ? JSON.parse(readFileSync(values.signals,"utf8")) as ExternalSignal[] : [];
const events = new Map<number, ExternalSignal[]>();
const unique = new Set<string>();
for (const x of external) {
  const identity = JSON.stringify([x.tactic,x.source,x.id]);
  if (unique.has(identity) || !x.id || !x.source || !Number.isSafeInteger(x.t) ||
    !["leader","flow","alert"].includes(x.tactic) || (x.side !== 1 && x.side !== -1) ||
    !Number.isFinite(x.reference) || x.reference <= 0 || !books.some(b => b.symbol === x.symbol))
    throw new Error("Invalid or duplicate external signal.");
  unique.add(identity);
  const close = Math.ceil(x.t / minute) * minute;
  const list = events.get(close) ?? [];
  list.push(x);
  events.set(close,list);
}

type Funding = { symbol: string; t: number; rate: number };
const fundingRows = values.funding ? JSON.parse(readFileSync(values.funding,"utf8")) as Funding[] : [];
const funding = new Map<string, number>();
for (const x of fundingRows) {
  // Hyperliquid attaches its settlement block timestamp, often milliseconds after the hour.
  // Assign it to the containing candle and charge the position carried into that candle.
  const key = `${x.symbol}:${Math.floor(x.t / minute) * minute}`;
  if (funding.has(key) || !Number.isSafeInteger(x.t) || !Number.isFinite(x.rate) ||
      !books.some(row => row.symbol === x.symbol)) throw new Error("Invalid or duplicate funding event.");
  funding.set(key,x.rate);
}

const exits = [...new Set(values.exits!.split(",") as ExitProfile[])];
if (!exits.length || exits.some((x) => !["fixed", "break-even", "trail", "runner"].includes(x)))
  throw new Error("Unknown exit profile.");
const rangeScale = Number(values["range-scale"]);
const holdScale = Number(values["hold-scale"]);
if (!(rangeScale > 0 && rangeScale <= 2 && holdScale > 0 && holdScale <= 2))
  throw new Error("Range and hold scales must be within (0, 2].");
const ranges = [...new Set(values.ranges!.split(",") as PositionRange[])];
if (!ranges.length || ranges.some(range => !Object.hasOwn(POSITION_RANGES,range)))
  throw new Error("Unknown position range.");
const numericList = (raw:string) => [...new Set(raw.split(",").map(item => item.trim() ? Number(item) : NaN))];
const fastBps=values["fast-bps"]==="off" ? [] : numericList(values["fast-bps"]!);
if (fastBps.some(bps=>!Number.isFinite(bps)||bps<=0||bps>=1000)) throw new Error("Fast brackets require positive distances below 1000 bp, or off.");
function managementGrid(): (Management | undefined)[] {
  if (values.management!=="native" && values.management!=="all") throw new Error("Choose all or native management.");
  if (["axis-ratios","block-counts","block-ratios","block-modes"].every(key=>!values[key as keyof typeof values]))
    return values.management==="native" ? [undefined] : DEFAULT_MANAGEMENT.map(plan=>plan.id==="axis"
      ? {...plan,axisRatio:policy.axisRatio} : plan);
  const axisRatios=numericList(values["axis-ratios"] ?? String(policy.axisRatio));
  const counts=numericList(values["block-counts"] ?? "0,1,2,3,4,5,6");
  const ratios=numericList(values["block-ratios"] ?? ".12");
  const modes=[...new Set((values["block-modes"] ?? "shared,additive").split(","))];
  if (counts.some(count=>!Number.isInteger(count)||count<0||count>6) || modes.some(mode=>mode!=="shared"&&mode!=="additive") ||
      ratios.some(ratio=>!Number.isFinite(ratio)||ratio<=0||ratio>.5)) throw new Error("Invalid Block grid.");
  const targetShare=Number(values["block-target-share"]);
  const branches=axisRatios.flatMap(axisRatio=>counts.flatMap((count): Management[]=>count===0
    ? [{id:`axis-${axisRatio}`,axisRatio}]
    : modes.flatMap(mode=>ratios.map(ratio=>({id:`axis-${axisRatio}-block-${count}-${mode}-${ratio}`,axisRatio,
      block:{count,mode:mode as "shared"|"additive",ratio,targetShare}})))));
  if (branches.some(branch=>!validManagement(branch))) throw new Error("Invalid Axis/Block combination. Additive total Block ratio must be at most 0.75.");
  return branches;
}
const management = managementGrid();
const defaultManagementGrid=values.management==="all" && !values["full-management-grid"] &&
  [values["axis-ratios"],values["block-counts"],values["block-ratios"],values["block-modes"]].every(value=>value===undefined);
const fastManagement=defaultManagementGrid ? management.filter(plan=>!plan?.block) : management;
const engine = createPaperPortfolio(fees,policy);
const rules = createPortfolioRules(index.symbol,tactics,technicalConfigs);
let ideas: PortfolioIdea[] = [];
const begin = performance.now();
for (let i=0; i<until; i++) {
  const market = books.map(b => ({ symbol:b.symbol,bar:b.bars[i] as Bar,funding:funding.get(`${b.symbol}:${b.bars[i]!.t}`) }));
  engine.step(market,ideas,{enabled:i>=first,final:i===until-1});
  if (values.progress && ((i+1)%240===0 || i===until-1))
    process.stderr.write(`Replayed ${i+1}/${until} minutes through ${new Date(market[0]!.bar.t).toISOString()} (${((performance.now()-begin)/1000).toFixed(1)}s)\n`);
  if(i===until-1) continue;
  ideas = rules(market, events.get(market[0]!.bar.t+minute)).flatMap(idea=>{
    if (idea.action==="exit") return [idea];
    const regular=ranges.flatMap(range=>{
      const [distance,duration] = POSITION_RANGES[range];
      const configs=range==="native" ? management : fastManagement;
      return exits.flatMap(exit=>configs.map(config=>({...idea,exit,range,management:config,id:`${idea.id}:${exit}:${range}${config ? `:${config.id}` : ""}`,
        stop:Math.min(.5,idea.stop*rangeScale*distance), target:Math.min(.8,idea.target*rangeScale*distance),
        hold:Math.max(1,idea.hold*holdScale*duration)})));
    });
    if (idea.tactic!=="scalp" && !idea.source.startsWith("fast-confirmed:")) return regular;
    const fast=fastBps.flatMap(bps=>exits.filter(exit=>exit==="fixed"||exit==="break-even").flatMap(exit=>
      fastManagement.map(config=>({...idea,exit,range:"micro" as const,management:config,bracketId:`equal-${bps}bp`,
        id:`${idea.id}:equal-${bps}bp:${exit}:${config?.id ?? "native"}`,stop:bps/10000,target:bps/10000,
        hold:Math.min(5,idea.hold)}))));
    return [...regular,...fast];
  });
}
console.log(JSON.stringify({start,end,origin:capture.origin,symbols:books.map(b=>b.symbol),
  prehistoryHours, requiredPreHours, riskProfile, diagnostic:Boolean(values["diagnostic-gates"] || values["diagnostic-pre-hours"]),
  externalSignals:external.length,fundingEvents:funding.size,fees,feeSchedule,fillModel,policy,tactics:[...tactics],
  technicalConfigs:technicalConfigs ? [...technicalConfigs] : TECHNICAL_CONFIG_IDS,
  exits, ranges, rangeScale, holdScale, fastBps, management, fastManagement, computeMs:performance.now()-begin,...engine.report()},null,2));
