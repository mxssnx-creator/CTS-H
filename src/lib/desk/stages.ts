import {
  INDICATIONS, LASTN, LIVE_SHORT, MAX_HOLD, POSITION_RT_COST_PCT, RESEARCH_INDICATIONS, SHORT_SL, SHORT_TP,
  WIDE_SL_OF_TP, WIDE_TP_ATR, type Indication,
} from "./constants.ts";
import { CANDLE_INTERVALS, HOUR_MS, type CandleInterval } from "./intervals.ts";
import { protectiveStop, sizeAfterLosses, targetDistance, type Coordination, type TrailRules } from "./management.ts";
import { closePnl, positionNotional, stopCappedQty } from "./math.ts";
import { atrSeries, buildSeries, exitOnBar, REPLAY_WARMUP_BARS, signalAt, type Bar, type Side } from "./process.ts";
import { defaultForInterval } from "./strategies.ts";

/**
 * Staged lane pipeline.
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

export type Variant = {
  key: string;
  coordination: Coordination;
  trail: TrailRules;
  /** Multiplies the hold limit inherited from Base. */
  holdMul: number;
  /** Apply the loss-streak size reduction to this lane's positions. */
  throttle: boolean;
};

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
): Variant => ({
  key: `${coordination}${coordination === "fixed" ? "" : `@${trail.trailActivation}/${trail.trailDistance}`}${holdMul === 1 ? "" : `|hold${holdMul}`}${throttle ? "|throttle" : ""}`,
  coordination,
  trail,
  holdMul,
  throttle,
});

export const BASE_VARIANT = variant("fixed", FIXED_TRAIL);
export const MAIN_VARIANTS: readonly Variant[] = [
  variant("fixed", FIXED_TRAIL),
  variant("breakeven", FIXED_TRAIL),
  variant("dynamic", FIXED_TRAIL),
  variant("breakeven", TIGHT_TRAIL),
  variant("dynamic", TIGHT_TRAIL),
];
export const REAL_VARIANTS: readonly Variant[] = [
  variant("fixed", FIXED_TRAIL, 1, false),
  variant("fixed", FIXED_TRAIL, 1, true),
  variant("fixed", FIXED_TRAIL, 2, false),
  variant("fixed", FIXED_TRAIL, 2, true),
];

export const DEFAULT_STAGES: readonly StageGate[] = [
  { name: "Base", minPf: 1.2, maxDrawdown: 0.04, minSamples: 6 },
  { name: "Main", minPf: 1.2, maxDrawdown: 0.04, minSamples: 4, variants: MAIN_VARIANTS },
  { name: "Real", minPf: 1.3, maxDrawdown: 0.03, minSamples: 4, variants: REAL_VARIANTS },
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
  /** Called on every lane close; for audits and tests. */
  trace?: (row: { lane: string; stage: number; key: string; active: boolean; pnl: number; bar: number; valid: boolean }) => void;
};

type Bracket = { side: Side; price: number; tpDist: number; slDist: number; key: string };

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
};

type Lane = {
  stage: number;
  parent: Lane | null;
  variant: Variant;
  label: string;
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
};

type Close = { bar: number; pnl: number };
type StageAcc = { lanes: number; everValid: number; validEnd: number; entries: number; closes: Close[]; allCloses: number };

export type StageSummary = {
  stage: string;
  lanes: number;
  everValid: number;
  validAtEnd: number;
  entriesReceived: number;
  activeCloses: number;
  net: number;
  pf: number;
  drawdown: number;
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
  gates: Pick<StageGate, "name" | "minPf" | "maxDrawdown" | "minSamples" | "window">[];
  ms: number;
};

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

function newLane(stage: number, parent: Lane | null, v: Variant, label: string, window: number): Lane {
  return {
    stage, parent, variant: v, label, ring: new Float64Array(window), len: 0, head: 0, legs: [],
    children: null, valid: false, busy: false, everValid: false, pf: 0, dd: 0, net: 0, entriesIn: 0, closes: 0,
  };
}

function pushResult(lane: Lane, pnl: number) {
  const size = lane.ring.length;
  lane.ring[lane.head] = pnl;
  lane.head = (lane.head + 1) % size;
  if (lane.len < size) lane.len++;
  lane.closes++;
}

/** Re-evaluates the last-N window. O(N) per close; closes are rare compared with bars. */
function gate(lane: Lane, g: Required<Pick<StageGate, "minPf" | "maxDrawdown" | "minSamples">>, unit: number) {
  const { ring, len } = lane;
  const size = ring.length;
  let at = len < size ? 0 : lane.head;
  let gp = 0, gl = 0, net = 0, peak = 0, dd = 0;
  for (let k = 0; k < len; k++) {
    const pnl = ring[at]!;
    at = at + 1 === size ? 0 : at + 1;
    net += pnl;
    if (pnl > 0) gp += pnl; else gl -= pnl;
    if (net > peak) peak = net;
    if (peak - net > dd) dd = peak - net;
  }
  const pf = gl < 1e-12 ? (gp > 1e-12 ? 4 : 0) : gp / gl;
  lane.pf = pf;
  lane.net = net;
  lane.dd = dd / unit;
  return len >= g.minSamples && net > 0 && pf >= g.minPf && lane.dd <= g.maxDrawdown;
}

export function stageBaseConfigs(interval: CandleInterval, indications: readonly Indication[] = INDICATIONS) {
  const research = new Set<string>(RESEARCH_INDICATIONS);
  const brackets: { tpAtr: number; slOfTp: number }[] = [];
  for (const tpAtr of SHORT_TP)
    for (const slOfTp of SHORT_SL)
      if (tpAtr + 1e-12 >= LIVE_SHORT.minTp && slOfTp + 1e-12 >= LIVE_SHORT.minSlOfTp && tpAtr <= LIVE_SHORT.maxTp + 1e-12)
        brackets.push({ tpAtr, slOfTp });
  for (const tpAtr of WIDE_TP_ATR) for (const slOfTp of WIDE_SL_OF_TP) brackets.push({ tpAtr, slOfTp });
  return indications
    .filter((indication) => !research.has(indication) || interval === "1m")
    .map((indication) => ({ indication, brackets }));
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
  });
  const last = stages.length - 1;
  const gates = stages.map((s) => ({
    minPf: s.minPf, maxDrawdown: s.maxDrawdown, minSamples: s.minSamples, window: Math.max(1, s.window ?? LASTN.eval),
  }));
  const notional = positionNotional(opts.equity ?? 10_000) * (opts.volumeFactor ?? 1);
  const baseHold = opts.maxHoldBars ?? (step <= 15 * 60_000
    ? Math.ceil((defaultForInterval(interval).microHoldMinutes * 60_000) / step)
    : MAX_HOLD);
  const configs = stageBaseConfigs(interval, opts.indications);
  const acc: StageAcc[] = stages.map(() => ({ lanes: 0, everValid: 0, validEnd: 0, entries: 0, closes: [], allCloses: 0 }));
  const laneStats = stages.map(() => [] as Lane[]);
  const book = new Map<string, { score: number; bar: number; pnl: number; symbol: string }>();
  const topLanes = opts.topLanes ?? 5;
  const tops = stages.map(() => [] as Lane[]);
  const symbols: string[] = [];

  for (const { symbol, bars } of books) {
    if (bars.length < REPLAY_WARMUP_BARS + preLen + liveLen) continue;
    const slice = bars.slice(-(REPLAY_WARMUP_BARS + preLen + liveLen));
    symbols.push(symbol);
    const liveFrom = REPLAY_WARMUP_BARS + preLen;
    const series = buildSeries(slice);
    const atr = series.atr;
    const cost = opts.costs?.[symbol] ?? POSITION_RT_COST_PCT;
    const busy: Lane[][] = stages.map(() => []);

    const touch = (lane: Lane) => {
      if (!lane.busy) { lane.busy = true; busy[lane.stage]!.push(lane); }
    };

    const open = (lane: Lane, b: Bracket) => {
      const v = lane.variant;
      const slDist = b.slDist;
      const planned = v.throttle
        ? notional * sizeAfterLosses(
            lane.len > 1 ? lane.ring[(lane.head - 2 + lane.ring.length) % lane.ring.length] : undefined,
            lane.len > 0 ? lane.ring[(lane.head - 1 + lane.ring.length) % lane.ring.length] : undefined,
          )
        : notional;
      const tp = b.price + b.side * b.tpDist;
      const sl = b.price - b.side * slDist;
      if (!(tp > 0 && sl > 0)) return;
      const active = lane.valid;
      lane.entriesIn++;
      lane.legs.push({
        side: b.side, entry: b.price, tp, sl,
        qty: stopCappedQty(planned, b.price, slDist, cost, v.throttle ? b.side : 0),
        hold: 0, maxHold: Math.max(1, Math.ceil(baseHold * v.holdMul)), favorable: b.price,
        active, score: lane.pf, key: b.key,
      });
      touch(lane);
      if (active && lane.children) for (const child of lane.children) open(child, b);
    };

    // Stage 0 lanes grouped by indication so a bar only visits lanes with a live signal.
    const base = configs.map(({ indication, brackets }) => ({
      indication,
      lanes: brackets.map(({ tpAtr, slOfTp }) => {
        const lane = newLane(0, null, BASE_VARIANT, `${symbol}|${indication}|tp${tpAtr.toFixed(2)}_sl${slOfTp.toFixed(2)}`, gates[0]!.window);
        return { lane, tpAtr, slOfTp };
      }),
      signals: Int8Array.from({ length: slice.length }, (_, i) => signalAt(indication, slice, series, i)),
    }));
    for (const group of base) {
      acc[0]!.lanes += group.lanes.length;
      for (const { lane } of group.lanes) laneStats[0]!.push(lane);
    }

    const settle = (lane: Lane, leg: Leg, exit: number, bar: number) => {
      const pnl = closePnl(leg.side, leg.entry, exit, leg.qty, cost);
      pushResult(lane, pnl);
      const g = gates[lane.stage]!;
      const was = lane.valid;
      lane.valid = gate(lane, g, notional);
      if (lane.valid && !was) {
        if (!lane.everValid) { lane.everValid = true; acc[lane.stage]!.everValid++; }
        if (lane.stage < last && !lane.children) {
          const next = stages[lane.stage + 1]!;
          const kids = next.variants!.map((v) =>
            newLane(lane.stage + 1, lane, v, `${lane.label} > ${next.name}:${v.key}`, gates[lane.stage + 1]!.window));
          lane.children = kids;
          acc[lane.stage + 1]!.lanes += kids.length;
          for (const kid of kids) laneStats[lane.stage + 1]!.push(kid);
        }
      }
      opts.trace?.({ lane: lane.label, stage: lane.stage, key: leg.key, active: leg.active, pnl, bar, valid: lane.valid });
      if (leg.active && bar >= liveFrom) {
        acc[lane.stage]!.closes.push({ bar, pnl });
        if (lane.stage === last) {
          const prior = book.get(`${symbol}|${leg.key}`);
          if (!prior || leg.score > prior.score) book.set(`${symbol}|${leg.key}`, { score: leg.score, bar, pnl, symbol });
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

    const end = slice.length - 1;
    for (let t = REPLAY_WARMUP_BARS; t <= end; t++) {
      const bar = slice[t]!;
      // Stage 0 entries: signal on the prior closed bar, fill at this open, one leg per lane.
      for (const group of base) {
        const side = group.signals[t - 1] as Side | 0;
        if (!side) continue;
        for (const { lane, tpAtr, slOfTp } of group.lanes) {
          if (lane.legs.length) continue;
          const tpDist = targetDistance(tpAtr, atr[t - 1] ?? 0, bar.o, cost, 0);
          open(lane, { side, price: bar.o, tpDist, slDist: tpDist * slOfTp, key: `${t}|${side}` });
        }
      }
      for (let s = 0; s < stages.length; s++) {
        const list = busy[s]!;
        let w = 0;
        for (let k = 0; k < list.length; k++) {
          const lane = list[k]!;
          advance(lane, t, bar, t === end);
          if (lane.legs.length) list[w++] = lane; else lane.busy = false;
        }
        list.length = w;
      }
    }
    for (let s = 0; s < stages.length; s++) {
      for (const lane of laneStats[s]!) {
        if (lane.valid) acc[s]!.validEnd++;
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
      net: r.net,
      pf: r.pf,
      drawdown: r.drawdown,
      top: top.map((l) => ({ lane: l.label, pf: l.pf, net: l.net, drawdown: l.dd, closes: l.closes })),
    };
  });
  const bookRows = [...book.values()].map((r) => ({ bar: r.bar, pnl: r.pnl, symbol: r.symbol }));
  const b = roll(bookRows);
  const bookBySymbol: Record<string, { trades: number; net: number }> = {};
  for (const r of bookRows) {
    const row = (bookBySymbol[r.symbol] ??= { trades: 0, net: 0 });
    row.trades++;
    row.net += r.pnl;
  }
  return {
    interval, hours, preHours, symbols, stages: summaries,
    book: { trades: b.trades, net: b.net, pf: b.pf, drawdown: b.drawdown, wins: b.wins },
    bookBySymbol,
    gates: stages.map((s, k) => ({ name: s.name, ...gates[k]! })),
    ms: performance.now() - began,
  };
}
