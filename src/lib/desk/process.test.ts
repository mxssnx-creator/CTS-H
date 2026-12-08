import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_FLOORS, INDICATIONS } from "./constants.ts";
import { blockQty, clampAxisPartial, clampBlockVol } from "./math.ts";
import {
  buildSeries,
  cellRollup,
  exitOnBar,
  gateCell,
  indicationBoard,
  markPositions,
  mergeFills,
  signalAt,
  simulateSessions,
  sizedNotional,
  syncBooks,
  type Bar,
  type Cell,
  type LivePos,
} from "./process.ts";
import { defaultForInterval } from "./strategies.ts";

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

function qualificationCell(pnls: number[]): Cell {
  let gw = 0;
  let gl = 0;
  let wins = 0;
  for (const pnl of pnls) {
    if (pnl > 0) {
      gw += pnl;
      wins += 1;
    } else gl -= pnl;
  }
  return {
    id: "1m|BTC-USDT|move|tp0.48_sl0.75|fixed",
    symbol: "BTC-USDT",
    indication: "move",
    interval: "1m",
    tpAtr: 0.48,
    slOfTp: 0.75,
    liveFloor: true,
    coordination: "fixed",
    n: pnls.length,
    wins,
    gw,
    gl,
    net: gw - gl,
    pf: gl ? gw / gl : gw ? 4 : 0,
    validExec: false,
    disabled: false,
    lastN: pnls.slice(-50),
    cursorT: 0,
    side: 0,
    leg: null,
  };
}

test("set admission uses 16 of the last 40 outcomes and suspends a negative last 12", () => {
  const settings = defaultForInterval("1m");
  const passing = qualificationCell([...Array(18).fill(1), -1, -1]);
  const accepted = gateCell(passing, DEFAULT_FLOORS, settings);
  assert.equal(accepted.qualified, true);
  assert.equal(accepted.recentWindow, 40);
  assert.equal(accepted.requiredSamples, 16);
  assert.equal(accepted.recentSamples, 20);

  const thin = qualificationCell(Array(15).fill(1));
  const tooFew = gateCell(thin, DEFAULT_FLOORS, settings);
  assert.equal(tooFew.qualified, false);
  assert.equal(tooFew.reason, "insufficient-lastn-samples");

  const fading = qualificationCell([...Array(8).fill(2), ...Array(12).fill(-1)]);
  const rejected = gateCell(fading, DEFAULT_FLOORS, settings);
  assert.equal(rejected.qualified, false);
  assert.equal(rejected.disabled, true);
  assert.equal(rejected.reason, "last12-follow-through");
});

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
  const report = simulateSessions([book], 10_000, DEFAULT_FLOORS, { hours: 12, size: "base" });
  assert.equal(report.ready, true);
  assert.equal(report.pre.length, 12);
  assert.equal(report.live.length, 12);
  assert.equal(report.bookPre.length, 12);
  assert.match(report.note, /12h/);
  assert.match(report.note, /base/);
});

test("replay never executes a set that failed its pre-window gate", () => {
  const book = { symbol: "BTC-USDT", bars: bars(70, 0.003) };
  const report = simulateSessions([book], 10_000, DEFAULT_FLOORS, {
    hours: 12,
    preHours: 24,
    interval: "1h",
    indication: "move",
    range: "short",
    profile: "baseline",
    includeSetEvaluations: true,
  });
  assert.equal(report.ready, true);
  assert.ok(report.setEvaluations.length > 0);
  assert.ok(
    report.setEvaluations
      .filter((item) => item.status !== "qualified")
      .every((item) => item.holdout === null),
  );
  assert.equal(
    report.live.reduce((sum, item) => sum + item.trades, 0),
    report.setEvaluations.reduce((sum, item) => sum + (item.holdout?.samples ?? 0), 0),
  );
});

test("session splits two closed 24h windows", () => {
  const book = { symbol: "BTC-USDT", bars: bars(80, 0.002) };
  const report = simulateSessions([book], 10_000, DEFAULT_FLOORS);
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
  const once = markPositions(
    [leg({ openedAt: 10 * hour })],
    { "BTC-USDT": 101 },
    { trail: false, dca: false, equity: 10_000, asOf: 12 * hour },
  );
  assert.equal(once.open[0]?.hold, 2);
  const again = markPositions(
    once.open,
    { "BTC-USDT": 102 },
    { trail: false, dca: false, equity: 10_000, asOf: 12 * hour },
  );
  assert.equal(again.open[0]?.hold, 2);
  assert.equal(again.closed.length, 0);
  const aged = markPositions(
    [leg()],
    { "BTC-USDT": 101 },
    { trail: false, dca: false, equity: 10_000, asOf: 24 * hour },
  );
  assert.equal(aged.closed[0]?.reason, "hold");
  const stopped = markPositions(
    [leg({ sl: 99, tp: 110 })],
    { "BTC-USDT": 97 },
    { trail: false, dca: false, equity: 10_000, asOf: hour },
  );
  assert.equal(stopped.closed[0]?.reason, "sl");
  assert.equal(stopped.closed[0]?.px, 97);
  const shortStopped = markPositions(
    [leg({ side: -1, sl: 101, tp: 90 })],
    { "BTC-USDT": 103 },
    { trail: false, dca: false, equity: 10_000, asOf: hour },
  );
  assert.equal(shortStopped.closed[0]?.reason, "sl");
  assert.equal(shortStopped.closed[0]?.px, 103);
});

test("a minute position ages by its own candle interval after the desk changes timeframe", () => {
  const minute = 60_000;
  const position = leg({ openedAt: 100 * minute, interval: "1m", maxHoldBars: 120 });
  const pending = markPositions(
    [position],
    { "BTC-USDT": 100 },
    {
      trail: false,
      dca: false,
      equity: 10_000,
      asOf: 159 * minute,
    },
  );
  assert.equal(pending.open[0]?.hold, 59);
  const closed = markPositions(
    pending.open,
    { "BTC-USDT": 100 },
    {
      trail: false,
      dca: false,
      equity: 10_000,
      asOf: 220 * minute,
    },
  );
  assert.equal(closed.closed[0]?.reason, "hold");
});

test("intern tape keeps earlier fills when a later bar arrives", () => {
  const older = {
    id: "i:a",
    tape: "intern" as const,
    symbol: "BTC-USDT",
    combo: "tp0.48_sl0.75",
    pnl: 1,
    px: 10,
    ts: 1,
    side: 1 as const,
  };
  const newer = { ...older, id: "i:b", ts: 2, pnl: 2 };
  const merged = mergeFills([older], [older, newer]);
  assert.deepEqual(
    merged.map((f) => f.id),
    ["i:b", "i:a"],
  );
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
  const hourly = bars(length, 0.004).map((bar) => ({ ...bar, closed: true }));
  const boundary = hourly.length - 48;
  const altered = hourly.map((bar, i) =>
    i < boundary ? bar : { ...bar, h: bar.h * 1.1, l: bar.l * 0.9 },
  );
  const a = simulateSessions([{ symbol: "BTC-USDT", bars: hourly }], 10_000, DEFAULT_FLOORS, {
    hours: 48,
  });
  const b = simulateSessions([{ symbol: "BTC-USDT", bars: altered }], 10_000, DEFAULT_FLOORS, {
    hours: 48,
  });
  assert.equal(a.ready, true);
  assert.deepEqual(a.bookNames, b.bookNames);
  assert.deepEqual(a.bookPre, b.bookPre);
  const gap = hourly.filter((_, i) => i !== length - 8);
  const c = simulateSessions([{ symbol: "BTC-USDT", bars: gap }], 10_000, DEFAULT_FLOORS, {
    hours: 48,
  });
  assert.equal(c.ready, false);
  assert.deepEqual(c.unavailable, ["BTC-USDT"]);
});

test("all indications use only candles available at the signal time", () => {
  const original = bars(100, 0.002);
  const edited = original.map((bar, index) =>
    index <= 60
      ? bar
      : {
          ...bar,
          o: bar.o * 1.2,
          h: bar.h * 1.3,
          l: bar.l * 0.9,
          c: bar.c * 1.2,
          v: bar.v * 30,
        },
  );
  const before = buildSeries(original);
  const after = buildSeries(edited);
  for (const indication of INDICATIONS) {
    for (let index = 0; index <= 60; index++)
      assert.equal(
        signalAt(indication, original, before, index),
        signalAt(indication, edited, after, index),
        `${indication} at bar ${index}`,
      );
  }
});
