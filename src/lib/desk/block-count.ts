import { profitFactor } from "./math.ts";

// Block counts, ported from CTS-K-N (lib/block-count-state.ts, lib/block-volume-ratio.cjs, lib/block-count-lifecycle).
//
// A Block count C (1..6) raises the entry volume to base × (1 + C × ratio × step). Step is a recovery level (1..6,
// default 3) that the count's own losses raise. A count is active for a new entry only when its own tape (the closes
// of positions opened at that count, in this configuration and direction) clears a PF floor, and never below the
// normal PF of the same configuration. The highest active count wins.
//
// Pure functions. The replay and the live path call the same code, so the rule cannot drift between them.

export const BLOCK_COUNT_MIN = 1;
export const BLOCK_COUNT_MAX = 6;
export const BLOCK_STEPS_MIN = 1;
export const BLOCK_STEPS_MAX = 6;
export const BLOCK_STEPS_DEFAULT = 3;
export const BLOCK_PF_RATIO_DEFAULT = 1.1;
const BLOCK_PF_RATIO_MIN = 0.2;
const BLOCK_PF_RATIO_MAX = 5;
export const BLOCK_MIN_SAMPLES_DEFAULT = 4;
export const BLOCK_LOOKBACK_DEFAULT = 15;

export function normalizeBlockSteps(raw: unknown, fallback = BLOCK_STEPS_DEFAULT): number {
  const value = Number(raw);
  const base = Number(fallback);
  const picked = Number.isFinite(value) ? value : Number.isFinite(base) ? base : BLOCK_STEPS_DEFAULT;
  return Math.max(BLOCK_STEPS_MIN, Math.min(BLOCK_STEPS_MAX, Math.floor(picked)));
}

// Recovery level actually applied: the requested level, clamped to the configured maximum. Zero for no count.
export function effectiveStep(count: number, steps = BLOCK_STEPS_DEFAULT, requestedStep = 1): number {
  if (!Number.isFinite(count) || count <= 0) return 0;
  return Math.min(Math.max(1, Math.floor(Number(requestedStep) || 1)), normalizeBlockSteps(steps));
}

// Entry volume as a multiple of the base: 1 + C × ratio × step. Count 1, ratio 1, step 1 gives 2.
export function volumeMultiplier(count: number, ratio: number, steps = BLOCK_STEPS_DEFAULT, requestedStep = 1): number {
  if (![count, ratio].every((n) => Number.isFinite(n) && n > 0)) return 0;
  return Number((1 + Math.floor(count) * ratio * effectiveStep(count, steps, requestedStep)).toFixed(12));
}

// Add-on relative to the base: the multiplier minus one.
export function volumeIncrement(count: number, ratio: number, steps = BLOCK_STEPS_DEFAULT, requestedStep = 1): number {
  if (![count, ratio].every((n) => Number.isFinite(n) && n > 0)) return 0;
  return Number((volumeMultiplier(count, ratio, steps, requestedStep) - 1).toFixed(12));
}

export function normalizePfRatio(raw: unknown, fallback = BLOCK_PF_RATIO_DEFAULT): number {
  const value = Number(raw);
  const picked = Number.isFinite(value) ? value : fallback;
  return Number(Math.max(BLOCK_PF_RATIO_MIN, Math.min(BLOCK_PF_RATIO_MAX, picked)).toFixed(2));
}

// Count-specific PF floor: 1 + (default − 1) × ratio × volume increment. The ratio scales only the distance above
// neutral (PF 1.0), so a count never requires less than neutral.
export function countFloor(defaultPf: number, pfRatio: number, increment: number): number {
  if (![defaultPf, pfRatio, increment].every((n) => Number.isFinite(n) && n > 0)) return 0;
  return 1 + Math.max(0, defaultPf - 1) * normalizePfRatio(pfRatio) * increment;
}

const nonNegative = (raw: unknown, fallback = 0): number => {
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
};

export type BlockDecision = {
  comparisonAvailable: boolean;
  coldStart: boolean;
  observedPf: number;
  normalPf: number;
  configuredPf: number;
  effectivePf: number;
  passes: boolean;
  sampleCount: number;
};

// The count's own PF must reach max(configured floor, normal PF). Until the count has enough closes of its own, it is
// judged on the normal PF instead (cold start), so an enabled count starts from its parent's record, not from nothing.
export function resolveDecision(input: {
  defaultPf: number;
  configuredPf: number;
  normalPf: number;
  observedPf: number;
  sampleCount: number;
  minSamples: number;
}): BlockDecision {
  const sampleCount = Math.floor(nonNegative(input.sampleCount));
  const minSamples = Math.max(1, Math.floor(nonNegative(input.minSamples, 1)));
  const comparisonAvailable = sampleCount >= minSamples;
  const normalPf = nonNegative(input.normalPf, 1);
  const configuredPf = nonNegative(input.configuredPf);
  const observedPf = comparisonAvailable ? nonNegative(input.observedPf) : normalPf;
  const floor = comparisonAvailable ? configuredPf : nonNegative(input.defaultPf);
  const effectivePf = Math.max(floor, normalPf);
  return {
    comparisonAvailable,
    coldStart: !comparisonAvailable,
    observedPf,
    normalPf,
    configuredPf,
    effectivePf,
    passes: observedPf >= effectivePf,
    sampleCount,
  };
}

export type CountLifecycle = {
  count: number;
  incrementStep: number;
  nonPositiveCount: number;
  recovering: boolean;
  remaining: number;
};

// A count's losses raise its recovery level once it has seen as many non-positive closes as its own count. A profit
// resets the level to 1 and starts the pause: the count is unavailable for `pauseCount` later closes on its tape, which
// count it down (LiveGates.settleCount). A loss clears its own pause. Each count keeps its own state.
export function advanceLifecycle(
  previous: CountLifecycle | undefined,
  input: { count: number; netPnl: number; steps: number; pauseCount: number },
): CountLifecycle {
  const steps = normalizeBlockSteps(input.steps);
  const count = Math.max(1, Math.floor(input.count));
  const current = effectiveStep(count, steps, Math.max(previous?.incrementStep ?? 1, 1));
  const positive = Number(input.netPnl) > 0;
  const nonPositive = positive ? 0 : (previous?.nonPositiveCount ?? 0) + 1;
  const advance = !positive && nonPositive >= count && current < steps;
  return {
    count,
    incrementStep: positive ? 1 : Math.min(steps, current + Number(advance)),
    nonPositiveCount: positive || advance ? 0 : Math.min(count, nonPositive),
    recovering: !positive,
    remaining: positive ? Math.max(1, Math.floor(input.pauseCount)) : 0,
  };
}

// `paused`: the count is in its pause after a profit and is not available for selection (K-N's unavailable Block sets).
export type CountEvidence = { pf: number; n: number; step: number; paused?: boolean };

export type CountChoice = {
  count: number;
  multiplier: number;
  step: number;
  decision: BlockDecision | null;
};

// Highest count whose own decision passes. Zero means no count is active and the entry stays at the base volume.
export function selectBlockCount(input: {
  maxCount: number;
  ratio: number;
  steps: number;
  defaultPf: number;
  pfRatio: number;
  normalPf: number;
  minSamples: number;
  evidence: (count: number) => CountEvidence;
}): CountChoice {
  const top = Math.min(BLOCK_COUNT_MAX, Math.max(BLOCK_COUNT_MIN, Math.floor(input.maxCount)));
  for (let count = top; count >= BLOCK_COUNT_MIN; count--) {
    const ev = input.evidence(count);
    if (ev.paused) continue;
    const increment = volumeIncrement(count, input.ratio, input.steps, ev.step);
    const decision = resolveDecision({
      defaultPf: input.defaultPf,
      configuredPf: countFloor(input.defaultPf, input.pfRatio, increment),
      normalPf: input.normalPf,
      observedPf: ev.pf,
      sampleCount: ev.n,
      minSamples: input.minSamples,
    });
    if (decision.passes)
      return { count, multiplier: volumeMultiplier(count, input.ratio, input.steps, ev.step), step: ev.step, decision };
  }
  return { count: 0, multiplier: 1, step: 1, decision: null };
}

// Profit factor and sample count over the most recent `lookback` closes.
export function windowPf(values: readonly number[], lookback: number): { pf: number; n: number } {
  const start = Math.max(0, values.length - Math.max(1, Math.floor(lookback)));
  let profit = 0;
  let loss = 0;
  for (let i = start; i < values.length; i++) {
    const pnl = values[i]!;
    if (pnl > 0) profit += pnl;
    else if (pnl < 0) loss -= pnl;
  }
  // An empty window is neutral (1.0) for Block evidence, whatever the shared PF convention says about no closes.
  const n = values.length - start;
  return { pf: n === 0 ? 1 : profitFactor(profit, loss), n };
}
