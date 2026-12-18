import assert from "node:assert/strict";
import test from "node:test";
import { HoldCalc, optimalHold } from "./hold-calc.ts";

test("uses the ceiling until enough take-profit fills exist", () => {
  assert.equal(optimalHold([{ hold: 3, reason: "tp" }], 24), 24);
});

test("takes the 90th percentile of tp holds plus one bar, within bounds", () => {
  const closes = Array.from({ length: 10 }, (_, i) => ({ hold: i + 1, reason: "tp" as const }));
  assert.equal(optimalHold(closes, 24), 10);
  assert.equal(optimalHold(closes, 6), 6);
  assert.equal(optimalHold(Array.from({ length: 6 }, () => ({ hold: 1, reason: "tp" as const })), 24), 2);
});

test("recalculates only after every N closes", () => {
  const calc = new HoldCalc(24, { samples: 6, quantile: 0.9, minHold: 2 });
  for (let i = 0; i < 5; i++) calc.record({ hold: 4, reason: "tp" });
  assert.equal(calc.maxHold, 24);
  calc.record({ hold: 4, reason: "tp" });
  assert.equal(calc.maxHold, 5);
});
