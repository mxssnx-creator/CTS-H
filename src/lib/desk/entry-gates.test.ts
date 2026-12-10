import assert from "node:assert/strict";
import test from "node:test";
import { AxisGate, AXIS_DEFAULT, EntryGates, type RecoveryParams } from "./entry-gates.ts";

// Fixtures are CTS-K-N's own (__tests__/unit/block-recovery-only, block-adjust-semantics, axis-default-engages).

const base: RecoveryParams = {
  volumeRatio: 0.2,
  incrementSteps: 3,
  maxStack: 3,
  adjustMode: "additive",
  sharedRatio: 0.8,
  activeSkipSteps: 0,
  holdWhileNegative: true,
};

// Runs a result stream through the Block recovery gate: an executed entry realises result × multiplier.
function recovery(results: readonly number[], params: Partial<RecoveryParams> = {}): number[] {
  const gates = new EntryGates(null, { ...base, ...params });
  const out: number[] = [];
  for (const result of results) {
    const decision = gates.decide();
    if (decision.execute) out.push(Number((result * decision.multiplier).toFixed(6)));
    gates.closed(result, decision);
  }
  return out;
}

// Stream of 400 outcomes with a realistic win rate: losses cluster occasionally.
function stream(count = 400): number[] {
  return Array.from({ length: count }, (_, i) => (i % 5 === 0 || i % 5 === 1 ? -2 : 1));
}

function admitted(results: readonly number[], params: Partial<{ prev: number; last: number; cont: number; pause: number }>) {
  const gate = new AxisGate(params);
  let n = 0;
  for (const result of results) {
    if (gate.admit()) n++;
    gate.observe(result);
  }
  return n;
}

test("the Axis default is the measured operating point, not the inert one", () => {
  assert.equal(AXIS_DEFAULT.cont, 1);
  assert.equal(AXIS_DEFAULT.pause, 4);
  assert.ok(AXIS_DEFAULT.cont < 8, "cont 8 admits 98% of entries and measures nothing of its own");
});

test("at the default the Axis filters, and a wider cont admits more", () => {
  const base5 = stream();
  const tight = admitted(base5, { prev: 12, last: 4, cont: 1, pause: 4 });
  const wide = admitted(base5, { prev: 12, last: 4, cont: 8, pause: 8 });
  assert.ok(tight < base5.length);
  assert.ok(wide > tight, "the relationship is monotone");
});

test("a non-positive result pauses the next entries: 6 entries with one loss first admit 2", () => {
  // K-N: [-2, 5, 5, 5, 5, 5] at prev 12, last 4, cont 1, pause 4 admits the first entry and the last.
  assert.equal(admitted([-2, 5, 5, 5, 5, 5], { prev: 12, last: 4, cont: 1, pause: 4 }), 2);
});

test("Axis admits every entry until prev outcomes exist", () => {
  // K-N: the leading entries are admitted unchanged, since the gate has no opinion yet.
  assert.equal(admitted([-2, -2, -2, -2, -2], { prev: 12, last: 4, cont: 8, pause: 8 }), 5);
});

test("the trigger is never enlarged, and an entry after a win runs at base size", () => {
  for (const fixedCount of [undefined, 1, 2, 3]) {
    const out = recovery([5, 5, -2, 5, 5], { maxStack: 3, ...(fixedCount ? { fixedCount } : {}) });
    assert.equal(out[2], -2, `trigger at count ${fixedCount}`);
  }
  assert.deepEqual(recovery([5, 5, -2, 5, 5]), [5, 5, -2, 6, 5]);
  assert.deepEqual(recovery([5, 5, -2, 5, 5], { fixedCount: 2 }), [5, 5, -2, 7, 5]);
});

test("the first entry of a stream is never a recovery entry", () => {
  for (const fixedCount of [1, 3]) assert.deepEqual(recovery([5, 5], { fixedCount, volumeRatio: 0.5 }), [5, 5]);
});

test("a fixed count sizes its own lane: higher counts recover harder", () => {
  const at = (fixedCount: number) => recovery([-2, 5], { fixedCount, maxStack: 6 })[1]!;
  assert.ok(at(1) < at(2));
  assert.ok(at(2) < at(3));
});

test("a loss run escalates, and a larger recovery entry that also loses loses more", () => {
  const out = recovery([-2, -2, -2, 5], { fixedCount: 1 });
  assert.equal(out[0], -2);
  assert.ok(out[1]! < -2);
  assert.ok(out[2]! < out[1]!);
  assert.ok(out[3]! > 5);
});

test("shared uses one ratio whatever the count, and additive differs by count", () => {
  const seq = [5, -2, 5, -2, -2, -2, 5];
  const shared2 = recovery(seq, { fixedCount: 2, adjustMode: "shared", sharedRatio: 1.5 });
  const shared5 = recovery(seq, { fixedCount: 5, adjustMode: "shared", sharedRatio: 1.5 });
  // First recovery entry: 5 × (1 + 1.5 × level 1) = 12.5, whatever the count.
  assert.ok(Math.abs(shared2[2]! - 12.5) < 1e-6);
  assert.ok(Math.abs(shared5[2]! - 12.5) < 1e-6);
  assert.notDeepEqual(recovery(seq, { fixedCount: 2 }), recovery(seq, { fixedCount: 5 }));
});

test("active 0 is off: every entry runs, normal entries included", () => {
  assert.equal(recovery([5, -2, 5, -2, -2, -2, 5], { fixedCount: 2, activeSkipSteps: 0 }).length, 7);
});

test("active N skips the first N Block steps, and steps above it still trade", () => {
  const seq = [5, -2, -2, -2, -2, 5, 5];
  // K-N: two steps configured, active 1 trades only step 2 onward.
  assert.deepEqual(recovery(seq, { fixedCount: 2, incrementSteps: 2, activeSkipSteps: 1 }), [-3.6, 9]);
  // One step configured: skipping it leaves nothing to trade.
  assert.deepEqual(recovery(seq, { fixedCount: 2, incrementSteps: 1, activeSkipSteps: 1 }), []);
});

test("step escalation is capped, and the cap bounds both losses and wins", () => {
  const long = [-2, ...Array<number>(20).fill(-2), 5];
  const out = recovery(long, { fixedCount: 1, volumeRatio: 1, incrementSteps: 99, holdWhileNegative: false });
  // Level cap 3 with count 1 and ratio 1 is 4x: a 2-unit loss cannot exceed 8, the closing win cannot exceed 20.
  assert.ok(Math.min(...out.filter((x) => x < 0)) >= -8 - 1e-9);
  assert.ok(Math.max(...out) <= 20 + 1e-9);
});

test("hold applies at the last step: below it the escalation advances either way", () => {
  const short = [-2, -2, -2, 5];
  const held = recovery(short, { fixedCount: 1, holdWhileNegative: true });
  const climb = recovery(short, { fixedCount: 1, holdWhileNegative: false });
  assert.deepEqual(held, climb);
});

test("a positive result restores base volume for the next entry", () => {
  const out = recovery([-2, 5, 5], { fixedCount: 2 });
  assert.equal(out[0], -2);
  assert.ok(out[1]! > 5);
  assert.equal(out[2], 5);
});

test("Axis and Block together: a shadow outcome feeds Axis but not Block recovery", () => {
  // Axis pauses after the loss, so the next entry is not admitted: its outcome feeds Axis only.
  const gates = new EntryGates({ prev: 12, last: 0, cont: 1, pause: 1 }, { ...base, fixedCount: 1 });
  const first = gates.decide();
  assert.equal(first.admitted, true);
  gates.closed(-2, first);
  const second = gates.decide();
  assert.equal(second.admitted, false);
  assert.equal(second.execute, false);
  // The shadow wins: Axis sees the win, and the pause is already spent.
  gates.closed(1, second);
  const third = gates.decide();
  assert.equal(third.admitted, true);
  assert.equal(third.ranAtCount, 1, "the recovery streak counts only the admitted loss");
});
