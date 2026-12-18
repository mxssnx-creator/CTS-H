import assert from "node:assert/strict";
import test from "node:test";
import { BOOK, DEFAULT_FLOORS, LEGACY_INDICATIONS, MODEL_STOP_RISK } from "./constants.ts";
import { protectiveStop, sizeAfterLosses, targetDistance } from "./management.ts";
import { closePnl } from "./math.ts";
import { exitOnBar, simulateSessions, type Bar } from "./process.ts";
import { stagedGatesForSettings } from "./staged-paper.ts";
import { stagedPfFloor } from "./stages.ts";
import {
  adjustPosition,
  managedEntry,
  defaultForInterval,
  normalizeStrategies,
  newStrategyActions,
  recordRelationClose,
  relationKey,
  requiredPf,
  STRATEGY_TYPES,
  RelationLedger,
} from "./strategies.ts";

const cost = 0.0012;
const winners = [-2, 2, 1, 3, 1, 2];
const entry = { notional: 100, entry: 100, stop: 95, target: 110, cost };
const isolated = {axis:false,block:false,dca:false,relate:false};

test("defaults enable the core indications and all four strategies while keeping unvalidated families opt-in", () => {
  assert.deepEqual(defaultForInterval("1m").enabledIndications, LEGACY_INDICATIONS);
  assert.deepEqual(normalizeStrategies({ interval: "1m" }).enabledIndications, LEGACY_INDICATIONS);
  assert.equal(defaultForInterval("1m").marketCount, 50);
  assert.equal(defaultForInterval("1m").microReplayGate, true);
  assert.deepEqual(defaultForInterval("5m").enabledIndications, LEGACY_INDICATIONS);
  assert.equal(defaultForInterval("5m").marketCount, 60);
  const quarterHour = defaultForInterval("15m");
  assert.deepEqual(quarterHour.enabledIndications, LEGACY_INDICATIONS);
  assert.ok(STRATEGY_TYPES.every(key=>quarterHour[key] && defaultForInterval("1m")[key]));
  assert.equal(quarterHour.shortRange, true);
  assert.equal(quarterHour.wideRange, false);
  assert.equal(quarterHour.microTargetCosts, 3);
  assert.equal(quarterHour.minimumPf, 1.15);
  assert.equal(quarterHour.microReselectHours, 24);
  assert.equal(quarterHour.microHoldMinutes, 240);
});

test("Auto PF applies an independent small-sample margin above the configured floor", () => {
  const settings = normalizeStrategies({
    autoPf: true,
    minimumPf: 1.2,
    autoPfPenalty: 0.4,
    autoPfSamples: 4,
    autoPfRecalcSamples: 1,
  });
  assert.equal(requiredPf(1, 4, settings), 1.6);
  assert.ok(Math.abs(requiredPf(1, 16, settings) - 1.4) < 1e-12);
  assert.equal(requiredPf(1.35, 16, settings), 1.55);
  assert.equal(requiredPf(1.35, 16, { ...settings, autoPf: false }), 1.35);
});

test("PF margins recalculate only after the configured closed-sample batch",()=>{
  const policy={penalty:.05,priorSamples:4,recalcEvery:5};
  assert.ok(Math.abs(stagedPfFloor(1.1,4,policy)-1.15)<1e-12);
  assert.equal(stagedPfFloor(1.1,5,policy),1.1+.05*Math.sqrt(4/5));
  assert.equal(stagedPfFloor(1.1,9,policy),stagedPfFloor(1.1,5,policy));
  assert.equal(stagedPfFloor(1.1,10,policy),1.1+.05*Math.sqrt(4/10));
  assert.equal(normalizeStrategies().autoPfPenalty,.05);
  assert.equal(normalizeStrategies().autoPfRecalcSamples,5);
  assert.equal(normalizeStrategies().prehistoryDays,30);
  assert.equal(normalizeStrategies().autoHoldMinRatio,.5);
  assert.equal(normalizeStrategies().autoHoldMaxRatio,2);
  assert.equal(normalizeStrategies().autoPauseStepBars,4);
});

test("auto hold and win/loss pause candidates have independent closed-result lanes",()=>{
  const settings=normalizeStrategies({autoHoldSamples:12,autoPauseSamples:18});
  const real=stagedGatesForSettings(settings,DEFAULT_FLOORS)[2]!;
  assert.equal(real.minSamples,8);
  assert.ok(real.window!>=18);
  const variants=real.variants!;
  assert.deepEqual([...new Set(variants.map(variant=>variant.holdMul))].sort(),[.5,1,1.5,2]);
  assert.ok(variants.filter(variant=>variant.holdMul!==1).every(variant=>variant.minSamples===12));
  assert.ok(variants.filter(variant=>variant.pause).every(variant=>variant.minSamples===18));
  for(const key of ["long.win","long.loss","short.win","short.loss"] as const){
    const [side,result]=key.split(".") as ["long"|"short","win"|"loss"];
    const independent=variants.filter(variant=>variant.pause &&
      variant.pause[side][result]>0 &&
      variant.pause[side][result=== "win" ? "loss":"win"]===0 &&
      variant.pause[side=== "long" ? "short":"long"].win===0 &&
      variant.pause[side=== "long" ? "short":"long"].loss===0);
    assert.deepEqual([...new Set(independent.map(variant=>variant.pause![side][result]))].sort((a,b)=>a-b),[2,6]);
  }
  const fixed=stagedGatesForSettings(normalizeStrategies({autoHoldTime:false,autoDirectionalPauses:false}),DEFAULT_FLOORS)[2]!;
  assert.ok(fixed.variants!.every(variant=>variant.holdMul===1&&!variant.pause));
});

test("normalized volume factor uses tenths and invalid strategy preferences stay bounded", () => {
  assert.equal(normalizeStrategies().volumeFactor, 1);
  assert.equal(normalizeStrategies({ volumeFactor: 1.26 }).volumeFactor, 1.3);
  assert.equal(normalizeStrategies({ volumeFactor: 0 }).volumeFactor, 0.1);
  assert.equal(normalizeStrategies({ volumeFactor: 15 }).volumeFactor, 10);
  assert.equal(normalizeStrategies({ maxPaperPositions: 800 }).maxPaperPositions, 500);
  assert.equal(normalizeStrategies({ maxPaperPositions: 0 }).maxPaperPositions, 1);
  const prefs = normalizeStrategies({
    axisSamples: 28,
    axisLookback: 8,
    dcaLevels: Infinity,
    enabledIndications: ["rsi", "rsi"],
  });
  assert.equal(prefs.axisSamples, 8);
  assert.equal(prefs.dcaLevels, 1);
  assert.deepEqual(prefs.enabledIndications, ["rsi"]);
  assert.equal(sizeAfterLosses(-0.2, -0.01), 0.65);
  assert.equal(sizeAfterLosses(-0.2, 0), 1);
  assert.equal(normalizeStrategies({ interval: "5m" }).interval, "5m");
});

test("short-timeframe target and holding limits include cost and use the configured candle count", () => {
  assert.equal(targetDistance(1, 0.03, 100, 0.0012, 1.5), 0.18);
  assert.equal(targetDistance(2, 0.2, 100, 0.0012, 1.5), 0.4);
  const bar = { t: 0, o: 100, h: 100.1, l: 99.9, c: 100, v: 1 };
  assert.equal(exitOnBar(1, 105, 95, bar, 24, 120), null);
  assert.equal(exitOnBar(1, 105, 95, bar, 120, 120)?.reason, "time");
});

test("managed stops advance after activation on both sides and cover the modeled fee", () => {
  for (const side of [1, -1] as const) {
    const target = 100 + side * 10;
    const original = 100 - side * 5;
    const lifted = protectiveStop("breakeven", side, 100, target, original, 100 + side * 6, cost);
    assert.equal(closePnl(side, 100, lifted, 10, cost), 0);
    assert.equal(
      protectiveStop("dynamic", side, 100, target, original, 100 + side * 5, cost),
      original,
    );
    const moving = protectiveStop("dynamic", side, 100, target, original, 100 + side * 8, cost);
    assert.ok((moving - lifted) * side > 0);
    assert.equal(
      protectiveStop("dynamic", side, 100, target, moving, 100 + side * 6, cost),
      moving,
    );
  }
});

test("Axis is conditional on prior PF, sample count and two wins", () => {
  const prefs = normalizeStrategies({ ...isolated,axis:true,axisSamples:6 });
  const tight={...entry,stop:99.6};
  const actions = newStrategyActions();
  const off = managedEntry(tight, prefs, winners.slice(1), [], actions);
  const on = managedEntry(tight, prefs, winners, [], actions);
  assert.ok(on.qty > off.qty);
  assert.equal(actions.axis, 1);
  assert.equal(managedEntry(tight, prefs, [...winners, -1], [], actions).qty, off.qty);
  assert.ok(-closePnl(1,entry.entry,entry.stop,managedEntry(entry,prefs,winners,[],actions).qty,cost)<=entry.notional*MODEL_STOP_RISK+1e-12);
});

test("Block favorable rungs and DCA adverse rungs share bounded funding and stop risk", () => {
  const seeded = managedEntry(
    entry,
    normalizeStrategies({ ...isolated,block:true,dca:true,axisSamples:6 }),
    winners,
    [],
    newStrategyActions(),
  );
  const position = { side: 1 as const, entry: 100, sl: 95, tp: 110, ...seeded };
  assert.equal(adjustPosition(position, 104.01, cost, true, true), null);
  assert.equal(adjustPosition(position, 102, cost, true, true), "block");
  assert.equal(adjustPosition(position, 98, cost, true, true), "dca");
  assert.equal(adjustPosition(position, 94, cost, true, true), null);
  assert.equal(position.sl, 95);
  assert.equal(position.plan?.blockFilled, 1);
  assert.equal(position.plan?.dcaFilled, 1);
  assert.ok(position.qty <= position.plan!.maxQty);
  assert.ok(position.qty * position.entry <= entry.notional);
  assert.ok(
    -closePnl(1, position.entry, position.sl, position.qty, cost) <=
      entry.notional * MODEL_STOP_RISK + 1e-12,
  );
  const short = managedEntry(
    { ...entry, target: 90, stop: 105 },
    normalizeStrategies({ ...isolated,dca:true }),
    [],
    [],
    newStrategyActions(),
  );
  const shortPosition = { side: -1 as const, entry: 100, sl: 105, tp: 90, ...short };
  assert.equal(adjustPosition(shortPosition, 102, cost, true, true), "dca");
  assert.ok(shortPosition.entry > 100);
});

test("Relate uses prior closes only in its exact direction and selected relation", () => {
  const ledger = new RelationLedger();
  for (const pnl of winners) recordRelationClose(ledger, "BTC|config-A", "BTC", 1, pnl);
  const prefs = normalizeStrategies({ ...isolated,relate:true,relateScope:"symbol",relateSamples:6 });
  const tight={...entry,stop:99.6};
  const actions = newStrategyActions();
  const long = managedEntry(
    tight,
    prefs,
    winners,
    ledger.recent(relationKey("symbol", "BTC", 1)),
    actions,
    [],
  );
  const short = managedEntry(
    tight,
    prefs,
    winners,
    ledger.recent(relationKey("symbol", "BTC", -1)),
    actions,
    [],
  );
  const foreign = managedEntry(
    tight,
    prefs,
    winners,
    ledger.recent(relationKey("symbol", "ETH", 1)),
    actions,
    [],
  );
  assert.ok(long.qty > short.qty);
  assert.equal(short.qty, foreign.qty);
  assert.equal(actions.relate, 1);
  assert.equal(ledger.recent("BTC|config-A|1").length, winners.length);
  recordRelationClose(ledger, "1m|BTC|config-A", "BTC", 1, 3, "1m");
  assert.equal(ledger.recent(relationKey("symbol", "BTC", 1)).length, winners.length);
  assert.deepEqual(ledger.recent(relationKey("symbol", "BTC", 1, "1m")), [3]);
});

test("asymmetric sub-hour replays score only the selected lane and preserve hour accounting", () => {
  const step = 300_000;
  const end = Date.parse("2026-11-27T08:00:00Z");
  const count = 22 + 12 * (12 + 24);
  let entry = 100;
  const bars: Bar[] = Array.from({ length: count }, (_, i) => {
    const o = entry;
    entry *= 1 + (Math.sin(i / 3) * 0.012 + 0.004);
    return {
      t: end - (count - i) * step,
      o,
      c: entry,
      h: Math.max(o, entry) * 1.001,
      l: Math.min(o, entry) * 0.999,
      v: 100 + i,
      closed: true,
    };
  });
  const options = {
    hours: 24,
    preHours: 12,
    end,
    interval: "5m",
    indication: "move",
    range: "wide",
    profile: "coordinated",
  } as const;
  const original = simulateSessions([{ symbol: "ETH-USDT", bars }], BOOK, DEFAULT_FLOORS, options);
  assert.equal(original.ready, true);
  assert.equal(original.bookPre.length, 12);
  assert.equal(original.bookLive.length, 24);
  assert.equal(original.evaluatedConfigs, 105);
  assert.ok(original.selected.every(({ name }) => name.includes(" move ")));
  const futureEdited = bars.map((bar, i) =>
    i >= count - 12 * 24
      ? { ...bar, o: bar.o * 1.01, c: bar.c * 1.01, h: bar.h * 1.01, l: bar.l * 1.01 }
      : bar,
  );
  const replay = simulateSessions(
    [{ symbol: "ETH-USDT", bars: futureEdited }],
    BOOK,
    DEFAULT_FLOORS,
    options,
  );
  assert.deepEqual(replay.bookNames, original.bookNames);
  assert.deepEqual(replay.bookPre, original.bookPre);
  assert.ok(original.bookDrawdownLive >= 0);

  const strict = simulateSessions([{ symbol: "ETH-USDT", bars }], BOOK, DEFAULT_FLOORS, {
    ...options,
    strategies: normalizeStrategies({
      autoPf: true,
      autoPfSamples: 8,
      minimumPf: 2,
      autoPfPenalty: 0.4,
    }),
  });
  assert.equal(strict.evaluatedConfigs, original.evaluatedConfigs);
  assert.ok(strict.rejectedPf >= original.rejectedPf);
  assert.ok(strict.selected.every(({ requiredPf }) => requiredPf > 2));

  const gated = normalizeStrategies({
    enabledIndications: ["move"],
    microReplayGate: true,
    microTargetCosts: 1.5,
    microHoldMinutes: 120,
  });
  const slow = simulateSessions([{ symbol: "ETH-USDT", bars }], BOOK, DEFAULT_FLOORS, {
    ...options, strategies: gated,
  });
  const fast = simulateSessions([{ symbol: "ETH-USDT", bars }], BOOK, DEFAULT_FLOORS, {
    ...options, strategies: gated, selectedOnly: true,
  });
  assert.ok(slow.selected.length > 0);
  assert.deepEqual(fast.bookNames, slow.bookNames);
  assert.deepEqual(fast.bookLive, slow.bookLive);
  assert.deepEqual(fast.selected, slow.selected);
  const changedLater = simulateSessions(
    [{ symbol: "ETH-USDT", bars: bars.map((bar, i) =>
      i >= count - 12 * 12 ? { ...bar, o: bar.o * 0.9, h: bar.h * 0.9, l: bar.l * 0.9, c: bar.c * 0.9 } : bar) }],
    BOOK, DEFAULT_FLOORS, { ...options, strategies: gated, selectedOnly: true },
  );
  assert.deepEqual(changedLater.bookNames, fast.bookNames);
  assert.deepEqual(changedLater.bookLive.slice(0, 12), fast.bookLive.slice(0, 12));

  const withAxis = normalizeStrategies({ ...gated, axis: true });
  const managed = simulateSessions([{ symbol: "ETH-USDT", bars }], BOOK, DEFAULT_FLOORS, {
    ...options, strategies: withAxis,
  });
  const managedFast = simulateSessions([{ symbol: "ETH-USDT", bars }], BOOK, DEFAULT_FLOORS, {
    ...options, strategies: withAxis, selectedOnly: true,
  });
  assert.deepEqual(managedFast.bookLive, managed.bookLive);
  assert.deepEqual(managedFast.strategyActions, managed.strategyActions);
});

test("periodic reselection matches independent flat-start sessions without future leakage", () => {
  const step = 300_000;
  const end = Date.parse("2026-11-27T08:00:00Z");
  const count = 22 + 12 * (12 + 48);
  let price = 100;
  const bars: Bar[] = Array.from({ length: count }, (_, i) => {
    const o = price;
    price *= 1 + Math.sin(i / 4) * 0.008 + 0.002;
    return { t: end - (count - i) * step, o, c: price, h: Math.max(o, price) * 1.002,
      l: Math.min(o, price) * 0.998, v: 100 + i, closed: true };
  });
  const opts = {
    hours: 48, preHours: 12, end, interval: "5m", indication: "move",
    profile: "coordinated", selectedOnly: true,
  } as const;
  const source = [{ symbol: "ETH-USDT", bars }];
  const first = simulateSessions(source, BOOK, DEFAULT_FLOORS, { ...opts, hours: 24, end: end - 24 * 3_600_000 });
  const second = simulateSessions(source, BOOK, DEFAULT_FLOORS, { ...opts, hours: 24 });
  const rolling = simulateSessions(source, BOOK, DEFAULT_FLOORS, { ...opts, reselectHours: 24 });
  assert.equal(rolling.ready, true);
  assert.equal(rolling.replayHours, 48);
  assert.deepEqual(rolling.bookLive, [...first.bookLive, ...second.bookLive]);
  assert.ok(Math.abs(rolling.bookNetLive - first.bookNetLive - second.bookNetLive) < 1e-10);
  assert.ok(rolling.bookDrawdownLive >= Math.max(first.bookDrawdownLive, second.bookDrawdownLive));
  assert.match(rolling.note, /flattened at each period boundary/);
});

test("indication studies match separate runs, including the rolling gate and reselection", () => {
  const step = 300_000;
  const end = Date.parse("2026-11-27T08:00:00Z");
  const count = 22 + 12 * (12 + 48);
  let price = 100;
  const bars: Bar[] = Array.from({ length: count }, (_, i) => {
    const o = price;
    price *= 1 + Math.sin(i / 4) * 0.008 + 0.002;
    return { t: end - (count - i) * step, o, c: price, h: Math.max(o, price) * 1.002,
      l: Math.min(o, price) * 0.998, v: 100 + i, closed: true };
  });
  const strategies = normalizeStrategies({
    ...isolated, enabledIndications: ["move", "direction"], microReplayGate: true,
  });
  const opts = {
    hours: 48, preHours: 12, end, interval: "5m", profile: "coordinated",
    selectedOnly: true, reselectHours: 24, strategies,
  } as const;
  const source = [{ symbol: "ETH-USDT", bars }];
  const combined = simulateSessions(source, BOOK, DEFAULT_FLOORS, {
    ...opts, independentIndications: true,
  });
  for (const indication of ["move", "direction"] as const) {
    const separate = simulateSessions(source, BOOK, DEFAULT_FLOORS, { ...opts, indication });
    const result = combined.indicationSummaries?.[indication];
    assert.ok(result);
    assert.deepEqual(result.bookLive, separate.bookLive);
    assert.equal(result.selected, separate.selected.length);
    assert.ok(Math.abs(result.drawdown - separate.bookDrawdownLive) < 1e-10);
  }
  const pooled = simulateSessions(source, BOOK, DEFAULT_FLOORS, {
    ...opts, executionScope: "indication", reselectHours: 0,
    strategies: normalizeStrategies({ ...isolated,enabledIndications: ["move", "break"], microReplayGate: true }),
  });
  assert.equal(new Set(pooled.selected.map(row => row.name.split(" ")[1])).size, 2);
  assert.equal(new Set(pooled.selected.map(row => row.symbol)).size, 1);
  const adaptive = { ...opts, reselectHours: 0, candidateSelection: "rolling",
    strategies: normalizeStrategies({ ...isolated,enabledIndications: ["move", "break"], microReplayGate: true }) } as const;
  const rolling = simulateSessions(source, BOOK, DEFAULT_FLOORS, adaptive);
  assert.ok(rolling.selected.length > pooled.selected.length);
  const changed = [{ ...source[0]!, bars: bars.map((b, i) => i >= count - 12 * 8
    ? { ...b, o: b.o * .8, h: b.h * .8, l: b.l * .8, c: b.c * .8 } : b) }];
  const again = simulateSessions(changed, BOOK, DEFAULT_FLOORS, adaptive);
  assert.deepEqual(again.bookNames, rolling.bookNames);
  assert.deepEqual(again.bookLive.slice(0, 40), rolling.bookLive.slice(0, 40));
  const rollingIndications = simulateSessions(source, BOOK, DEFAULT_FLOORS, {
    ...adaptive, independentIndications: true,
  });
  const rollingMove = simulateSessions(source, BOOK, DEFAULT_FLOORS, { ...adaptive, indication: "move" });
  assert.deepEqual(rollingIndications.indicationSummaries?.move?.bookLive, rollingMove.bookLive);
  assert.equal(rollingIndications.indicationSummaries?.move?.selected, rollingMove.selected.length);
  assert.throws(() => simulateSessions(source, BOOK, DEFAULT_FLOORS, {
    ...opts, independentIndications: true,
    strategies: normalizeStrategies({ ...strategies, axis: true }),
  }), /overlays/);
});
