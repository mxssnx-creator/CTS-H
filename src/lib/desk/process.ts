import { finalExecutionGate, lastExecutionPf } from "./execution-gate.ts";
import { HoldCalc, HOLD_DEFAULTS } from "./hold-calc.ts";
import type { GateDecision } from "./entry-gates.ts";
import { LiveGates } from "./live-gates.ts";
import {
  BLOCK_LOOKBACK_DEFAULT,
  BLOCK_MIN_SAMPLES_DEFAULT,
  BLOCK_PF_RATIO_DEFAULT,
  BLOCK_STEPS_DEFAULT,
  selectBlockCount,
  windowPf,
  type CountChoice,
  type CountLifecycle,
} from "./block-count.ts";
import { directionFor, observeMinute, signalProfile } from "../../../shared/cts-trend-breakout/signals.mjs";
import {
  DEFAULT_FLOORS,
  DEFAULT_PREHISTORY_HOURS,
  INDICATIONS,
  LEGACY_INDICATIONS,
  NEW_INDICATIONS,
  RESEARCH_INDICATIONS,
  type ResearchIndication,
  LASTN,
  LIVE_SHORT,
  MAX_PREHISTORY_HOURS,
  MAX_HOLD,
  MAX_LIVE_LEGS,
  MAX_MUL,
  PF,
  POSITION_RT_COST_PCT,
  TAG,
  TRAIL_PCT,
  WIDE_SL_OF_TP,
  WIDE_TP_ATR,
  type Floors,
  type Indication,
} from "./constants.ts";
import { configurationKey, excludedConfigurations, type ReplayProfile } from "./config-policy.ts";
import type { ConnectionId } from "./connections.ts";
import { saneBars } from "./heal.ts";
import { CANDLE_INTERVALS, HOUR_MS as REPLAY_HOUR, type CandleInterval } from "./intervals.ts";
import {
  allShortCombos,
  axisQty,
  blockQty,
  capTotalQty,
  closePnl,
  comboId,
  liveShortOk,
  pfFromPnls,
  positionNotional,
  profitFactor,
  stopCappedQty,
} from "./math.ts";

import {
  COORDINATIONS,
  protectiveStop,
  sizeAfterLosses,
  targetDistance,
  type Coordination,
  type TrailRules,
} from "./management.ts";

import {
  defaultForInterval,
  STRATEGY_TYPES,
  RelationLedger,
  adjustPosition,
  managedEntry,
  newStrategyActions,
  recordRelationClose,
  relationKey,
  requiredPf,
  type PfSettings,
  type ScalePlan,
  type StrategyActions,
  type StrategySettings,
} from "./strategies.ts";

export type Bar = {
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
  closed?: boolean;
};

export type Side = 1 | -1;

export type Cell = {
  id: string;
  symbol: string;
  indication: Indication;
  interval?: CandleInterval;
  tpAtr: number;
  slOfTp: number;
  liveFloor: boolean;
  coordination?: Coordination;
  n: number;
  wins: number;
  gw: number;
  gl: number;
  net: number;
  pf: number;
  validExec: boolean;
  requiredRecentPf?: number;
  disabled: boolean;
  lastN: number[];
  cursorT: number;
  side: Side | 0;
  signal?: Side | 0;
  leg: OpenLeg | null;
};

type OpenLeg = {
  side: Side;
  entry: number;
  sl: number;
  tp: number;
  qty: number;
  hold: number;
  favorable?: number;
  plan?: ScalePlan;
  active?: boolean;
  openT?: number;
  blockCount?: number;
  gate?: GateDecision;
};

// A closed leg of the coordinated replay, for the per-order breakdown (scripts/cts-h-sim-2d.ts). Shadows are not legs.
export type ReplayLeg = {
  symbol: string;
  indication: string;
  range: string;
  coordination: string;
  tpAtr: number;
  slOfTp: number;
  side: Side;
  openT: number;
  closeT: number;
  entry: number;
  exit: number;
  qty: number;
  cost: number;
  pnl: number;
  reason: "tp" | "sl" | "time" | "end";
  blockCount: number;
  // True when the leg was admitted by an Axis gate.
  gated: boolean;
};

// The Block count model for one entry: the highest count whose own record passes, judged against this configuration's
// normal PF (its base-volume closes). Counts are read from their own tapes, so each configuration and direction scope
// is independent.
function chooseBlockCount(
  strategy: StrategySettings,
  baseCloses: readonly number[],
  countCloses: (count: number) => readonly number[],
  lifecycleOf: (count: number) => CountLifecycle | undefined,
): CountChoice {
  const lookback = strategy.blockLookback ?? BLOCK_LOOKBACK_DEFAULT;
  return selectBlockCount({
    maxCount: strategy.blockLevels,
    ratio: strategy.blockRatio,
    steps: strategy.blockSteps ?? BLOCK_STEPS_DEFAULT,
    defaultPf: strategy.blockPf,
    pfRatio: strategy.blockPfRatio ?? BLOCK_PF_RATIO_DEFAULT,
    normalPf: windowPf(baseCloses, lookback).pf,
    minSamples: strategy.blockMinSamples ?? BLOCK_MIN_SAMPLES_DEFAULT,
    evidence: (count) => {
      const own = windowPf(countCloses(count), lookback);
      const life = lifecycleOf(count);
      return { pf: own.pf, n: own.n, step: life?.incrementStep ?? 1, paused: (life?.remaining ?? 0) > 0 };
    },
  });
}

export type LivePos = {
  id: string;
  symbol: string;
  side: Side;
  qty: number;
  qtyBase: number;
  entry: number;
  mark: number;
  peak: number;
  sl: number;
  tp: number;
  combo: string;
  indication: string;
  coordination?: Coordination;
  configId?: string;
  trailRules?: TrailRules;
  plan?: ScalePlan;
  sizing?: { axis: boolean; relate: boolean };
  realized?: number;
  interval?: CandleInterval;
  maxHoldBars?: number;
  roundTripCost?: number;
  // Entry-gate decision the position ran under (live-gates.ts); shadows run the same exit at unit size and take no capacity.
  gate?: GateDecision;
  blockCount?: number;
  shadow?: boolean;
  hold: number;
  dca: number;
  openedAt: number;
  system: string;
  connection: string;
  type: "position";
};

export type TapeFill = {
  id: string;
  tape: "intern" | "live";
  symbol: string;
  combo: string;
  pnl: number;
  px: number;
  ts: number;
  side: Side;
  indication?: string;
  coordination?: Coordination;
  quantity?: number;
  partial?: boolean;
};

export type Series = {
  atr: number[];
  ema9: number[];
  ema12: number[];
  ema21: number[];
  ema26: number[];
  rsi: number[];
  mid: number[];
  sd: number[];
  vol: number[];
  adx14: number[];
  plusDi14: number[];
  minusDi14: number[];
  psarSide: number[];
  stochasticK: number[];
  stochasticD: number[];
  cci20: number[];
  obv: number[];
  obvEma20: number[];
  vwap60: number[];
};

const PF_NO_LOSS_NEAR = 3.999;
const BASE_MIN_CLOSES = 6;
export const REPLAY_WARMUP_BARS = 22;
const WARMUP = REPLAY_WARMUP_BARS;
const SHORT_COMBOS = allShortCombos();
function settings(
  indication: Indication,
  tpAtr: number,
  slOfTp: number,
  liveFloor: boolean,
  coordination: Coordination = "fixed",
) {
  return {
    indication,
    tpAtr,
    slOfTp,
    liveFloor,
    coordination,
    range: tpAtr > LIVE_SHORT.maxTp ? ("wide" as const) : ("short" as const),
    key: configurationKey(indication, tpAtr, slOfTp, coordination),
  };
}
const STRATEGY_CONFIGS = LEGACY_INDICATIONS.flatMap((indication) =>
  SHORT_COMBOS.map(({ tpAtr, slOfTp }) =>
    settings(indication, tpAtr, slOfTp, liveShortOk(tpAtr, slOfTp)),
  ),
);
const EXECUTION_CONFIGS = [
  ...STRATEGY_CONFIGS.filter((config) => config.liveFloor),
  ...LEGACY_INDICATIONS.flatMap((indication) =>
    WIDE_TP_ATR.flatMap((tpAtr) =>
      WIDE_SL_OF_TP.map((slOfTp) => settings(indication, tpAtr, slOfTp, true)),
    ),
  ),
];
const COORDINATED_CONFIGS = [
  ...EXECUTION_CONFIGS,
  ...[...NEW_INDICATIONS, ...RESEARCH_INDICATIONS].flatMap((indication) =>
    EXECUTION_CONFIGS.filter((config) => config.indication === "move").map(({ tpAtr, slOfTp }) =>
      settings(indication, tpAtr, slOfTp, true),
    ),
  ),
].flatMap(({ indication, tpAtr, slOfTp }) =>
  COORDINATIONS.map((mode) => settings(indication, tpAtr, slOfTp, true, mode)),
);

const MICRO_EXTRA_CONFIGS = INDICATIONS.flatMap((indication) =>
  [2.5, 3, 4, 6].flatMap((tpAtr) =>
    WIDE_SL_OF_TP.flatMap((slOfTp) =>
      COORDINATIONS.map((mode) => settings(indication, tpAtr, slOfTp, true, mode)),
    ),
  ),
);

function coordinatedConfigs(trailing: boolean, preferences?: StrategySettings, step = REPLAY_HOUR) {
  const enabledIndications = preferences?.enabledIndications ?? LEGACY_INDICATIONS;
  const candidates = (
    step <= 15 * 60_000 && preferences?.microExtended
      ? [...COORDINATED_CONFIGS, ...MICRO_EXTRA_CONFIGS]
      : COORDINATED_CONFIGS
  ).filter(config => enabledIndications.includes(config.indication) &&
    (!isResearchIndication(config.indication) || step === 60_000));
  if (
    trailing &&
    (!preferences ||
      (preferences.dynamic &&
        preferences.breakeven &&
        preferences.shortRange &&
        preferences.wideRange &&
        preferences.enabledIndications.length === INDICATIONS.length))
  )
    return candidates;
  return candidates.filter(
    ({ coordination }) =>
      coordination === "fixed" || (trailing && preferences?.[coordination] === true),
  ).filter(
    (config) =>
      !preferences ||
      (preferences.enabledIndications.includes(config.indication) &&
        (config.range === "short" ? preferences.shortRange : preferences.wideRange)),
  );
}

export function atrSeries(bars: Bar[], n = 14): number[] {
  const out = new Array<number>(bars.length).fill(0);
  let prev = bars[0]?.c ?? 0;
  let atr = 0;
  for (let i = 0; i < bars.length; i++) {
    const b = bars[i]!;
    const tr = Math.max(b.h - b.l, Math.abs(b.h - prev), Math.abs(b.l - prev));
    atr = i === 0 ? tr : (atr * (n - 1) + tr) / n;
    out[i] = atr;
    prev = b.c;
  }
  return out;
}

function emaSeries(bars: Bar[], n: number): number[] {
  const out = new Array<number>(bars.length).fill(0);
  if (!bars.length) return out;
  const k = 2 / (n + 1);
  let e = bars[0]!.c;
  out[0] = e;
  for (let i = 1; i < bars.length; i++) {
    e = bars[i]!.c * k + e * (1 - k);
    out[i] = e;
  }
  return out;
}

function rsiSeries(bars: Bar[], n = 14): number[] {
  const out = new Array<number>(bars.length).fill(50);
  if (bars.length < n + 1) return out;
  let g = 0;
  let l = 0;
  for (let i = 1; i <= n; i++) {
    const d = bars[i]!.c - bars[i - 1]!.c;
    if (d >= 0) g += d;
    else l -= d;
  }
  const pack = (i: number, gain: number, loss: number) => {
    if (loss <= 0) out[i] = 100;
    else {
      const rs = gain / loss;
      out[i] = 100 - 100 / (1 + rs);
    }
  };
  pack(n, g, l);
  for (let i = n + 1; i < bars.length; i++) {
    const d = bars[i]!.c - bars[i - 1]!.c;
    const gain = d > 0 ? d : 0;
    const loss = d < 0 ? -d : 0;
    g = (g * (n - 1) + gain) / n;
    l = (l * (n - 1) + loss) / n;
    pack(i, g, l);
  }
  return out;
}

function bbSeries(bars: Bar[], n = 20): { mid: number[]; sd: number[] } {
  const mid = new Array<number>(bars.length).fill(0);
  const sd = new Array<number>(bars.length).fill(0);
  let sum = 0;
  let sum2 = 0;
  for (let i = 0; i < bars.length; i++) {
    const c = bars[i]!.c;
    sum += c;
    sum2 += c * c;
    if (i >= n) {
      const old = bars[i - n]!.c;
      sum -= old;
      sum2 -= old * old;
    }
    const len = Math.min(i + 1, n);
    const m = sum / len;
    const v = Math.max(0, sum2 / len - m * m);
    mid[i] = m;
    sd[i] = Math.sqrt(v);
  }
  return { mid, sd };
}

function wilderValues(values: number[], period: number, start = 0): number[] {
  const out = new Array<number>(values.length).fill(0);
  if (values.length - start < period) return out;
  let value = 0;
  for (let i = start; i < start + period; i++) value += values[i]!;
  value /= period;
  out[start + period - 1] = value;
  for (let i = start + period; i < values.length; i++) {
    value = (value * (period - 1) + values[i]!) / period;
    out[i] = value;
  }
  return out;
}

function directionalSeries(bars: Bar[], period = 14) {
  const tr = new Array<number>(bars.length).fill(0);
  const plus = new Array<number>(bars.length).fill(0);
  const minus = new Array<number>(bars.length).fill(0);
  for (let i = 1; i < bars.length; i++) {
    const bar = bars[i]!;
    const prior = bars[i - 1]!;
    const up = bar.h - prior.h;
    const down = prior.l - bar.l;
    tr[i] = Math.max(bar.h - bar.l, Math.abs(bar.h - prior.c), Math.abs(bar.l - prior.c));
    plus[i] = up > down && up > 0 ? up : 0;
    minus[i] = down > up && down > 0 ? down : 0;
  }
  const smoothTr = wilderValues(tr, period, 1);
  const smoothPlus = wilderValues(plus, period, 1);
  const smoothMinus = wilderValues(minus, period, 1);
  const plusDi = new Array<number>(bars.length).fill(0);
  const minusDi = new Array<number>(bars.length).fill(0);
  const dx = new Array<number>(bars.length).fill(0);
  for (let i = period; i < bars.length; i++) {
    const range = smoothTr[i]!;
    plusDi[i] = range > 0 ? 100 * smoothPlus[i]! / range : 0;
    minusDi[i] = range > 0 ? 100 * smoothMinus[i]! / range : 0;
    const sum = plusDi[i]! + minusDi[i]!;
    dx[i] = sum > 0 ? 100 * Math.abs(plusDi[i]! - minusDi[i]!) / sum : 0;
  }
  return { plusDi, minusDi, adx: wilderValues(dx, period, period) };
}

function psarDirection(bars: Bar[]): number[] {
  const out = new Array<number>(bars.length).fill(0);
  if (bars.length < 3) return out;
  let side: Side = bars[1]!.c >= bars[0]!.c ? 1 : -1;
  let extreme = side === 1 ? Math.max(bars[0]!.h, bars[1]!.h) : Math.min(bars[0]!.l, bars[1]!.l);
  let sar = side === 1 ? Math.min(bars[0]!.l, bars[1]!.l) : Math.max(bars[0]!.h, bars[1]!.h);
  let factor = 0.02;
  out[1] = side;
  for (let i = 2; i < bars.length; i++) {
    const bar = bars[i]!;
    const prior = bars[i - 1]!;
    const earlier = bars[i - 2]!;
    const proposed = sar + factor * (extreme - sar);
    sar = side === 1
      ? Math.min(proposed, prior.l, earlier.l)
      : Math.max(proposed, prior.h, earlier.h);
    if ((side === 1 && bar.l < sar) || (side === -1 && bar.h > sar)) {
      side = side === 1 ? -1 : 1;
      sar = extreme;
      extreme = side === 1 ? bar.h : bar.l;
      factor = 0.02;
    } else {
      const nextExtreme = side === 1 ? bar.h : bar.l;
      if (side * (nextExtreme - extreme) > 0) {
        extreme = nextExtreme;
        factor = Math.min(0.2, factor + 0.02);
      }
    }
    out[i] = side;
  }
  return out;
}

function oscillatorSeries(bars: Bar[]) {
  const k = new Array<number>(bars.length).fill(50);
  const d = new Array<number>(bars.length).fill(50);
  const cci = new Array<number>(bars.length).fill(0);
  const obv = new Array<number>(bars.length).fill(0);
  const vwap = new Array<number>(bars.length).fill(0);
  let weighted = 0, volume = 0;
  for (let i = 0; i < bars.length; i++) {
    const start = Math.max(0, i - 13);
    let high = -Infinity, low = Infinity;
    for (let j = start; j <= i; j++) {
      high = Math.max(high, bars[j]!.h);
      low = Math.min(low, bars[j]!.l);
    }
    k[i] = high > low ? 100 * (bars[i]!.c - low) / (high - low) : 50;
    if (i >= 2) d[i] = (k[i]! + k[i - 1]! + k[i - 2]!) / 3;

    const cciStart = Math.max(0, i - 19);
    let typicalTotal = 0;
    for (let j = cciStart; j <= i; j++) {
      const sample = bars[j]!;
      typicalTotal += (sample.h + sample.l + sample.c) / 3;
    }
    const sampleCount = i - cciStart + 1;
    const mean = typicalTotal / sampleCount;
    let deviationTotal = 0;
    for (let j = cciStart; j <= i; j++) {
      const sample = bars[j]!;
      deviationTotal += Math.abs((sample.h + sample.l + sample.c) / 3 - mean);
    }
    const deviation = deviationTotal / sampleCount;
    const current = (bars[i]!.h + bars[i]!.l + bars[i]!.c) / 3;
    cci[i] = deviation > 0 ? (current - mean) / (0.015 * deviation) : 0;

    if (i > 0) obv[i] = obv[i - 1]! + Math.sign(bars[i]!.c - bars[i - 1]!.c) * bars[i]!.v;
    const bar = bars[i]!;
    weighted += ((bar.h + bar.l + bar.c) / 3) * bar.v;
    volume += bar.v;
    if (i >= 60) {
      const old = bars[i - 60]!;
      weighted -= ((old.h + old.l + old.c) / 3) * old.v;
      volume -= old.v;
    }
    vwap[i] = volume > 0 ? weighted / volume : bars[i]!.c;
  }
  return { stochasticK: k, stochasticD: d, cci20: cci, obv, vwap60: vwap };
}

function emaValues(values: number[], n: number): number[] {
  const out = new Array<number>(values.length).fill(0);
  if (!values.length) return out;
  const k = 2 / (n + 1);
  out[0] = values[0]!;
  for (let i = 1; i < values.length; i++) out[i] = values[i]! * k + out[i - 1]! * (1 - k);
  return out;
}

export function buildSeries(bars: Bar[]): Series {
  const { mid, sd } = bbSeries(bars);
  const directional = directionalSeries(bars);
  const oscillators = oscillatorSeries(bars);
  return {
    atr: atrSeries(bars),
    ema9: emaSeries(bars, 9),
    ema12: emaSeries(bars, 12),
    ema21: emaSeries(bars, 21),
    ema26: emaSeries(bars, 26),
    rsi: rsiSeries(bars),
    mid,
    sd,
    adx14: directional.adx,
    plusDi14: directional.plusDi,
    minusDi14: directional.minusDi,
    psarSide: psarDirection(bars),
    ...oscillators,
    vol: emaSeries(
      bars.map((b) => ({ ...b, c: b.v })),
      20,
    ),
    obvEma20: emaValues(oscillators.obv, 20),
  };
}

export function rsiLast(bars: Bar[], n = 14): number {
  return rsiSeries(bars, n).at(-1) ?? 50;
}

export function emaLast(bars: Bar[], n: number): number {
  return emaSeries(bars, n).at(-1) ?? 0;
}

const researchProfiles = {
  baseTrendEfficiency: signalProfile("trend/10/5+15+30/efficiency-strict")!,
  baseBreakoutActivity: signalProfile("breakout/20/1/recent-activity")!,
  baseBreakoutConfirmed: signalProfile("breakout/10/5+15/plain")!,
  baseSprintActivity: signalProfile("breakout/10/1/recent-activity")!,
};
const researchTraces = new WeakMap<Series, { bars: Bar[]; traces: Record<ResearchIndication, Int8Array> }>();
const indicationTraces = new WeakMap<Series, { bars: Bar[]; values: Map<Indication, Int8Array> }>();
const SIGNAL_SOURCE_GROUPS: readonly (readonly Indication[])[] = [
  ["direction", "ema", "adxTrend", "psarReversal"],
  ["move", "momentumPullback", "rsiRecovery", "macd"],
  ["break", "volumeBreak", "squeezeBreak"],
  ["rsi", "bollinger", "rangeFade", "stochasticReclaim", "cciReversion"],
  ["active", "obvTrend", "vwapCross"],
];
function isResearchIndication(indication: Indication): indication is ResearchIndication {
  return Object.hasOwn(researchProfiles, indication);
}

function researchSignal(indication: ResearchIndication, bars: Bar[], series: Series, i: number): Side | 0 {
  if (bars[i]!.t - bars[i - 1]!.t !== 60_000 || bars[i]!.closed === false) return 0;
  const cached = researchTraces.get(series);
  let traces = cached?.bars === bars && cached.traces[indication].length === bars.length ? cached.traces : undefined;
  if (!traces) {
    traces = {
      baseTrendEfficiency: new Int8Array(bars.length),
      baseBreakoutActivity: new Int8Array(bars.length),
      baseBreakoutConfirmed: new Int8Array(bars.length),
      baseSprintActivity: new Int8Array(bars.length),
    };
    const state = {};
    for (const [index, bar] of bars.entries()) {
      if (bar.closed === false) break;
      observeMinute(state, { timestamp: bar.t, open: bar.o, high: bar.h, low: bar.l, close: bar.c, volume: bar.v });
      for (const name of RESEARCH_INDICATIONS) traces[name][index] = directionFor(state, researchProfiles[name]);
    }
    researchTraces.set(series, { bars, traces });
  }
  return (traces[indication][i] ?? 0) as Side | 0;
}

export function signalAt(ind: Indication, bars: Bar[], s: Series, i: number): Side | 0 {
  if (i < 21 || i >= bars.length) return 0;
  let cache = indicationTraces.get(s);
  if (!cache || cache.bars !== bars) {
    cache = { bars, values: new Map() };
    indicationTraces.set(s, cache);
  }
  let values = cache.values.get(ind);
  if (!values) {
    values = new Int8Array(bars.length);
    values.fill(2);
    cache.values.set(ind, values);
  }
  const cached = values[i]!;
  if (cached !== 2) return cached as Side | 0;
  const side = calculateSignalAt(ind, bars, s, i);
  values[i] = side;
  return side;
}

function calculateSignalAt(ind: Indication, bars: Bar[], s: Series, i: number): Side | 0 {
  if (i < 21 || i >= bars.length) return 0;
  if (isResearchIndication(ind)) return researchSignal(ind, bars, s, i);
  const b = bars[i]!;
  const a = Math.max(s.atr[i] ?? 0, b.c * 0.0004);
  const impulse = (b.c - b.o) / a;
  switch (ind) {
    case "volumeBreak":
    case "squeezeBreak": {
      let high = -Infinity;
      let low = Infinity;
      for (let k = i - 8; k < i; k++) {
        high = Math.max(high, bars[k]!.h);
        low = Math.min(low, bars[k]!.l);
      }
      const priorVolume = s.vol[i - 1] ?? 0;
      if (!(priorVolume > 0)) return 0;
      if (ind === "volumeBreak") {
        if (b.v < 1.25 * priorVolume) return 0;
        if (b.c > high && s.ema9[i]! > s.ema21[i]! && impulse > 0.15) return 1;
        if (b.c < low && s.ema9[i]! < s.ema21[i]! && impulse < -0.15) return -1;
      } else {
        if (high - low > 4 * a || b.v < 0.8 * priorVolume) return 0;
        if (b.c > high && impulse > 0.2) return 1;
        if (b.c < low && impulse < -0.2) return -1;
      }
      return 0;
    }
    case "momentumPullback": {
      const fast = s.ema9[i]!;
      const slow = s.ema21[i]!;
      const previous = s.ema9[i - 1]!;
      const trend = fast - slow;
      if (trend > 0.12 * a && fast > previous && b.l <= fast && b.c > fast &&
          impulse > 0.12 && s.rsi[i]! > 50 && s.rsi[i]! < 75) return 1;
      if (trend < -0.12 * a && fast < previous && b.h >= fast && b.c < fast &&
          impulse < -0.12 && s.rsi[i]! < 50 && s.rsi[i]! > 25) return -1;
      return 0;
    }
    case "rsiRecovery": {
      const previous = s.rsi[i - 1]!;
      const current = s.rsi[i]!;
      if (previous < 45 && current >= 45 && s.ema9[i]! > s.ema21[i]!) return 1;
      if (previous > 55 && current <= 55 && s.ema9[i]! < s.ema21[i]!) return -1;
      return 0;
    }
    case "adxTrend": {
      const current = s.adx14[i] ?? 0;
      const previous = s.adx14[i - 1] ?? 0;
      const side = (s.plusDi14[i] ?? 0) > (s.minusDi14[i] ?? 0) ? 1
        : (s.minusDi14[i] ?? 0) > (s.plusDi14[i] ?? 0) ? -1 : 0;
      const priorSide = (s.plusDi14[i - 1] ?? 0) > (s.minusDi14[i - 1] ?? 0) ? 1
        : (s.minusDi14[i - 1] ?? 0) > (s.plusDi14[i - 1] ?? 0) ? -1 : 0;
      return current >= 22 && side !== 0 && (previous < 20 || side !== priorSide) ? side : 0;
    }
    case "psarReversal": {
      const side = (s.psarSide[i] ?? 0) as Side | 0;
      return side !== 0 && side !== s.psarSide[i - 1] ? side : 0;
    }
    case "stochasticReclaim": {
      const currentK = s.stochasticK[i] ?? 50;
      const previousK = s.stochasticK[i - 1] ?? 50;
      const currentD = s.stochasticD[i] ?? 50;
      const previousD = s.stochasticD[i - 1] ?? 50;
      if (previousK <= previousD && currentK > currentD && Math.min(previousK, currentK) <= 20) return 1;
      if (previousK >= previousD && currentK < currentD && Math.max(previousK, currentK) >= 80) return -1;
      return 0;
    }
    case "obvTrend": {
      const previous = (s.obv[i - 1] ?? 0) - (s.obvEma20[i - 1] ?? 0);
      const current = (s.obv[i] ?? 0) - (s.obvEma20[i] ?? 0);
      const aligned = bars[i]!.c - bars[Math.max(0, i - 3)]!.c;
      if (previous <= 0 && current > 0 && aligned > 0) return 1;
      if (previous >= 0 && current < 0 && aligned < 0) return -1;
      return 0;
    }
    case "cciReversion": {
      const previous = s.cci20[i - 1] ?? 0;
      const current = s.cci20[i] ?? 0;
      if (previous < -100 && current >= -100) return 1;
      if (previous > 100 && current <= 100) return -1;
      return 0;
    }
    case "vwapCross": {
      const priorClose = bars[i - 1]!.c;
      const priorVwap = s.vwap60[i - 1] ?? priorClose;
      const currentVwap = s.vwap60[i] ?? b.c;
      const averageVolume = s.vol[i] ?? 0;
      if (priorClose <= priorVwap && b.c > currentVwap && impulse > 0.1 && b.v >= averageVolume * 0.75) return 1;
      if (priorClose >= priorVwap && b.c < currentVwap && impulse < -0.1 && b.v >= averageVolume * 0.75) return -1;
      return 0;
    }
    case "signals": {
      const familyVotes = (index: number) => {
        let long = 0, short = 0;
        for (const group of SIGNAL_SOURCE_GROUPS) {
          const votes = group.map((source) => signalAt(source, bars, s, index)).filter((side) => side !== 0);
          if (votes.includes(1) && votes.includes(-1)) continue;
          if (votes.includes(1)) long++;
          if (votes.includes(-1)) short++;
        }
        return { long, short };
      };
      const current = familyVotes(i);
      const prior = familyVotes(i - 1);
      if (current.long >= 2 && current.short === 0 && prior.long < 2) return 1;
      if (current.short >= 2 && current.long === 0 && prior.short < 2) return -1;
      return 0;
    }
    case "pullback": {
      const prev = bars[i - 1]!;
      const fast = s.ema9[i]!;
      const slow = s.ema21[i]!;
      const priorFast = s.ema9[i - 1]!;
      if (
        fast - slow > 0.15 * a &&
        prev.c <= priorFast &&
        b.c > fast &&
        impulse > 0.12 &&
        b.c - fast < a
      )
        return 1;
      if (
        slow - fast > 0.15 * a &&
        prev.c >= priorFast &&
        b.c < fast &&
        impulse < -0.12 &&
        fast - b.c < a
      )
        return -1;
      return 0;
    }
    case "rangeFade": {
      let high = -Infinity;
      let low = Infinity;
      for (let k = i - 8; k < i; k++) {
        high = Math.max(high, bars[k]!.h);
        low = Math.min(low, bars[k]!.l);
      }
      if (b.l < low && b.c > low && b.c - b.l > 0.4 * a && b.c >= b.o) return 1;
      if (b.h > high && b.c < high && b.h - b.c > 0.4 * a && b.c <= b.o) return -1;
      return 0;
    }
    case "direction": {
      const prev = (s.ema9[i - 1] ?? 0) - (s.ema21[i - 1] ?? 0);
      const now = (s.ema9[i] ?? 0) - (s.ema21[i] ?? 0);
      if (prev <= 0 && now > 0) return 1;
      if (prev >= 0 && now < 0) return -1;
      return 0;
    }
    case "move":
      if (impulse > 0.35) return 1;
      if (impulse < -0.35) return -1;
      return 0;
    case "break": {
      let hi = -Infinity;
      let lo = Infinity;
      for (let k = Math.max(0, i - 8); k < i; k++) {
        hi = Math.max(hi, bars[k]!.h);
        lo = Math.min(lo, bars[k]!.l);
      }
      if (b.c > hi) return 1;
      if (b.c < lo) return -1;
      return 0;
    }
    case "rsi": {
      const r = s.rsi[i] ?? 50;
      const p = s.rsi[i - 1] ?? 50;
      if (p < 35 && r >= 35) return 1;
      if (p > 65 && r <= 65) return -1;
      return 0;
    }
    case "macd": {
      const m0 = (s.ema12[i - 1] ?? 0) - (s.ema26[i - 1] ?? 0);
      const m1 = (s.ema12[i] ?? 0) - (s.ema26[i] ?? 0);
      if (m0 <= 0 && m1 > 0) return 1;
      if (m0 >= 0 && m1 < 0) return -1;
      return 0;
    }
    case "bollinger": {
      const mid = s.mid[i] ?? b.c;
      const sd = s.sd[i] ?? 0;
      if (!(sd > 0)) return 0;
      if (b.c < mid - 2 * sd) return 1;
      if (b.c > mid + 2 * sd) return -1;
      return 0;
    }
    case "ema":
      if (b.c > (s.ema21[i] ?? b.c) && bars[i - 1]!.c <= (s.ema21[i - 1] ?? b.c)) return 1;
      if (b.c < (s.ema21[i] ?? b.c) && bars[i - 1]!.c >= (s.ema21[i - 1] ?? b.c)) return -1;
      return 0;
    case "active": {
      const vol = s.vol[i] || b.v || 1;
      if (b.v < vol) return 0;
      if (impulse > 0.25) return 1;
      if (impulse < -0.25) return -1;
      return 0;
    }
    default:
      return 0;
  }
}

export type IndicationRow = {
  name: Indication;
  side: Side | 0;
  detail: string;
};

export function indicationBoard(bars: Bar[]): IndicationRow[] {
  const closed = closedBars(bars);
  if (closed.length < 24) {
    return INDICATIONS.map((name) => ({
      name,
      side: 0 as const,
      detail: "waiting for closed bars",
    }));
  }
  const series = buildSeries(closed);
  const i = closed.length - 1;
  const b = closed[i]!;
  const a = Math.max(series.atr[i] ?? 0, b.c * 0.0004);
  const impulse = (b.c - b.o) / a;
  const z = (series.sd[i] ?? 0) > 0 ? (b.c - (series.mid[i] ?? b.c)) / (series.sd[i] ?? 1) : 0;
  return INDICATIONS.map((name) => {
    const side = signalAt(name, closed, series, i);
    const detail = isResearchIndication(name)
      ? researchProfiles[name].id
      : name === "direction"
        ? `ema9 ${series.ema9[i]!.toFixed(4)} · ema21 ${series.ema21[i]!.toFixed(4)}`
        : name === "move"
          ? `impulse ${impulse.toFixed(2)} ATR`
          : name === "break"
            ? `close ${b.c} vs prior 8-bar range`
            : name === "rsi"
              ? `RSI ${series.rsi[i]!.toFixed(1)}`
              : name === "macd"
                ? `macd ${((series.ema12[i] ?? 0) - (series.ema26[i] ?? 0)).toFixed(4)}`
                : name === "bollinger"
                  ? `z ${z.toFixed(2)}`
                  : name === "ema"
                    ? `close vs ema21 ${((b.c / (series.ema21[i] || b.c) - 1) * 100).toFixed(3)}%`
                    : name === "pullback"
                      ? `EMA9 / EMA21 ${(series.ema9[i]! / series.ema21[i]!).toFixed(3)}`
                      : name === "rangeFade"
                        ? `Band deviation ${z.toFixed(2)} · RSI ${series.rsi[i]!.toFixed(1)}`
                        : name === "volumeBreak" || name === "squeezeBreak"
                          ? `Volume ${b.v.toFixed(2)} · range and volatility filter`
                          : name === "momentumPullback" || name === "rsiRecovery"
                            ? `RSI ${series.rsi[i]!.toFixed(1)} · EMA trend`
                          : name === "adxTrend"
                            ? `ADX ${series.adx14[i]!.toFixed(1)} · +DI ${series.plusDi14[i]!.toFixed(1)} / −DI ${series.minusDi14[i]!.toFixed(1)}`
                            : name === "psarReversal"
                              ? `PSAR direction ${series.psarSide[i]}`
                              : name === "stochasticReclaim"
                                ? `%K ${series.stochasticK[i]!.toFixed(1)} · %D ${series.stochasticD[i]!.toFixed(1)}`
                                : name === "obvTrend"
                                  ? `OBV ${series.obv[i]!.toFixed(0)} vs EMA ${series.obvEma20[i]!.toFixed(0)}`
                                  : name === "cciReversion"
                                    ? `CCI ${series.cci20[i]!.toFixed(1)}`
                                    : name === "vwapCross"
                                      ? `close vs rolling VWAP ${(b.c / (series.vwap60[i] || b.c) - 1) * 100}%`
                                      : name === "signals"
                                        ? "two or more aligned source families"
                        : `vol ${b.v.toFixed(2)} vs ema ${series.vol[i]!.toFixed(2)}`;
    return { name, side, detail };
  });
}

export function lastClosedBar(bars: Bar[]): Bar | undefined {
  const last = bars.at(-1);
  return last?.closed === false || (last?.closed === undefined && bars.length > 1)
    ? bars.at(-2)
    : last;
}

function closedBars(bars: Bar[]): Bar[] {
  return lastClosedBar(bars) === bars.at(-1) ? bars : bars.slice(0, -1);
}

function indexAfter(bars: Bar[], t: number): number {
  let lo = 0;
  let hi = bars.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (bars[mid]!.t <= t) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function pushPnl(cell: Cell, pnl: number) {
  if (!Number.isFinite(pnl)) return;
  cell.n += 1;
  cell.net += pnl;
  cell.lastN.push(pnl);
  if (cell.lastN.length > LASTN.eval) cell.lastN.shift();
  if (pnl >= 0) {
    cell.wins += 1;
    cell.gw += pnl;
  } else cell.gl += Math.abs(pnl);
  cell.pf = cell.gl < 1e-12 ? (cell.gw > 1e-12 ? 4 : 0) : cell.gw / cell.gl;
}

function passedBase(cell: Cell, floors: Floors, settings?: PfSettings) {
  const lifetimeFloor = requiredPf(Math.max(floors.base, floors.overall), cell.n, settings);
  return (
    cell.n >= BASE_MIN_CLOSES &&
    cell.pf >= lifetimeFloor &&
    cell.net > 0 &&
    !(cell.pf >= PF_NO_LOSS_NEAR && cell.net <= 1e-6)
  );
}

function cellExecutionGate(cell: Cell, floors: Floors, settings?: PfSettings) {
  const { lastN } = cell;
  return finalExecutionGate(lastN.length, (offset) => lastN[lastN.length - 1 - offset]!,
    requiredPf(Math.max(floors.base, floors.short, floors.overall), LASTN.exec, settings));
}

export function gateCell(cell: Cell, floors: Floors, settings?: PfSettings) {
  const recent = Math.max(0, cell.lastN.length - LASTN.valid);
  const suspension = Math.max(0, cell.lastN.length - LASTN.disable);
  let gains = 0;
  let losses = 0;
  let net = 0;
  let suspensionNet = 0;
  let recentGains = 0;
  let recentLosses = 0;
  for (let i = recent; i < cell.lastN.length; i++) {
    const pnl = cell.lastN[i]!;
    net += pnl;
    if (pnl > 0) gains += pnl;
    else if (pnl < 0) losses -= pnl;
    if (i >= suspension) {
      suspensionNet += pnl;
      if (pnl > 0) recentGains += pnl;
      else if (pnl < 0) recentLosses -= pnl;
    }
  }
  const samples = cell.lastN.length - recent;
  const required = settings?.autoPf ? settings.autoPfSamples : LASTN.minSamples;
  const recentFloor = requiredPf(floors.short, samples, settings);
  cell.requiredRecentPf = recentFloor;
  const pass = samples >= required && profitFactor(gains, losses) >= recentFloor && net >= 0;
  const proven = passedBase(cell, floors, settings);
  const followThrough =
    !settings?.autoPf ||
    !settings.autoPfRecent ||
    cell.lastN.length - suspension < Math.max(3, Math.ceil(required / 2)) ||
    (suspensionNet > 0 &&
      profitFactor(recentGains, recentLosses) >= Math.max(floors.base, floors.short, 1));
  cell.validExec =
    cell.liveFloor && proven && pass && followThrough &&
    cellExecutionGate(cell, floors, settings) === "passed";
  cell.disabled =
    !cell.validExec && cell.lastN.length - suspension >= LASTN.minSamples && suspensionNet < 0;
}

function blankCell(
  symbol: string,
  config: (typeof STRATEGY_CONFIGS)[number],
  interval: CandleInterval = "1h",
): Cell {
  const { key, indication, tpAtr, slOfTp, liveFloor, coordination } = config;
  return {
    id: `${interval === "1h" ? "" : `${interval}|`}${symbol}|${key}`,
    symbol,
    indication,
    interval,
    tpAtr,
    slOfTp,
    liveFloor,
    coordination,
    n: 0,
    wins: 0,
    gw: 0,
    gl: 0,
    net: 0,
    pf: 0,
    validExec: false,
    disabled: false,
    lastN: [],
    cursorT: 0,
    side: 0,
    leg: null,
  };
}

export function exitOnBar(
  side: Side,
  tp: number,
  sl: number,
  bar: Bar,
  hold: number,
  maxHold = MAX_HOLD,
): { exit: number; reason: "tp" | "sl" | "time" } | null {
  const hitTp = side > 0 ? bar.h >= tp : bar.l <= tp;
  const hitSl = side > 0 ? bar.l <= sl : bar.h >= sl;
  if (!(hitTp || hitSl || hold >= maxHold)) return null;
  // OHLC does not establish which trigger traded first. Use the adverse fill.
  if (hitSl) return { exit: side > 0 ? Math.min(bar.o, sl) : Math.max(bar.o, sl), reason: "sl" };
  if (hitTp) return { exit: tp, reason: "tp" };
  return { exit: bar.c, reason: "time" };
}

function advance(
  cell: Cell,
  bars: Bar[],
  sides: Array<Side | 0>,
  atr: number[],
  notional: number,
  from: number,
  capped: boolean,
  coordinated: boolean,
  trailRules: StrategySettings | undefined,
  interval: CandleInterval,
  push: (fill: TapeFill) => void,
) {
  const start = Math.max(from, WARMUP);
  const maxHold = CANDLE_INTERVALS[interval] <= 15 * 60_000 && trailRules
    ? Math.ceil(trailRules.microHoldMinutes * 60_000 / CANDLE_INTERVALS[interval])
    : MAX_HOLD;
  for (let i = start; i < bars.length; i++) {
    const b = bars[i]!;
    cell.cursorT = b.t;
    if (!cell.leg) {
      // The coordinated shadow tape uses the same prior-close signal and next open as replay.
      const signalBar = coordinated ? i - 1 : i;
      const side = sides[signalBar] ?? 0;
      if (!side) continue;
      const entry = coordinated ? b.o : b.c;
      const a = coordinated ? (atr[signalBar] ?? 0) : Math.max(atr[i] ?? 0, b.c * 0.0004);
      const tpDist = targetDistance(cell.tpAtr, a, entry, POSITION_RT_COST_PCT,
        CANDLE_INTERVALS[interval] <= 15 * 60_000 ? trailRules?.microTargetCosts : 0);
      const slDist = cell.slOfTp * tpDist;
      const tp = entry + side * tpDist;
      const sl = entry - side * slDist;
      if (!(tp > 0 && sl > 0)) continue;
      const planned = coordinated
        ? notional * sizeAfterLosses(cell.lastN.at(-2), cell.lastN.at(-1))
        : notional;
      cell.side = side;
      cell.leg = {
        side, entry, tp, sl,
        qty: capped
          ? stopCappedQty(planned, entry, slDist, POSITION_RT_COST_PCT, coordinated ? side : 0)
          : notional / entry,
        hold: 0,
      };
      if (!coordinated) continue;
    }
    const leg = cell.leg;
    const hit = exitOnBar(leg.side, leg.tp, leg.sl, b, ++leg.hold, maxHold);
    if (!hit) {
      if (coordinated)
        advanceProtection(leg, b, cell.coordination ?? "fixed", POSITION_RT_COST_PCT, trailRules);
      continue;
    }
    const pnl = closePnl(leg.side, leg.entry, hit.exit, leg.qty);
    pushPnl(cell, pnl);
    push({
      id: `i:${cell.id}:${b.t}`,
      tape: "intern",
      symbol: cell.symbol,
      combo: comboId(cell.tpAtr, cell.slOfTp),
      pnl,
      px: hit.exit,
      ts: b.t,
      side: leg.side,
      indication: cell.indication,
      coordination: cell.coordination,
    });
    cell.leg = null;
  }
  const last = bars.at(-1);
  if (last) cell.cursorT = last.t;
  cell.signal = sides[bars.length - 1] ?? 0;
  if (!cell.leg) cell.side = cell.signal;
}

function advanceProtection(
  leg: OpenLeg,
  bar: Bar,
  coordination: Coordination,
  cost: number,
  trailRules?: TrailRules,
) {
  if (coordination === "fixed") return;
  const peak = leg.favorable ?? leg.entry;
  leg.favorable = leg.side > 0 ? Math.max(peak, bar.h) : Math.min(peak, bar.l);
  leg.sl = protectiveStop(
    coordination,
    leg.side,
    leg.entry,
    leg.tp,
    leg.sl,
    leg.favorable,
    cost,
    trailRules,
  );
}

export function syncBooks(
  prev: Cell[],
  books: { symbol: string; bars: Bar[] }[],
  equity: number,
  floors: Floors,
  connection?: ConnectionId,
  options?: {
    coordinated: boolean;
    trailing: boolean;
    trailRules?: StrategySettings;
    interval?: CandleInterval;
  },
): { cells: Cell[]; internFills: TapeFill[]; closes: number; valid: number; symbols: number } {
  const byId = new Map(prev.map((c) => [c.id, c]));
  const notional = positionNotional(equity);
  const interval = options?.interval ?? "1h";
  const step = CANDLE_INTERVALS[interval];
  const configs = !connection
    ? STRATEGY_CONFIGS
    : options?.coordinated !== true
      ? EXECUTION_CONFIGS
      : coordinatedConfigs(options.trailing, options.trailRules, step);
  const indications = options?.coordinated
    ? (options.trailRules?.enabledIndications ?? LEGACY_INDICATIONS)
    : LEGACY_INDICATIONS;
  const cells: Cell[] = [];
  const cap = 240;
  const ring: TapeFill[] = [];
  let seq = 0;
  const push = (fill: TapeFill) => {
    if (seq < cap) ring.push(fill);
    else ring[seq % cap] = fill;
    seq += 1;
  };
  let closes = 0;
  let symbols = 0;
  for (const book of books) {
    const bars = closedBars(saneBars(book.bars));
    if (bars.length < 24) continue;
    symbols += 1;
    const lastT = bars.at(-1)!.t;
    const excluded = excludedConfigurations(step === REPLAY_HOUR ? connection : undefined, lastT + step);
    const series = buildSeries(bars);
    const sides = {} as Record<Indication, Array<Side | 0>>;
    const coordinatedSignalStart = options?.coordinated ? WARMUP - 1 : WARMUP;
    for (const indication of indications) {
      const row: Array<Side | 0> = new Array(bars.length).fill(0);
      for (let i = coordinatedSignalStart; i < bars.length; i++) row[i] = signalAt(indication, bars, series, i);
      sides[indication] = row;
    }
    for (const config of configs) {
      const marketKey = `${book.symbol}|${config.key}`;
      if (excluded.has(marketKey)) continue;
      const id = `${interval === "1h" ? "" : `${interval}|`}${marketKey}`;
      const prior = byId.get(id);
      const cell =
        prior && prior.cursorT <= lastT
          ? { ...prior, lastN: prior.lastN.slice(), leg: prior.leg ? { ...prior.leg } : null }
          : blankCell(book.symbol, config, interval);
      const from = cell.cursorT ? indexAfter(bars, cell.cursorT) : WARMUP;
      const before = cell.n;
      advance(
        cell,
        bars,
        sides[config.indication]!,
        series.atr,
        notional,
        from,
        Boolean(connection),
        options?.coordinated === true,
        options?.trailRules,
        interval,
        push,
      );
      closes += cell.n - before;
      gateCell(cell, floors, options?.coordinated ? options.trailRules : undefined);
      cells.push(cell);
    }
  }
  let valid = 0;
  for (const c of cells) if (c.validExec && !c.disabled) valid += 1;
  const internFills = seq <= cap ? ring : ring.slice(seq % cap).concat(ring.slice(0, seq % cap));
  return { cells, internFills, closes, valid, symbols };
}

export function applyFloors(cells: Cell[], floors: Floors, settings?: PfSettings): Cell[] {
  return cells.map((c) => {
    const next = { ...c, lastN: c.lastN, leg: c.leg };
    gateCell(next, floors, settings);
    return next;
  });
}

export type SizeOpts = {
  block: boolean;
  axis: boolean;
  normalLive: boolean;
  hedge: boolean;
  floors?: Floors;
  trailing?: boolean;
  strategies?: StrategySettings;
  evidence?: RelationLedger;
  actions?: StrategyActions;
  limit?: number;
  interval?: CandleInterval;
  // Paper engine's entry gates and Block counts (live-gates.ts). Absent means the gates are off.
  gates?: LiveGates;
  // Configurations whose entry is already a shadow: they are not opened again while the shadow runs.
  shadowed?: ReadonlySet<string>;
};

export function sizedNotional(base: number, opts: { block: boolean; axis: boolean }): number {
  if (!(base > 0)) return 0;
  if (opts.axis && opts.block) {
    const ax = axisQty(base);
    const bl = blockQty(base);
    return capTotalQty(base, ax - base + (bl - base));
  }
  if (opts.axis) return axisQty(base);
  if (opts.block) return blockQty(base);
  return base;
}

export function openFromPerforming(
  cells: Cell[],
  marks: Record<string, { price: number; atr: number }>,
  equity: number,
  opts: SizeOpts,
  scope: { system: string; connection: string },
): LivePos[] {
  const ranked = cells
    .filter(
      (c) => c.validExec && !c.disabled && c.liveFloor && c.net > 0 && (c.signal ?? c.side) !== 0,
    )
    .filter((c) => opts.normalLive || c.indication !== "direction")
    .filter((c) => opts.trailing !== false || !c.coordination || c.coordination === "fixed")
    .flatMap((cell) => {
      const { lastN } = cell;
      const score = lastExecutionPf(lastN.length, (offset) => lastN[lastN.length - 1 - offset]!);
      const floors = opts.floors ?? DEFAULT_FLOORS;
      const floor = requiredPf(Math.max(floors.base, floors.short, floors.overall), LASTN.exec, opts.strategies);
      return score !== undefined && score > 1 && score >= floor ? [{ cell, score }] : [];
    })
    .sort((a, b) => b.score - a.score || b.cell.pf - a.cell.pf || b.cell.net - a.cell.net);

  const seen = new Set<string>();
  const symbols = new Set<string>();
  const out: LivePos[] = [];
  const base = positionNotional(equity) * (opts.strategies?.volumeFactor ?? 1);
  const actions = opts.actions ?? newStrategyActions();
  // Shadows are not legs: the limit counts executed entries only.
  let opened = 0;
  for (const { cell: c } of ranked) {
    if (opened >= (opts.limit ?? MAX_LIVE_LEGS)) break;
    const key = `${c.symbol}:${c.indication}`;
    if (seen.has(key)) continue;
    if (opts.shadowed?.has(c.id)) continue;
    if (!opts.hedge && symbols.has(c.symbol)) continue;
    const m = marks[c.symbol];
    if (!m || !(m.price > 0) || !(m.atr > 0)) continue;
    seen.add(key);
    symbols.add(c.symbol);
    const side = (c.signal ?? c.side) as Side;
    const a = Math.max(m.atr, m.price * 0.0004);
    const interval = opts.interval ?? "1h";
    const tpDist = targetDistance(c.tpAtr, a, m.price, POSITION_RT_COST_PCT,
      CANDLE_INTERVALS[interval] <= 15 * 60_000 ? opts.strategies?.microTargetCosts : 0);
    const slDist = c.slOfTp * tpDist;
    const tp = m.price + side * tpDist;
    const sl = m.price - side * slDist;
    if (!(tp > 0 && sl > 0)) continue;
    // The gates decide for an entry the replay would also consider (managedHoldout): a free configuration with valid exit
    // levels. An entry they do not execute runs as a shadow: unit size, the same exit, and no capacity or money.
    const gates = opts.gates;
    const gate = gates && opts.strategies ? gates.decide(c.id, opts.strategies) : null;
    if (gate && !gate.execute) {
      out.push({
        id: `s:${TAG}${scope.connection}:${c.id}:${c.cursorT}`,
        symbol: c.symbol,
        side,
        qty: 1,
        qtyBase: 1,
        entry: m.price,
        mark: m.price,
        peak: m.price,
        tp,
        sl,
        combo: comboId(c.tpAtr, c.slOfTp),
        indication: c.indication,
        coordination: c.coordination,
        configId: c.id,
        trailRules: opts.strategies
          ? { trailActivation: opts.strategies.trailActivation, trailDistance: opts.strategies.trailDistance }
          : undefined,
        interval,
        maxHoldBars: CANDLE_INTERVALS[interval] <= 15 * 60_000 && opts.strategies
          ? Math.ceil(opts.strategies.microHoldMinutes * 60_000 / CANDLE_INTERVALS[interval])
          : MAX_HOLD,
        hold: 0,
        dca: 0,
        openedAt: Date.now(),
        system: scope.system,
        connection: scope.connection,
        type: "position",
        gate,
        shadow: true,
      });
      continue;
    }
    // The Block count (count model) is read from its own tapes, as in managedHoldout. Entries sized at a count run with
    // scale-in off, so the count alone sets their volume.
    const tape = `${c.id}|${side}`;
    const countChoice = gates && opts.strategies && opts.strategies.block && opts.strategies.blockModel === "count"
      ? chooseBlockCount(
          opts.strategies,
          gates.baseCloses(tape),
          (count) => gates.countCloses(tape, count),
          (count) => gates.countLifecycle(tape, count),
        )
      : null;
    const funded = opts.strategies
      ? base * sizeAfterLosses(c.lastN.at(-2), c.lastN.at(-1)) * (gate?.multiplier ?? 1) * (countChoice?.multiplier ?? 1)
      : sizedNotional(base, {
          block: opts.block && c.pf >= (opts.floors?.block ?? 0),
          axis: opts.axis && c.pf >= (opts.floors?.axis ?? 0),
        });
    const exact = opts.evidence?.recent(`${c.id}|${side}`) ?? [];
    const related = opts.strategies
      ? (opts.evidence?.recent(relationKey(opts.strategies.relateScope, c.symbol, side, interval)) ?? [])
      : [];
    const entrySettings = opts.strategies && countChoice ? { ...opts.strategies, block: false } : opts.strategies;
    const { qty, plan, sizing } = opts.strategies
      ? managedEntry(
          { notional: funded, entry: m.price, stop: sl, target: tp, cost: POSITION_RT_COST_PCT },
          entrySettings ?? opts.strategies,
          c.lastN,
          related,
          actions,
          exact,
        )
      : {
          qty: stopCappedQty(funded, m.price, slDist, POSITION_RT_COST_PCT),
          plan: undefined,
          sizing: undefined,
        };
    if ((countChoice?.count ?? 0) > 0 || (gate?.multiplier ?? 1) > 1) actions.block++;
    opened++;
    out.push({
      id: `x:${TAG}${scope.connection}:${c.id}:${c.cursorT}`,
      symbol: c.symbol,
      side,
      qty,
      qtyBase: stopCappedQty(
        base,
        m.price,
        slDist,
        POSITION_RT_COST_PCT,
        opts.strategies ? side : 0,
      ),
      entry: m.price,
      mark: m.price,
      peak: m.price,
      tp,
      sl,
      combo: comboId(c.tpAtr, c.slOfTp),
      indication: c.indication,
      coordination: c.coordination,
      configId: c.id,
      trailRules: opts.strategies
        ? {
            trailActivation: opts.strategies.trailActivation,
            trailDistance: opts.strategies.trailDistance,
          }
        : undefined,
      plan,
      sizing,
      interval,
      maxHoldBars: CANDLE_INTERVALS[interval] <= 15 * 60_000 && opts.strategies
        ? Math.ceil(opts.strategies.microHoldMinutes * 60_000 / CANDLE_INTERVALS[interval])
        : MAX_HOLD,
      hold: 0,
      dca: 0,
      openedAt: Date.now(),
      system: scope.system,
      connection: scope.connection,
      type: "position",
      gate: gate ?? undefined,
      blockCount: countChoice ? countChoice.count : undefined,
    });
  }
  return out;
}

export function mergeFills(prev: TapeFill[], next: TapeFill[], cap = 240): TapeFill[] {
  if (!next.length) return prev;
  const seen = new Set(prev.map((f) => f.id));
  const add = next.filter((f) => !seen.has(f.id));
  if (!add.length) return prev;
  return [...add].reverse().concat(prev).slice(0, cap);
}

export function markPositions(
  positions: LivePos[],
  prices: Record<string, number>,
  opts: {
    trail: boolean;
    dca: boolean;
    block?: boolean;
    equity: number;
    asOf?: number;
    legacyDca?: boolean;
  },
): {
  open: LivePos[];
  closed: { pos: LivePos; pnl: number; px: number; reason: string }[];
  dca: LivePos[];
  block: LivePos[];
} {
  const open: LivePos[] = [];
  const closed: { pos: LivePos; pnl: number; px: number; reason: string }[] = [];
  const dca: LivePos[] = [];
  const block: LivePos[] = [];
  const base = positionNotional(opts.equity);
  for (const p of positions) {
    const px = prices[p.symbol];
    if (!(px > 0)) {
      open.push(p);
      continue;
    }
    const asOf = opts.asOf ?? 0;
    const intervalMs = CANDLE_INTERVALS[p.interval ?? "1h"];
    const elapsed =
      asOf > 0 ? Math.floor(asOf / intervalMs) - Math.floor(p.openedAt / intervalMs) : p.hold;
    const next: LivePos = {
      ...p,
      plan: p.plan ? { ...p.plan } : undefined,
      mark: px,
      hold: Math.max(p.hold, elapsed),
    };
    if (next.side > 0) next.peak = Math.max(next.peak, px);
    else next.peak = Math.min(next.peak, px);
    if (opts.trail && !next.coordination) {
      const dist = next.peak * (TRAIL_PCT / 100);
      if (next.side > 0) next.sl = Math.min(next.tp, Math.max(next.sl, next.peak - dist));
      else next.sl = Math.max(next.tp, Math.min(next.sl, next.peak + dist));
    }
    next.qty = Math.min(next.qty, next.qtyBase * MAX_MUL);
    const hitTp = next.side > 0 ? px >= next.tp : px <= next.tp;
    const hitSl = next.side > 0 ? px <= next.sl : px >= next.sl;
    if (hitSl) {
      // A stop-market order can gap past its trigger; paper uses the observed quote.
      const exit = px;
      closed.push({
        pos: next,
        pnl: closePnl(next.side, next.entry, exit, next.qty, next.roundTripCost),
        px: exit,
        reason: "sl",
      });
    } else if (hitTp) {
      closed.push({
        pos: next,
        pnl: closePnl(next.side, next.entry, next.tp, next.qty, next.roundTripCost),
        px: next.tp,
        reason: "tp",
      });
    } else if (next.hold >= (next.maxHoldBars ?? MAX_HOLD)) {
      closed.push({
        pos: next,
        pnl: closePnl(next.side, next.entry, px, next.qty, next.roundTripCost),
        px,
        reason: "hold",
      });
    } else {
      if (opts.trail && next.coordination) {
        next.sl = protectiveStop(
          next.coordination,
          next.side,
          next.entry,
          next.tp,
          next.sl,
          next.peak,
          next.roundTripCost ?? POSITION_RT_COST_PCT,
          next.trailRules,
        );
      }
      if (next.plan) {
        const adjusted = adjustPosition(
          next,
          px,
          next.roundTripCost ?? POSITION_RT_COST_PCT,
          opts.block === true,
          opts.dca,
        );
        if (adjusted === "dca") {
          next.dca++;
          dca.push(next);
        }
        if (adjusted === "block") block.push(next);
      } else if (opts.dca && opts.legacyDca !== false && !next.configId && next.dca < 2) {
        const adverse = next.side > 0 ? next.entry - px : px - next.entry;
        const room = next.qtyBase * MAX_MUL - next.qty;
        if (adverse > Math.abs(next.entry - next.sl) * 0.45 && room > 0) {
          const add = Math.min(room, base / px);
          if (add > 0) {
            next.entry = (next.entry * next.qty + px * add) / (next.qty + add);
            next.qty += add;
            next.dca += 1;
            dca.push(next);
          }
        }
      }
      open.push(next);
    }
  }
  return { open, closed, dca, block };
}

export function headline(
  livePnls: { symbol: string; combo: string; pnl: number }[],
  minPf = PF.short,
) {
  const map = new Map<string, { n: number; net: number; pnls: number[] }>();
  for (const r of livePnls) {
    const k = `${r.symbol}|${r.combo}`;
    const g = map.get(k) ?? { n: 0, net: 0, pnls: [] };
    g.n += 1;
    g.net += r.pnl;
    g.pnls.push(r.pnl);
    map.set(k, g);
  }
  return [...map.entries()]
    .map(([id, g]) => ({ id, n: g.n, net: g.net, pf: pfFromPnls(g.pnls.map((pnl) => ({ pnl }))) }))
    .filter((r) => r.n >= 4 && r.net > 0 && r.pf >= minPf)
    .sort((a, b) => b.pf - a.pf);
}

export function greenHour(fills: TapeFill[], now: number) {
  const start = now - (now % 3_600_000);
  let n = 0;
  let net = 0;
  for (const f of fills) {
    if (f.tape === "live" && f.ts >= start) {
      n += 1;
      net += f.pnl;
    }
  }
  if (!(n > 0)) return { green: false, code: "G0" as const, n, net };
  return { green: net >= 0, code: (net >= 0 ? "G1" : "R1") as "G1" | "R1", n, net };
}

export function systemNet(closed: number, positions: LivePos[]): number {
  let open = 0;
  for (const p of positions) open += closePnl(p.side, p.entry, p.mark, p.qty, p.roundTripCost);
  return closed + open;
}

export function cellRollup(cells: Cell[]) {
  let valid = 0;
  let disabled = 0;
  let net = 0;
  let samples = 0;
  for (const c of cells) {
    if (c.validExec && !c.disabled) valid += 1;
    if (c.disabled) disabled += 1;
    net += c.net;
    samples += c.n;
  }
  return { valid, disabled, net, samples, n: cells.length };
}

export function barSignature(books: { symbol: string; bars: Bar[] }[]): string {
  let sig = "";
  for (const b of books) {
    const last = lastClosedBar(b.bars);
    const length = b.bars.length - Number(last !== b.bars.at(-1));
    sig += `${b.symbol}:${last?.t ?? 0}:${length}|`;
  }
  return sig;
}

export type HourPoint = {
  t: number;
  trades: number;
  wins: number;
  losses: number;
  realized: number;
  mtm: number;
  net: number;
  pf: number;
  grossProfit: number;
  grossLoss: number;
  openLegs: number;
};

type HourAcc = Omit<HourPoint, "net" | "pf">;
export type ReplayFillAudit = {
  t: number; symbol: string; indication: Indication; tpAtr: number; slOfTp: number;
  coordination: Coordination; reason: "tp" | "sl" | "time" | "boundary"; pnl: number;
};
type ReplayGate = { cell: Cell; floors: Floors; settings: StrategySettings; baseOnly?: boolean; finalOnly?: boolean };

function replayGateOpen(gate: ReplayGate): boolean {
  const { cell, floors, settings } = gate;
  if (gate.baseOnly) return passedBase(cell, floors, settings);
  if (!gate.finalOnly) return cell.validExec;
  return cellExecutionGate(cell, floors, settings) === "passed";
}
type EquityStats = { net: number; peak: number; trough: number; drawdown: number };
type IndicationSummary = ReplaySummary & {
  selected: number;
  bookLive: HourPoint[];
  equity: EquityStats;
};

type ReplaySummary = {
  net: number;
  samples: number;
  wins: number;
  green: number;
  pf: number;
  grossProfit: number;
  grossLoss: number;
  drawdown: number;
};

export type SessionReport = {
  ready: boolean;
  note: string;
  pre: HourPoint[];
  live: HourPoint[];
  promoted: HourPoint[];
  proven: number;
  symbols: number;
  profile: ReplayProfile;
  interval: CandleInterval;
  preHours: number;
  replayHours: number;
  evaluatedConfigs: number;
  disabledConfigs: number;
  rejectedPf: number;
  strategyActions: StrategyActions;
  indicationSummaries?: Partial<Record<Indication, IndicationSummary>>;
  unavailable: string[];
  preNet: number;
  liveNet: number;
  promotedNet: number;
  greenPre: number;
  greenLive: number;
  greenPromoted: number;
  prePf: number;
  livePf: number;
  promotedPf: number;
  samplesPre: number;
  samplesLive: number;
  samplesPromoted: number;
  bookPre: HourPoint[];
  bookLive: HourPoint[];
  bookNetPre: number;
  bookNetLive: number;
  bookDrawdownPre: number;
  bookDrawdownLive: number;
  bookEquityLive: EquityStats;
  greenBookPre: number;
  greenBookLive: number;
  bookNames: string[];
  selected: {
    name: string;
    symbol: string;
    requiredPf: number;
    pre: ReplaySummary;
    replay: ReplaySummary;
  }[];
  // Executed legs of the coordinated replay (set only for coordinated runs with strategies).
  legs?: ReplayLeg[];
};

export type ReplaySize = "base" | "block" | "axis" | "both";

export type QualifiedReplay = {
  symbol: string;
  key: string;
  samples: number;
  grossProfit: number;
  grossLoss: number;
};

export type ReplayOpts = {
  hours?: number;
  preHours?: number;
  interval?: CandleInterval;
  indication?: Indication;
  range?: "short" | "wide";
  size?: ReplaySize;
  end?: number;
  costs?: Readonly<Record<string, number>>;
  connection?: ConnectionId;
  profile?: ReplayProfile;
  onQualified?: (row: QualifiedReplay) => void;
  onBaseQualified?: (row: QualifiedReplay & {
    indication: Indication;
    range: "short" | "wide";
    side: Side;
    tpAtr: number;
    slOfTp: number;
  }) => void;
  strategies?: StrategySettings;
  trailing?: boolean;
  selectedOnly?: boolean;
  reselectHours?: number;
  independentIndications?: boolean;
  /** Portfolio accepts each qualified symbol/indication independently. */
  executionScope?: "symbol" | "indication";
  /** Re-rank prequalified alternatives before each entry, using their own closed results. */
  candidateSelection?: "fixed" | "rolling";
  auditFill?: (row: ReplayFillAudit) => void;
  auditBook?: (rows: readonly Omit<HourPoint, "net" | "pf">[]) => void;
  auditCoverage?: (row: { symbol: string; indication: Indication; configs: number; signals: number }) => void;
};

function hourAccumulator(t: number): HourAcc {
  return {
    t,
    trades: 0,
    wins: 0,
    losses: 0,
    realized: 0,
    mtm: 0,
    grossProfit: 0,
    grossLoss: 0,
    openLegs: 0,
  };
}

function seal(rows: HourAcc[]): HourPoint[] {
  return rows.map((row) => ({
    ...row,
    net: row.realized + row.mtm,
    pf: profitFactor(row.grossProfit, row.grossLoss),
  }));
}

export function summarizeReplay(rows: HourPoint[]): ReplaySummary {
  let net = 0;
  let grossProfit = 0;
  let grossLoss = 0;
  let samples = 0;
  let wins = 0;
  let green = 0;
  let peak = 0;
  let drawdown = 0;
  for (const row of rows) {
    net += row.net;
    samples += row.trades;
    wins += row.wins;
    grossProfit += row.grossProfit;
    grossLoss += row.grossLoss;
    if (row.net > 1e-9) green += 1;
    peak = Math.max(peak, net);
    drawdown = Math.max(drawdown, peak - net);
  }
  return {
    net,
    samples,
    wins,
    green,
    grossProfit,
    grossLoss,
    pf: profitFactor(grossProfit, grossLoss),
    drawdown,
  };
}

function addHours(dst: HourAcc[], src: readonly HourAcc[], scale = 1) {
  for (const [index, row] of src.entries()) {
    const out = dst[index]!;
    out.trades += row.trades;
    out.wins += row.wins;
    out.losses += row.losses;
    out.realized += row.realized * scale;
    out.mtm += row.mtm * scale;
    out.grossProfit += row.grossProfit * scale;
    out.grossLoss += row.grossLoss * scale;
    out.openLegs += row.openLegs;
  }
}

function clockHours(rows: HourAcc[], step: number) {
  if (step >= REPLAY_HOUR) return seal(rows);
  const hourly: HourAcc[] = [];
  for (const row of rows) {
    const time = Math.floor(row.t / REPLAY_HOUR) * REPLAY_HOUR;
    let bucket = hourly.at(-1);
    if (!bucket || bucket.t !== time) {
      bucket = hourAccumulator(time);
      hourly.push(bucket);
    }
    bucket.trades += row.trades;
    bucket.wins += row.wins;
    bucket.losses += row.losses;
    bucket.realized += row.realized;
    bucket.mtm += row.mtm;
    bucket.grossProfit += row.grossProfit;
    bucket.grossLoss += row.grossLoss;
    bucket.openLegs = row.openLegs;
  }
  return seal(hourly);
}

function candleEquity(rows: HourAcc[]): EquityStats {
  let equity = 0;
  let peak = 0;
  let trough = 0;
  let drawdown = 0;
  for (const row of rows) {
    equity += row.realized + row.mtm;
    peak = Math.max(peak, equity);
    trough = Math.min(trough, equity);
    drawdown = Math.max(drawdown, peak - equity);
  }
  return { net: equity, peak, trough, drawdown };
}

function summarizeCandles(rows: HourAcc[], step: number) {
  const summary = summarizeReplay(clockHours(rows, step));
  if (step < REPLAY_HOUR) summary.drawdown = candleEquity(rows).drawdown;
  return summary;
}

function replayGate(
  symbol: string,
  config: (typeof COORDINATED_CONFIGS)[number],
  rows: readonly Pick<HourAcc, "trades" | "realized">[],
  floors: Floors,
  settings: StrategySettings,
): ReplayGate {
  const cell = blankCell(symbol, config);
  for (const row of rows) if (row.trades) pushPnl(cell, row.realized);
  gateCell(cell, floors, settings);
  return { cell, floors, settings };
}

function replayWindow(
  bars: Bar[],
  atr: number[],
  signals: (Side | 0)[],
  from: number,
  slots: HourAcc[],
  notional: number,
  cost: number,
  tpAtr: number,
  slOfTp: number,
  capped: boolean,
  coordination: Coordination,
  throttle: boolean,
  trailRules: StrategySettings | undefined,
  interval: CandleInterval,
  gate?: ReplayGate,
  gateAtBar?: Float64Array,
  settleAtEnd = true,
  auditFill?: (t: number, pnl: number, reason: ReplayFillAudit["reason"]) => void,
) {
  let leg: OpenLeg | null = null;
  let priorMark = 0;
  let priorPnl: number | undefined;
  let earlierPnl: number | undefined;
  let eligible = gate ? replayGateOpen(gate) : true;
  const executionScore = () => {
    if (!eligible) return 0;
    if (!gate) return 1;
    const { lastN } = gate.cell;
    return lastExecutionPf(lastN.length, (offset) => lastN[lastN.length - 1 - offset]!) ?? 0;
  };
  let score = gateAtBar ? executionScore() : 0;
  for (let offset = 0; offset < slots.length; offset++) {
    const row = slots[offset]!;
    if (gateAtBar) gateAtBar[offset] = score;
    const i = from + offset;
    const bar = bars[i]!;
    row.trades =
      row.wins =
      row.losses =
      row.realized =
      row.mtm =
      row.grossProfit =
      row.grossLoss =
      row.openLegs =
        0;
    const side = signals[i - 1];
    if (!leg && offset > 0 && side) {
      const dist = targetDistance(tpAtr, atr[i - 1] ?? 0, bar.o, cost,
        CANDLE_INTERVALS[interval] <= 15 * 60_000 ? trailRules?.microTargetCosts : 0);
      const stopDistance = dist * slOfTp;
      const planned = throttle ? notional * sizeAfterLosses(earlierPnl, priorPnl) : notional;
      const tp = bar.o + side * dist;
      const sl = bar.o - side * stopDistance;
      if (tp > 0 && sl > 0) {
        leg = {
          side,
          entry: bar.o,
          tp,
          sl,
          qty: capped
            ? stopCappedQty(planned, bar.o, stopDistance, cost, throttle ? side : 0)
            : notional / bar.o,
          hold: 0,
          active: eligible,
        };
      }
    }
    if (leg) {
      const maxHold = CANDLE_INTERVALS[interval] <= 15 * 60_000 && trailRules
        ? Math.ceil(trailRules.microHoldMinutes * 60_000 / CANDLE_INTERVALS[interval])
        : MAX_HOLD;
      const hit = exitOnBar(leg.side, leg.tp, leg.sl, bar, ++leg.hold, maxHold);
      if (hit || (settleAtEnd && offset === slots.length - 1)) {
        const pnl = closePnl(leg.side, leg.entry, hit?.exit ?? bar.c, leg.qty, cost);
        earlierPnl = priorPnl;
        priorPnl = pnl;
        if (leg.active !== false) {
          auditFill?.(bar.t, pnl, hit?.reason ?? "boundary");
          row.trades = 1;
          row.realized = pnl;
          if (pnl > 0) {
            row.wins = 1;
            row.grossProfit = pnl;
          }
          if (pnl < 0) {
            row.losses = 1;
            row.grossLoss = -pnl;
          }
        }
        if (gate) {
          pushPnl(gate.cell, pnl);
          if (!gate.finalOnly && !gate.baseOnly) gateCell(gate.cell, gate.floors, gate.settings);
          eligible = replayGateOpen(gate);
          if (gateAtBar) score = executionScore();
        }
        leg = null;
      } else {
        advanceProtection(leg, bar, coordination, cost, trailRules);
      }
    }
    const mark = leg && leg.active !== false ? closePnl(leg.side, leg.entry, bar.c, leg.qty, cost) : 0;
    row.mtm = mark - priorMark;
    row.openLegs = Number(leg != null && leg.active !== false);
    priorMark = mark;
  }
}

function rankPre(rows: HourAcc[], byHour = false, checkRecent = false) {
  let green = 0;
  let gp = 0;
  let gl = 0;
  let n = 0;
  let interval = -1;
  let equityChange = 0;
  const split = Math.floor(rows.length / 2);
  let recentGains = 0;
  let recentLosses = 0;
  let recentSamples = 0;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!;
    gp += row.grossProfit;
    gl += row.grossLoss;
    n += row.trades;
    if (checkRecent && i >= split) {
      recentGains += row.grossProfit;
      recentLosses += row.grossLoss;
      recentSamples += row.trades;
    }
    if (byHour) {
      const hour = Math.floor(row.t / REPLAY_HOUR);
      if (hour !== interval) {
        if (equityChange > 1e-9) green++;
        interval = hour;
        equityChange = 0;
      }
      equityChange += row.realized + row.mtm;
    }
  }
  if (equityChange > 1e-9) green++;
  return {
    n,
    green,
    net: gp - gl,
    pf: profitFactor(gp, gl),
    grossProfit: gp,
    grossLoss: gl,
    recentSamples,
    recentNet: recentGains - recentLosses,
    recentPf: profitFactor(recentGains, recentLosses),
  };
}

type ManagedReplayInput = {
  symbol: string;
  bars: Bar[];
  atr: number[];
  signals: (Side | 0)[];
  config: (typeof COORDINATED_CONFIGS)[number];
  pre: HourAcc[];
  cost: number;
  slot: number;
  gateAtBar?: Float64Array;
};

export function managedHoldout(
  inputs: ManagedReplayInput[],
  from: number,
  hours: number,
  notional: number,
  strategy: StrategySettings,
  actions: StrategyActions,
  interval: CandleInterval,
  auditFill?: ReplayOpts["auditFill"],
  rolling = false,
  legs?: ReplayLeg[],
) {
  const ledger = new RelationLedger();
  // The entry gates and Block counts are the paper engine's state (live-gates.ts), so the replay and the paper engine run one
  // implementation. Count closes settle at the end of each candle, so a close within a candle only influences later candles.
  const live = new LiveGates();
  const countModel = strategy.block && strategy.blockModel === "count";
  const states = inputs.map((input) => ({
    input,
    exact: `${interval === "1h" ? "" : `${interval}|`}${input.symbol}|${input.config.key}`,
    relation: `${input.symbol}|${input.config.indication}`,
    rows: Array.from({ length: hours }, (_, i) => hourAccumulator(input.bars[from + i]!.t)),
    closed: input.pre.filter((row) => row.trades > 0).map((row) => row.realized),
    leg: null as OpenLeg | null,
    hold: strategy.holdAuto ? new HoldCalc(MAX_HOLD, { ...HOLD_DEFAULTS, samples: strategy.holdSamples ?? HOLD_DEFAULTS.samples }) : null,
    shadow: null as OpenLeg | null,
    priorPnl: undefined as number | undefined,
    earlierPnl: undefined as number | undefined,
    priorMark: 0,
  }));

  const busy = new Set<string>();
  const entries = new Map<string, (typeof states)[number]>();
  for (let offset = 0; offset < hours; offset++) {
    const i = from + offset;
    if (rolling && offset > 0) {
      entries.clear();
      for (const state of states) {
        const { gateAtBar, signals } = state.input;
        const score = gateAtBar?.[offset] ?? 0;
        if (!score || !signals[i - 1] || busy.has(state.relation)) continue;
        const prior = entries.get(state.relation);
        const priorScore = prior?.input.gateAtBar?.[offset] ?? 0;
        if (!prior || score > priorScore ||
          (score === priorScore && state.input.config.key < prior.input.config.key))
          entries.set(state.relation, state);
      }
    }
    const settled: { exact: string; symbol: string; side: Side; pnl: number }[] = [];
    const countSettled: { tape: string; count: number; pnl: number }[] = [];
    for (const state of states) {
      const { input, exact } = state;
      const { symbol, bars, signals, atr, config, cost } = input;
      const bar = bars[i]!;
      const row = state.rows[offset]!;
      const side = signals[i - 1];
      if (state.leg) {
        const adjustment = adjustPosition(state.leg, bar.o, cost, strategy.block, strategy.dca);
        if (adjustment) actions[adjustment]++;
      } else if (!state.shadow && offset > 0 && side && (input.gateAtBar?.[offset] ?? 1) > 0 &&
          (!rolling || entries.get(state.relation) === state)) {
        const distance = targetDistance(config.tpAtr, atr[i - 1] ?? 0, bar.o, cost,
          CANDLE_INTERVALS[interval] <= 15 * 60_000 ? strategy.microTargetCosts : 0);
        const tp = bar.o + side * distance;
        const sl = bar.o - side * distance * config.slOfTp;
        if (tp > 0 && sl > 0) {
          // K-N's entry gates (entry-gates.ts). An entry they do not execute still runs as a shadow with the same exit, so
          // the outcome stream they read is the configuration's whole stream, as in K-N's derivation.
          const decision = live.decide(exact, strategy);
          if (decision && !decision.execute) {
            // Not executed: it runs as a shadow with the same exit, at unit size, so the gates read its outcome.
            state.shadow = { side, entry: bar.o, tp, sl, qty: 1, hold: 0, gate: decision };
          } else {
            const tape = `${exact}|${side}`;
            const funded = notional * sizeAfterLosses(state.earlierPnl, state.priorPnl) * (decision?.multiplier ?? 1);
            let blockCount = 0;
            let sizing = strategy;
            let sized = funded;
            if (countModel) {
              const choice = chooseBlockCount(
                strategy,
                live.baseCloses(tape),
                (count) => live.countCloses(tape, count),
                (count) => live.countLifecycle(tape, count),
              );
              sized *= choice.multiplier;
              blockCount = choice.count;
              sizing = { ...strategy, block: false };
            }
            const entry = managedEntry(
              { notional: sized, entry: bar.o, stop: sl, target: tp, cost },
              sizing,
              state.closed,
              ledger.recent(relationKey(strategy.relateScope, symbol, side, interval)),
              actions,
              ledger.recent(`${exact}|${side}`),
            );
            if (blockCount > 0 || (decision?.multiplier ?? 1) > 1) actions.block++;
            state.leg = { side, entry: bar.o, tp, sl, qty: entry.qty, hold: 0, plan: entry.plan, blockCount, gate: decision ?? undefined, openT: bar.t };
            if (rolling) busy.add(state.relation);
          }
        }
      }
      const leg = state.leg;
      if (leg) {
        const maxHold = CANDLE_INTERVALS[interval] <= 15 * 60_000
          ? Math.ceil(strategy.microHoldMinutes * 60_000 / CANDLE_INTERVALS[interval])
          : MAX_HOLD;
        const hit = exitOnBar(leg.side, leg.tp, leg.sl, bar, ++leg.hold, state.hold ? Math.min(maxHold, state.hold.maxHold) : maxHold);
        if (hit || offset === hours - 1) {
          state.hold?.record({ hold: leg.hold, reason: hit?.reason ?? "end" });
          const pnl = closePnl(leg.side, leg.entry, hit?.exit ?? bar.c, leg.qty, cost);
          auditFill?.({ t: bar.t, symbol, ...config, pnl, reason: hit?.reason ?? "boundary" });
          row.trades = 1;
          row.realized = pnl;
          row.wins = Number(pnl > 0);
          row.losses = Number(pnl < 0);
          row.grossProfit = Math.max(0, pnl);
          row.grossLoss = Math.max(0, -pnl);
          state.closed.push(pnl);
          if (state.closed.length > 50) state.closed.shift();
          state.earlierPnl = state.priorPnl;
          state.priorPnl = pnl;
          legs?.push({
            symbol,
            indication: config.indication,
            range: config.range,
            coordination: config.coordination ?? "none",
            tpAtr: config.tpAtr,
            slOfTp: config.slOfTp,
            side: leg.side,
            openT: leg.openT ?? bar.t,
            closeT: bar.t,
            entry: leg.entry,
            exit: hit?.exit ?? bar.c,
            qty: leg.qty,
            cost,
            pnl,
            reason: hit?.reason ?? "end",
            blockCount: leg.blockCount ?? 0,
            gated: Boolean(leg.gate),
          });
          if (leg.gate) live.settle(exact, pnl, leg.gate);
          if (countModel) countSettled.push({ tape: `${exact}|${leg.side}`, count: leg.blockCount ?? 0, pnl });
          if (strategy.relate) settled.push({ exact, symbol, side: leg.side, pnl });
          state.leg = null;
          if (rolling) busy.delete(state.relation);
        } else advanceProtection(leg, bar, config.coordination, cost, strategy);
      }
      const shadow = state.shadow;
      if (shadow) {
        const maxHold = CANDLE_INTERVALS[interval] <= 15 * 60_000
          ? Math.ceil(strategy.microHoldMinutes * 60_000 / CANDLE_INTERVALS[interval])
          : MAX_HOLD;
        const hit = exitOnBar(shadow.side, shadow.tp, shadow.sl, bar, ++shadow.hold, maxHold);
        if (hit || offset === hours - 1) {
          const pnl = closePnl(shadow.side, shadow.entry, hit?.exit ?? bar.c, shadow.qty, cost);
          live.settle(exact, pnl, shadow.gate!);
          state.shadow = null;
        } else advanceProtection(shadow, bar, config.coordination, cost, strategy);
      }
      const mark = state.leg
        ? closePnl(state.leg.side, state.leg.entry, bar.c, state.leg.qty, cost)
        : 0;
      row.mtm = mark - state.priorMark;
      row.openLegs = Number(Boolean(state.leg));
      state.priorMark = mark;
    }
    // A close within this candle can only influence orders in later candles.
    for (const close of settled)
      recordRelationClose(ledger, close.exact, close.symbol, close.side, close.pnl, interval);
    for (const close of countSettled) live.settleCount(close.tape, close.count, close.pnl, strategy);
  }
  return states.map((state) => state.rows);
}

export function simulateSessions(
  books: { symbol: string; bars: Bar[] }[],
  equity: number,
  floors: Floors,
  opts?: ReplayOpts,
): SessionReport {
  const hours = opts?.hours ?? 24;
  const interval = opts?.interval ?? "1h";
  const step = CANDLE_INTERVALS[interval];
  const requestedPreHours = opts?.preHours ?? (opts?.strategies?.prehistoryDays ?? DEFAULT_PREHISTORY_HOURS / 24) * 24;
  const requestedPreLength = (requestedPreHours * REPLAY_HOUR) / step;
  const replayLength = (hours * REPLAY_HOUR) / step;
  if (
    !Number.isInteger(requestedPreLength) ||
    !Number.isInteger(replayLength) ||
    requestedPreLength < 1 ||
    replayLength < 1 ||
    requestedPreHours > MAX_PREHISTORY_HOURS ||
    hours > 336
  )
    throw new Error(
      `Replay windows must align with the candle interval, with at most ${MAX_PREHISTORY_HOURS} prehistory hours and 336 evaluation hours.`,
    );
  const latest = Math.max(0, ...books.map((b) => lastClosedBar(b.bars)?.t ?? 0));
  const end = opts?.end ?? latest + step;
  const availablePreLengths=books.map(book=>{
    const bars=closedBars(saneBars(book.bars)).filter(bar=>bar.t<end);
    let expected=end-step,count=0;
    for(let i=bars.length-1;i>=0&&bars[i]!.t===expected;i--,expected-=step) count++;
    return count;
  }).filter(count=>count>=WARMUP+replayLength+1);
  const availablePreLength=availablePreLengths.length
    ? Math.min(...availablePreLengths)-WARMUP-replayLength
    : 1;
  const preLength=opts?.preHours===undefined
    ? Math.max(1,Math.min(requestedPreLength,availablePreLength))
    : requestedPreLength;
  const preHours=(preLength*step)/REPLAY_HOUR;
  const reselectHours = opts?.reselectHours ??
    (opts?.profile === "coordinated"
      ? (opts?.strategies ?? defaultForInterval(interval)).microReselectHours
      : 0);
  if (reselectHours !== 0) {
    if (!Number.isInteger(reselectHours) || reselectHours < 1 || reselectHours > 336 ||
        (reselectHours * REPLAY_HOUR) % step !== 0)
      throw new Error("Reselection must be an aligned positive number of hours.");
    if (hours > reselectHours)
      return simulateReselected(books, equity, floors, { ...opts, interval, hours, preHours, reselectHours });
  }
  const profile = opts?.profile ?? "filtered";
  const baseline = profile === "baseline";
  const coordinated = profile === "coordinated";
  const saved = opts?.strategies ?? defaultForInterval(interval);
  const preferences = !coordinated
    ? undefined
    : opts?.indication || opts?.range
      ? {
          ...saved,
          enabledIndications: opts.indication ? [opts.indication] : saved.enabledIndications,
          shortRange: opts.range === "short" || saved.shortRange,
          wideRange: opts.range === "wide" || saved.wideRange,
        }
      : saved;
  const size = coordinated ? "base" : (opts?.size ?? "both");
  const span = WARMUP + preLength + replayLength;
  const start = end - span * step;
  const aligned = books.flatMap((b) => {
    const bars = closedBars(saneBars(b.bars)).filter((bar) => bar.t >= start && bar.t < end);
    return bars.length === span && bars.every((bar, i) => bar.t === start + i * step)
      ? [{ symbol: b.symbol, bars }]
      : [];
  });
  const excluded =
    baseline || step !== REPLAY_HOUR
      ? excludedConfigurations(undefined, 0)
      : excludedConfigurations(opts?.connection, start + WARMUP * step);
  const availableConfigs = baseline
    ? STRATEGY_CONFIGS
    : coordinated
      ? coordinatedConfigs(opts?.trailing !== false, preferences, step)
      : EXECUTION_CONFIGS;
  const configs =
    opts?.indication || opts?.range
      ? availableConfigs.filter(
          (config) =>
            (!opts?.indication || config.indication === opts.indication) &&
            (!opts?.range || config.range === opts.range),
        )
      : availableConfigs;
  const indications = new Set(configs.map((config) => config.indication));
  const rolling = coordinated && opts?.candidateSelection === "rolling";
  const overlays = preferences && STRATEGY_TYPES.some((type) => preferences[type]);
  const strategies = overlays || rolling ? preferences : null;
  if (opts?.independentIndications && overlays)
    throw new Error("Independent indication studies require strategy overlays to be disabled.");
  const qualification = preferences;
  const minSamples = qualification?.autoPf ? qualification.autoPfSamples : LASTN.minSamples;
  const recentGate = qualification?.autoPf && qualification.autoPfRecent;
  const minPf = Math.max(floors.base, floors.short);
  const strategyActions = newStrategyActions();
  const managed: ManagedReplayInput[] = [];
  const present = new Set(aligned.map((b) => b.symbol));
  const unavailable = books.map((b) => b.symbol).filter((s) => !present.has(s));
  const clock = (from: number, length = from === WARMUP ? preLength : replayLength) =>
    Array.from({ length: aligned.length ? length : 0 }, (_, i) =>
      hourAccumulator(start + (from + i) * step),
    );
  const replayFrom = WARMUP + preLength;
  const preAcc = clock(WARMUP);
  const liveAcc = clock(replayFrom);
  const promotedAcc = clock(replayFrom);
  const bookPreAcc = clock(WARMUP);
  const bookLiveAcc = clock(replayFrom);
  const preWork = clock(WARMUP);
  const liveWork = clock(replayFrom);
  const indicationBooks = opts?.independentIndications
    ? new Map([...indications].map((name) => [name, { rows: clock(replayFrom), selected: 0 }]))
    : undefined;
  const notional = positionNotional(equity) * (preferences?.volumeFactor ?? 1);
  const scale =
    notional > 0
      ? sizedNotional(notional, {
          block: size === "block" || size === "both",
          axis: size === "axis" || size === "both",
        }) / notional
      : 1;
  const selected: SessionReport["selected"] = [];
  let proven = 0;
  let disabledConfigs = 0;
  let rejectedPf = 0;
  const selectedOnly = opts?.selectedOnly === true && !opts.onQualified;
  const onlineGate = Boolean(coordinated && step <= 15 * 60_000 && preferences?.microReplayGate);
  const multiple = coordinated && (opts?.executionScope ?? (interval === "1m" ? "indication" : "symbol")) === "indication";
  const gateFor = (symbol: string, config: (typeof COORDINATED_CONFIGS)[number],
    evidence: readonly Pick<HourAcc, "trades" | "realized">[]) => preferences
    ? { ...replayGate(symbol, config, evidence, floors, preferences), finalOnly: !onlineGate }
    : undefined;
  for (const { symbol, bars } of aligned) {
    const series = buildSeries(bars);
    const cost = opts?.costs?.[symbol] ?? POSITION_RT_COST_PCT;
    const bestPre = clock(WARMUP);
    const bestLive = clock(replayFrom);
    let bestNet = 0;
    let bestGreen = -1;
    let selectedFloor = minPf;
    let winner: (typeof COORDINATED_CONFIGS)[number] | undefined;
    const winners = new Map<Indication, {
      config: (typeof COORDINATED_CONFIGS)[number];
      green: number;
      net: number;
      pre: HourAcc[];
    }>();
    let name = "";
    const alternatives: { config: (typeof COORDINATED_CONFIGS)[number]; pre: HourAcc[]; threshold: number; name: string }[] = [];
    const signalsByIndication = new Map(
      [...indications].map((indication) => [
        indication,
        bars.map((_, i) => signalAt(indication, bars, series, i)),
      ]),
    );
    if (opts?.auditCoverage) {
      const counts = new Map<Indication, number>();
      for (const config of configs) if (!excluded.has(`${symbol}|${config.key}`))
        counts.set(config.indication, (counts.get(config.indication) ?? 0) + 1);
      for (const [indication, signals] of signalsByIndication)
        opts.auditCoverage({ symbol, indication, configs: counts.get(indication) ?? 0,
          signals: signals.slice(replayFrom - 1, -1).reduce<number>((count, side) => count + Number(side !== 0), 0) });
    }
    const directionSignals = (side: Side) => new Map(
      [...signalsByIndication].map(([indication, signals]) => [
        indication, signals.map((signal): Side | 0 => signal === side ? side : 0),
      ]),
    );
    const longs = opts?.onBaseQualified ? directionSignals(1) : new Map<Indication, (Side | 0)[]>();
    const shorts = opts?.onBaseQualified ? directionSignals(-1) : new Map<Indication, (Side | 0)[]>();
    for (const config of configs) {
      if (excluded.has(`${symbol}|${config.key}`)) {
        disabledConfigs++;
        continue;
      }
      const { indication, tpAtr, slOfTp } = config;
      const signals = signalsByIndication.get(indication)!;
      if (opts?.onBaseQualified && preferences && config.liveFloor && config.coordination === "fixed") {
        for (const side of [1, -1] as const) {
          const directionalSignals = side === 1 ? longs.get(indication)! : shorts.get(indication)!;
          replayWindow(
            bars, series.atr, directionalSignals, WARMUP, preWork, notional, cost, tpAtr, slOfTp,
            true, "fixed", false, preferences, interval, undefined, undefined, false,
          );
          const gate = replayGate(symbol, config, preWork, floors, preferences);
          replayWindow(
            bars, series.atr, directionalSignals, replayFrom, liveWork, notional, cost, tpAtr, slOfTp,
            true, "fixed", false, preferences, interval, { ...gate, baseOnly: true }, undefined, false,
          );
          const realized = rankPre(liveWork);
          if (realized.n > 0) opts.onBaseQualified({
            symbol, key: config.key, indication, range: config.range, side, tpAtr, slOfTp,
            samples: realized.n, grossProfit: realized.grossProfit, grossLoss: realized.grossLoss,
          });
        }
      }
      replayWindow(
        bars,
        series.atr,
        signals,
        WARMUP,
        preWork,
        notional,
        cost,
        tpAtr,
        slOfTp,
        !baseline,
        config.coordination,
        coordinated,
        preferences,
        interval,
        undefined, undefined, !coordinated,
      );
      const quality = rankPre(preWork, coordinated, recentGate);
      const threshold = requiredPf(minPf, quality.n, qualification);
      const baseFloor = requiredPf(Math.max(floors.base, floors.overall), quality.n, qualification);
      const basePassed = quality.n >= BASE_MIN_CLOSES && quality.net > 0 && quality.pf >= baseFloor;
      const followThrough =
        !recentGate ||
        quality.recentSamples < Math.max(3, Math.ceil(minSamples / 2)) ||
        (quality.recentNet > 0 && quality.recentPf >= Math.max(minPf, 1));
      const pass =
        config.liveFloor &&
        basePassed &&
        quality.n >= minSamples &&
        quality.net > 0 &&
        quality.pf >= threshold &&
        followThrough;
      addHours(preAcc, preWork);
      if (config.liveFloor && !pass) rejectedPf++;
      if (!pass && !baseline) continue;
      if (!selectedOnly) {
        replayWindow(
          bars,
          series.atr,
          signals,
          replayFrom,
          liveWork,
          notional,
          cost,
          tpAtr,
          slOfTp,
          !baseline,
          config.coordination,
          coordinated,
          preferences,
          interval,
          gateFor(symbol, config, preWork),
        );
        addHours(liveAcc, liveWork);
      }
      if (!pass) continue;
      proven++;
      if (rolling) alternatives.push({
        config, pre: preWork.map((row) => ({...row})), threshold,
        name: `${symbol} ${config.indication} ${comboId(tpAtr, slOfTp)} ${config.coordination}`,
      });
      if (indicationBooks || multiple || rolling) {
        const prior = winners.get(indication);
        let better = !prior;
        if (prior)
          better = coordinated && quality.green !== prior.green
            ? quality.green > prior.green
            : quality.net > prior.net;
        if (better) winners.set(indication, {
          config, green: quality.green, net: quality.net,
          pre: preWork.map((row) => ({...row})),
        });
      }
      if (!selectedOnly) addHours(promotedAcc, liveWork);
      if (opts?.onQualified) {
        const realized = rankPre(liveWork);
        opts.onQualified({
          symbol,
          key: config.key,
          samples: realized.n,
          grossProfit: realized.grossProfit,
          grossLoss: realized.grossLoss,
        });
      }
      if (
        !coordinated || quality.green === bestGreen
          ? quality.net > bestNet
          : quality.green > bestGreen
      ) {
        bestNet = quality.net;
        bestGreen = quality.green;
        selectedFloor = threshold;
        winner = config;
        name = `${symbol} ${indication} ${comboId(tpAtr, slOfTp)}${coordinated ? ` ${config.coordination}` : ""}`;
        for (let i = 0; i < preLength; i++) Object.assign(bestPre[i]!, preWork[i]);
        if (!selectedOnly)
          for (let i = 0; i < replayLength; i++) Object.assign(bestLive[i]!, liveWork[i]);
      }
    }
    const picks = rolling ? alternatives : multiple
      ? [...winners.values()].map(({config,pre}) => ({
          config, pre,
          threshold: requiredPf(minPf, rankPre(pre).n, qualification),
          name: `${symbol} ${config.indication} ${comboId(config.tpAtr, config.slOfTp)} ${config.coordination}`,
        }))
      : winner ? [{config: winner, pre: bestPre, threshold: selectedFloor, name}] : [];
    for (const pick of picks) {
      const { config, pre } = pick;
      const gateAtBar = coordinated && strategies ? new Float64Array(replayLength) : undefined;
      if (coordinated || selectedOnly) {
        replayWindow(
          bars, series.atr, signalsByIndication.get(config.indication)!, replayFrom,
          bestLive, notional, cost, config.tpAtr, config.slOfTp,
          !baseline, config.coordination, coordinated, preferences, interval,
          gateFor(symbol, config, pre), gateAtBar, true,
          !strategies && opts?.auditFill
            ? (t, pnl, reason) => opts.auditFill?.({ t, symbol, ...config, pnl, reason })
            : undefined,
        );
        if (selectedOnly) {
          addHours(liveAcc, bestLive);
          addHours(promotedAcc, bestLive);
        }
      }
      if (!rolling || winners.get(config.indication)?.config === config) addHours(bookPreAcc, pre, scale);
      if (strategies) {
        managed.push({
          symbol, bars, atr: series.atr, signals: signalsByIndication.get(config.indication)!,
          config, cost, pre, slot: selected.length, gateAtBar,
        });
      } else addHours(bookLiveAcc, bestLive, scale);
      selected.push({
        name: pick.name, symbol, requiredPf: pick.threshold,
        pre: summarizeCandles(pre, step), replay: summarizeCandles(bestLive, step),
      });
    }
    if (indicationBooks && !rolling) {
      for (const [indication, chosen] of winners) {
        const book = indicationBooks.get(indication)!;
        replayWindow(
          bars, series.atr, signalsByIndication.get(indication)!, replayFrom, liveWork,
          notional, cost, chosen.config.tpAtr, chosen.config.slOfTp,
          !baseline, chosen.config.coordination, coordinated, preferences, interval,
          gateFor(symbol, chosen.config, chosen.pre),
        );
        addHours(book.rows, liveWork, scale);
        book.selected++;
      }
    }
  }
  const legs: ReplayLeg[] = [];
  if (strategies && managed.length) {
    const rows = managedHoldout(
      managed,
      replayFrom,
      replayLength,
      notional,
      strategies,
      strategyActions,
      interval,
      opts?.auditFill,
      rolling,
      legs,
    );
    for (const input of managed) {
      const tape = rows[input.slot]!;
      addHours(bookLiveAcc, tape, scale);
      if (rolling && indicationBooks) {
        const indication = indicationBooks.get(input.config.indication)!;
        addHours(indication.rows, tape, scale);
        indication.selected++;
      }
      selected[input.slot]!.replay = summarizeCandles(tape, step);
    }
  }
  const pre = clockHours(preAcc, step);
  const live = clockHours(liveAcc, step);
  const promoted = clockHours(promotedAcc, step);
  const bookPre = clockHours(bookPreAcc, step);
  opts?.auditBook?.(bookLiveAcc);
  const bookLive = clockHours(bookLiveAcc, step);
  const a = summarizeReplay(pre);
  const b = summarizeReplay(live);
  const c = summarizeReplay(promoted);
  const d = summarizeReplay(bookPre);
  const e = summarizeReplay(bookLive);
  const indicationSummaries: SessionReport["indicationSummaries"] = indicationBooks
    ? Object.fromEntries([...indicationBooks].map(([name, book]) => [name, {
        ...summarizeCandles(book.rows, step),
        selected: book.selected,
        bookLive: clockHours(book.rows, step),
        equity: candleEquity(book.rows),
      }]))
    : undefined;
  return {
    ready: aligned.length > 0,
    legs: strategies && managed.length ? legs : undefined,
    note: aligned.length
      ? `The ${preHours}h pre-window selects ${rolling ? "independent candidates for rolling PF selection per symbol and indication" : multiple ? "one qualifying cell per symbol and indication" : "one qualifying cell per symbol"} after PF qualification. The next ${hours}h start flat with those cells${coordinated ? "" : ` at ${size} size`}. Entries use the next open and ambiguous candles hit the stop first.${selectedOnly ? " Portfolio outcomes cover selected cells." : ""}`
      : `Need ${span} contiguous closed BingX ${interval} candles for a ${hours}h replay.`,
    pre,
    live,
    promoted,
    proven,
    symbols: aligned.length,
    profile,
    interval,
    preHours,
    replayHours: hours,
    evaluatedConfigs: configs.length * aligned.length - disabledConfigs,
    disabledConfigs,
    rejectedPf,
    strategyActions,
    indicationSummaries,
    unavailable,
    preNet: a.net,
    liveNet: b.net,
    promotedNet: c.net,
    greenPre: a.green,
    greenLive: b.green,
    greenPromoted: c.green,
    prePf: a.pf,
    livePf: b.pf,
    promotedPf: c.pf,
    samplesPre: a.samples,
    samplesLive: b.samples,
    samplesPromoted: c.samples,
    bookPre,
    bookLive,
    bookNetPre: d.net,
    bookNetLive: e.net,
    bookDrawdownPre: step < REPLAY_HOUR ? candleEquity(bookPreAcc).drawdown : d.drawdown,
    bookDrawdownLive: step < REPLAY_HOUR ? candleEquity(bookLiveAcc).drawdown : e.drawdown,
    bookEquityLive: candleEquity(bookLiveAcc),
    greenBookPre: d.green,
    greenBookLive: e.green,
    bookNames: selected.map((r) => r.name),
    selected,
  };
}

function simulateReselected(
  books: { symbol: string; bars: Bar[] }[],
  equity: number,
  floors: Floors,
  opts: ReplayOpts & { interval: CandleInterval; hours: number; preHours: number },
): SessionReport {
  const step = CANDLE_INTERVALS[opts.interval];
  const latest = Math.max(0, ...books.map((book) => lastClosedBar(book.bars)?.t ?? 0));
  const end = opts.end ?? latest + step;
  const duration = opts.reselectHours! * REPLAY_HOUR;
  const reports: SessionReport[] = [];
  for (let start = end - opts.hours * REPLAY_HOUR; start < end; start += duration) {
    const until = Math.min(end, start + duration);
    reports.push(simulateSessions(books, equity, floors, {
      ...opts,
      end: until,
      hours: (until - start) / REPLAY_HOUR,
      reselectHours: 0,
    }));
  }
  const first = reports[0]!;
  const joined = (select: (report: SessionReport) => HourPoint[]) =>
    reports.flatMap(select);
  const live = joined((report) => report.live);
  const promoted = joined((report) => report.promoted);
  const bookLive = joined((report) => report.bookLive);
  const b = summarizeReplay(live);
  const c = summarizeReplay(promoted);
  const d = summarizeReplay(bookLive);
  const totals = newStrategyActions();
  let position = 0;
  let peak = 0;
  let trough = 0;
  let drawdown = 0;
  for (const report of reports) {
    for (const kind of STRATEGY_TYPES) totals[kind] += report.strategyActions[kind];
    const path = report.bookEquityLive;
    drawdown = Math.max(drawdown, path.drawdown, peak - (position + path.trough));
    peak = Math.max(peak, position + path.peak);
    trough = Math.min(trough, position + path.trough);
    position += path.net;
  }
  const selected = reports.flatMap((report) =>
    report.selected.map((row) => ({
      ...row,
      name: `${new Date(report.bookLive[0]?.t ?? end).toISOString().slice(0, 10)} · ${row.name}`,
    })),
  );
  const missing = [...new Set(reports.flatMap((report) => report.unavailable))];
  const sum = (key: "proven" | "evaluatedConfigs" | "disabledConfigs" | "rejectedPf") =>
    reports.reduce((total, report) => total + report[key], 0);
  const indicationSummaries: SessionReport["indicationSummaries"] = opts.independentIndications
    ? Object.fromEntries([...new Set(reports.flatMap((report) =>
        Object.keys(report.indicationSummaries ?? {}) as Indication[],
      ))].map((indication) => {
        const parts = reports.flatMap((report) => {
          const part = report.indicationSummaries?.[indication];
          return part ? [part] : [];
        });
        const rows = parts.flatMap((part) => part.bookLive);
        let net = 0;
        let top = 0;
        let bottom = 0;
        let maxDrawdown = 0;
        for (const part of parts) {
          const path = part.equity;
          maxDrawdown = Math.max(maxDrawdown, path.drawdown, top - (net + path.trough));
          top = Math.max(top, net + path.peak);
          bottom = Math.min(bottom, net + path.trough);
          net += path.net;
        }
        return [indication, {
          ...summarizeReplay(rows),
          drawdown: maxDrawdown,
          selected: parts.reduce((total, part) => total + part.selected, 0),
          bookLive: rows,
          equity: { net, peak: top, trough: bottom, drawdown: maxDrawdown },
        }];
      }))
    : undefined;
  return {
    ...first,
    ready: reports.every((report) => report.ready),
    note: `Each ${opts.reselectHours}h period selects configurations from the preceding ${opts.preHours}h. Positions are flattened at each period boundary.`,
    replayHours: opts.hours,
    symbols: Math.min(...reports.map((report) => report.symbols)),
    unavailable: missing,
    proven: sum("proven"),
    evaluatedConfigs: sum("evaluatedConfigs"),
    disabledConfigs: sum("disabledConfigs"),
    rejectedPf: sum("rejectedPf"),
    strategyActions: totals,
    indicationSummaries,
    live,
    promoted,
    liveNet: b.net,
    promotedNet: c.net,
    greenLive: b.green,
    greenPromoted: c.green,
    livePf: b.pf,
    promotedPf: c.pf,
    samplesLive: b.samples,
    samplesPromoted: c.samples,
    bookLive,
    bookNetLive: d.net,
    bookDrawdownLive: drawdown,
    bookEquityLive: { net: position, peak, trough, drawdown },
    greenBookLive: d.green,
    bookNames: selected.map((row) => row.name),
    selected,
  };
}
