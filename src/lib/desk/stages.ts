import { lastExecutionPf } from "./execution-gate.ts";
import {
  DEFAULT_PREHISTORY_HOURS, INDICATIONS, LASTN, LIVE_SHORT, MAX_HOLD, MODEL_STOP_RISK, POSITION_RT_COST_PCT, RESEARCH_INDICATIONS, SHORT_SL, SHORT_TP,
  WIDE_SL_OF_TP, WIDE_TP_ATR, type Indication,
} from "./constants.ts";
import { CANDLE_INTERVALS, HOUR_MS, type CandleInterval } from "./intervals.ts";
import { protectiveStop, sizeAfterLosses, targetDistance, type Coordination, type TrailRules } from "./management.ts";
import { closePnl, positionNotional, stopCappedQty } from "./math.ts";
import { buildSeries, exitOnBar, REPLAY_WARMUP_BARS, signalAt, type Bar, type Side } from "./process.ts";
import { adjustPosition, defaultForInterval, type ScalePlan } from "./strategies.ts";
import { managementShares, validManagement, type Management } from "./portfolio-sizing.ts";
import { configuredPfFloor, validatePfFloors, type RangePfFloors } from "./range-qualification.ts";

/**
 * Staged lane pipeline. Stable reference: docs/STAGES.md (v1.4.0).
 *
 *   Base  one lane per position configuration (indication x bracket). Every lane evaluates every
 *         entry it sees, continuously, on closed bars.
 *   Gate  after each close a lane re-evaluates its last-N results (PF floor, max drawdown, min
 *         samples, positive net). A lane that passes is "valid".
 *   Next  the first time a lane is valid it creates its OWN set of child lanes, one per variant of
 *         the next stage. Children receive only the lane's ACTIVE entries, i.e. entries it opened
 *         while it was valid. They re-simulate those entries with their own management and do their
 *         own last-N gating, then spawn their own children the same way, for any number of stages.
 *
 * Work is event driven: lanes without an open leg cost nothing, children exist only below lanes that
 * were valid, and signals are computed once per symbol and indication.
 */

/** Version of the staged lane semantics in docs/STAGES.md. */
export const STAGES_VERSION = "1.4.0";

export type Variant = {
  key: string;
  coordination: Coordination;
  trail: TrailRules;
  /** Multiplies the hold limit inherited from Base. */
  holdMul: number;
  /** Optional per-variant closed-result minimum used by automatic hold/pause selection. */
  minSamples?: number;
  /** Inherit the previous stage’s protection while applying this lane’s hold, size and pause. */
  inheritProtection?: boolean;
  /** Apply the loss-streak size reduction to this lane's positions. */
  throttle: boolean;
  /** Bars a lane stays out of the market after a win or a loss, independently per direction. */
  pause?: DirectionalPause;
  management?: Management;
};

export function withStageManagement(variants: readonly Variant[], management: readonly Management[]): Variant[] {
  if (!variants.length || !management.length || management.some(plan=>!validManagement(plan)) ||
      new Set(management.map(plan=>plan.id)).size!==management.length)
    throw new Error("Axis/Block stage plans must have valid and distinct IDs.");
  const [reference]=variants;
  return [...variants, ...management.map(plan=>({...reference!,key:`${reference!.key} | ${plan.id}`,management:plan}))];
}

export type Pause = { win: number; loss: number };
export type DirectionalPause = { long: Pause; short: Pause };
export const symmetricPause = (win: number, loss: number): DirectionalPause => ({
  long: { win, loss },
  short: { win, loss },
});

export type StageGate = {
  name: string;
  /** Minimum profit factor over the lane's last N results. */
  minPf: number;
  /** Optional small-sample PF margin, recomputed on each completed batch of closes. */
  autoPfPenalty?: number;
  autoPfSamples?: number;
  autoPfRecalcSamples?: number;
  /** Maximum drawdown over the last N results, as a fraction of one position notional. */
  maxDrawdown: number;
  /** Minimum results inside the window before a lane may be valid. */
  minSamples: number;
  /** Window size N; defaults to LASTN.eval. */
  window?: number;
  /** Most recent results that must also be net positive with PF >= 1 (default 12, capped at the window). */
  recent?: number;
  /**
   * PF retention. A lane's PF floor is the larger of minPf and inherit x its parent's current PF (capped at 3),
   * so a stage can never be valid at a lower PF than the lane it was fed from. 0 disables. Default 0 (off).
   */
  inherit?: number;
  /**
   * Significance guard against selection bias: the last-N results must have mean P&L at least minZ standard
   * errors above zero (t-statistic). With thousands of lanes some always show a high PF by chance; this scales
   * the bar with the sample. 0 disables. Default 0.
   */
  minZ?: number;
  /** Variants spawned below each valid lane of the previous stage. Ignored for Base. */
  variants?: readonly Variant[];
  /** Re-evaluate the exact parent strategy from a fresh set. */
  carryVariant?: boolean;
  lastWindows?: readonly LastWindow[];
};

export type LastWindow = { samples: 0; sign: "neutral" } |
  { samples: 1 | 2 | 3 | 4 | 5; sign: "positive" | "negative" };
export const DEFAULT_LAST_WINDOWS: readonly LastWindow[] = [
  {samples:0,sign:"neutral"},
  ...([1,2,3,4,5] as const).flatMap(samples=>[
    {samples,sign:"positive" as const},{samples,sign:"negative" as const},
  ]),
];
const lastWindowKey = (window:LastWindow) => `${window.samples}:${window.sign}`;

const FIXED_TRAIL: TrailRules = { trailActivation: 0.55, trailDistance: 0.45 };
const TIGHT_TRAIL: TrailRules = { trailActivation: 0.4, trailDistance: 0.3 };
const variant = (
  coordination: Coordination,
  trail: TrailRules,
  holdMul = 1,
  throttle = false,
  pause?: DirectionalPause,
): Variant => ({
  key: `${coordination}${coordination === "fixed" ? "" : `@${trail.trailActivation}/${trail.trailDistance}`}${holdMul === 1 ? "" : `|hold${holdMul}`}${throttle ? "|throttle" : ""}${pause ? `|pause L${pause.long.win}/${pause.long.loss} S${pause.short.win}/${pause.short.loss}` : ""}`,
  coordination,
  trail,
  holdMul,
  throttle,
  pause,
});

export const BASE_VARIANT = variant("fixed", FIXED_TRAIL);
export const MAIN_VARIANTS: readonly Variant[] = [
  variant("fixed", FIXED_TRAIL),
  variant("breakeven", FIXED_TRAIL),
  variant("dynamic", FIXED_TRAIL),
  variant("breakeven", TIGHT_TRAIL),
  variant("dynamic", TIGHT_TRAIL),
];
/** Hold, pause and loss-throttle alternatives each get their own evidence lane without multiplying every combination. */
export function realVariantsForGrid(holdMultipliers:readonly number[]=[.5,1,2],pauseBars:readonly number[]=[2,6]):Variant[] {
  const holds=[...new Set([1,...holdMultipliers].filter(value=>Number.isFinite(value)&&value>0).map(value=>Math.round(value*100)/100))];
  const variants=holds.map(holdMul=>variant("fixed",FIXED_TRAIL,holdMul));
  for(const axis of ["long.win","long.loss","short.win","short.loss"] as const) for(const value of new Set(pauseBars)) {
    if(!Number.isFinite(value)||value<=0) continue;
    const pause=symmetricPause(0,0);
    if(axis.startsWith("long.")) pause.long[axis.slice(5) as "win"|"loss"]=value;
    else pause.short[axis.slice(6) as "win"|"loss"]=value;
    variants.push(variant("fixed",FIXED_TRAIL,1,false,pause));
  }
  variants.push(variant("fixed",FIXED_TRAIL,1,true));
  return variants;
}
export const REAL_VARIANTS: readonly Variant[] = realVariantsForGrid();

export const DEFAULT_STAGES: readonly StageGate[] = [
  { name: "Base", minPf: 1.05, maxDrawdown: 0.04, minSamples: 8, minZ: 2 },
  /** Main evaluates the short last-N range (10). */
  { name: "Main", minPf: 1.05, maxDrawdown: 0.04, minSamples: 8, window: 10, minZ: 2, variants: MAIN_VARIANTS },
  { name: "Real", minPf: 1.1, maxDrawdown: 0.03, minSamples: 8, window: LASTN.exec, minZ: 2, variants: REAL_VARIANTS },
];
export const DEFAULT_EXEC_STAGE: StageGate = {
  name:"Exec", minPf:1.1, maxDrawdown:.03, minSamples:12, window:LASTN.exec, minZ:2, carryVariant:true,
};

export type StageOpts = {
  hours?: number;
  preHours?: number;
  interval?: CandleInterval;
  equity?: number;
  volumeFactor?: number;
  costs?: Readonly<Record<string, number>>;
  indications?: readonly Indication[];
  stages?: readonly StageGate[];
  maxHoldBars?: number;
  topLanes?: number;
  /** Bracket families for Base: ATR-scaled ("atr", opt-in) and fixed-percent Micro/Low-Range ("micro", default). */
  ranges?: readonly ("atr" | "micro")[];
  /**
   * How a new set starts. "fresh" (default): from new, with the parent's active-valid open positions and
   * later active entries only. "evals": seeded only with entries opened while the parent was valid.
   */
  seed?: "fresh" | "evals";
  /** Replace the Base bracket grid entirely (ranges is then ignored). */
  brackets?: readonly BaseBracket[];
  /** Cross TP and SL multipliers for each fixed-percent range. ATR ranges have their own grid. */
  percentGrid?: PercentBracketGrid;
  /** "split" gives every direction its own lanes; "both" lets one lane trade either direction. */
  directions?: "split" | "both";
  /** Skip entries whose target distance is below this multiple of the round-trip cost. Default 3 (walk-forward optimum). */
  minTpCost?: number;
  /** Pause applied to Base lanes (per direction). */
  basePause?: DirectionalPause;
  /** Limit execution candidates while continuing to evaluate their shadow lanes. */
  executionFilter?: (indication: Indication, coordination: Coordination, management?: Management) => boolean;
  fastBrackets?: boolean;
  rangePfFloors?: RangePfFloors;
  bracketPfFloors?: RangePfFloors;
  lastWindows?: readonly LastWindow[];
  /** Grouped batch replay releases independent indication trees before starting the next one. */
  batchByIndication?: boolean;
  batchBrackets?: number;
  auditMarket?: (symbol:string,completed:number) => void;
  /** Disable retained report tapes for ongoing paper sessions. */
  retainReport?: boolean;
  portfolio?: { maxPositions: number; hedge: boolean };
  auditIntent?: (row: StageEntryIntent) => void;
  auditClose?: (row: StageAuditClose) => void;
  auditBook?: (row: Omit<StageAuditClose, "stage">) => void;
  /** Called on every lane close; for audits and tests. */
  trace?: (row: { lane: string; stage: number; key: string; active: boolean; pnl: number; bar: number; valid: boolean }) => void;
};

export type StageEntryIntent = {
  symbol: string;
  lane: string;
  indication: Indication;
  t: number;
  side: Side;
  entry: number;
  target: number;
  stop: number;
  qty: number;
  maxHoldBars: number;
  coordination: Coordination;
  trail: TrailRules;
  pf: number;
  roundTripCost?: number;
  plan?: ScalePlan;
};

type PortfolioRelation = { symbol: string; indication: string };
type PortfolioEntry = PortfolioRelation & Pick<StageEntryIntent, "pf" | "lane">;

export function selectStageEntries<T extends PortfolioEntry>(
  intents: readonly T[], held: readonly PortfolioRelation[],
  policy: { maxPositions: number; hedge: boolean },
): T[] {
  const key = (entry: PortfolioRelation) =>
    policy.hedge ? `${entry.symbol}|${entry.indication}` : entry.symbol;
  const occupied = new Set(held.map(key));
  const result: T[] = [];
  for (const candidate of [...intents].sort((a, b) => b.pf - a.pf || a.lane.localeCompare(b.lane))) {
    if (held.length + result.length >= policy.maxPositions) break;
    const relation = key(candidate);
    if (occupied.has(relation)) continue;
    occupied.add(relation);
    result.push(candidate);
  }
  return result;
}

export type StageAuditClose = {
  symbol: string; stage: number; lane: string; indication: Indication; range: string; bracket: string;
  direction: string; t: number; pnl: number; reason: string;
};

type Bracket = { side: Side; price: number; tpDist: number; slDist: number; hold: number; key: string };

type Tags = { indication: Indication; range: string; bracket: string; direction: string };

type Leg = {
  side: Side;
  entry: number;
  tp: number;
  sl: number;
  qty: number;
  plan?: ScalePlan;
  hold: number;
  maxHold: number;
  favorable: number;
  active: boolean;
  score: number;
  key: string;
  b: Bracket;
  i: number;
};

type Lane = {
  stage: number;
  parent: Lane | null;
  variant: Variant;
  label: string;
  tags: Tags;
  lastWindow: LastWindow;
  ring: Float64Array;
  len: number;
  head: number;
  legs: Leg[];
  children: Lane[] | null;
  valid: boolean;
  busy: boolean;
  everValid: boolean;
  pf: number;
  dd: number;
  net: number;
  entriesIn: number;
  costRejected: number;
  closes: number;
  pauseLong: number;
  pauseShort: number;
  lifeGp: number;
  lifeGl: number;
  /** Recent entries opened while the lane was valid; only these may seed the next stage. */
  recent: { b: Bracket; i: number }[];
};

type Close = { bar: number; pnl: number };
type Agg = { n: number; wins: number; gp: number; gl: number; net: number };
type GateOutcome = "qualified" | "samples" | "net" | "windowPf" | "lifetimePf" | "drawdown" | "recentNet" | "confidence" | "lastSign";
type GateCounts = Record<GateOutcome, number>;
const newGateCounts = (): GateCounts => ({
  qualified: 0, samples: 0, net: 0, windowPf: 0, lifetimePf: 0, drawdown: 0, recentNet: 0, confidence: 0, lastSign: 0,
});
type StageAcc = {
  lanes: number;
  everValid: number;
  validEnd: number;
  entries: number;
  closes: Map<number,Agg>;
  scoreSum: number;
  variants: Map<string, Agg & { lanes: number; valid: number; axisEntries: number; blockAdds: number; minSamples: number }>;
  brackets: Map<string, BracketSummary>;
  indications: Map<string, BracketSummary>;
  lastWindows: Map<string, BracketSummary>;
  qualification: { prehistory: GateCounts; evaluation: GateCounts };
};

type BracketSummary = { lanes: number; everValid: number; validAtEnd: number; entriesReceived: number;
  closedSamples: number; costRejected: number; active: Agg };

export type Rollup = { trades: number; wins: number; net: number; pf: number; grossProfit: number; grossLoss: number };
export type StageSummary = {
  stage: string;
  lanes: number;
  everValid: number;
  validAtEnd: number;
  entriesReceived: number;
  activeCloses: number;
  /** One outcome per closed shadow evaluation, in the order the stage applies its checks. */
  qualification: StageAcc["qualification"];
  /** Mean PF (capped at 3) the lane showed when each active entry opened; compare with the realized pf. */
  pfAtEntry: number;
  grossProfit: number;
  grossLoss: number;
  net: number;
  pf: number;
  drawdown: number;
  variants: Record<string, Rollup & { lanes: number; validAtEnd: number; axisEntries: number; blockAdds: number; minSamples: number }>;
  indications: Record<string, Pick<BracketSummary, "lanes" | "everValid" | "validAtEnd" | "entriesReceived" | "closedSamples" | "costRejected"> & { active: Rollup }>;
  brackets: Record<string, Pick<BracketSummary, "lanes" | "everValid" | "validAtEnd" | "entriesReceived" | "closedSamples" | "costRejected"> & { active: Rollup }>;
  lastWindows: StageSummary["brackets"];
  top: { lane: string; pf: number; net: number; drawdown: number; closes: number }[];
};

export type StageReport = {
  interval: CandleInterval;
  hours: number;
  preHours: number;
  symbols: string[];
  bracketConfigs: readonly (BaseBracket & { id: string })[];
  stages: StageSummary[];
  /** Final-stage entries that passed the last-25 gate, one lane selected at entry. */
  book: Rollup & { drawdown: number };
  bookBySymbol: Record<string, { trades: number; net: number }>;
  /** The book split by Base indication, bracket, direction and the variant chosen at each later stage. */
  bookBreakdown: Record<string, Record<string, Rollup>>;
  execution: { window: number; insufficient: number; belowPf: number; passed: number; selected: number; portfolioRejected: number };
  gates: (Pick<StageGate, "name" | "minPf" | "maxDrawdown" | "minSamples" | "window" | "autoPfPenalty" | "autoPfSamples" | "autoPfRecalcSamples"> & { recent: number; inherit: number; minZ: number })[];
  ms: number;
};

const newAgg = (): Agg => ({ n: 0, wins: 0, gp: 0, gl: 0, net: 0 });
function add(a: Agg, pnl: number) {
  a.n++;
  a.net += pnl;
  if (pnl > 0) { a.gp += pnl; a.wins++; } else a.gl -= pnl;
}
const aggPf = (a: Agg) => (a.gl < 1e-12 ? (a.gp > 1e-12 ? 4 : 0) : a.gp / a.gl);
const rollup = (a: Agg): Rollup => ({
  trades: a.n, wins: a.wins, net: a.net, pf: aggPf(a), grossProfit: a.gp, grossLoss: a.gl,
});

function rollEvents(events:ReadonlyMap<number,Agg>) {
  const gross = newAgg();
  let peak = 0, drawdown = 0;
  for (const [,event] of [...events].sort(([a],[b])=>a-b)) {
    gross.n+=event.n;
    gross.wins+=event.wins;
    gross.gp+=event.gp;
    gross.gl+=event.gl;
    gross.net+=event.net;
    peak=Math.max(peak,gross.net);
    drawdown=Math.max(drawdown,peak-gross.net);
  }
  return { ...rollup(gross), drawdown };
}

function eventAt(events:Map<number,Agg>,bar:number) {
  const found=events.get(bar);
  if(found) return found;
  const event=newAgg();
  events.set(bar,event);
  return event;
}

function roll(rows: readonly Close[]) {
  const events=new Map<number,Agg>();
  for(const row of rows) add(eventAt(events,row.bar),row.pnl);
  return rollEvents(events);
}

function newLane(stage: number, parent: Lane | null, v: Variant, label: string, window: number, tags: Tags, lastWindow:LastWindow): Lane {
  return {
    stage, parent, variant: v, label, tags, lastWindow, ring: new Float64Array(window), len: 0, head: 0, legs: [],
    children: null, valid: false, busy: false, everValid: false, pf: 0, dd: 0, net: 0, entriesIn: 0, costRejected: 0, closes: 0,
    pauseLong: -1, pauseShort: -1, lifeGp: 0, lifeGl: 0, recent: [],
  };
}

function pushResult(lane: Lane, pnl: number) {
  const size = lane.ring.length;
  lane.ring[lane.head] = pnl;
  lane.head = (lane.head + 1) % size;
  if (lane.len < size) lane.len++;
  lane.closes++;
  if (pnl > 0) lane.lifeGp += pnl; else lane.lifeGl -= pnl;
}

const PF_CAP = 3;

export function stagedPfFloor(baseFloor:number,samples:number,policy:{penalty?:number;priorSamples?:number;recalcEvery?:number}={}) {
  const penalty=policy.penalty??0;
  const priorSamples=Math.max(1,policy.priorSamples??1);
  const recalcEvery=Math.max(1,policy.recalcEvery??1);
  const support=Math.max(priorSamples,Math.floor(Math.max(0,samples)/recalcEvery)*recalcEvery);
  return baseFloor+penalty*Math.sqrt(priorSamples/support);
}

type GateRules = Pick<StageGate, "name" | "minPf" | "maxDrawdown" | "minSamples" | "autoPfPenalty" | "autoPfSamples" | "autoPfRecalcSamples"> & { window: number } & { recent: number; inherit: number; minZ: number };

/**
 * Re-evaluates a lane after each close (O(N); closes are rare compared with bars). A lane is valid only when
 * all of these hold: enough samples, positive net, lifetime PF and last-N PF at or above the floor, drawdown
 * within the cap, and the most recent results not losing. The floor is lifted to the parent's PF.
 */
function gate(lane: Lane, g: GateRules, unit: number, bracketFloor: number): GateOutcome {
  const { ring } = lane;
  const len = Math.min(lane.len, g.window);
  const minSamples=Math.max(g.minSamples,g.name==="Real"?(lane.variant.minSamples??1):1);
  if (len < minSamples) {
    lane.pf = 0;
    lane.net = 0;
    lane.dd = 0;
    return "samples";
  }
  const size = ring.length;
  const recentFrom = len - Math.min(g.recent, len);
  let at = (lane.head - len + size) % size;
  let gp = 0, gl = 0, net = 0, peak = 0, dd = 0, rgp = 0, rgl = 0;
  for (let k = 0; k < len; k++) {
    const pnl = ring[at]!;
    at = at + 1 === size ? 0 : at + 1;
    net += pnl;
    if (pnl > 0) gp += pnl; else gl -= pnl;
    if (k >= recentFrom) { if (pnl > 0) rgp += pnl; else rgl -= pnl; }
    if (net > peak) peak = net;
    if (peak - net > dd) dd = peak - net;
  }
  const pf = gl < 1e-12 ? (gp > 1e-12 ? 4 : 0) : gp / gl;
  lane.pf = pf;
  lane.net = net;
  lane.dd = dd / unit;
  const policy = {penalty:g.autoPfPenalty,priorSamples:g.autoPfSamples,recalcEvery:g.autoPfRecalcSamples};
  const sampleFloor = g.autoPfPenalty ? stagedPfFloor(bracketFloor,len,policy) : bracketFloor;
  const floor = Math.max(sampleFloor, g.inherit > 0 && lane.parent ? Math.min(PF_CAP, lane.parent.pf) * g.inherit : 0);
  const lifePf = lane.lifeGl < 1e-12 ? (lane.lifeGp > 1e-12 ? 4 : 0) : lane.lifeGp / lane.lifeGl;
  const lifeFloor = !g.autoPfPenalty || lane.closes === len
    ? sampleFloor : stagedPfFloor(bracketFloor,lane.closes,policy);
  const recentOk = rgp - rgl > 0 && (rgl < 1e-12 || rgp / rgl >= 1);
  if (!(net > 0)) return "net";
  if (!(pf >= floor)) return "windowPf";
  if (!(lifePf >= lifeFloor)) return "lifetimePf";
  if (!(lane.dd <= g.maxDrawdown)) return "drawdown";
  if (!recentOk) return "recentNet";
  if (g.minZ > 0) {
    const mean = net / len;
    let ss = 0;
    let q = (lane.head - len + size) % size;
    for (let k = 0; k < len; k++) {
      const d = ring[q]! - mean;
      ss += d * d;
      q = q + 1 === size ? 0 : q + 1;
    }
    const se = Math.sqrt(ss / Math.max(1, len - 1) / len);
    if (!(se > 0 ? mean / se >= g.minZ : mean > 0)) return "confidence";
  }
  const {samples,sign}=lane.lastWindow;
  if (samples===0) return "qualified";
  if (lane.len<samples) return "samples";
  let sum=0;
  for(let i=1;i<=samples;i++) sum+=ring[(lane.head-i+size)%size]!;
  const average=sum/samples;
  return (sign==="positive" ? average>1e-12 : average< -1e-12) ? "qualified" : "lastSign";
}

/** Fixed-percent brackets with minute holds. Sub-cost Tick/Scalp targets are excluded from the defaults. */
export const MICRO_RANGES = [
  { range: "Micro", tpPct: 0.0036, slPct: 0.0036, holdMin: 2 },
  { range: "Low-Range", tpPct: 0.004, slPct: 0.004, holdMin: 24 },
] as const;

export type AtrBracket = { range: string; tpAtr: number; slOfTp: number };
export type PctBracket = { range: string; tpPct: number; slPct: number; holdMin: number };
export type BaseBracket = AtrBracket | PctBracket;
export type PercentBracketGrid = { tp: readonly number[]; sl: readonly number[] };
export const DEFAULT_PERCENT_GRID: PercentBracketGrid = { tp: [1, 1.25], sl: [0.8, 1] };
export const FAST_RANGES: readonly PctBracket[] = [
  {range:"Sprint 36bp",tpPct:.0036,slPct:.0036,holdMin:2},
  {range:"Sprint 38bp",tpPct:.0038,slPct:.0038,holdMin:2},
  {range:"Sprint 42bp",tpPct:.0042,slPct:.0042,holdMin:3},
  {range:"Quick 52bp",tpPct:.0052,slPct:.0052,holdMin:5},
];
const isPct = (b: BaseBracket): b is PctBracket => "tpPct" in b;

function bracketConfigs(brackets: readonly BaseBracket[], grid?: PercentBracketGrid) {
  if (grid && [grid.tp, grid.sl].some(values => !values.length || values.some(n => !Number.isFinite(n) || n <= 0)))
    throw new Error("TP and SL grids need finite positive multipliers.");
  const configs = new Map<string, BaseBracket & { id: string }>();
  for (const original of brackets) {
    const expanded = isPct(original) && grid
      ? grid.tp.flatMap(tp => grid.sl.map(sl => ({ ...original, tpPct: original.tpPct * tp, slPct: original.slPct * sl })))
      : [original];
    for (const b of expanded) {
      if (typeof b.range !== "string" || !b.range.trim() || /\|| > /.test(b.range))
        throw new Error("Choose a nonempty bracket range without lane delimiters.");
      const values = isPct(b) ? [b.tpPct, b.slPct, b.holdMin] : [b.tpAtr, b.slOfTp];
      if (values.some(n => !Number.isFinite(n) || n <= 0) || (isPct(b) && (b.tpPct >= 1 || b.slPct >= 1)))
        throw new Error(`Invalid TP, SL or hold for ${b.range}.`);
      const id = isPct(b)
        ? `${b.range} [TP ${Number((b.tpPct * 100).toPrecision(14))}%, SL ${Number((b.slPct * 100).toPrecision(14))}%, ${b.holdMin}m]`
        : `${b.range} [TP ${b.tpAtr} ATR, SL ${b.slOfTp}×TP]`;
      configs.set(id, { ...b, id });
    }
  }
  return [...configs.values()];
}

export function stageBaseConfigs(
  interval: CandleInterval,
  indications: readonly Indication[] = INDICATIONS,
  ranges: readonly ("atr" | "micro")[] = ["micro"],
  custom?: readonly BaseBracket[],
  percentGrid?: PercentBracketGrid,
  fastBrackets = false,
) {
  const research = new Set<string>(RESEARCH_INDICATIONS);
  const brackets: BaseBracket[] = custom ? [...custom] : [];
  if (!custom && ranges.includes("atr")) {
    for (const tpAtr of SHORT_TP)
      for (const slOfTp of SHORT_SL)
        if (tpAtr + 1e-12 >= LIVE_SHORT.minTp && slOfTp + 1e-12 >= LIVE_SHORT.minSlOfTp && tpAtr <= LIVE_SHORT.maxTp + 1e-12)
          brackets.push({ range: `short tp${tpAtr.toFixed(2)} sl${slOfTp.toFixed(2)}`, tpAtr, slOfTp });
    for (const tpAtr of WIDE_TP_ATR)
      for (const slOfTp of WIDE_SL_OF_TP)
        brackets.push({ range: `wide tp${tpAtr.toFixed(2)} sl${slOfTp.toFixed(2)}`, tpAtr, slOfTp });
  }
  if (!custom && ranges.includes("micro")) {
    brackets.push(...MICRO_RANGES);
  }
  const configured = [
    ...bracketConfigs(brackets, percentGrid),
    ...(!custom && ranges.includes("micro") && fastBrackets && interval==="1m" ? bracketConfigs(FAST_RANGES) : []),
  ];
  return indications
    .filter((indication) => !research.has(indication) || interval === "1m")
    .map((indication) => ({ indication, brackets: configured }));
}

const rangeFamily = (range: string) => (/^(short|wide) /.test(range) ? range.split(" ")[0]! : range);

type Prepared = { slice: Bar[]; series: ReturnType<typeof buildSeries>; signals: Map<string, Int8Array> };
const preparedCache = new WeakMap<readonly Bar[], Map<string, Prepared>>();

function prepare(bars: readonly Bar[], n: number, indications: readonly Indication[]) {
  let byKey = preparedCache.get(bars);
  if (!byKey) preparedCache.set(bars, (byKey = new Map()));
  const id = `${bars.length}|${n}|${bars.at(-1)?.t ?? 0}`;
  let hit = byKey.get(id);
  if (!hit) {
    const slice = bars.slice(-n);
    byKey.set(id, (hit = { slice, series: buildSeries(slice), signals: new Map() }));
  }
  for (const indication of indications)
    if (!hit.signals.has(indication))
      hit.signals.set(indication, Int8Array.from({ length: hit.slice.length }, (_, i) => signalAt(indication, hit.slice, hit.series, i)));
  return hit;
}

export function runStages(
  books: readonly { symbol: string; bars: Bar[] }[],
  opts: StageOpts = {},
): StageReport {
  const interval=opts.interval??"15m";
  const step=CANDLE_INTERVALS[interval];
  const hours=opts.hours??24;
  const requestedPreLength=((opts.preHours??DEFAULT_PREHISTORY_HOURS)*HOUR_MS)/step;
  const liveLength=(hours*HOUR_MS)/step;
  const available=books.map(book=>book.bars.length-REPLAY_WARMUP_BARS-liveLength)
    .filter(length=>length>=1);
  const maxPreLength=available.length?Math.min(...available):1;
  const preLength=opts.preHours===undefined?Math.max(1,Math.min(requestedPreLength,maxPreLength)):requestedPreLength;
  const session=createStagedSession({...opts,interval,hours,preHours:preLength*step/HOUR_MS});
  for (const { symbol, bars } of books) {
    if (bars.length < session.requiredBars) continue;
    session.replayMarket(symbol,bars.slice(-session.requiredBars));
  }
  return session.report();
}

/** Advance each market with closed candles. Appending a batch and advancing its candles one at a time
 * have identical stage decisions. Start each market with warmup, then the configured prehistory. */
export function createStagedSession(opts: StageOpts = {}) {
  const began = performance.now();
  const interval = opts.interval ?? "15m";
  const step = CANDLE_INTERVALS[interval];
  const hours = opts.hours ?? 24;
  const preHours = opts.preHours ?? 72;
  const liveLen = (hours * HOUR_MS) / step;
  const preLen = (preHours * HOUR_MS) / step;
  if (!Number.isInteger(liveLen) || !Number.isInteger(preLen) || liveLen < 1 || preLen < 1)
    throw new Error("Hours must align with the candle interval.");
  const stages = opts.stages ?? DEFAULT_STAGES;
  if (!stages.length) throw new Error("At least one stage is required.");
  stages.forEach((s, k) => {
    if (k > 0 && !s.carryVariant && !s.variants?.length) throw new Error(`Stage ${s.name} needs variants.`);
    if (s.carryVariant && (k===0 || s.variants!==undefined)) throw new Error(`Stage ${s.name} needs one parent-variant policy.`);
    if (!(s.minPf > 1)) throw new Error(`Stage ${s.name} needs a minimum PF above 1.`);
    if (!(s.minSamples >= 1)) throw new Error(`Stage ${s.name} needs at least one sample.`);
    const window = Math.max(1, s.name === "Real" || s.name === "Exec"
      ? Math.min(LASTN.exec, s.window ?? LASTN.eval) : s.window ?? LASTN.eval);
    if ((s.name === "Real" || s.name === "Exec") &&
        (s.minSamples > window || s.variants?.some(variant => (variant.minSamples ?? 1) > window)))
      throw new Error(`Stage ${s.name} minimum samples cannot exceed its ${window}-result evaluation window.`);
  });
  const windowsByStage=stages.map(stage=>{
    const windows=stage.lastWindows ?? opts.lastWindows ?? DEFAULT_LAST_WINDOWS.slice(0,1);
    if (!windows.length || windows.some(window=>!DEFAULT_LAST_WINDOWS.some(allowed=>
      allowed.samples===window?.samples && allowed.sign===window.sign)) || new Set(windows.map(lastWindowKey)).size!==windows.length)
      throw new Error("Last windows must be distinct: neutral 0 or positive/negative 1 through 5.");
    return windows;
  });
  const lastSuffix=(window:LastWindow,stage:number)=> windowsByStage[stage]!.length===1 && window.samples===0
    ? "" : `|last=${lastWindowKey(window)}`;
  const seed = opts.seed ?? "fresh";
  const last = stages.length - 1;
  const batchBrackets=opts.batchBrackets ?? 8;
  if (!Number.isSafeInteger(batchBrackets) || batchBrackets<1)
    throw new Error("Bracket batch size must be a positive integer.");
  const gates = stages.map((s) => ({
    name:s.name,minPf: s.minPf, maxDrawdown: s.maxDrawdown, minSamples: s.minSamples,
    autoPfPenalty:s.autoPfPenalty,autoPfSamples:s.autoPfSamples,autoPfRecalcSamples:s.autoPfRecalcSamples,
    window: Math.max(1, s.name === "Real" || s.name === "Exec"
      ? Math.min(LASTN.exec, s.window ?? LASTN.eval) : s.window ?? LASTN.eval),
    recent: Math.max(1, Math.min(s.recent ?? LASTN.disable, s.window ?? LASTN.eval)), inherit: s.inherit ?? 0, minZ: s.minZ ?? 0,
  }));
  const notional = positionNotional(opts.equity ?? 10_000) * (opts.volumeFactor ?? 1);
  const atrHold = opts.maxHoldBars ?? (step <= 15 * 60_000
    ? Math.ceil((defaultForInterval(interval).microHoldMinutes * 60_000) / step)
    : MAX_HOLD);
  const configs = stageBaseConfigs(interval, opts.indications, opts.ranges, opts.brackets, opts.percentGrid, opts.fastBrackets);
  validatePfFloors(opts.rangePfFloors);
  validatePfFloors(opts.bracketPfFloors);
  const configuredBrackets = configs[0]?.brackets ?? [];
  const floorsByStage=gates.map(gate=>new Map(configuredBrackets.map(bracket=>[bracket.id,
    configuredPfFloor(gate.minPf,rangeFamily(bracket.range),bracket.id,opts.rangePfFloors,opts.bracketPfFloors)])));
  const bracketFloor=(lane:Lane)=>floorsByStage[lane.stage]!.get(lane.tags.bracket)!;
  const rangeCounts = new Map<string, number>();
  for (const bracket of configuredBrackets) rangeCounts.set(bracket.range, (rangeCounts.get(bracket.range) ?? 0) + 1);
  const minTpCost = opts.minTpCost ?? 3;
  const split = (opts.directions ?? "split") === "split";
  if (opts.portfolio && (!Number.isInteger(opts.portfolio.maxPositions) || opts.portfolio.maxPositions < 1))
    throw new Error("Stage portfolio capacity must be a positive integer.");
  const baseVariant: Variant = opts.basePause ? { ...BASE_VARIANT, pause: opts.basePause } : BASE_VARIANT;
  const acc: StageAcc[] = stages.map(() => ({ lanes: 0, everValid: 0, validEnd: 0, entries: 0, closes: new Map(), scoreSum: 0,
    variants: new Map(), brackets: new Map(), indications:new Map(),lastWindows:new Map(),
    qualification: { prehistory: newGateCounts(), evaluation: newGateCounts() } }));
  type BookRow = Close & { symbol:string; tags:Tags; path:{stage:number;variant:string;window:string}[];
    t:number;reason:string;intent:StageEntryIntent;score:number };
  const bookRows = new Map<string,BookRow>();
  const preferEntry = (pf:number,score:number,label:string,priorPf:number,priorScore:number,priorLabel:string) =>
    pf>priorPf || (pf===priorPf && (score>priorScore || (score===priorScore && label<priorLabel)));
  const execution = { window: LASTN.exec, insufficient: 0, belowPf: 0, passed: 0, selected: 0, portfolioRejected: 0 };
  const tops = stages.map(() => [] as StageSummary["top"]);
  const topLanes = opts.topLanes ?? 5;
  const symbols: string[] = [];
  const need = REPLAY_WARMUP_BARS + preLen + liveLen;
  const variantAgg = (stage: number, variant:Variant) => {
    let row = acc[stage]!.variants.get(variant.key);
    if (!row) acc[stage]!.variants.set(variant.key, (row = { ...newAgg(), lanes: 0, valid: 0, axisEntries:0, blockAdds:0,
      minSamples:Math.max(gates[stage]!.minSamples,variant.minSamples??1) }));
    return row;
  };
  const scopedAgg = (groups:Map<string,BracketSummary>, key:string) => {
    let row = groups.get(key);
    if (!row) groups.set(key, (row = { lanes: 0, everValid: 0, validAtEnd: 0, entriesReceived: 0,
      closedSamples: 0, costRejected: 0, active: newAgg() }));
    return row;
  };

  const markets = new Map<string, ReturnType<typeof createMarket>>();
  const settledSymbols = new Set<string>();
  const liveFrom = REPLAY_WARMUP_BARS + preLen;
  const indications = configs.map((c) => c.indication);

  function createMarket(symbol: string, marketConfigs = configs) {
    const laneStats = stages.map(() => [] as Lane[]);
    let slice: Bar[] = [];
    let atr: number[] = [];
    let signals = new Map<string, Int8Array>();
    let cursor = REPLAY_WARMUP_BARS;
    let pendingTime: number | undefined;
    const cost = opts.costs?.[symbol] ?? POSITION_RT_COST_PCT;
    let busy: Lane[][] = stages.map(() => []);
    const selected = new Map<string, { lane: Lane; leg: Leg; pf: number }>();

    const touch = (lane: Lane) => {
      if (!lane.busy) { lane.busy = true; busy[lane.stage]!.push(lane); }
    };

    const open = (lane: Lane, b: Bracket, t: number, seeded = false, eligiblePath = true) => {
      if (t < (b.side > 0 ? lane.pauseLong : lane.pauseShort)) return;
      const v = lane.variant;
      const planned = v.throttle
        ? notional * sizeAfterLosses(
            lane.len > 1 ? lane.ring[(lane.head - 2 + lane.ring.length) % lane.ring.length] : undefined,
            lane.len > 0 ? lane.ring[(lane.head - 1 + lane.ring.length) % lane.ring.length] : undefined,
          )
        : notional;
      const tp = b.price + b.side * b.tpDist;
      const sl = b.price - b.side * b.slDist;
      if (!(tp > 0 && sl > 0)) return;
      const active = !seeded && eligiblePath && lane.valid;
      const recent = (offset: number) => lane.ring[(lane.head-1-offset+lane.ring.length)%lane.ring.length]!;
      const management=v.management;
      const axis=management && management.axisRatio>0 && active && recent(0)>0 && recent(1)>0 &&
        (lastExecutionPf(lane.len,recent) ?? 0)>=Math.max(1.5,bracketFloor(lane)) ? management.axisRatio : 0;
      const relate=management?.relateRatio && active && lane.parent?.valid && lane.parent.pf>=1.25 &&
        (lastExecutionPf(lane.len,recent) ?? 0)>=Math.max(1.25,bracketFloor(lane)) ? management.relateRatio : 0;
      const factor=1+Math.max(axis,relate);
      const maxQty = management ? Math.min(planned*factor/b.price,
        planned*MODEL_STOP_RISK / (b.slDist + (b.price-b.side*b.slDist/2)*cost))
        : stopCappedQty(planned, b.price, b.slDist, cost, v.throttle ? b.side : 0);
      const block=management?.block;
      const dca=management?.dca;
      const qty=maxQty*(management ? managementShares(management).seed : 1);
      const plan: ScalePlan | undefined = block || dca ? {
        entry:b.price,target:tp,stop:sl,seedQty:qty,maxQty,riskBudget:planned*MODEL_STOP_RISK,
        notionalBudget:planned*factor,blockSteps:block?.count ?? 0,blockFilled:0,
        blockStepRatio:block ? (block.mode==="shared" ? block.ratio/block.count : block.ratio) : 0,
        blockTargetShare:block?.targetShare ?? 0,dcaSteps:dca?.count ?? 0,dcaFilled:0,dcaRatio:dca?.ratio ?? 0,dcaStopShare:dca?.stopShare ?? 0,
      } : undefined;
      if (axis && t>=liveFrom && opts.retainReport!==false) variantAgg(lane.stage,v).axisEntries++;
      lane.entriesIn++;
      if (seed === "evals" && active && lane.stage < last) {
        if (lane.recent.length >= gates[lane.stage]!.window) lane.recent.shift();
        lane.recent.push({ b, i: t });
      }
      const leg: Leg = {
        side: b.side, entry: b.price, tp, sl,
        qty, plan,
        hold: 0, maxHold: Math.max(1, Math.ceil(b.hold * v.holdMul)), favorable: b.price,
        active, score: lane.pf, key: b.key, b, i: t,
      };
      lane.legs.push(leg);
      if (active && lane.stage === last && t >= liveFrom &&
        (opts.executionFilter?.(lane.tags.indication, lane.variant.coordination,management) ?? true)) {
        const rule = gates[last]!;
        const floor = Math.max(bracketFloor(lane),
          rule.inherit > 0 && lane.parent ? Math.min(PF_CAP, lane.parent.pf) * rule.inherit : 0);
        const pf = lastExecutionPf(lane.len,
          (offset) => lane.ring[(lane.head - 1 - offset + lane.ring.length) % lane.ring.length]!);
        if (pf === undefined) execution.insufficient++;
        else if (pf <= 1 || pf < floor) execution.belowPf++;
        else {
          execution.passed++;
          const prior = selected.get(leg.key);
          if (!prior || preferEntry(pf,leg.score,lane.label,prior.pf,prior.leg.score,prior.lane.label))
            selected.set(leg.key, { lane, leg, pf });
        }
      }
      touch(lane);
      if (active && lane.children)
        for (const child of lane.children) open(child, b, t);
    };

    // Stage 0 lanes grouped by indication so a bar only visits lanes with a live signal.
    const base = marketConfigs.map(({ indication, brackets }) => {
      const dirs: (Side | 0)[] = split ? [1, -1] : [0];
      const long: { lanes: Lane[]; bracket: BaseBracket }[] = [];
      const short: { lanes: Lane[]; bracket: BaseBracket }[] = [];
      for (const bracket of brackets) for (const dir of dirs) {
        const tags: Tags = {
          indication, range: rangeFamily(bracket.range), bracket: bracket.id, direction: dir > 0 ? "long" : dir < 0 ? "short" : "both",
        };
        const label = opts.brackets || rangeCounts.get(bracket.range) !== 1 ? bracket.id : bracket.range;
        const lanes=windowsByStage[0]!.map(window=>newLane(0,null,baseVariant,
          `${symbol}|${indication}|${label}${lastSuffix(window,0)}|${tags.direction}`,
          Math.max(gates[0]!.window,last===0 ? LASTN.exec : 0,window.samples),tags,window));
        const row = { lanes, bracket };
        if (dir >= 0) long.push(row);
        if (dir <= 0) short.push(row);
        laneStats[0]!.push(...lanes);
        acc[0]!.lanes+=lanes.length;
      }
      return { indication, long, short };
    });

    // Replays `entries` through `kids` (a new set) from the first entry up to bar `upto`, running only the
    // new set and its descendants, so the set starts with the same last-N evals that validated its parent.
    const replay = (kids: Lane[], entries: { b: Bracket; i: number }[], upto: number) => {
      const outer = busy;
      busy = stages.map(() => []);
      let e = 0;
      const from = kids[0]!.stage;
      if (entries.length) {
        for (let b = entries[0]!.i; b <= upto; b++) {
          while (e < entries.length && entries[e]!.i === b) {
            for (const kid of kids) open(kid, entries[e]!.b, b, true);
            e++;
          }
          stepBar(b, from, false);
        }
      }
      for (let s = from; s < busy.length; s++) for (const lane of busy[s]!) outer[s]!.push(lane);
      busy = outer;
      // Entries opened on the current bar join live; the set's own bar step follows in the main loop.
      for (; e < entries.length; e++) for (const kid of kids) open(kid, entries[e]!.b, entries[e]!.i, true);
    };

    const spawn = (lane: Lane, t: number) => {
      const next = stages[lane.stage + 1]!;
      const kids = (next.carryVariant ? [lane.variant] : next.variants!).flatMap((v) => {
        const childVariant = !next.carryVariant && v.inheritProtection
          ? { ...v, key: `inherit ${lane.variant.coordination} | ${v.key}`,
              coordination: lane.variant.coordination, trail: lane.variant.trail }
          : v;
        return windowsByStage[lane.stage+1]!.map(window=>newLane(lane.stage + 1, lane, childVariant,
          `${lane.label} > ${next.name}:${childVariant.key}${lastSuffix(window,lane.stage+1)}`,
          Math.max(gates[lane.stage + 1]!.window, lane.stage + 1 === last || v.management ? LASTN.exec : 0,window.samples), lane.tags,window));
      });
      lane.children = kids;
      acc[lane.stage + 1]!.lanes += kids.length;
      for (const kid of kids) laneStats[lane.stage + 1]!.push(kid);
      // Fresh set: no prior evals. It takes the lane's open positions that were opened while the lane was
      // valid (fast-forwarded to now), then every later active entry, and evaluates from new.
      // seed "evals" instead starts the set from the lane's last-N evals.
      const entries = seed === "evals"
        ? lane.recent.slice()
        : lane.legs.filter((leg) => leg.active).map((leg) => ({ b: leg.b, i: leg.i })).sort((x, y) => x.i - y.i);
      replay(kids, entries, t - 1);
    };

    function intentFor({ lane, leg, pf }: { lane: Lane; leg: Leg; pf: number }, t: number): StageEntryIntent {
      return { symbol, lane: lane.label, indication: lane.tags.indication,
        t, side: leg.side, entry: leg.b.price, target: leg.tp, stop: leg.b.price-leg.side*leg.b.slDist, qty: leg.plan?.seedQty ?? leg.qty,
        maxHoldBars: leg.maxHold, coordination: lane.variant.coordination, trail: lane.variant.trail, pf, roundTripCost:cost,
        ...(leg.plan ? {plan:{...leg.plan,blockFilled:0,dcaFilled:0}} : {}) };
    }

    const settle = (lane: Lane, leg: Leg, exit: number, t: number, reason: string) => {
      const pnl = closePnl(leg.side, leg.entry, exit, leg.qty, cost);
      pushResult(lane, pnl);
      const pause = lane.variant.pause;
      if (pause) {
        const rule = leg.side > 0 ? pause.long : pause.short;
        const bars = pnl > 0 ? rule.win : pnl < 0 ? rule.loss : 0;
        if (bars > 0) {
          if (leg.side > 0) lane.pauseLong = t + 1 + bars; else lane.pauseShort = t + 1 + bars;
        }
      }
      const was = lane.valid;
      const outcome = gate(lane, gates[lane.stage]!, notional,bracketFloor(lane));
      lane.valid = outcome==="qualified";
      if (opts.retainReport !== false) acc[lane.stage]!.qualification[t<liveFrom ? "prehistory" : "evaluation"][outcome]++;
      if (lane.valid && !was) {
        if (!lane.everValid) { lane.everValid = true; acc[lane.stage]!.everValid++; }
        if (lane.stage < last && !lane.children) spawn(lane, t);
      }
      opts.trace?.({ lane: lane.label, stage: lane.stage, key: leg.key, active: leg.active, pnl, bar: t, valid: lane.valid });
      if (leg.active && t >= liveFrom) {
        opts.auditClose?.({ symbol, stage: lane.stage, lane: lane.label, indication: lane.tags.indication,
          range: lane.tags.range, bracket: lane.tags.bracket, direction: lane.tags.direction,
          t: slice[t]!.t, pnl, reason });
        if (opts.retainReport !== false) {
          add(eventAt(acc[lane.stage]!.closes,slice[t]!.t),pnl);
          acc[lane.stage]!.scoreSum += Math.min(leg.score, PF_CAP);
          add(variantAgg(lane.stage, lane.variant), pnl);
          add(scopedAgg(acc[lane.stage]!.brackets,lane.tags.bracket).active,pnl);
          add(scopedAgg(acc[lane.stage]!.lastWindows,lastWindowKey(lane.lastWindow)).active,pnl);
        }
        const choice = lane.stage === last ? selected.get(leg.key) : undefined;
        if (choice?.leg === leg) {
          selected.delete(leg.key);
          if (opts.retainReport !== false) {
            const path: BookRow["path"]=[];
            for(let parent:Lane|null=lane;parent;parent=parent.parent)
              path.push({stage:parent.stage,variant:parent.variant.key,window:lastWindowKey(parent.lastWindow)});
            const intent=intentFor(choice,slice[leg.i]!.t);
            const key=JSON.stringify([symbol,intent.t,leg.side]);
            const prior=bookRows.get(key);
            if (!prior || preferEntry(intent.pf,leg.score,lane.label,prior.intent.pf,prior.score,prior.intent.lane))
              bookRows.set(key,{bar:slice[t]!.t,pnl,symbol,tags:lane.tags,path,t:slice[t]!.t,reason,intent,score:leg.score});
          }
          else opts.auditBook?.({ symbol, lane: lane.label, indication:lane.tags.indication, range:lane.tags.range,
            bracket:lane.tags.bracket, direction:lane.tags.direction, t:slice[t]!.t, pnl, reason });
          execution.selected++;
        }
      }
    };

    const advance = (lane: Lane, t: number, bar: Bar, settleAll: boolean) => {
      const v = lane.variant;
      const legs = lane.legs;
      let w = 0;
      for (let k = 0; k < legs.length; k++) {
        const leg = legs[k]!;
        if (leg.plan && t>leg.i && !settleAll) {
          const add=adjustPosition(leg,bar.o,cost,true,true);
          if (add==="block" && leg.active && t>=liveFrom && opts.retainReport!==false) variantAgg(lane.stage,v).blockAdds++;
        }
        const hit = exitOnBar(leg.side, leg.tp, leg.sl, bar, ++leg.hold, leg.maxHold);
        if (hit || settleAll) {
          settle(lane, leg, hit?.exit ?? bar.c, t, hit?.reason ?? "boundary");
          continue;
        }
        if (v.coordination !== "fixed") {
          leg.favorable = leg.side > 0 ? Math.max(leg.favorable, bar.h) : Math.min(leg.favorable, bar.l);
          leg.sl = protectiveStop(v.coordination, leg.side, leg.entry, leg.tp, leg.sl, leg.favorable, cost, v.trail);
        }
        legs[w++] = leg;
      }
      legs.length = w;
    };

    function stepBar(t: number, from: number, settleAll: boolean) {
      const bar = slice[t]!;
      for (let s = from; s < stages.length; s++) {
        const list = busy[s]!;
        let w = 0;
        for (let k = 0; k < list.length; k++) {
          const lane = list[k]!;
          advance(lane, t, bar, settleAll);
          if (lane.legs.length) list[w++] = lane; else lane.busy = false;
        }
        list.length = w;
      }
    }

    function append(bars: readonly Bar[], final: boolean) {
      // Duplicate delivery is idempotent. Validate a whole batch before mutating this market.
      let lastTime = slice.at(-1)?.t;
      const previousTime = lastTime;
      const fresh: Bar[] = [];
      for (const bar of bars) {
        if (previousTime !== undefined && bar.t <= previousTime) continue;
        if (bar.closed === false || !Number.isFinite(bar.t) ||
          (lastTime !== undefined && bar.t !== lastTime + step))
          throw new Error(`Invalid or missing staged candle for ${symbol} at ${bar.t}.`);
        fresh.push(bar);
        lastTime = bar.t;
      }
      if (!fresh.length) {
        if (final) throw new Error("Finalize a staged market with its last candle batch.");
        return;
      }
      const history = slice.length ? slice.concat(fresh) : bars;
      play(prepare(history,history.length,indications),final);
    }

    function play(features:Prepared,final:boolean) {
      slice = features.slice;
      atr = features.series.atr;
      signals = features.signals;
      const end = slice.length - 1;
      for (; cursor <= end; cursor++) {
        const t = cursor;
        const bar = slice[t]!;
        if (pendingTime !== bar.t) startBar(t, bar);
        pendingTime = undefined;
        stepBar(t, 0, final && t === end);
      }
    }

    function startBar(t: number, bar: Pick<Bar, "t" | "o">) {
      // Stage 0 entries: signal on the prior closed bar, fill at this open, one leg per lane.
      for (const group of base) {
        const side = signals.get(group.indication)![t - 1] as Side | 0;
        if (!side) continue;
        const key = `${t}|${side}`;
        for (const { lanes, bracket } of side > 0 ? group.long : group.short) {
          if (lanes.every(lane=>lane.legs.length)) continue;
          let tpDist: number, slDist: number, hold: number;
          if (isPct(bracket)) {
            tpDist = bar.o * bracket.tpPct;
            slDist = bar.o * bracket.slPct;
            hold = Math.max(1, Math.ceil((bracket.holdMin * 60_000) / step));
          } else {
            tpDist = targetDistance(bracket.tpAtr, atr[t - 1] ?? 0, bar.o, cost, 0);
            slDist = tpDist * bracket.slOfTp;
            hold = atrHold;
          }
          // Compare price fractions so an exact configured boundary is not rejected by multiplication rounding.
          const targetFraction = isPct(bracket) ? bracket.tpPct : tpDist / bar.o;
          if (targetFraction + Number.EPSILON < cost * minTpCost) {
            for(const lane of lanes) if(!lane.legs.length) lane.costRejected++;
            continue;
          }
          const entry={side,price:bar.o,tpDist,slDist,hold,key};
          for(const lane of lanes) if(!lane.legs.length) open(lane,entry,t);
        }
      }
      if (opts.auditIntent && t >= liveFrom) {
        for (const side of [1, -1] as const) {
          const choice = selected.get(`${t}|${side}`);
          if (!choice) continue;
          opts.auditIntent(intentFor(choice, bar.t));
        }
      }
    }

    function openAt(t: number, price: number) {
      if (pendingTime === t) return;
      if (pendingTime !== undefined || cursor !== slice.length || cursor < REPLAY_WARMUP_BARS ||
        t !== (slice.at(-1)?.t ?? NaN) + step || !(Number.isFinite(price) && price > 0)) return;
      pendingTime = t;
      startBar(cursor, { t, o: price });
    }

    return { append, openAt, laneStats, play };

  }

  function append(symbol: string, bars: readonly Bar[], options?: { final?: boolean }) {
    if (reported || settledSymbols.has(symbol)) throw new Error(`Staged market ${symbol} is finalized.`);
    const prior = markets.get(symbol);
    if (!prior && (!bars.length || bars.some((bar, i) => bar.closed === false || !Number.isFinite(bar.t) ||
      (i > 0 && bar.t !== bars[i - 1]!.t + step))))
      throw new Error(`Invalid initial staged tape for ${symbol}.`);
    const market = prior ?? createMarket(symbol);
    market.append(bars, options?.final === true);
    if (!prior) {
      markets.set(symbol, market);
      symbols.push(symbol);
    }
    if (options?.final) {
      retainSummary(market.laneStats);
      markets.delete(symbol);
      settledSymbols.add(symbol);
      opts.auditMarket?.(symbol,settledSymbols.size);
    }
  }

  function replayMarket(symbol:string,bars:readonly Bar[]) {
    const grouped=opts.batchByIndication ?? windowsByStage.some(windows=>windows.length>1);
    if (!grouped || opts.trace || opts.auditIntent) return append(symbol,bars,{final:true});
    if (reported || settledSymbols.has(symbol) || markets.has(symbol)) throw new Error(`Staged market ${symbol} is finalized.`);
    if (!bars.length || bars.some((bar,i)=>bar.closed===false || !Number.isFinite(bar.t) ||
        (i>0 && bar.t!==bars[i-1]!.t+step))) throw new Error(`Invalid initial staged tape for ${symbol}.`);
    const prepared=prepare(bars,bars.length,indications);
    for (const config of configs) {
      for (let cursor=0;cursor<config.brackets.length;cursor+=batchBrackets) {
        const brackets=config.brackets.slice(cursor,cursor+batchBrackets);
        const market=createMarket(symbol,[{...config,brackets}]);
        market.play(prepared,true);
        retainSummary(market.laneStats);
      }
    }
    symbols.push(symbol);
    settledSymbols.add(symbol);
    opts.auditMarket?.(symbol,settledSymbols.size);
  }

  function retainSummary(laneStats: Lane[][]) {
    for (let s = 0; s < stages.length; s++) {
      for (const lane of laneStats[s]!) {
        const row = variantAgg(s, lane.variant);
        row.lanes++;
        if (lane.valid) { acc[s]!.validEnd++; row.valid++; }
        acc[s]!.entries += lane.entriesIn;
      for(const row of [scopedAgg(acc[s]!.brackets,lane.tags.bracket),
        scopedAgg(acc[s]!.indications,`${lane.tags.indication}|${lane.tags.range}`),
        scopedAgg(acc[s]!.lastWindows,lastWindowKey(lane.lastWindow))]) {
          row.lanes++;
          row.everValid += Number(lane.everValid);
          row.validAtEnd += Number(lane.valid);
          row.entriesReceived += lane.entriesIn;
          row.closedSamples += lane.closes;
          row.costRejected += lane.costRejected;
        }
      }
      const kept = laneStats[s]!.filter((l) => l.closes > 0).sort((x, y) => y.net - x.net).slice(0, topLanes);
      tops[s]!.push(...kept.map(l=>({lane:l.label,pf:l.pf,net:l.net,drawdown:l.dd,closes:l.closes})));
      tops[s]!.sort((a,b)=>b.net-a.net);
      if (tops[s]!.length>topLanes) tops[s]!.length=topLanes;
      laneStats[s]!.length = 0;
    }
  }

  function allocateBook(rows: BookRow[],policy: NonNullable<StageOpts["portfolio"]>) {
    const ordered = rows.sort((a, b) => a.intent.t - b.intent.t);
    const executed: BookRow[] = [];
    let open: BookRow[] = [];
    for (let cursor = 0; cursor < ordered.length;) {
      const t = ordered[cursor]!.intent.t;
      const candidates = new Map<StageEntryIntent, (typeof ordered)[number]>();
      do {
        const row = ordered[cursor++]!;
        candidates.set(row.intent, row);
      } while (ordered[cursor]?.intent.t === t);
      // A trade closing during the entry candle still occupies capacity at the open.
      open = open.filter((row) => row.t >= t);
      for (const intent of selectStageEntries([...candidates.keys()], open.map((row) => row.intent), policy)) {
        const row = candidates.get(intent)!;
        open.push(row);
        executed.push(row);
      }
    }
    return executed;
  }

  let reported = false;
  function report(): StageReport {
    if (opts.retainReport === false || reported || markets.size)
      throw new Error("A staged report needs retained data and finalized markets.");
    reported = true;
    const summaries: StageSummary[] = stages.map((s, k) => {
      const r = rollEvents(acc[k]!.closes);
      return {
        stage: s.name,
        lanes: acc[k]!.lanes,
        everValid: acc[k]!.everValid,
        validAtEnd: acc[k]!.validEnd,
        entriesReceived: acc[k]!.entries,
        activeCloses: r.trades,
        qualification: acc[k]!.qualification,
        pfAtEntry: r.trades ? acc[k]!.scoreSum / r.trades : 0,
        grossProfit: r.grossProfit,
        grossLoss: r.grossLoss,
        net: r.net,
        pf: r.pf,
        drawdown: r.drawdown,
        variants: Object.fromEntries([...acc[k]!.variants].map(([key, a]) => [key, { ...rollup(a), lanes: a.lanes, validAtEnd: a.valid,
          axisEntries:a.axisEntries,blockAdds:a.blockAdds,minSamples:a.minSamples }])),
        indications:Object.fromEntries([...acc[k]!.indications].map(([key,row])=>[key,{...row,active:rollup(row.active)}])),
        brackets: Object.fromEntries(configuredBrackets.map(({ id }) => {
          const row = scopedAgg(acc[k]!.brackets,id);
          return [id, { ...row, active: rollup(row.active) }];
        })),
        lastWindows:Object.fromEntries(windowsByStage[k]!.map(lastWindowKey).map(key=>{
          const row=scopedAgg(acc[k]!.lastWindows,key);
          return [key,{...row,active:rollup(row.active)}];
        })),
        top: tops[k]!,
      };
    });
    const rows=[...bookRows.values()];
    const executedRows = opts.portfolio ? allocateBook(rows,opts.portfolio) : rows;
    execution.portfolioRejected = bookRows.size - executedRows.length;
    execution.selected = executedRows.length;
    const b = roll(executedRows);
    const bookBySymbol: Record<string, { trades: number; net: number }> = {};
    const groups: Record<string, Map<string, Agg>> = {};
    const bump = (dimension: string, key: string, pnl: number) => {
      const m = (groups[dimension] ??= new Map());
      let a = m.get(key);
      if (!a) m.set(key, (a = newAgg()));
      add(a, pnl);
    };
    for (const r of executedRows) {
      opts.auditBook?.({ symbol: r.symbol, lane: r.intent.lane, indication:r.tags.indication,range:r.tags.range,
        bracket:r.tags.bracket,direction:r.tags.direction,t: r.t, pnl: r.pnl, reason: r.reason });
      const row = (bookBySymbol[r.symbol] ??= { trades: 0, net: 0 });
      row.trades++;
      row.net += r.pnl;
      bump("indication", r.tags.indication, r.pnl);
      bump("range", r.tags.range, r.pnl);
      bump("bracket", r.tags.bracket, r.pnl);
      bump("direction", r.tags.direction, r.pnl);
      for (const node of r.path) {
        if (node.stage>0) bump(`stage:${stages[node.stage]!.name}`,node.variant,r.pnl);
        bump(`last:${stages[node.stage]!.name}`,node.window,r.pnl);
      }
    }
    return {
      interval, hours, preHours, symbols, bracketConfigs: configuredBrackets, stages: summaries,
      book: b,
      bookBySymbol,
      execution,
      bookBreakdown: Object.fromEntries(Object.entries(groups).map(([d, m]) => [d, Object.fromEntries([...m].map(([k, a]) => [k, rollup(a)]))])),
      gates: stages.map((s, k) => ({ ...gates[k]!, name: s.name })),
      ms: performance.now() - began,
    };
  }

  function openAt(symbol: string, t: number, price: number) {
    markets.get(symbol)?.openAt(t, price);
  }

  return { append, replayMarket, openAt, report, requiredBars: need };
}
