import assert from "node:assert/strict";
import test from "node:test";
import { runStages, DEFAULT_STAGES, type StageGate } from "./stages.ts";
import type { Bar } from "./process.ts";

function wave(n: number, seed: number): Bar[] {
  const out: Bar[] = [];
  let px = 100;
  let x = seed;
  const rnd = () => ((x = (x * 1664525 + 1013904223) >>> 0) / 2 ** 32) - 0.5;
  for (let i = 0; i < n; i++) {
    const drift = Math.sin(i / 14) * 0.25 + rnd() * 0.5;
    const o = px;
    const c = px + drift;
    out.push({ t: 1_700_000_000_000 + i * 900_000, o, h: Math.max(o, c) + 0.15, l: Math.min(o, c) - 0.15, c, v: 100 + (i % 7), closed: true });
    px = c;
  }
  return out;
}

const books = ["A-USDT", "B-USDT", "C-USDT"].map((symbol, k) => ({ symbol, bars: wave(22 + 288 + 96, k + 3) }));

test("every stage builds lanes only below valid lanes of the previous stage", () => {
  const r = runStages(books, { interval: "15m", hours: 24, preHours: 72 });
  assert.equal(r.stages.length, 3);
  const [base, main, real] = r.stages;
  assert.ok(base!.lanes > 0);
  assert.equal(main!.lanes % 5, 0, "Main has 5 variants per spawning Base lane");
  assert.equal(real!.lanes % DEFAULT_STAGES[2]!.variants!.length, 0, "Real has a full variant set per spawning Main lane");
  assert.ok(main!.lanes / 5 <= base!.everValid, "one Main set per valid Base lane at most");
  assert.ok(real!.lanes / DEFAULT_STAGES[2]!.variants!.length <= main!.everValid, "one Real set per valid Main lane at most");
  for (const s of r.stages) assert.ok(s.validAtEnd <= s.lanes && s.everValid <= s.lanes);
});

test("strict gates leave later stages empty; the book stays empty", () => {
  const strict: StageGate[] = DEFAULT_STAGES.map((s) => ({ ...s, minPf: 1e9 }));
  const r = runStages(books, { stages: strict });
  assert.equal(r.stages[1]!.lanes, 0);
  assert.equal(r.stages[2]!.lanes, 0);
  assert.equal(r.book.trades, 0);
});

test("deterministic, and book trades never exceed final-stage active closes", () => {
  const a = runStages(books, {});
  const b = runStages(books, {});
  assert.deepEqual({ ...a, ms: 0 }, { ...b, ms: 0 });
  assert.ok(a.book.trades <= a.stages[2]!.activeCloses);
});

test("max drawdown gate rejects lanes", () => {
  const loose = runStages(books, { stages: DEFAULT_STAGES.map((s) => ({ ...s, maxDrawdown: 10 })) });
  const tight = runStages(books, { stages: DEFAULT_STAGES.map((s) => ({ ...s, maxDrawdown: 0.0001 })) });
  assert.ok(tight.stages[0]!.everValid <= loose.stages[0]!.everValid);
});

test("single stage and fast", () => {
  const t0 = Date.now();
  const r = runStages(books, { stages: [DEFAULT_STAGES[0]!] });
  assert.equal(r.stages.length, 1);
  assert.ok(Date.now() - t0 < 5000);
});

test("children receive exactly the parent's active entries, with last-N gating per lane", () => {
  const rows: { lane: string; stage: number; key: string; active: boolean; pnl: number; bar: number }[] = [];
  runStages(books.slice(0, 1), { trace: (row) => rows.push(row) });
  const byLane = new Map<string, typeof rows>();
  for (const row of rows) (byLane.get(row.lane) ?? byLane.set(row.lane, []).get(row.lane)!).push(row);
  let checked = 0;
  for (const [label, closes] of byLane) {
    const sep = label.lastIndexOf(" > ");
    if (sep < 0) continue;
    const parent = byLane.get(label.slice(0, sep));
    assert.ok(parent, "a child lane never exists without a parent lane");
    const activeKeys = new Set(parent.filter((r) => r.active).map((r) => r.key));
    const received = new Set(closes.map((r) => r.key));
    if (label.includes("|pause")) for (const key of received) assert.ok(activeKeys.has(key), label);
    else assert.deepEqual([...received].sort(), [...activeKeys].sort(), label);
    checked++;
  }
  assert.ok(checked > 0, "expected at least one child lane to be exercised");
  // Entries not taken while valid never appear below Base.
  const base = rows.filter((r) => r.stage === 0);
  assert.ok(base.some((r) => !r.active), "Base also evaluates entries while not yet valid");
});

test("long and short lanes are independent and a pause only removes entries", () => {
  const rows: { lane: string; stage: number; key: string; active: boolean; pnl: number; bar: number }[] = [];
  const free = runStages(books.slice(0, 1), { stages: [DEFAULT_STAGES[0]!], trace: (r) => rows.push(r) });
  for (const r of rows) {
    if (r.lane.endsWith("|long")) assert.ok(r.key.endsWith("|1"), r.lane);
    if (r.lane.endsWith("|short")) assert.ok(r.key.endsWith("|-1"), r.lane);
  }
  assert.ok(rows.some((r) => r.lane.endsWith("|long")) && rows.some((r) => r.lane.endsWith("|short")));
  const paused: typeof rows = [];
  runStages(books.slice(0, 1), {
    stages: [DEFAULT_STAGES[0]!], basePause: { long: { win: 5, loss: 20 }, short: { win: 0, loss: 0 } },
    trace: (r) => paused.push(r),
  });
  const count = (list: typeof rows, side: string) => list.filter((r) => r.lane.endsWith(`|${side}`)).length;
  assert.ok(count(paused, "long") < count(rows, "long"), "pausing longs removes long entries");
  assert.equal(count(paused, "short"), count(rows, "short"), "short lanes are untouched by the long pause");
  assert.ok(free.stages[0]!.lanes > 0);
});

test("micro and minimal percent ranges run on 1m candles", () => {
  const minute = Array.from({ length: 22 + 600 + 120 }, (_, i) => {
    const o = 100 + Math.sin(i / 9) * 0.8 + i * 0.002;
    const c = 100 + Math.sin((i + 1) / 9) * 0.8 + (i + 1) * 0.002;
    return { t: 1_700_000_000_000 + i * 60_000, o, h: Math.max(o, c) + 0.05, l: Math.min(o, c) - 0.05, c, v: 10, closed: true } as Bar;
  });
  const r = runStages([{ symbol: "M-USDT", bars: minute }], { interval: "1m", hours: 2, preHours: 10, ranges: ["micro"] });
  assert.ok(r.stages[0]!.lanes > 0 && r.stages[0]!.entriesReceived > 0);
  assert.ok(Object.keys(r.stages[0]!.variants).length > 0);
});
