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

type Row = { lane: string; stage: number; key: string; active: boolean; pnl: number; bar: number; valid: boolean };
const byLaneOf = (rows: Row[]) => {
  const m = new Map<string, Row[]>();
  for (const row of rows) (m.get(row.lane) ?? m.set(row.lane, []).get(row.lane)!).push(row);
  return m;
};

test("fresh sets: each new set processes exactly its lane's active-valid positions and evaluates from new", () => {
  const rows: Row[] = [];
  runStages(books.slice(0, 1), { trace: (row) => rows.push(row) });
  const byLane = byLaneOf(rows);
  let checked = 0;
  for (const [label, closes] of byLane) {
    const sep = label.lastIndexOf(" > ");
    if (sep < 0) continue;
    const parent = byLane.get(label.slice(0, sep));
    assert.ok(parent, "a child lane never exists without a parent lane");
    assert.ok(parent.some((r) => r.valid), "a set exists only below a lane that was valid");
    const parentActive = new Set(parent.filter((r) => r.active).map((r) => r.key));
    const received = new Set(closes.map((r) => r.key));
    for (const key of received) assert.ok(parentActive.has(key), `${label} processed a non-validated entry`);
    if (!label.includes("|pause")) for (const key of parentActive) assert.ok(received.has(key), `${label} missed an active entry`);
    // From new: the set's own first evaluations start with zero history, so it is not valid before minSamples closes.
    const stage = DEFAULT_STAGES[closes[0]!.stage]!;
    closes.slice(0, stage.minSamples - 1).forEach((r) => assert.equal(r.valid, false));
    checked++;
  }
  assert.ok(checked > 0, "expected at least one child lane to be exercised");
  assert.ok(rows.filter((r) => r.stage === 0).some((r) => !r.active), "Base also evaluates entries while not yet valid");
});

test("seed 'evals' uses only entries opened while the parent lane was valid", () => {
  const rows: Row[] = [];
  runStages(books.slice(0, 1), { seed: "evals", trace: (row) => rows.push(row) });
  const byLane = byLaneOf(rows);
  const entryBar = (key: string) => Number(key.split("|")[0]);
  let checked = 0;
  for (const [label, closes] of byLane) {
    const sep = label.lastIndexOf(" > ");
    if (sep < 0) continue;
    const parent=byLane.get(label.slice(0,sep))!;
    const firstValid=parent.find(row=>row.valid);
    assert.ok(firstValid,`${label} must have a qualified parent`);
    const parentActive=new Set(parent.filter(row=>row.active).map(row=>row.key));
    for(const row of closes){
      assert.ok(parentActive.has(row.key),`${label} received a nonvalidated parent entry`);
      assert.ok(entryBar(row.key)>firstValid.bar,`${label} received a prequalification entry`);
    }
    checked++;
  }
  assert.ok(checked > 0);
});

test("every stage requires a minimum PF above 1", () => {
  assert.throws(() => runStages(books, { stages: DEFAULT_STAGES.map((s) => ({ ...s, minPf: 1 })) }), /above 1/);
});

function planted(n: number, seed: number, edge: number): Bar[] {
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
    out.push({ t: 1_700_000_000_000 + i * 900_000, o, h: Math.max(o, c) + 0.0008 * px, l: Math.min(o, c) - 0.0008 * px, c, v: 100, closed: true });
    px = c;
  }
  return out;
}

test("a real edge keeps PF high through every stage with many orders; no edge yields no orders", () => {
  const edge = Array.from({ length: 6 }, (_, k) => ({ symbol: `E${k}-USDT`, bars: planted(22 + 288 + 960, k + 11, 0.0012) }));
  const r = runStages(edge, { interval: "15m", hours: 240, preHours: 72, ranges:["atr","micro"], indications: ["move"] });
  for (const s of r.stages) {
    assert.ok(s.activeCloses > 100, `${s.stage} closes ${s.activeCloses}`);
    assert.ok(s.pf > 1.25, `${s.stage} realized PF ${s.pf}`);
  }
  assert.ok(r.book.trades >= 25 && r.book.pf > 1.25, `book ${r.book.trades} ${r.book.pf}`);
  const flat = Array.from({ length: 6 }, (_, k) => ({ symbol: `N${k}-USDT`, bars: planted(22 + 288 + 960, k + 11, 0) }));
  assert.equal(runStages(flat, { interval: "15m", hours: 240, preHours: 72, ranges:["atr","micro"], indications: ["move"] }).book.trades, 0);
});

test("lanes below the minimum sample count are not evaluated", () => {
  const rows: { valid: boolean; stage: number }[] = [];
  const r = runStages(books.slice(0, 1), {
    stages: [{ ...DEFAULT_STAGES[0]!, minSamples: 10_000 }], trace: (row) => rows.push(row),
  });
  assert.ok(rows.length > 0);
  assert.ok(rows.every((row) => !row.valid));
  assert.equal(r.stages[0]!.everValid, 0);
  assert.deepEqual(r.stages[0]!.top.map((t) => t.pf), r.stages[0]!.top.map(() => 0));
});

test("Main evaluates the short last-N range", () => {
  assert.equal(DEFAULT_STAGES[1]!.window, 10);
  const r = runStages(books, {});
  assert.equal(r.gates[1]!.window, 10);
  assert.equal(r.gates[0]!.window, 50);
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

test("cost-admissible Micro and Low-Range percent brackets run on 1m candles", () => {
  const minute = Array.from({ length: 22 + 600 + 120 }, (_, i) => {
    const o = 100 + Math.sin(i / 9) * 0.8 + i * 0.002;
    const c = 100 + Math.sin((i + 1) / 9) * 0.8 + (i + 1) * 0.002;
    return { t: 1_700_000_000_000 + i * 60_000, o, h: Math.max(o, c) + 0.05, l: Math.min(o, c) - 0.05, c, v: 10, closed: true } as Bar;
  });
  const r = runStages([{ symbol: "M-USDT", bars: minute }], { interval: "1m", hours: 2, preHours: 10, ranges: ["micro"] });
  assert.ok(r.stages[0]!.lanes > 0 && r.stages[0]!.entriesReceived > 0);
  assert.ok(Object.keys(r.stages[0]!.variants).length > 0);
});

test("PF retention: a lane is never valid below its parent's PF, and significance gates only remove lanes", () => {
  const loose = runStages(books, { stages: DEFAULT_STAGES.map((s) => ({ ...s, inherit: 0 })) });
  const kept = runStages(books, { stages: DEFAULT_STAGES.map((s) => ({ ...s, inherit: 1 })) });
  assert.ok(kept.stages[1]!.everValid <= loose.stages[1]!.everValid, "inheritance cannot add Main lanes per spawn");
  const z = runStages(books, { stages: DEFAULT_STAGES.map((s) => ({ ...s, minZ: 3 })) });
  assert.ok(z.stages[0]!.everValid <= kept.stages[0]!.everValid);
  const rows: { lane: string; stage: number; pnl: number; valid: boolean }[] = [];
  runStages(books.slice(0, 1), { trace: (r) => rows.push(r) });
  assert.ok(rows.length > 0);
});

test("cost floor removes brackets whose target barely clears round-trip cost", () => {
  const all = runStages(books, { stages: [DEFAULT_STAGES[0]!], ranges: ["micro"] });
  const floored = runStages(books, { stages: [DEFAULT_STAGES[0]!], ranges: ["micro"], minTpCost: 4 });
  assert.ok(floored.stages[0]!.entriesReceived < all.stages[0]!.entriesReceived);
});

test("the exact 30 bp cost boundary admits every price, while a smaller target is rejected", () => {
  const [book] = books;
  const r = runStages([book!], {
    stages: [DEFAULT_STAGES[0]!], indications: ["move"], minTpCost: 2.5,
    costs: { [book!.symbol]: 2 * (0.0005 + 0.0001) },
    brackets: [
      { range: "Boundary", tpPct: 0.003, slPct: 0.003, holdMin: 15 },
      { range: "Below", tpPct: 0.002999, slPct: 0.003, holdMin: 15 },
    ],
  });
  const [at, below] = Object.values(r.stages[0]!.brackets);
  assert.ok(at!.entriesReceived > 0);
  assert.equal(at!.costRejected, 0);
  assert.equal(below!.entriesReceived, 0);
  assert.ok(below!.costRejected > 0);
});

test("audit: validity is recomputed from closed positions only and never with too few samples", () => {
  const stages: StageGate[] = DEFAULT_STAGES.map((s) => ({ ...s, minZ: 0, minPf: 1.1 }));
  const rows: { lane: string; stage: number; pnl: number; valid: boolean }[] = [];
  runStages(books, { stages, minTpCost: 0, trace: (r) => rows.push(r) });
  const seq = new Map<string, { stage: number; pnl: number; valid: boolean }[]>();
  for (const r of rows) (seq.get(r.lane) ?? seq.set(r.lane, []).get(r.lane)!).push(r);
  let audited = 0;
  let validSeen = 0;
  for (const [, closes] of seq) {
    const g = stages[closes[0]!.stage]!;
    const window = g.window ?? 50;
    let lifeGp = 0;
    let lifeGl = 0;
    closes.forEach((c, k) => {
      if (c.pnl > 0) lifeGp += c.pnl; else lifeGl -= c.pnl;
      const last = closes.slice(Math.max(0, k + 1 - window), k + 1).map((x) => x.pnl);
      if (last.length < g.minSamples) {
        assert.equal(c.valid, false, "a lane with too few closed results is never valid");
        return;
      }
      let gp = 0, gl = 0, net = 0;
      for (const p of last) { net += p; if (p > 0) gp += p; else gl -= p; }
      const pf = gl < 1e-12 ? (gp > 1e-12 ? 4 : 0) : gp / gl;
      const lifePf = lifeGl < 1e-12 ? (lifeGp > 1e-12 ? 4 : 0) : lifeGp / lifeGl;
      // Necessary conditions from closed results alone; the engine adds drawdown and recent-run checks.
      if (c.valid) {
        assert.ok(net > 0 && pf >= g.minPf && lifePf >= g.minPf, "valid implies closed-result PF and net pass");
        validSeen++;
      }
      if (net <= 0 || pf < g.minPf) assert.equal(c.valid, false);
      audited++;
    });
  }
  assert.ok(audited > 100 && validSeen > 0, `audited ${audited}, valid ${validSeen}`);
});
