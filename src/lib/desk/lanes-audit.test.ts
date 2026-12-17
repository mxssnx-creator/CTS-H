import assert from "node:assert/strict";
import test from "node:test";
import { basePlan, evaluateLane, laneRequiredPf, laneValue, mainPlan, type Closes, type Lane } from "./lanes.ts";

// Independent gate audit. Each lane is recomputed with plain loops over the newest closes and compared with the engine.
// No code is shared with lanes.ts except the lane definitions it builds.

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function randomCloses(next: () => number, n: number): Closes {
  const pnls: number[] = [];
  const costs: number[] = [];
  for (let i = 0; i < n; i++) {
    const cost = 0.02 + next() * 0.1;
    const gross = (next() - 0.45) * 0.6;
    pnls.push(gross - cost);
    costs.push(cost);
  }
  return { pnls, costs };
}

// Plain-loop recomputation over the last `window` closes, newest first.
function naive(closes: Closes, window: number) {
  const len = closes.pnls.length;
  const take = Math.min(window, len);
  let profit = 0;
  let loss = 0;
  let net = 0;
  let cost = 0;
  for (let k = 0; k < take; k++) {
    const i = len - 1 - k;
    const pnl = closes.pnls[i]!;
    net += pnl;
    cost += closes.costs[i]!;
    if (pnl > 0) profit += pnl;
    if (pnl < 0) loss += -pnl;
  }
  const pf = loss === 0 ? (profit > 0 ? 4 : 1) : profit / loss;
  return { n: take, net, pf, costRatio: loss > 0 ? cost / loss : 0 };
}

function naiveRequired(lane: Lane, n: number, costRatio: number) {
  const floor = Math.max(lane.minPf, 1 + lane.costMultiple * costRatio);
  const support = Math.max(lane.autoSamples, n);
  return floor + lane.autoPenalty * Math.sqrt(lane.autoSamples / support) + lane.ratchet;
}

const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;

test("every lane of the base and main plans matches a plain-loop recomputation", () => {
  const next = rng(7);
  for (const plan of [basePlan(), mainPlan()]) {
    for (let trial = 0; trial < 60; trial++) {
      const closes = randomCloses(next, 1 + Math.floor(next() * 120));
      for (const lane of plan.lanes) {
        const engine = laneValue(closes, lane.window);
        const expected = naive(closes, lane.window);
        assert.equal(engine.n, expected.n, `${lane.id} count`);
        assert.ok(close(engine.net, expected.net), `${lane.id} net`);
        assert.ok(close(engine.pf, expected.pf), `${lane.id} pf ${engine.pf} vs ${expected.pf}`);
        assert.ok(close(engine.costRatio, expected.costRatio), `${lane.id} cost ratio`);

        const required = naiveRequired(lane, expected.n, expected.costRatio);
        assert.ok(close(laneRequiredPf(lane, engine.n, engine.costRatio), required), `${lane.id} required`);

        // Sign: a lane with fewer closes than the evidence minimum gives no evidence; otherwise pass needs PF and net.
        const ev = evaluateLane(closes, lane);
        let sign = 0;
        if (closes.pnls.length >= lane.minSamples) {
          const pass = expected.pf >= required && (!lane.requireNet || expected.net > 0);
          sign = pass ? 1 : lane.mode === "both" ? -1 : 0;
        }
        assert.equal(ev.sign, sign, `${lane.id} sign`);
      }
    }
  }
});

test("a lane never reads more closes than it has, and an empty cell gives no evidence", () => {
  const empty: Closes = { pnls: [], costs: [] };
  for (const lane of basePlan().lanes) {
    assert.equal(evaluateLane(empty, lane).sign, 0);
    assert.equal(laneValue(empty, lane.window).n, 0);
  }
});
