import { DEFAULT_TRAILS, type TrailSettings } from "./management.ts";
import { INDICATIONS, LEGACY_INDICATIONS, MAX_MINUTE_MARKETS, MAX_MUL, MODEL_STOP_RISK, type Indication } from "./constants.ts";
import { closePnl, profitFactor } from "./math.ts";
import { normalizeBlockSteps, normalizePfRatio } from "./block-count.ts";
import { isCandleInterval, type CandleInterval } from "./intervals.ts";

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
  minimumPf: [1.01, 4, 0.01],
  autoPfPenalty: [0, 2, 0.05],
  autoPfSamples: [4, 15, 1],
  autoPfRecalcSamples: [1, 25, 1],
  autoHoldSamples: [4, 25, 1],
  autoHoldMinRatio: [0.25, 2, 0.25],
  autoHoldMaxRatio: [0.5, 4, 0.25],
  autoHoldStepRatio: [0.25, 1, 0.25],
  autoPauseSamples: [4, 25, 1],
  autoPauseMinBars: [1, 12, 1],
  autoPauseMaxBars: [1, 12, 1],
  autoPauseStepBars: [1, 6, 1],
  prehistoryDays: [1, 30, 1],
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
    autoHoldTime: boolean;
    autoDirectionalPauses: boolean;
    microExtended: boolean;
    microReplayGate: boolean;
    stagedPaper: boolean;
    interval: CandleInterval;
    // Block count model (CTS-K-N). Optional and deliberately absent from DEFAULT_STRATEGIES: a configuration that does
    // not set them keeps its settings JSON. Undefined blockModel is "scale", the scale-in plan in managedEntry / adjustPosition.
    blockModel?: "scale" | "count" | "recovery";
    blockSteps?: number;
    blockPfRatio?: number;
    blockMinSamples?: number;
    blockLookback?: number;
    // Block recovery only: active skip, 0..3 steps (K-N's "Active").
    blockActiveSkip?: number;
    // Axis (K-N gate). "scale" is the size-up; "gate" admits and pauses entries from the configuration's outcomes.
    axisModel?: "scale" | "gate";
    axisPrev?: number;
    axisLast?: number;
    axisCont?: number;
    axisPause?: number;
    // Per-set max hold from the set's own take-profit holds (hold-calc.ts), recalculated every holdSamples closes. Off by default.
    holdAuto?: boolean;
    holdSamples?: number;
  };

// Keep the tested core indicators active by default. New/imported and research families
// remain selectable, but this replay did not validate them for default activation.
const standardIndications: readonly Indication[] = LEGACY_INDICATIONS;

export const DEFAULT_STRATEGIES: StrategySettings = {
  ...DEFAULT_TRAILS,
  marketCount: 16,
  maxPaperPositions: 12,
  volumeFactor: 1,
  minimumPf: 1.05,
  autoPf: true,
  autoPfRecent: true,
  autoPfPenalty: 0.05,
  autoPfSamples: 4,
  autoPfRecalcSamples: 5,
  autoHoldSamples: 12,
  autoHoldMinRatio: 0.5,
  autoHoldMaxRatio: 2,
  autoHoldStepRatio: 0.5,
  autoPauseSamples: 12,
  autoPauseMinBars: 2,
  autoPauseMaxBars: 6,
  autoPauseStepBars: 4,
  prehistoryDays: 30,
  autoHoldTime: true,
  autoDirectionalPauses: true,
  microTargetCosts: 3,
  microHoldMinutes: 120,
  microReselectHours: 0,
  microExtended: false,
  microReplayGate: false,
  stagedPaper: false,
  interval: "1h",
  enabledIndications: standardIndications,
  shortRange: true,
  wideRange: false,
  axis: true,
  block: true,
  dca: true,
  relate: true,
  axisRatio: 0.1,
  axisPf: 1.1,
  axisSamples: 25,
  axisLookback: 25,
  blockLevels: 2,
  blockRatio: 0.15,
  blockTargetShare: 0.4,
  blockPf: 1.1,
  blockMode: "shared",
  dcaLevels: 1,
  dcaRatio: 0.25,
  dcaStopShare: 0.4,
  relateSteps: 3,
  relateRatio: 0.1,
  relatePf: 1.1,
  relateSamples: 25,
  relateLookback: 25,
  relateMode: "shared",
  relateScope: "symbol",
};

export function defaultForInterval(interval: CandleInterval): StrategySettings {
  if (interval === "15m") {
    return {
      ...DEFAULT_STRATEGIES,
      interval,
      marketCount: 60,
      minimumPf: 1.15,
      microExtended: true,
      microHoldMinutes: 240,
      microReselectHours: 24,
    };
  }
  if (interval === "1m" || interval === "5m")
    return { ...DEFAULT_STRATEGIES, interval, marketCount: interval === "1m" ? MAX_MINUTE_MARKETS : 60,
      enabledIndications: standardIndications, microReplayGate: interval === "1m" };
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
    "autoHoldTime",
    "autoDirectionalPauses",
    "microExtended",
    "microReplayGate",
    "stagedPaper",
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
  if(config.autoHoldMinRatio>config.autoHoldMaxRatio)
    [config.autoHoldMinRatio,config.autoHoldMaxRatio]=[config.autoHoldMaxRatio,config.autoHoldMinRatio];
  if(config.autoPauseMinBars>config.autoPauseMaxBars)
    [config.autoPauseMinBars,config.autoPauseMaxBars]=[config.autoPauseMaxBars,config.autoPauseMinBars];
  if (config.interval === "1m") config.marketCount = Math.min(config.marketCount, MAX_MINUTE_MARKETS);
  if (input.blockModel === "scale" || input.blockModel === "count" || input.blockModel === "recovery")
    config.blockModel = input.blockModel;
  if (input.holdAuto === true) config.holdAuto = true;
  if (typeof input.holdSamples === "number" && Number.isFinite(input.holdSamples))
    config.holdSamples = Math.min(30, Math.max(2, Math.round(input.holdSamples)));
  if (input.axisModel === "scale" || input.axisModel === "gate") config.axisModel = input.axisModel;
  const bounded = (raw: unknown, lo: number, hi: number) =>
    typeof raw === "number" && Number.isFinite(raw) ? Math.min(hi, Math.max(lo, Math.round(raw))) : undefined;
  // Set only when given: an absent key keeps the configuration's settings JSON unchanged.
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
  "minimumPf" | "autoPf" | "autoPfPenalty" | "autoPfSamples" | "autoPfRecalcSamples" | "autoPfRecent"
>;

export function requiredPf(floor: number, samples: number, settings?: PfSettings) {
  const minimum = Math.max(floor, settings?.minimumPf ?? 0);
  if (!settings?.autoPf) return minimum;
  const interval = Math.max(1, settings.autoPfRecalcSamples ?? 1);
  const support = Math.max(settings.autoPfSamples, Math.floor(Math.max(0, samples) / interval) * interval);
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
  const riskBudget = notional * MODEL_STOP_RISK;
  const unitRisk = -closePnl(side,entry,stop,1,cost);
  const maxQty = Math.min(funded/entry, unitRisk > 0 ? riskBudget/unitRisk : Infinity);
  const blockSteps =
    settings.block &&
    settings.blockRatio > 0 &&
    recent &&
    recent.n >= settings.axisSamples &&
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
    riskBudget,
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
