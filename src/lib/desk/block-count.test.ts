import assert from "node:assert/strict";
import test from "node:test";
import { PF_NO_LOSS } from "./constants.ts";
import {
  advanceLifecycle,
  countFloor,
  resolveDecision,
  selectBlockCount,
  volumeIncrement,
  volumeMultiplier,
  windowPf,
} from "./block-count.ts";

// Expected values are CTS-K-N's own (__tests__/unit/block-count-state.test.ts, block-additive-lifecycle.test.ts).

test("the volume multiplier matches K-N: 1 + count × ratio × step", () => {
  assert.equal(volumeMultiplier(1, 1), 2);
  assert.equal(volumeMultiplier(3, 1), 4);
  assert.equal(volumeMultiplier(3, 1, 2, 2), 7);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((count) => volumeMultiplier(count, 0.5)), [1.5, 2, 2.5, 3, 3.5, 4]);
  assert.equal(volumeMultiplier(0, 1), 0);
  assert.equal(volumeIncrement(4, 0.5), 2);
});

test("a count's floor scales with its volume increment and is distinct for each count", () => {
  const thresholds = Array.from({ length: 6 }, (_, index) =>
    countFloor(1.2, 1.1, volumeIncrement(index + 1, 1, 5)),
  );
  assert.ok(Math.abs(thresholds[0]! - 1.22) < 1e-8);
  assert.ok(Math.abs(thresholds[5]! - 2.32) < 1e-8);
  assert.equal(new Set(thresholds).size, 6);
  assert.ok(Math.abs(countFloor(1.2, 0.01, 1) - 1.04) < 1e-8);
  assert.ok(Math.abs(countFloor(1.2, 9, 1) - 2) < 1e-8);
});

test("cold start judges a count on the normal PF until it has its own closes", () => {
  const decision = resolveDecision({
    defaultPf: 1.2,
    configuredPf: 4.8,
    normalPf: 2,
    observedPf: 0,
    sampleCount: 0,
    minSamples: 5,
  });
  assert.equal(decision.coldStart, true);
  assert.equal(decision.observedPf, 2);
  assert.equal(decision.effectivePf, 2);
  assert.equal(decision.passes, true);
});

test("a mature count must reach at least the normal PF, and an equal lane passes", () => {
  const below = resolveDecision({
    defaultPf: 1.2,
    configuredPf: 0.96,
    normalPf: 2,
    observedPf: 1.99,
    sampleCount: 25,
    minSamples: 5,
  });
  assert.equal(below.comparisonAvailable, true);
  assert.equal(below.effectivePf, 2);
  assert.equal(below.passes, false);
  assert.equal(
    resolveDecision({ defaultPf: 1.2, configuredPf: 0.96, normalPf: 2, observedPf: 2, sampleCount: 5, minSamples: 5 }).passes,
    true,
  );
});

test("each count keeps its own recovery step; only a profit starts the pause", () => {
  const states = new Map<number, ReturnType<typeof advanceLifecycle>>();
  const outcome = (count: number, netPnl: number) => {
    const next = advanceLifecycle(states.get(count), { count, netPnl, steps: 2, pauseCount: count });
    states.set(count, next);
    return next;
  };
  assert.deepEqual(outcome(1, -1), { count: 1, incrementStep: 2, nonPositiveCount: 0, recovering: true, remaining: 0 });
  assert.equal(outcome(4, -1).incrementStep, 1);
  for (let index = 0; index < 3; index++) outcome(4, -1);
  assert.equal(states.get(4)?.incrementStep, 2);
  for (let index = 0; index < 20; index++) outcome(4, 0);
  assert.deepEqual(
    { step: states.get(4)?.incrementStep, remaining: states.get(4)?.remaining },
    { step: 2, remaining: 0 },
  );
  assert.deepEqual(outcome(4, 0.1), { count: 4, incrementStep: 1, nonPositiveCount: 0, recovering: false, remaining: 4 });
  assert.deepEqual(
    { step: states.get(1)?.incrementStep, recovering: states.get(1)?.recovering },
    { step: 2, recovering: true },
  );
});

test("the highest count whose own record passes is chosen, and a weak top count is skipped", () => {
  const strong = { pf: 2, n: 12, step: 1 };
  const choice = selectBlockCount({
    maxCount: 6,
    ratio: 0.15,
    steps: 3,
    defaultPf: 1.2,
    pfRatio: 1.1,
    normalPf: 1.5,
    minSamples: 4,
    evidence: (count) => (count === 6 ? { pf: 0.5, n: 10, step: 1 } : count === 5 ? strong : { pf: 0, n: 0, step: 1 }),
  });
  assert.equal(choice.count, 5);
  assert.ok(Math.abs(choice.multiplier - (1 + 5 * 0.15)) < 1e-12);
});

test("with no record of its own and a weak parent, no count is active and the base volume stands", () => {
  const choice = selectBlockCount({
    maxCount: 6,
    ratio: 0.15,
    steps: 3,
    defaultPf: 1.2,
    pfRatio: 1.1,
    normalPf: 1,
    minSamples: 4,
    evidence: () => ({ pf: 0, n: 0, step: 1 }),
  });
  assert.deepEqual(choice, { count: 0, multiplier: 1, step: 1, decision: null });
});

test("a window reads only its most recent closes", () => {
  const closes = [-5, -5, 1, 1, 1];
  assert.deepEqual(windowPf(closes, 3), { pf: PF_NO_LOSS, n: 3 }, "the last three are all wins: capped PF");
  assert.deepEqual(windowPf(closes, 5), { pf: 0.3, n: 5 }, "gross profit 3 over gross loss 10");
  assert.equal(windowPf([], 5).pf, 1, "empty windows are neutral");
});

test("selection skips a count in its pause and takes the highest count that is available and passes", () => {
  const evidence = (count: number) => ({ pf: 3, n: 20, step: 1, paused: count === 4 });
  const choice = selectBlockCount({
    maxCount: 4,
    ratio: 1,
    steps: 3,
    defaultPf: 1.1,
    pfRatio: 1.1,
    normalPf: 1,
    minSamples: 4,
    evidence,
  });
  assert.equal(choice.count, 3, "the paused count 4 is skipped, not chosen or ended on");
});
