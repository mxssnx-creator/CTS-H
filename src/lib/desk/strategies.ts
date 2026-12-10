import { DEFAULT_TRAILS, type TrailSettings } from "./management.ts";
import { INDICATIONS, MAX_MUL, MODEL_STOP_RISK, type Indication } from "./constants.ts";
import { closePnl, profitFactor, stopCappedQty } from "./math.ts";
import { isCandleInterval, type CandleInterval } from "./intervals.ts";
import { normalizeBlockSteps, normalizePfRatio } from "./block-count.ts";

export const STRATEGY_TYPES = ["axis", "block", "dca", "relate"] as const;
export type StrategyType = (typeof STRATEGY_TYPES)[number];
export const STRATEGY_LABELS: Record<StrategyType, string> = {
  axis: "Axis",
  block: "Block",
  dca: "DCA",
  relate: "Relate",
};

export const STRATEGY_LIMITS = {
  marketCount: [1, 60, 1],
  maxPaperPositions: [1, 500, 1],
  volumeFactor: [0.1, 10, 0.1],
  minimumPf: [1, 4, 0.05],
  autoPfPenalty: [0, 2, 0.05],
  autoPfSamples: [4, 15, 1],
  microTargetCosts: [0, 5, 0.1],
  microHoldMinutes: [10, 480, 5],
  microReselectHours: [0, 168, 1],
  trailActivation: [0.25, 0.85, 0.05],
  trailDistance: [0.2, 0.8, 0.05],
  axisRatio: [0, 0.5, 0.05],
  axisPf: [1, 4, 0.05],
  axisSamples: [4, 30, 1],
  axisLookback: [8, 50, 1],
  blockLevels: [1, 6, 1],
  blockRatio: [0, 0.5, 0.05],
  blockTargetShare: [0.15, 0.6, 0.05],
  blockPf: [1, 4, 0.05],
  dcaLevels: [1, 3, 1],
  dcaRatio: [0, 0.5, 0.05],
  dcaStopShare: [0.15, 0.8, 0.05],
  relateSteps: [1, 8, 1],
  relateRatio: [0, 0.5, 0.05],
  relatePf: [1, 4, 0.05],
  relateSamples: [4, 30, 1],
  relateLookback: [8, 50, 1],
} as const;

export type StrategyNumber = keyof typeof STRATEGY_LIMITS;
export type StrategySettings = TrailSettings &
  Record<StrategyType, boolean> &
  Record<StrategyNumber, number> & {
    blockMode: "shared" | "additive";
    relateMode: "shared" | "additive";
    relateScope: "configuration" | "symbol" | "overall";
    enabledIndications: readonly Indication[];
    shortRange: boolean;
    wideRange: boolean;
    autoPf: boolean;
    autoPfRecent: boolean;
    // Staged lanes: Base, Main and thin stages in turn. Off, staged runs use the legacy per-cell last-N logistics.
    stageProgression: boolean;
    microExtended: boolean;
    microReplayGate: boolean;
    extendedTargets: boolean;
    interval: CandleInterval;
    // Block count model (CTS-K-N). Optional and deliberately absent from DEFAULT_STRATEGIES: a configuration that does
    // not set them keeps its settings JSON, and so its frozen configuration hash. Undefined blockModel is "scale", the
    // scale-in plan in managedEntry / adjustPosition.
    blockModel?: "scale" | "count" | "recovery";
    blockSteps?: number;
    blockPfRatio?: number;
    blockMinSamples?: number;
    blockLookback?: number;
    // Block recovery only: active skip, 0..3 steps (K-N's "Active").
    blockActiveSkip?: number;
    // Axis (K-N gate). "scale" is the size-up above; "gate" admits and pauses entries from the configuration's outcomes.
    axisModel?: "scale" | "gate";
    axisPrev?: number;
    axisLast?: number;
    axisCont?: number;
    axisPause?: number;
    // Per-set max hold from the set's own take-profit holds (hold-calc.ts), recalculated every holdSamples closes. Off by default.
    holdAuto?: boolean;
    holdSamples?: number;
  };

export const DEFAULT_STRATEGIES: StrategySettings = {
  ...DEFAULT_TRAILS,
  marketCount: 16,
  maxPaperPositions: 12,
  volumeFactor: 1,
  minimumPf: 1,
  autoPf: true,
  autoPfRecent: true,
  stageProgression: true,
  autoPfPenalty: 0.15,
  autoPfSamples: 4,
  microTargetCosts: 1.5,
  microHoldMinutes: 120,
  microReselectHours: 0,
  microExtended: false,
  microReplayGate: false,
  extendedTargets: false,
  interval: "1h",
  enabledIndications: ["break", "ema", "rangeFade"],
  shortRange: true,
  wideRange: true,
  axis: false,
  block: false,
  dca: false,
  relate: false,
  axisRatio: 0.1,
  axisPf: 1.25,
  axisSamples: 6,
  axisLookback: 15,
  blockLevels: 2,
  blockRatio: 0.15,
  blockTargetShare: 0.4,
  blockPf: 1.2,
  blockMode: "shared",
  dcaLevels: 1,
  dcaRatio: 0.25,
  dcaStopShare: 0.4,
  relateSteps: 3,
  relateRatio: 0.1,
  relatePf: 1.2,
  relateSamples: 6,
  relateLookback: 15,
  relateMode: "shared",
  relateScope: "symbol",
};

export function defaultForInterval(interval: CandleInterval): StrategySettings {
  if (interval === "15m") {
    return {
      ...DEFAULT_STRATEGIES,
      interval,
      marketCount: 60,
      enabledIndications: ["macd"],
      minimumPf: 1.35,
      microExtended: true,
      microHoldMinutes: 240,
      microReselectHours: 24,
    };
  }
  if (interval === "1m" || interval === "5m")
    return { ...DEFAULT_STRATEGIES, interval, marketCount: interval === "1m" ? 32 : 60,
      enabledIndications: [] };
  return { ...DEFAULT_STRATEGIES, interval };
}

export function normalizeStrategies(input?: Partial<StrategySettings>): StrategySettings {
  const config = { ...DEFAULT_STRATEGIES };
  if (!input) return config;
  for (const key of [
    ...STRATEGY_TYPES,
    "dynamic",
    "breakeven",
    "shortRange",
    "wideRange",
    "autoPf",
    "autoPfRecent",
    "stageProgression",
    "microExtended",
    "microReplayGate",
    "extendedTargets",
  ] as const) {
    const value = input[key];
    if (typeof value === "boolean") config[key] = value;
  }
  if (Array.isArray(input.enabledIndications)) {
    config.enabledIndications = INDICATIONS.filter((kind) =>
      input.enabledIndications?.includes(kind),
    );
  }
  if (typeof input.interval === "string" && isCandleInterval(input.interval))
    config.interval = input.interval;
  for (const key of Object.keys(STRATEGY_LIMITS) as StrategyNumber[]) {
    const value = input[key];
    if (typeof value !== "number" || !Number.isFinite(value)) continue;
    const [lo, hi, step] = STRATEGY_LIMITS[key];
    const bounded = Math.min(hi, Math.max(lo, value));
    config[key] =
      key === "volumeFactor"
        ? Math.round(bounded * 10) / 10
        : step === 1
          ? Math.round(bounded)
          : bounded;
  }
  if (config.axisSamples > config.axisLookback) config.axisSamples = config.axisLookback;
  if (config.relateSamples > config.relateLookback) config.relateSamples = config.relateLookback;
  if (config.interval === "1m") config.marketCount = Math.min(config.marketCount, 32);
  if (input.blockModel === "scale" || input.blockModel === "count" || input.blockModel === "recovery")
    config.blockModel = input.blockModel;
  if (input.holdAuto === true) config.holdAuto = true;
  if (typeof input.holdSamples === "number" && Number.isFinite(input.holdSamples))
    config.holdSamples = Math.min(30, Math.max(2, Math.round(input.holdSamples)));
  if (input.axisModel === "scale" || input.axisModel === "gate") config.axisModel = input.axisModel;
  const bounded = (raw: unknown, lo: number, hi: number) =>
    typeof raw === "number" && Number.isFinite(raw) ? Math.min(hi, Math.max(lo, Math.round(raw))) : undefined;
  // Set only when given: an absent key keeps the frozen configuration's settings JSON unchanged.
  for (const [key, value] of [
    ["axisPrev", bounded(input.axisPrev, 1, 50)],
    ["axisLast", bounded(input.axisLast, 0, 50)],
    ["axisCont", bounded(input.axisCont, 1, 8)],
    ["axisPause", bounded(input.axisPause, 0, 8)],
    ["blockActiveSkip", bounded(input.blockActiveSkip, 0, 3)],
  ] as const) {
    if (value !== undefined) config[key] = value;
  }
  if (typeof input.blockSteps === "number" && Number.isFinite(input.blockSteps))
    config.blockSteps = normalizeBlockSteps(input.blockSteps);
  if (typeof input.blockPfRatio === "number" && Number.isFinite(input.blockPfRatio))
    config.blockPfRatio = normalizePfRatio(input.blockPfRatio);
  if (typeof input.blockMinSamples === "number" && Number.isFinite(input.blockMinSamples))
    config.blockMinSamples = Math.min(30, Math.max(1, Math.round(input.blockMinSamples)));
  if (typeof input.blockLookback === "number" && Number.isFinite(input.blockLookback))
    config.blockLookback = Math.min(50, Math.max(1, Math.round(input.blockLookback)));
  if (input.blockMode === "additive" || input.blockMode === "shared")
    config.blockMode = input.blockMode;
  if (input.relateMode === "additive" || input.relateMode === "shared")
    config.relateMode = input.relateMode;
  if (
    input.relateScope === "configuration" ||
    input.relateScope === "symbol" ||
    input.relateScope === "overall"
  ) {
    config.relateScope = input.relateScope;
  }
  return config;
}

export type PfSettings = Pick<
  StrategySettings,
  "minimumPf" | "autoPf" | "autoPfPenalty" | "autoPfSamples" | "autoPfRecent"
>;

export function requiredPf(floor: number, samples: number, settings?: PfSettings) {
  const minimum = Math.max(floor, settings?.minimumPf ?? 0);
  if (!settings?.autoPf) return minimum;
  const support = Math.max(settings.autoPfSamples, samples);
  return minimum + settings.autoPfPenalty * Math.sqrt(settings.autoPfSamples / support);
}

export type StrategyActions = Record<StrategyType, number>;
export const newStrategyActions = (): StrategyActions => ({ axis: 0, block: 0, dca: 0, relate: 0 });

function evidence(values: readonly number[], window: number) {
  const start = Math.max(0, values.length - window);
  let profit = 0;
  let loss = 0;
  for (let i = start; i < values.length; i++) {
    const pnl = values[i]!;
    if (pnl > 0) profit += pnl;
    else if (pnl < 0) loss -= pnl;
  }
  let streak = 0;
  for (let i = values.length - 1; i >= start && values[i]! > 0; i--) streak++;
  return { n: values.length - start, pf: profitFactor(profit, loss), streak };
}

function advanceRelate(values: readonly number[], config: StrategySettings) {
  const recent = evidence(values, config.relateLookback);
  return recent.n >= config.relateSamples && recent.pf >= config.relatePf
    ? Math.min(config.relateSteps, recent.streak) * config.relateRatio
    : 0;
}

export type ScalePlan = {
  entry: number;
  target: number;
  stop: number;
  seedQty: number;
  maxQty: number;
  riskBudget: number;
  notionalBudget: number;
  blockSteps: number;
  blockFilled: number;
  blockStepRatio: number;
  blockTargetShare: number;
  dcaSteps: number;
  dcaFilled: number;
  dcaRatio: number;
  dcaStopShare: number;
};

type Entry = {
  notional: number;
  entry: number;
  stop: number;
  target: number;
  cost: number;
};

export function managedEntry(
  input: Entry,
  settings: StrategySettings,
  local: readonly number[],
  relation: readonly number[],
  actions: StrategyActions,
  relateLocal: readonly number[] = local,
) {
  const { notional, entry, stop, target, cost } = input;
  const recent = settings.axis || settings.block ? evidence(local, settings.axisLookback) : null;
  const axis =
    settings.axis &&
    recent &&
    recent.n >= settings.axisSamples &&
    recent.pf >= settings.axisPf &&
    recent.streak >= 2
      ? settings.axisRatio
      : 0;
  const matching =
    settings.relate && settings.relateScope !== "configuration"
      ? advanceRelate(relation, settings)
      : 0;
  const own = settings.relate ? advanceRelate(relateLocal, settings) : 0;
  const relativity = settings.relateMode === "shared" ? Math.max(own, matching) : own + matching;
  const sizing = { axis: axis > 0, relate: relativity > 0 };
  if (sizing.axis) actions.axis++;
  if (sizing.relate) actions.relate++;
  const funded = notional * Math.min(MAX_MUL, 1 + axis + relativity);
  const side = target > entry ? 1 : -1;
  const maxQty = stopCappedQty(funded, entry, Math.abs(entry - stop), cost, side);
  const blockSteps =
    settings.block &&
    settings.blockRatio > 0 &&
    recent &&
    recent.n >= 4 &&
    recent.pf >= settings.blockPf
      ? settings.blockLevels
      : 0;
  // Skip any rung beyond the parent's stop.
  const dcaSteps =
    settings.dca && settings.dcaRatio > 0
      ? Math.min(settings.dcaLevels, Math.ceil(1 / settings.dcaStopShare) - 1)
      : 0;
  if (!blockSteps && !dcaSteps) return { qty: maxQty, plan: undefined, sizing };

  const blockStepRatio =
    blockSteps && settings.blockMode === "shared"
      ? settings.blockRatio / blockSteps
      : settings.blockRatio;
  const seedQty = maxQty / (1 + blockSteps * blockStepRatio + dcaSteps * settings.dcaRatio);
  const plan: ScalePlan = {
    entry,
    target,
    stop,
    seedQty,
    maxQty,
    riskBudget: funded * MODEL_STOP_RISK,
    notionalBudget: funded,
    blockSteps,
    blockFilled: 0,
    blockStepRatio,
    blockTargetShare: settings.blockTargetShare,
    dcaSteps,
    dcaFilled: 0,
    dcaRatio: settings.dcaRatio,
    dcaStopShare: settings.dcaStopShare,
  };
  return { qty: seedQty, plan, sizing };
}

type ManagedPosition = {
  side: 1 | -1;
  entry: number;
  tp: number;
  sl: number;
  qty: number;
  plan?: ScalePlan;
};

export function adjustPosition(
  position: ManagedPosition,
  price: number,
  cost: number,
  allowBlock: boolean,
  allowDca: boolean,
): "block" | "dca" | null {
  const plan = position.plan;
  const { side, qty, entry, sl, tp } = position;
  if (!plan || !(price > 0) || side * (price - sl) <= 0 || side * (tp - price) <= 0) return null;

  const drift = side * (price - plan.entry);
  const targetDistance = Math.abs(plan.target - plan.entry);
  const blockProgress =
    (targetDistance * plan.blockTargetShare * (plan.blockFilled + 1)) /
    Math.max(1, plan.blockSteps);
  const dcaProgress = Math.abs(plan.entry - plan.stop) * plan.dcaStopShare * (plan.dcaFilled + 1);
  const block =
    allowBlock &&
    plan.blockFilled < plan.blockSteps &&
    drift >= blockProgress &&
    drift <= targetDistance * plan.blockTargetShare;
  const dca = allowDca && plan.dcaFilled < plan.dcaSteps && -drift >= dcaProgress;
  if (!block && !dca) return null;
  const expectedRisk = Math.max(0, -closePnl(side, entry, sl, qty, cost));
  const riskPerUnit = -closePnl(side, price, sl, 1, cost);
  const increment = Math.min(
    plan.seedQty * (block ? plan.blockStepRatio : plan.dcaRatio),
    plan.maxQty - qty,
    (plan.notionalBudget - entry * qty) / price,
    Math.max(0, plan.riskBudget - expectedRisk) / riskPerUnit,
  );
  if (!(increment > 1e-12)) return null;
  position.entry = (entry * qty + price * increment) / (qty + increment);
  position.qty = qty + increment;
  if (block) plan.blockFilled++;
  else plan.dcaFilled++;
  return block ? "block" : "dca";
}

export class RelationLedger {
  private readonly outcomes = new Map<string, number[]>();

  recent(key: string): readonly number[] {
    return this.outcomes.get(key) ?? [];
  }

  record(key: string, pnl: number) {
    if (!key || !Number.isFinite(pnl)) return;
    const history = this.outcomes.get(key) ?? [];
    history.push(pnl);
    if (history.length > 50) history.shift();
    this.outcomes.set(key, history);
  }
}

export function relationKey(
  scope: StrategySettings["relateScope"],
  symbol: string,
  side: number,
  interval: CandleInterval = "1h",
) {
  const prefix = interval === "1h" ? "" : `${interval}|`;
  if (scope === "overall") return `${prefix}direction|${side}`;
  if (scope === "symbol") return `${prefix}market|${symbol}|${side}`;
  return "";
}

export function recordRelationClose(
  ledger: RelationLedger,
  exact: string,
  symbol: string,
  side: number,
  pnl: number,
  interval: CandleInterval = "1h",
) {
  ledger.record(`${exact}|${side}`, pnl);
  ledger.record(relationKey("symbol", symbol, side, interval), pnl);
  ledger.record(relationKey("overall", symbol, side, interval), pnl);
}
