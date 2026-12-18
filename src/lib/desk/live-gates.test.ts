import assert from "node:assert/strict";
import test from "node:test";
import { openFromPerforming, type Cell, type LivePos } from "./process.ts";
import { LiveGates } from "./live-gates.ts";
import { defaultForInterval, normalizeStrategies, type StrategySettings } from "./strategies.ts";
import { BOOK } from "./constants.ts";

// The paper engine's gates and counts (live-gates.ts) and their use at entry (openFromPerforming). Frozen settings must
// behave as before: no shadows, no gate fields, no count.

const scope = { system: "test", connection: "bingx-x02" };

function cell(id: string, symbol: string): Cell {
  return {
    id,
    symbol,
    indication: "break",
    tpAtr: 2,
    slOfTp: 1,
    liveFloor: true,
    n: 40,
    wins: 22,
    gw: 6,
    gl: 2,
    net: 1,
    pf: 1.5,
    validExec: true,
    disabled: false,
    lastN: Array.from({ length: 25 }, () => 1),
    cursorT: 1_000,
    side: 1,
    signal: 1,
    leg: null,
  } as unknown as Cell;
}

function settings(overrides: Partial<StrategySettings>): StrategySettings {
  return normalizeStrategies({ ...defaultForInterval("1h"), ...overrides });
}

// Opens the cell's entries on each pass and reports every outcome as a loss, the way a losing stream would settle.
function losingStream(live: LiveGates, strategy: StrategySettings, passes: number) {
  const marks = { BTC: { price: 100, atr: 1 } };
  const out: LivePos[] = [];
  for (let pass = 0; pass < passes; pass++) {
    const opened = openFromPerforming([cell("c1", "BTC")], marks, BOOK, {
      block: false,
      axis: false,
      normalLive: false,
      hedge: true,
      trailing: true,
      strategies: strategy,
      interval: "1h",
      limit: 10,
      gates: live,
      shadowed: new Set(),
    }, scope);
    out.push(...opened);
    for (const pos of opened) if (pos.gate) live.settle(pos.configId!, -1, pos.gate);
  }
  return out;
}

test("with no gate model on, the paper engine opens plain legs and no shadows", () => {
  const live = new LiveGates();
  const strategy = settings({});
  const opened = losingStream(live, strategy, 5);
  assert.ok(opened.length > 0);
  for (const pos of opened) {
    assert.equal(pos.shadow, undefined);
    assert.equal(pos.gate, undefined);
    assert.ok(pos.qty > 0, "a plain leg is an executed position");
  }
});

test("with the Axis gate on, a losing stream pauses entries as shadows, and both kinds settle", () => {
  const live = new LiveGates();
  const strategy = settings({ axis: true, axisModel: "gate" });
  const opened = losingStream(live, strategy, 40);
  const shadows = opened.filter((pos) => pos.shadow);
  const legs = opened.filter((pos) => !pos.shadow);
  assert.ok(legs.length > 0, "an admitted entry opens a leg");
  assert.ok(shadows.length > 0, "a paused entry runs as a shadow");
  for (const shadow of shadows) {
    assert.equal(shadow.qty, 1, "a shadow is unit size");
    assert.equal(shadow.gate?.execute, false);
  }
  for (const leg of legs) assert.equal(leg.gate?.execute, true);
});

test("gates are kept per configuration, so one configuration's losses do not pause another", () => {
  const live = new LiveGates();
  const strategy = settings({ axis: true, axisModel: "gate" });
  for (let i = 0; i < 30; i++) {
    const pos = live.decide("c-a", strategy);
    assert.ok(pos, "a gated configuration always decides");
    live.settle("c-a", -1, pos);
  }
  const other = live.decide("c-b", strategy);
  assert.equal(other?.admitted, true, "a fresh configuration starts admitted");
});

test("count tapes record base and count closes, and advance a count's lifecycle", () => {
  const live = new LiveGates();
  const strategy = settings({ block: true, blockModel: "count", blockLevels: 4 });
  live.decide("c1", strategy);
  live.settleCount("c1|1", 0, 2, strategy);
  live.settleCount("c1|1", 2, -1, strategy);
  live.settleCount("c1|1", 2, -1, strategy);
  assert.deepEqual([...live.baseCloses("c1|1")], [2]);
  assert.deepEqual([...live.countCloses("c1|1", 2)], [-1, -1]);
  const lifecycle = live.countLifecycle("c1|1", 2);
  assert.ok(lifecycle, "a settled count has a lifecycle");
  assert.equal(lifecycle.count, 2);
  assert.equal(lifecycle.recovering, true);
});

test("changing a gate or count setting starts their state again, as a new replay would", () => {
  const live = new LiveGates();
  const before = settings({ block: true, blockModel: "count", blockLevels: 4 });
  live.decide("c1", before);
  live.settleCount("c1|1", 2, -1, before);
  assert.equal(live.countCloses("c1|1", 2).length, 1);
  const after = settings({ block: true, blockModel: "count", blockLevels: 4, blockRatio: 0.5 });
  live.decide("c1", after);
  assert.equal(live.countCloses("c1|1", 2).length, 0, "the count tape restarts under new settings");
  assert.equal(live.countLifecycle("c1|1", 2), undefined);
});

test("a profit pauses its count for that many later closes on its tape, and other tapes are unaffected", () => {
  const live = new LiveGates();
  const strategy = settings({ block: true, blockModel: "count", blockLevels: 4 });
  live.decide("c1", strategy);
  live.settleCount("c1|1", 2, 3, strategy);
  assert.equal(live.countLifecycle("c1|1", 2)?.remaining, 2, "the profit sets the count's own pause");
  live.settleCount("c1|1", 0, 1, strategy);
  assert.equal(live.countLifecycle("c1|1", 2)?.remaining, 1, "a later base close counts it down");
  live.settleCount("c2|1", 0, 1, strategy);
  assert.equal(live.countLifecycle("c1|1", 2)?.remaining, 1, "a close on another tape does not");
  live.settleCount("c1|1", 0, 1, strategy);
  assert.equal(live.countLifecycle("c1|1", 2)?.remaining, 0, "the pause ends after its count of later closes");
});

test("a loss on a count clears its own pause, and a profit on another count does not touch it", () => {
  const live = new LiveGates();
  const strategy = settings({ block: true, blockModel: "count", blockLevels: 4 });
  live.decide("c1", strategy);
  live.settleCount("c1|1", 2, 3, strategy);
  live.settleCount("c1|1", 3, 3, strategy);
  assert.equal(live.countLifecycle("c1|1", 2)?.remaining, 1, "a later profit on another count counts it down");
  live.settleCount("c1|1", 2, -1, strategy);
  assert.equal(live.countLifecycle("c1|1", 2)?.remaining, 0, "its own loss clears its pause");
});
