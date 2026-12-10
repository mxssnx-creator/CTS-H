import {
  INDICATIONS, LASTN, LIVE_SHORT, MAX_HOLD, POSITION_RT_COST_PCT, RESEARCH_INDICATIONS, SHORT_SL, SHORT_TP,
  WIDE_SL_OF_TP, WIDE_TP_ATR, type Indication,
} from "./constants.ts";
import { CANDLE_INTERVALS, HOUR_MS, type CandleInterval } from "./intervals.ts";
import { protectiveStop, sizeAfterLosses, targetDistance, type Coordination, type TrailRules } from "./management.ts";
import { closePnl, positionNotional, stopCappedQty } from "./math.ts";
import { buildSeries, exitOnBar, REPLAY_WARMUP_BARS, signalAt, type Bar, type Side } from "./process.ts";
import { defaultForInterval } from "./strategies.ts";

/**
 * Staged lane pipeline. Stable reference: docs/STAGES.md (v1.0.0).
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
export const STAGES_VERSION = "1.0.0";

export type Variant = {
  key: string;
  coordination: Coordination;
  trail: TrailRules;
  /** Multiplies the hold limit inherited from Base. */
  holdMul: number;
  /** Apply the loss-streak size reduction to this lane's positions. */
  throttle: boolean;
  /** Bars a lane stays out of the market after a win or a loss, independently per direction. */
  pause?: DirectionalPause;
};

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
};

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
const PAUSES: (DirectionalPause | undefined)[] = [
  undefined,
  symmetricPause(0, 3),
  symmetricPause(0, 8),
  symmetricPause(2, 8),
  { long: { win: 0, loss: 3 }, short: { win: 0, loss: 8 } },
  { long: { win: 0, loss: 8 }, short: { win: 0, loss: 3 } },
];
export const REAL_VARIANTS: readonly Variant[] = [1, 2].flatMap((holdMul) =>
  [false, true].flatMap((throttle) =>
    PAUSES.map((pause) => variant("fixed", FIXED_TRAIL, holdMul, throttle, pause)),
  ),
);

export const DEFAULT_STAGES: readonly StageGate[] = [
  { name: "Base", minPf: 1.2, maxDrawdown: 0.04, minSamples: 8, minZ: 2 },
  /** Main evaluates the short last-N range (10). */
  { name: "Main", minPf: 1.2, maxDrawdown: 0.04, minSamples: 8, window: 10, minZ: 2, variants: MAIN_VARIANTS },
  { name: "Real", minPf: 1.3, maxDrawdown: 0.03, minSamples: 8, minZ: 2, variants: REAL_VARIANTS },
];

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
  /** Bracket families for Base: ATR-scaled ("atr") and fixed-percent Micro/Minimal/Short/Low-Range/Tick/Scalp ("micro"). */
  ranges?: readonly ("atr" | "micro")[];
  /**
   * How a new set starts. "fresh" (default): from new, with the parent's active-valid open positions and
   * later active entries only. "evals": seeded with the parent's last-N evals.
   */
  seed?: "fresh" | "evals";
  /** Replace the Base bracket grid entirely (ranges is then ignored). */
  brackets?: readonly BaseBracket[];
  /** "split" gives every direction its own lanes; "both" lets one lane trade either direction. */
  directions?: "split" | "both";
  /** Skip entries whose target distance is below this multiple of the round-trip cost. Default 3 (walk-forward optimum). */
  minTpCost?: number;
  /** Pause applied to Base lanes (per direction). */
  basePause?: DirectionalPause;
  /** Called on every lane close; for audits and tests. */
  trace?: (row: { lane: string; stage: number; key: string; active: boolean; pnl: number; bar: number; valid: boolean }) => void;
};

type Bracket = { side: Side; price: number; tpDist: number; slDist: number; hold: number; key: string };

type Tags = { indication: string; range: string; direction: string };

type Leg = {
  side: Side;
  entry: number;
  tp: number;
  sl: number;
  qty: number;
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
  closes: number;
  pauseLong: number;
  pauseShort: number;
  lifeGp: number;
  lifeGl: number;
  /** The lane's last-N entries (the evals behind its validation); they seed the next stage's set. */
  recent: { b: Bracket; i: number }[];
};

type Close = { bar: number; pnl: number };
type Agg = { n: number; wins: number; gp: number; gl: number; net: number };
type StageAcc = {
  lanes: number;
  everValid: number;
  validEnd: number;
  entries: number;
  closes: Close[];
  scoreSum: number;
  variants: Map<string, Agg & { lanes: number; valid: number }>;
};

export type Rollup = { trades: number; wins: number; net: number; pf: number };
export type StageSummary = {
  stage: string;
  lanes: number;
  everValid: number;
  validAtEnd: number;
  entriesReceived: number;
  activeCloses: number;
  /** Mean PF (capped at 3) the lane showed when each active entry opened; compare with the realized pf. */
  pfAtEntry: number;
  net: number;
  pf: number;
  drawdown: number;
  variants: Record<string, Rollup & { lanes: number; validAtEnd: number }>;
  top: { lane: string; pf: number; net: number; drawdown: number; closes: number }[];
};

export type StageReport = {
  interval: CandleInterval;
  hours: number;
  preHours: number;
  symbols: string[];
  stages: StageSummary[];
  /** Final-stage active entries, one lane per entry (the lane with the highest PF when it opened). */
  book: { trades: number; net: number; pf: number; drawdown: number; wins: number };
  bookBySymbol: Record<string, { trades: number; net: number }>;
  /** The book split by Base indication, bracket, direction and the variant chosen at each later stage. */
  bookBreakdown: Record<string, Record<string, Rollup>>;
  gates: (Pick<StageGate, "name" | "minPf" | "maxDrawdown" | "minSamples" | "window"> & { recent: number; inherit: number; minZ: number })[];
  ms: number;
};

const newAgg = (): Agg => ({ n: 0, wins: 0, gp: 0, gl: 0, net: 0 });
function add(a: Agg, pnl: number) {
  a.n++;
  a.net += pnl;
  if (pnl > 0) { a.gp += pnl; a.wins++; } else a.gl -= pnl;
}
const aggPf = (a: Agg) => (a.gl < 1e-12 ? (a.gp > 1e-12 ? 4 : 0) : a.gp / a.gl);
const rollup = (a: Agg): Rollup => ({ trades: a.n, wins: a.wins, net: a.net, pf: aggPf(a) });

function roll(rows: readonly Close[]) {
  const ordered = rows.slice().sort((a, b) => a.bar - b.bar);
  let net = 0, peak = 0, drawdown = 0, gp = 0, gl = 0, wins = 0;
  for (const { pnl } of ordered) {
    net += pnl;
    peak = Math.max(peak, net);
    drawdown = Math.max(drawdown, peak - net);
    if (pnl > 0) { gp += pnl; wins++; } else gl -= pnl;
  }
  return { net, drawdown, wins, trades: ordered.length, pf: gl < 1e-12 ? (gp > 1e-12 ? 4 : 0) : gp / gl };
}

function newLane(stage: number, parent: Lane | null, v: Variant, label: string, window: number, tags: Tags): Lane {
  return {
    stage, parent, variant: v, label, tags, ring: new Float64Array(window), len: 0, head: 0, legs: [],
    children: null, valid: false, busy: false, everValid: false, pf: 0, dd: 0, net: 0, entriesIn: 0, closes: 0,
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

type GateRules = Pick<StageGate, "minPf" | "maxDrawdown" | "minSamples"> & { recent: number; inherit: number; minZ: number };

/**
 * Re-evaluates a lane after each close (O(N); closes are rare compared with bars). A lane is valid only when
 * all of these hold: enough samples, positive net, lifetime PF and last-N PF at or above the floor, drawdown
 * within the cap, and the most recent results not losing. The floor is lifted to the parent's PF.
 */
function gate(lane: Lane, g: GateRules, unit: number) {
  const { ring, len } = lane;
  if (len < g.minSamples) {
    lane.pf = 0;
    lane.net = 0;
    lane.dd = 0;
    return false;
  }
  const size = ring.length;
  const recentFrom = len - Math.min(g.recent, len);
  let at = len < size ? 0 : lane.head;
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
  const floor = Math.max(g.minPf, g.inherit > 0 && lane.parent ? Math.min(PF_CAP, lane.parent.pf) * g.inherit : 0);
  const lifePf = lane.lifeGl < 1e-12 ? (lane.lifeGp > 1e-12 ? 4 : 0) : lane.lifeGp / lane.lifeGl;
  const recentOk = rgp - rgl > 0 && (rgl < 1e-12 || rgp / rgl >= 1);
  if (g.minZ > 0) {
    const mean = net / len;
    let ss = 0;
    let q = len < size ? 0 : lane.head;
    for (let k = 0; k < len; k++) {
      const d = ring[q]! - mean;
      ss += d * d;
      q = q + 1 === size ? 0 : q + 1;
    }
    const se = Math.sqrt(ss / Math.max(1, len - 1) / len);
    if (!(se > 0 ? mean / se >= g.minZ : mean > 0)) return false;
  }
  return len >= g.minSamples && net > 0 && pf >= floor && lifePf >= g.minPf && lane.dd <= g.maxDrawdown && recentOk;
}

/** Fixed-percent brackets with minute holds; the Micro, Minimal, Short and Low-Range sets match the trend/breakout study. */
export const MICRO_RANGES = [
  { range: "Tick", tpPct: 0.0015, slPct: 0.002, holdMin: 8 },
  { range: "Scalp", tpPct: 0.002, slPct: 0.0015, holdMin: 10 },
  { range: "Micro", tpPct: 0.003, slPct: 0.003, holdMin: 15 },
  { range: "Low-Range", tpPct: 0.004, slPct: 0.004, holdMin: 24 },
  { range: "Minimal", tpPct: 0.006, slPct: 0.004, holdMin: 30 },
  { range: "Short", tpPct: 0.012, slPct: 0.009, holdMin: 60 },
] as const;

export type AtrBracket = { range: string; tpAtr: number; slOfTp: number };
export type PctBracket = { range: string; tpPct: number; slPct: number; holdMin: number };
export type BaseBracket = AtrBracket | PctBracket;
const isPct = (b: BaseBracket): b is PctBracket => "tpPct" in b;

export function stageBaseConfigs(
  interval: CandleInterval,
  indications: readonly Indication[] = INDICATIONS,
  ranges: readonly ("atr" | "micro")[] = ["atr", "micro"],
  custom?: readonly BaseBracket[],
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
  if (!custom && ranges.includes("micro")) brackets.push(...MICRO_RANGES);
  return indications
    .filter((indication) => !research.has(indication) || interval === "1m")
    .map((indication) => ({ indication, brackets }));
}

const rangeFamily = (range: string) => (/^(short|wide) /.test(range) ? range.split(" ")[0]! : range);

type Prepared = { slice: Bar[]; series: ReturnType<typeof buildSeries>; signals: Map<string, Int8Array> };
const preparedCache = new WeakMap<Bar[], Map<string, Prepared>>();

function prepare(bars: Bar[], n: number, indications: readonly Indication[]) {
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
    if (k > 0 && !s.variants?.length) throw new Error(`Stage ${s.name} needs variants.`);
    if (!(s.minPf > 1)) throw new Error(`Stage ${s.name} needs a minimum PF above 1.`);
    if (!(s.minSamples >= 1)) throw new Error(`Stage ${s.name} needs at least one sample.`);
  });
  const seed = opts.seed ?? "fresh";
  const last = stages.length - 1;
  const gates = stages.map((s) => ({
    minPf: s.minPf, maxDrawdown: s.maxDrawdown, minSamples: s.minSamples, window: Math.max(1, s.window ?? LASTN.eval),
    recent: Math.max(1, Math.min(s.recent ?? LASTN.disable, s.window ?? LASTN.eval)), inherit: s.inherit ?? 0, minZ: s.minZ ?? 0,
  }));
  const notional = positionNotional(opts.equity ?? 10_000) * (opts.volumeFactor ?? 1);
  const atrHold = opts.maxHoldBars ?? (step <= 15 * 60_000
    ? Math.ceil((defaultForInterval(interval).microHoldMinutes * 60_000) / step)
    : MAX_HOLD);
  const configs = stageBaseConfigs(interval, opts.indications, opts.ranges, opts.brackets);
  const minTpCost = opts.minTpCost ?? 3;
  const split = (opts.directions ?? "split") === "split";
  const baseVariant: Variant = opts.basePause ? { ...BASE_VARIANT, pause: opts.basePause } : BASE_VARIANT;
  const acc: StageAcc[] = stages.map(() => ({ lanes: 0, everValid: 0, validEnd: 0, entries: 0, closes: [], scoreSum: 0, variants: new Map() }));
  const laneStats = stages.map(() => [] as Lane[]);
  const book = new Map<string, { score: number; bar: number; pnl: number; symbol: string; lane: Lane }>();
  const tops = stages.map(() => [] as Lane[]);
  const topLanes = opts.topLanes ?? 5;
  const symbols: string[] = [];
  const need = REPLAY_WARMUP_BARS + preLen + liveLen;
  const variantAgg = (stage: number, key: string) => {
    let row = acc[stage]!.variants.get(key);
    if (!row) acc[stage]!.variants.set(key, (row = { ...newAgg(), lanes: 0, valid: 0 }));
    return row;
  };

  for (const { symbol, bars } of books) {
    if (bars.length < need) continue;
    symbols.push(symbol);
    const { slice, series, signals } = prepare(bars, need, configs.map((c) => c.indication));
    const liveFrom = REPLAY_WARMUP_BARS + preLen;
    const atr = series.atr;
    const cost = opts.costs?.[symbol] ?? POSITION_RT_COST_PCT;
    let busy: Lane[][] = stages.map(() => []);

    const touch = (lane: Lane) => {
      if (!lane.busy) { lane.busy = true; busy[lane.stage]!.push(lane); }
    };

    const open = (lane: Lane, b: Bracket, t: number, seed = false) => {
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
      const active = !seed && lane.valid;
      lane.entriesIn++;
      if (lane.stage < last) {
        if (lane.recent.length >= lane.ring.length) lane.recent.shift();
        lane.recent.push({ b, i: t });
      }
      lane.legs.push({
        side: b.side, entry: b.price, tp, sl,
        qty: stopCappedQty(planned, b.price, b.slDist, cost, v.throttle ? b.side : 0),
        hold: 0, maxHold: Math.max(1, Math.ceil(b.hold * v.holdMul)), favorable: b.price,
        active, score: lane.pf, key: b.key, b, i: t,
      });
      touch(lane);
      if (active && lane.children) for (const child of lane.children) open(child, b, t);
    };

    // Stage 0 lanes grouped by indication so a bar only visits lanes with a live signal.
    const base = configs.map(({ indication, brackets }) => {
      const dirs: (Side | 0)[] = split ? [1, -1] : [0];
      const long: { lane: Lane; bracket: BaseBracket }[] = [];
      const short: { lane: Lane; bracket: BaseBracket }[] = [];
      for (const bracket of brackets) for (const dir of dirs) {
        const tags: Tags = {
          indication, range: rangeFamily(bracket.range), direction: dir > 0 ? "long" : dir < 0 ? "short" : "both",
        };
        const lane = newLane(0, null, baseVariant, `${symbol}|${indication}|${bracket.range}|${tags.direction}`, gates[0]!.window, tags);
        const row = { lane, bracket };
        if (dir >= 0) long.push(row);
        if (dir <= 0) short.push(row);
        laneStats[0]!.push(lane);
        acc[0]!.lanes++;
      }
      return { indication, long, short, signal: signals.get(indication)! };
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
      const kids = next.variants!.map((v) =>
        newLane(lane.stage + 1, lane, v, `${lane.label} > ${next.name}:${v.key}`, gates[lane.stage + 1]!.window, lane.tags));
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

    const settle = (lane: Lane, leg: Leg, exit: number, t: number) => {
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
      lane.valid = gate(lane, gates[lane.stage]!, notional);
      if (lane.valid && !was) {
        if (!lane.everValid) { lane.everValid = true; acc[lane.stage]!.everValid++; }
        if (lane.stage < last && !lane.children) spawn(lane, t);
      }
      opts.trace?.({ lane: lane.label, stage: lane.stage, key: leg.key, active: leg.active, pnl, bar: t, valid: lane.valid });
      if (leg.active && t >= liveFrom) {
        acc[lane.stage]!.closes.push({ bar: t, pnl });
        acc[lane.stage]!.scoreSum += Math.min(leg.score, PF_CAP);
        add(variantAgg(lane.stage, lane.variant.key), pnl);
        if (lane.stage === last) {
          const id = `${symbol}|${leg.key}`;
          const prior = book.get(id);
          if (!prior || leg.score > prior.score) book.set(id, { score: leg.score, bar: t, pnl, symbol, lane });
        }
      }
    };

    const advance = (lane: Lane, t: number, bar: Bar, settleAll: boolean) => {
      const v = lane.variant;
      const legs = lane.legs;
      let w = 0;
      for (let k = 0; k < legs.length; k++) {
        const leg = legs[k]!;
        const hit = exitOnBar(leg.side, leg.tp, leg.sl, bar, ++leg.hold, leg.maxHold);
        if (hit || settleAll) {
          settle(lane, leg, hit?.exit ?? bar.c, t);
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

    const end = slice.length - 1;
    for (let t = REPLAY_WARMUP_BARS; t <= end; t++) {
      const bar = slice[t]!;
      // Stage 0 entries: signal on the prior closed bar, fill at this open, one leg per lane.
      for (const group of base) {
        const side = group.signal[t - 1] as Side | 0;
        if (!side) continue;
        const key = `${t}|${side}`;
        for (const { lane, bracket } of side > 0 ? group.long : group.short) {
          if (lane.legs.length) continue;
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
          if (tpDist < bar.o * cost * minTpCost) continue;
          open(lane, { side, price: bar.o, tpDist, slDist, hold, key }, t);
        }
      }
      stepBar(t, 0, t === end);
    }
    for (let s = 0; s < stages.length; s++) {
      for (const lane of laneStats[s]!) {
        const row = variantAgg(s, lane.variant.key);
        row.lanes++;
        if (lane.valid) { acc[s]!.validEnd++; row.valid++; }
        acc[s]!.entries += lane.entriesIn;
      }
      const kept = laneStats[s]!.filter((l) => l.closes > 0).sort((x, y) => y.net - x.net).slice(0, topLanes);
      tops[s]!.push(...kept);
      laneStats[s]!.length = 0;
    }
  }

  const summaries: StageSummary[] = stages.map((s, k) => {
    const r = roll(acc[k]!.closes);
    const top = tops[k]!.sort((a, b) => b.net - a.net).slice(0, topLanes);
    return {
      stage: s.name,
      lanes: acc[k]!.lanes,
      everValid: acc[k]!.everValid,
      validAtEnd: acc[k]!.validEnd,
      entriesReceived: acc[k]!.entries,
      activeCloses: r.trades,
      pfAtEntry: r.trades ? acc[k]!.scoreSum / r.trades : 0,
      net: r.net,
      pf: r.pf,
      drawdown: r.drawdown,
      variants: Object.fromEntries([...acc[k]!.variants].map(([key, a]) => [key, { ...rollup(a), lanes: a.lanes, validAtEnd: a.valid }])),
      top: top.map((l) => ({ lane: l.label, pf: l.pf, net: l.net, drawdown: l.dd, closes: l.closes })),
    };
  });
  const bookRows = [...book.values()];
  const b = roll(bookRows);
  const bookBySymbol: Record<string, { trades: number; net: number }> = {};
  const groups: Record<string, Map<string, Agg>> = {};
  const bump = (dimension: string, key: string, pnl: number) => {
    const m = (groups[dimension] ??= new Map());
    let a = m.get(key);
    if (!a) m.set(key, (a = newAgg()));
    add(a, pnl);
  };
  for (const r of bookRows) {
    const row = (bookBySymbol[r.symbol] ??= { trades: 0, net: 0 });
    row.trades++;
    row.net += r.pnl;
    bump("indication", r.lane.tags.indication, r.pnl);
    bump("range", r.lane.tags.range, r.pnl);
    bump("direction", r.lane.tags.direction, r.pnl);
    for (let l: Lane | null = r.lane; l && l.stage > 0; l = l.parent) bump(`stage:${stages[l.stage]!.name}`, l.variant.key, r.pnl);
  }
  return {
    interval, hours, preHours, symbols, stages: summaries,
    book: { trades: b.trades, net: b.net, pf: b.pf, drawdown: b.drawdown, wins: b.wins },
    bookBySymbol,
    bookBreakdown: Object.fromEntries(Object.entries(groups).map(([d, m]) => [d, Object.fromEntries([...m].map(([k, a]) => [k, rollup(a)]))])),
    gates: stages.map((s, k) => ({ name: s.name, ...gates[k]! })),
    ms: performance.now() - began,
  };
}
