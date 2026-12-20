import assert from "node:assert/strict";
import test from "node:test";
import { managedHoldout, type Bar, type ReplayLeg } from "./process.ts";
import { defaultForInterval, newStrategyActions, normalizeStrategies } from "./strategies.ts";

// Wiring test for the entry gates: the replay itself, not only the gate arithmetic.
function series(n: number, seed: number) {
  let s = seed;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const bars: Bar[] = [];
  let price = 100;
  for (let i = 0; i < n; i++) {
    const open = price;
    price = Math.max(10, price + (rnd() - 0.5) * 2);
    bars.push({ t: i * 3_600_000, o: open, h: Math.max(open, price) + 0.3, l: Math.min(open, price) - 0.3, c: price, v: 1 });
  }
  const signals = bars.map((_, i) => (i % 3 === 0 ? 1 : 0)) as (1 | 0)[];
  const atr = bars.map(() => 1);
  return { bars, signals, atr };
}

const config = {
  key: "test|break|fixed",
  indication: "break",
  tpAtr: 1,
  slOfTp: 1,
  coordination: "fixed",
} as unknown as Parameters<typeof managedHoldout>[0][number]["config"];

function run(overrides: Parameters<typeof normalizeStrategies>[0]) {
  const { bars, signals, atr } = series(400, 7);
  const strategy = normalizeStrategies({ ...defaultForInterval("1h"), axis: true, block: false, dca: false, relate: false, ...overrides });
  const rows = managedHoldout(
    [{ symbol: "TST-USDT", bars, atr, signals, config, pre: [], cost: 0.0012, slot: 0 }],
    10, 300, 1000, strategy, newStrategyActions(), "1h",
  );
  return rows[0]!.reduce((sum, row) => sum + row.trades, 0);
}

test("with the Axis gate unable to admit after its window, real trades stop once the window fills", () => {
  const open = run({ axisModel: "gate", axisPrev: 12, axisLast: 0, axisCont: 8, axisPause: 0 });
  const closed = run({ axisModel: "gate", axisPrev: 12, axisLast: 13, axisCont: 8, axisPause: 0 });
  assert.ok(open > 12, `an open gate trades (${open})`);
  assert.ok(closed <= 12, `an unreachable threshold admits only the window's entries (${closed})`);
});

test("without the gate, the same stream trades as before", () => {
  const plain = run({ axisModel: "scale" });
  const undefinedModel = run({});
  assert.equal(plain, undefinedModel);
});

// Audit: the legs recorded by the replay are the trades behind its realized pnl, so their pnl sums to the same net.
test("the recorded legs sum to the replay's realized pnl, and gated legs are flagged", () => {
  const { bars, signals, atr } = series(400, 7);
  const strategy = normalizeStrategies({ ...defaultForInterval("1h"), axis: true, block: false, dca: false, relate: false, axisModel: "gate", axisPrev: 12, axisLast: 0, axisCont: 1, axisPause: 4 });
  const legs: ReplayLeg[] = [];
  const rows = managedHoldout(
    [{ symbol: "TST-USDT", bars, atr, signals, config, pre: [], cost: 0.0012, slot: 0 }],
    10, 300, 1000, strategy, newStrategyActions(), "1h", undefined, false, legs,
  );
  const realized = rows[0]!.reduce((sum, row) => sum + row.realized, 0);
  const closes = rows[0]!.reduce((sum, row) => sum + row.trades, 0);
  const legNet = legs.reduce((sum, leg) => sum + leg.pnl, 0);
  assert.equal(legs.length, closes, "one leg per close");
  assert.ok(Math.abs(legNet - realized) < 1e-9, `leg pnl ${legNet} equals realized ${realized}`);
  assert.ok(legs.length > 0 && legs.every((leg) => leg.gated), "every executed leg came through the Axis gate");
});
