import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_FLOORS, INDICATIONS, LEGACY_INDICATIONS, POSITION_RT_COST_PCT } from "./constants.ts";
import { blockQty, clampAxisPartial, clampBlockVol, closePnl, positionNotional, stopCappedQty } from "./math.ts";
import { buildSeries, cellRollup, exitOnBar, indicationBoard, markPositions, mergeFills, openFromPerforming, signalAt, simulateSessions, sizedNotional, syncBooks, type Bar, type LivePos } from "./process.ts";

import { DEFAULT_STRATEGIES, normalizeStrategies } from "./strategies.ts";

function bars(n = 90, drift = 0.003): Bar[] {
  const out: Bar[] = [];
  let p = 100;
  for (let i = 0; i < n; i++) {
    const o = p;
    p = p * (1 + drift);
    const c = p;
    out.push({
      t: 1_700_000_000_000 + i * 3_600_000,
      o,
      h: Math.max(o, c) * 1.002,
      l: Math.min(o, c) * 0.998,
      c,
      v: 50 + (i % 7) * 20,
    });
  }
  return out;
}

test("closed-bar pass scores the short grid on a trend", () => {
  const book = { symbol: "BTC-USDT", bars: bars() };
  const t0 = Date.now();
  const first = syncBooks([], [book], 10_000, DEFAULT_FLOORS);
  const ms = Date.now() - t0;
  assert.equal(first.symbols, 1);
  assert.equal(first.cells.length, 126 * 8);
  assert.ok(first.closes > 0, "expected intern closes");
  assert.ok(ms < 1500, `walk too slow ${ms}ms`);
  const again = syncBooks(first.cells, [book], 10_000, DEFAULT_FLOORS);
  assert.equal(again.closes, 0);
  const roll = cellRollup(first.cells);
  assert.equal(roll.samples, first.closes);
  const board = indicationBoard(book.bars);
  assert.equal(board.length, INDICATIONS.length);
  assert.ok(board.some((row) => row.side !== 0));
});

test("both-hit bars take the stop with either candle color", () => {
  const bull = { t: 1, o: 100, h: 110, l: 90, c: 105, v: 1 };
  const bear = { t: 2, o: 105, h: 110, l: 90, c: 95, v: 1 };
  const longBull = exitOnBar(1, 108, 92, bull, 1);
  const longBear = exitOnBar(1, 108, 92, bear, 1);
  assert.equal(longBull?.reason, "sl");
  assert.equal(longBear?.reason, "sl");
});

test("replay range follows the requested window", () => {
  const book = { symbol: "BTC-USDT", bars: bars(80, 0.002) };
  const report = simulateSessions([book], 10_000, DEFAULT_FLOORS, { hours: 12, preHours: 12, size: "base" });
  assert.equal(report.ready, true);
  assert.equal(report.pre.length, 12);
  assert.equal(report.live.length, 12);
  assert.equal(report.bookPre.length, 12);
  assert.match(report.note, /12h/);
  assert.match(report.note, /base/);
});

test("session splits two closed 24h windows", () => {
  const book = { symbol: "BTC-USDT", bars: bars(80, 0.002) };
  const report = simulateSessions([book], 10_000, DEFAULT_FLOORS, { hours: 24, preHours: 24 });
  assert.equal(report.ready, true);
  assert.equal(report.pre.length, 24);
  assert.equal(report.live.length, 24);
  assert.equal(report.bookPre.length, 24);
  assert.equal(report.bookLive.length, 24);
  for (const row of [...report.pre, ...report.live, ...report.bookPre, ...report.bookLive]) {
    assert.ok(Number.isFinite(row.net));
    assert.ok(Number.isFinite(row.realized));
  }
});

test("30-day replay prehistory uses the longest synchronized tape and respects a shorter setting",()=>{
  const tape=bars(140).map(bar=>({...bar,closed:true}));
  const full=simulateSessions([{symbol:"BTC-USDT",bars:tape}],10_000,DEFAULT_FLOORS,{hours:12,size:"base"});
  assert.equal(full.preHours,106);
  assert.equal(full.pre.length,106);
  const shorter=simulateSessions([{symbol:"BTC-USDT",bars:tape}],10_000,DEFAULT_FLOORS,{
    hours:12,size:"base",strategies:normalizeStrategies({prehistoryDays:2}),
  });
  assert.equal(shorter.preHours,48);
  assert.equal(shorter.pre.length,48);
});

test("axis and block stay inside 2.5x and reject 0.08", () => {
  assert.equal(clampBlockVol(0.08), 0.2);
  assert.equal(clampAxisPartial(0.08), 3);
  const base = 12;
  const sized = sizedNotional(base, { block: true, axis: true });
  assert.ok(sized <= base * 2.5 + 1e-9);
  assert.ok(sized > base);
  assert.ok(blockQty(base) <= base * 2.5 + 1e-9);
});

function leg(over: Partial<LivePos> = {}): LivePos {
  return {
    id: "x:1",
    symbol: "BTC-USDT",
    side: 1,
    qty: 1,
    qtyBase: 1,
    entry: 100,
    mark: 100,
    peak: 100,
    sl: 90,
    tp: 110,
    combo: "tp0.48_sl0.75",
    indication: "move",
    hold: 0,
    dca: 0,
    openedAt: 0,
    system: "CTS-H",
    connection: "bingx-public",
    type: "position",
    ...over,
  };
}

test("live hold follows closed hours and a repeat quote does not age the leg", () => {
  const hour = 3_600_000;
  const once = markPositions([leg({ openedAt: 10 * hour })], { "BTC-USDT": 101 }, { trail: false, dca: false, equity: 10_000, asOf: 12 * hour });
  assert.equal(once.open[0]?.hold, 2);
  const again = markPositions(once.open, { "BTC-USDT": 102 }, { trail: false, dca: false, equity: 10_000, asOf: 12 * hour });
  assert.equal(again.open[0]?.hold, 2);
  assert.equal(again.closed.length, 0);
  const aged = markPositions([leg()], { "BTC-USDT": 101 }, { trail: false, dca: false, equity: 10_000, asOf: 24 * hour });
  assert.equal(aged.closed[0]?.reason, "hold");
  const stopped = markPositions([leg({ sl: 99, tp: 110 })], { "BTC-USDT": 97 }, { trail: false, dca: false, equity: 10_000, asOf: hour });
  assert.equal(stopped.closed[0]?.reason, "sl");
  assert.equal(stopped.closed[0]?.px, 97);
  const shortStopped = markPositions([leg({ side: -1, sl: 101, tp: 90 })],
    { "BTC-USDT": 103 }, { trail: false, dca: false, equity: 10_000, asOf: hour });
  assert.equal(shortStopped.closed[0]?.reason, "sl");
  assert.equal(shortStopped.closed[0]?.px, 103);
});

test("a minute position ages by its own candle interval after the desk changes timeframe", () => {
  const minute = 60_000;
  const position = leg({ openedAt: 100 * minute, interval: "1m", maxHoldBars: 120 });
  const pending = markPositions([position], { "BTC-USDT": 100 }, {
    trail: false, dca: false, equity: 10_000, asOf: 159 * minute,
  });
  assert.equal(pending.open[0]?.hold, 59);
  const closed = markPositions(pending.open, { "BTC-USDT": 100 }, {
    trail: false, dca: false, equity: 10_000, asOf: 220 * minute,
  });
  assert.equal(closed.closed[0]?.reason, "hold");
});

test("intern tape keeps earlier fills when a later bar arrives", () => {
  const older = { id: "i:a", tape: "intern" as const, symbol: "BTC-USDT", combo: "tp0.48_sl0.75", pnl: 1, px: 10, ts: 1, side: 1 as const };
  const newer = { ...older, id: "i:b", ts: 2, pnl: 2 };
  const merged = mergeFills([older], [older, newer]);
  assert.deepEqual(merged.map((f) => f.id), ["i:b", "i:a"]);
  assert.equal(mergeFills(merged, [newer]).length, 2);
});

test("a flat cell does not keep the side of a closed leg", () => {
  const book = { symbol: "BTC-USDT", bars: bars(40, 0) };
  const first = syncBooks([], [book], 10_000, DEFAULT_FLOORS);
  const stuck = first.cells.map((c) => ({ ...c, side: 1 as const, leg: null }));
  const again = syncBooks(stuck, [book], 10_000, DEFAULT_FLOORS);
  assert.ok(again.cells.length > 0);
  assert.ok(again.cells.every((c) => c.side === 0));
});


test("holdout prices cannot change preselection and stale coverage cannot qualify", () => {
  const length = 132;
  const hourly = bars(length, .004).map((bar) => ({ ...bar, closed: true }));
  const boundary = hourly.length - 48;
  const altered = hourly.map((bar, i) => i < boundary ? bar : ({ ...bar, h: bar.h * 1.1, l: bar.l * .9 }));
  const a = simulateSessions([{ symbol: "BTC-USDT", bars: hourly }], 10_000, DEFAULT_FLOORS, { hours: 48 });
  const b = simulateSessions([{ symbol: "BTC-USDT", bars: altered }], 10_000, DEFAULT_FLOORS, { hours: 48 });
  assert.equal(a.ready, true);
  assert.deepEqual(a.bookNames, b.bookNames);
  assert.deepEqual(a.bookPre, b.bookPre);
  const gap = hourly.filter((_, i) => i !== length - 8);
  const c = simulateSessions([{ symbol: "BTC-USDT", bars: gap }], 10_000, DEFAULT_FLOORS, { hours: 48 });
  assert.equal(c.ready, false);
  assert.deepEqual(c.unavailable, ["BTC-USDT"]);
});

test("all indications use only candles available at the signal time", () => {
  const original = bars(100, 0.002);
  const edited = original.map((bar, index) => index <= 60 ? bar : {
    ...bar, o: bar.o * 1.2, h: bar.h * 1.3, l: bar.l * 0.9,
    c: bar.c * 1.2, v: bar.v * 30,
  });
  const before = buildSeries(original);
  const after = buildSeries(edited);
  for (const indication of INDICATIONS) {
    for (let index = 0; index <= 60; index++)
      assert.equal(signalAt(indication, original, before, index),
        signalAt(indication, edited, after, index), `${indication} at bar ${index}`);
  }
});

test("execution needs 25 closed results and rechecks the exact trailing window", async () => {
  const { gateCell } = await import("./process.ts");
  const [cell] = syncBooks([], [{ symbol: "BTC-USDT", bars: bars(30) }], 1000, DEFAULT_FLOORS).cells;
  assert.ok(cell);
  cell.liveFloor = true;
  Object.assign(cell, { n: 5, net: 3, pf: 4, lastN: [1, 1, 1, 1, -1] });
  gateCell(cell, DEFAULT_FLOORS);
  assert.equal(cell.validExec, false);
  Object.assign(cell, { n: 24, net: 24, pf: 4, lastN: Array(24).fill(1) });
  gateCell(cell, DEFAULT_FLOORS);
  assert.equal(cell.validExec, false);
  cell.lastN.push(1);
  cell.n++;
  gateCell(cell, DEFAULT_FLOORS);
  assert.equal(cell.validExec, true);

  Object.assign(cell, { n: 50, net: 100, pf: 4, lastN: [...Array(25).fill(5), ...Array(10).fill(-3), ...Array(15).fill(1)] });
  gateCell(cell, DEFAULT_FLOORS);
  assert.equal(cell.validExec, false, "positive lifetime and last 15 cannot override a losing last 25");
  cell.lastN = [...Array(25).fill(-2), ...Array(25).fill(1)];
  gateCell(cell, DEFAULT_FLOORS);
  assert.equal(cell.validExec, true, "older closes do not enter the final window");
});

test("post-Base replay emits fixed, directional closes without selecting one configuration", () => {
  const rows: { key: string; side: number; samples: number }[] = [];
  const book = { symbol: "BTC-USDT", bars: bars(115, 0.012) };
  const report = simulateSessions([book], 10_000, DEFAULT_FLOORS, {
    profile: "coordinated", indication: "break", trailing: false,
    preHours: 60, hours: 30, onBaseQualified: (row) => rows.push(row),
  });
  assert.equal(report.ready, true);
  assert.ok(new Set(rows.map(({ key }) => key)).size > 1);
  assert.ok(rows.every(({ key, side, samples }) => key.startsWith("break|") && side === 1 && samples > 0));
});

test("the opt-in multi-timeframe trend reads only closed minute frames", () => {
  const hourBars = bars(400, 0.003);
  const minuteBars = hourBars.map((bar, i) => ({ ...bar, t: i * 60_000, closed: true }));
  const series = buildSeries(minuteBars);
  assert.equal(signalAt("baseTrendEfficiency", minuteBars, series, 358), 0);
  assert.equal(signalAt("baseTrendEfficiency", minuteBars, series, 359), 1);
  assert.equal(signalAt("baseTrendEfficiency", minuteBars, series, 360), 0);
  const prefix = minuteBars.slice(0, 360);
  assert.equal(signalAt("baseTrendEfficiency", prefix, buildSeries(prefix), 359), 1);
  assert.equal(signalAt("baseTrendEfficiency", hourBars, buildSeries(hourBars), 359), 0);
});

test("cross-CTS indicator families and the Signals coordinator emit causal candidates", () => {
  let price = 100;
  const source: Bar[] = Array.from({ length: 180 }, (_, i) => {
    const open = price;
    price *= 1 + Math.sin(i / 8) * 0.004;
    const close = price;
    return {
      t: 1_700_000_000_000 + i * 60_000,
      o: open,
      h: Math.max(open, close) * 1.003,
      l: Math.min(open, close) * 0.997,
      c: close,
      v: 100 * (i % 11 + 1),
      closed: true,
    };
  });
  const series = buildSeries(source);
  const imported = ["adxTrend", "psarReversal", "stochasticReclaim", "obvTrend", "cciReversion", "vwapCross", "signals"] as const;
  for (const indication of imported) {
    assert.ok(source.some((_, i) => signalAt(indication, source, series, i) !== 0), `${indication} emitted no candidate`);
  }
  assert.ok(imported.every((indication) => !DEFAULT_STRATEGIES.enabledIndications.includes(indication)));
  assert.deepEqual(normalizeStrategies({ enabledIndications: INDICATIONS }).enabledIndications, INDICATIONS);
  assert.deepEqual(DEFAULT_STRATEGIES.enabledIndications, LEGACY_INDICATIONS);
});


test("automatic entry ranks qualifying configurations by their latest 25 closes", () => {
  const [base] = syncBooks([], [{ symbol: "BTC-USDT", bars: bars(30) }], 1000, DEFAULT_FLOORS).cells;
  assert.ok(base);
  const a = {
    ...base, id: "lifetime", validExec: true, disabled: false, liveFloor: true,
    signal: 1 as const, indication: "move" as const, net: 50, pf: 10,
    lastN: [...Array(10).fill(-1), ...Array(15).fill(1)],
  };
  const b = { ...a, id: "recent", pf: 2, lastN: [...Array(6).fill(-1), ...Array(19).fill(1)] };
  const positions = openFromPerforming([a, b], { "BTC-USDT": { price: 100, atr: 1 } }, 10_000,
    { axis: false, block: false, hedge: true, normalLive: true },
    { system: "CTS-H", connection: "bingx-public" });
  assert.equal(positions.length, 1);
  assert.equal(positions[0]!.configId, "recent");
});

test("coordinated shadow closes are invariant when bars arrive incrementally", () => {
  const source = bars(105, 0.007);
  const opts = { coordinated: true, trailing: true, interval: "1m" } as const;
  const input = (data: Bar[]) => [{symbol:"BTC-USDT",bars:data}];
  const whole = syncBooks([], input(source), 10_000, DEFAULT_FLOORS, "bingx-public", opts);
  assert.ok(!whole.cells.some(cell => cell.indication === "adxTrend" || cell.indication === "psarReversal"));
  const first = syncBooks([], input(source.slice(0, 60)), 10_000, DEFAULT_FLOORS, "bingx-public", opts);
  const rest = syncBooks(first.cells, input(source), 10_000, DEFAULT_FLOORS, "bingx-public", opts);
  assert.ok(whole.closes > 0);
  assert.equal(first.closes + rest.closes, whole.closes);
  assert.deepEqual(rest.cells, whole.cells);
});


test("coordinated qualification fills a prior signal at the next open and checks that candle's stop", () => {
  const source = bars(24, 0.008).map((bar) => ({ ...bar, closed: true }));
  const entryBar = source[22]!;
  entryBar.o += 20;
  entryBar.h = entryBar.o + 5;
  entryBar.l = entryBar.o - 15;
  entryBar.c = entryBar.o;
  const result = syncBooks([], [{ symbol: "BTC-USDT", bars: source }], 10_000, DEFAULT_FLOORS, "bingx-public", {
    coordinated: true, trailing: false, interval: "1m",
    trailRules: normalizeStrategies({ enabledIndications: ["move"], wideRange: false }),
  });
  const fill = result.internFills.find(row => row.combo === "tp0.50_sl1.00" && row.ts === entryBar.t);
  assert.ok(fill);
  const distance = Math.max(buildSeries(source).atr[21]! * 0.5, entryBar.o * POSITION_RT_COST_PCT * 1.5);
  const qty = stopCappedQty(positionNotional(10_000), entryBar.o, distance, POSITION_RT_COST_PCT, 1);
  assert.equal(fill.side, 1);
  assert.equal(fill.px, entryBar.o - distance);
  assert.ok(Math.abs(fill.pnl - closePnl(1, entryBar.o, fill.px, qty)) < 1e-10);
});
