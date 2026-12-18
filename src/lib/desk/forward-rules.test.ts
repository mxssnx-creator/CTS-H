import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { checkCaps, FORWARD_RULES, forwardRulesHash, pauseCheck } from "./forward-rules.ts";

test("the rules match the frozen file, so a change needs a deliberate re-freeze", () => {
  const frozen = JSON.parse(readFileSync("reports/forward-axis/rules.json", "utf8")) as { hash: string; rules: unknown };
  assert.equal(frozen.hash, forwardRulesHash());
  assert.deepEqual(frozen.rules, FORWARD_RULES);
});

test("caps stop entries at the per-position notional, open count and daily loss", () => {
  const free = { openPositions: 0, dayLossUsdt: 0 };
  assert.equal(checkCaps(free, 2).ok, true);
  assert.equal(checkCaps(free, 2.6).ok, false);
  assert.equal(checkCaps(free, 0).ok, false);
  assert.equal(checkCaps({ openPositions: 1, dayLossUsdt: 0 }, 2).ok, false);
  assert.equal(checkCaps({ openPositions: 0, dayLossUsdt: 0.5 }, 2).ok, false);
  assert.equal(checkCaps({ openPositions: 0, dayLossUsdt: 0.49 }, 2).ok, true);
});

test("pause needs a full window, then trips below the floor", () => {
  const short = Array.from({ length: 19 }, () => -1);
  assert.equal(pauseCheck(short).paused, false);

  const losing = Array.from({ length: 20 }, () => -1);
  const state = pauseCheck(losing);
  assert.equal(state.paused, true);
  assert.equal(state.n, 20);
  assert.equal(state.pf, 0);

  // 20 closes: 10 wins of 1.2 and 10 losses of 1.0 gives PF 1.2, above the 1.10 floor.
  const ok = [...Array.from({ length: 10 }, () => 1.2), ...Array.from({ length: 10 }, () => -1)];
  assert.equal(pauseCheck(ok).paused, false);
  assert.ok(Math.abs(pauseCheck(ok).pf - 1.2) < 1e-9);
});

test("pause uses only the most recent window", () => {
  const old = Array.from({ length: 50 }, () => -1);
  const recent = Array.from({ length: 20 }, () => 1);
  assert.equal(pauseCheck([...old, ...recent]).paused, false);
});
