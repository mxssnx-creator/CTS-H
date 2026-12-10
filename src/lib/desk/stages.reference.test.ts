/**
 * STABLE REFERENCE TESTS for the staged lane engine (see docs/STAGES.md).
 * These pin the agreed semantics. Change them only together with docs/STAGES.md.
 */
import assert from "node:assert/strict";
import test from "node:test";
import type { Bar } from "./process.ts";
import { DEFAULT_STAGES, runStages, type StageOpts } from "./stages.ts";

function walk(n: number, seed: number, edge = 0, step = 900_000): Bar[] {
  let x = seed >>> 0;
  const rnd = () => (x = (x * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  const out: Bar[] = [];
  let px = 100, drift = 0, left = 0;
  for (let i = 0; i < n; i++) {
    const o = px;
    let move = (rnd() - 0.5) * 0.004 * px;
    if (left > 0) { move += drift; left--; }
    else if (rnd() < 0.06) { const s = rnd() < 0.5 ? 1 : -1; move = s * 0.006 * px; drift = s * edge * px; left = 8; }
    const c = o + move;
    out.push({ t: 1_700_000_000_000 + i * step, o, h: Math.max(o, c) + 0.0008 * px, l: Math.min(o, c) - 0.0008 * px, c, v: 100, closed: true });
    px = c;
  }
  return out;
}
const N = 22 + 288 + 960;
const edgeBooks = Array.from({ length: 6 }, (_, k) => ({ symbol: `E${k}-USDT`, bars: walk(N, k + 11, 0.0012) }));
const flatBooks = Array.from({ length: 6 }, (_, k) => ({ symbol: `N${k}-USDT`, bars: walk(N, k + 11, 0) }));
const base: StageOpts = { interval: "15m", hours: 240, preHours: 72 };
type Row = { lane: string; stage: number; key: string; active: boolean; pnl: number; bar: number; valid: boolean };

// ---------- Rule 1: PF persists through every stage when Base has a real edge; many orders.
test("R1 edge persists: realized PF stays above 1.25 at Base, Main, Real and in the book", () => {
  const r = runStages(edgeBooks, { ...base, indications: ["move"] });
  for (const s of r.stages) assert.ok(s.pf > 1.25 && s.activeCloses > 100, `${s.stage} pf ${s.pf} n ${s.activeCloses}`);
  assert.ok(r.book.pf > 1.25 && r.book.trades > 100, `book pf ${r.book.pf} n ${r.book.trades}`);
});

// ---------- Rule 2: no edge, no orders in the book.
test("R2 no edge: nothing reaches the book", () => {
  assert.equal(runStages(flatBooks, { ...base, indications: ["move"] }).book.trades, 0);
});

// ---------- Rule 3: one new set per lane, created once, at its first validation.
test("R3 set counts: next-stage lanes = variants x lanes that ever validated", () => {
  const r = runStages(edgeBooks, base);
  for (let k = 1; k < r.stages.length; k++)
    assert.equal(r.stages[k]!.lanes, DEFAULT_STAGES[k]!.variants!.length * r.stages[k - 1]!.everValid, r.stages[k]!.stage);
});

// ---------- Rule 4: a new set processes only its lane's active-valid positions, fresh, from new.
test("R4 fresh sets get exactly the lane's active-valid entries and start with no evals", () => {
  const rows: Row[] = [];
  runStages(edgeBooks.slice(0, 2), { ...base, trace: (r) => rows.push(r) });
  const by = new Map<string, Row[]>();
  for (const r of rows) (by.get(r.lane) ?? by.set(r.lane, []).get(r.lane)!).push(r);
  let n = 0;
  for (const [label, closes] of by) {
    const sep = label.lastIndexOf(" > ");
    if (sep < 0) continue;
    const parent = by.get(label.slice(0, sep))!;
    const active = new Set(parent.filter((r) => r.active).map((r) => r.key));
    for (const r of closes) assert.ok(active.has(r.key), "only active-valid entries");
    if (!label.includes("|pause")) for (const k of active) assert.ok(closes.some((r) => r.key === k), "every active-valid entry");
    const g = DEFAULT_STAGES[closes[0]!.stage]!;
    closes.slice(0, g.minSamples - 1).forEach((r) => assert.equal(r.valid, false, "not valid before own min samples"));
    n++;
  }
  assert.ok(n > 10);
});

// ---------- Rule 5: evaluation uses closed positions only; too few samples is invalid.
test("R5 validity follows closed results only", () => {
  const rows: Row[] = [];
  runStages(edgeBooks.slice(0, 2), { ...base, trace: (r) => rows.push(r) });
  const by = new Map<string, Row[]>();
  for (const r of rows) (by.get(r.lane) ?? by.set(r.lane, []).get(r.lane)!).push(r);
  for (const [, closes] of by) {
    const g = DEFAULT_STAGES[closes[0]!.stage]!;
    const w = g.window ?? 50;
    closes.forEach((c, k) => {
      const last = closes.slice(Math.max(0, k + 1 - w), k + 1).map((x) => x.pnl);
      if (last.length < g.minSamples) return assert.equal(c.valid, false);
      let gp = 0, gl = 0;
      for (const p of last) if (p > 0) gp += p; else gl -= p;
      if (c.valid) assert.ok(gp - gl > 0 && (gl < 1e-12 || gp / gl >= g.minPf));
    });
  }
});

// ---------- Rule 6: min PF above 1 at every stage.
test("R6 every stage requires min PF > 1", () => {
  for (const s of DEFAULT_STAGES) assert.ok(s.minPf > 1);
  assert.throws(() => runStages(edgeBooks, { ...base, stages: DEFAULT_STAGES.map((s) => ({ ...s, minPf: 0.9 })) }));
});

// ---------- Correctness: no lookahead. Changing later candles never changes earlier closes.
test("C1 no lookahead", () => {
  const cut = N - 120;
  const tamper = edgeBooks.map((b) => ({ symbol: b.symbol, bars: b.bars.map((bar, i) => i < cut ? bar : { ...bar, o: bar.o * 1.03, h: bar.h * 1.05, l: bar.l * 1.01, c: bar.c * 1.04 }) }));
  const a: Row[] = [], b: Row[] = [];
  runStages(edgeBooks, { ...base, trace: (r) => a.push(r) });
  runStages(tamper, { ...base, trace: (r) => b.push(r) });
  const early = (rows: Row[]) => rows.filter((r) => r.bar < cut).map((r) => `${r.lane}|${r.key}|${r.pnl.toFixed(10)}|${r.valid}`);
  assert.deepEqual(early(b), early(a));
});

// ---------- Correctness: percent brackets honour their minute hold (regression for a NaN hold bug).
test("C2 percent brackets time-exit at their hold", () => {
  const rows: Row[] = [];
  runStages(edgeBooks.slice(0, 2), {
    ...base, stages: [DEFAULT_STAGES[0]!], minTpCost: 0,
    brackets: [{ range: "wide-time", tpPct: 0.5, slPct: 0.5, holdMin: 60 }],
    trace: (r) => rows.push(r),
  });
  assert.ok(rows.length > 50);
  for (const r of rows.slice(0, -2)) {
    const held = r.bar - Number(r.key.split("|")[0]) + 1;
    assert.ok(held <= 4, `held ${held} bars; 60 minutes on 15m is 4`);
  }
});

// ---------- Logistics: symbols are independent, results deterministic, sizes consistent.
test("L1 symbols are processed independently", () => {
  const joint = runStages(edgeBooks, base);
  for (const book of edgeBooks.slice(0, 3)) {
    const alone = runStages([book], base);
    assert.equal(alone.bookBySymbol[book.symbol]?.trades ?? 0, joint.bookBySymbol[book.symbol]?.trades ?? 0);
    assert.ok(Math.abs((alone.bookBySymbol[book.symbol]?.net ?? 0) - (joint.bookBySymbol[book.symbol]?.net ?? 0)) < 1e-9);
  }
});

test("L2 deterministic and internally consistent", () => {
  const a = runStages(edgeBooks, base);
  const b = runStages(edgeBooks, base);
  assert.deepEqual({ ...a, ms: 0 }, { ...b, ms: 0 });
  for (const s of a.stages) {
    assert.ok(s.validAtEnd <= s.everValid || s.stage !== "Base" || s.validAtEnd <= s.lanes);
    assert.ok(s.everValid <= s.lanes && s.activeCloses <= s.entriesReceived);
  }
  assert.ok(a.book.trades <= a.stages.at(-1)!.activeCloses);
  assert.ok(a.book.wins <= a.book.trades);
});

test("L3 performance budget", () => {
  const t0 = performance.now();
  runStages(edgeBooks, base);
  assert.ok(performance.now() - t0 < 15_000);
});

// ---------- Regression: pinned output (stable v1.0.0) on a fixed dataset. Update only with docs/STAGES.md.
test("G1 regression snapshot", () => {
  const r = runStages(edgeBooks, { ...base, indications: ["move"] });
  const snap = {
    lanes: r.stages.map((s) => s.lanes),
    everValid: r.stages.map((s) => s.everValid),
    closes: r.stages.map((s) => s.activeCloses),
    pf: r.stages.map((s) => +s.pf.toFixed(3)),
    book: [r.book.trades, +r.book.pf.toFixed(3), +r.book.net.toFixed(4)],
  };
  if (process.env.PRINT_SNAPSHOT) console.log("SNAP", JSON.stringify(snap));
  assert.deepEqual(snap, SNAPSHOT);
});
const SNAPSHOT = {
  lanes: [1068, 1180, 14352],
  everValid: [236, 598, 2137],
  closes: [6802, 4623, 11978],
  pf: [1.557, 1.392, 1.66],
  book: [135, 1.368, 0.895],
};
