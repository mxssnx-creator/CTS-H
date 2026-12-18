/**
 * STABLE REFERENCE TESTS for the staged lane engine (see docs/STAGES.md).
 * These pin the agreed semantics. Change them only together with docs/STAGES.md.
 */
import assert from "node:assert/strict";
import test from "node:test";
import type { Bar } from "./process.ts";
import { createStagedSession, DEFAULT_EXEC_STAGE, DEFAULT_LAST_WINDOWS, DEFAULT_PERCENT_GRID, DEFAULT_STAGES,
  runStages, stageBaseConfigs, withStageManagement, type StageEntryIntent, type StageOpts } from "./stages.ts";
import { stageProfile, STAGE_PROFILES } from "./stage-profiles.ts";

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

test("replay profiles change upstream evidence and retain the same independent Last-25 execution check", ()=>{
  const baseline = stageProfile("baseline", null);
  assert.deepEqual(baseline, [...DEFAULT_STAGES, DEFAULT_EXEC_STAGE]);
  const responsive = stageProfile("responsive", null), inherited = stageProfile("inherited-protection", null);
  assert.deepEqual(responsive.slice(0, 3).map(stage => stage.window), [32,16,25]);
  assert.ok(inherited[2]!.variants?.every(variant => variant.inheritProtection));
  assert.equal(inherited[2]!.window,25);
  assert.equal(inherited[3]!.window,25);
  for (const profile of STAGE_PROFILES) {
    const stages = stageProfile(profile, null).map(stage =>
      stage.variants ? {...stage,variants:stage.variants.slice(0,1)} : stage);
    const final = profile === "responsive-path-25" ? {...DEFAULT_EXEC_STAGE,window:25,minSamples:12,minZ:1.65} : DEFAULT_EXEC_STAGE;
    assert.deepEqual(stages.at(-1),final);
    assert.equal(stages[2]!.window,25);
    const report = runStages(edgeBooks.slice(0, 1), { ...base, stages, indications: ["move"],
      brackets: [{range:"Test",tpPct:.006,slPct:.004,holdMin:60}], lastWindows: DEFAULT_LAST_WINDOWS });
    assert.equal(report.execution.window, 25);
    assert.deepEqual(report.stages.map(stage=>stage.stage), ["Base","Main","Real","Exec"]);
  }
});

test("an unvalidated parent creates no downstream sets or entries",()=>{
  const stages=[...DEFAULT_STAGES.map((stage,index)=>({...stage,minPf:index===0?10:1.05,minSamples:4,minZ:0})),
    {...DEFAULT_EXEC_STAGE,minPf:1.05,minSamples:4,minZ:0}];
  const report=runStages(edgeBooks.slice(0,1),{...base,stages,indications:["move"],
    brackets:[{range:"Test",tpPct:.006,slPct:.004,holdMin:60}]});
  assert.ok(report.stages[0]!.lanes>0);
  assert.equal(report.stages[0]!.everValid,0);
  for(const stage of report.stages.slice(1)){
    assert.equal(stage.lanes,0,`${stage.stage} must not create lanes below an invalid parent`);
    assert.equal(stage.entriesReceived,0,`${stage.stage} must not receive unvalidated entries`);
  }
  assert.equal(report.book.trades,0);
});

test("Real and Exec rolling windows are capped at 25 for custom profiles",()=>{
  const stages=[...DEFAULT_STAGES.map(stage=>({...stage,window:50,minSamples:4,minZ:0,variants:stage.variants?.slice(0,1)})),
    {...DEFAULT_EXEC_STAGE,window:50,minSamples:4,minZ:0}];
  const report=runStages(edgeBooks.slice(0,1),{...base,stages,indications:["move"],
    brackets:[{range:"Test",tpPct:.006,slPct:.004,holdMin:60}]});
  assert.deepEqual(report.gates.map(gate=>gate.window),[50,50,25,25]);
  assert.throws(()=>runStages(edgeBooks.slice(0,1),{...base,stages:stages.map((stage,index)=>
    index===2?{...stage,minSamples:26}:stage)}),/cannot exceed its 25-result evaluation window/);
});

test("Exec can qualify at 12 closes while entry still waits for the exact Last-25 PF",()=>{
  const step=60_000,start=1_800_000_000_000;
  const bars=Array.from({length:143},(_,i):Bar=>{
    const o=100*1.008**i;
    return {t:start+i*step,o,h:o*1.007,l:o*.9998,c:o*1.006,v:100,closed:true};
  });
  const stages=[
    {...DEFAULT_STAGES[0]!,minPf:1.05,minSamples:4,minZ:0},
    {...DEFAULT_STAGES[1]!,minPf:1.05,minSamples:4,minZ:0,variants:[DEFAULT_STAGES[1]!.variants![0]!]},
    {...DEFAULT_STAGES[2]!,minPf:1.05,minSamples:4,minZ:0,variants:[DEFAULT_STAGES[2]!.variants![0]!] },
    {...DEFAULT_EXEC_STAGE,minPf:1.05,minSamples:12,window:25,minZ:0},
  ];
  const closes=new Map<string,{bar:number;pnl:number}[]>(),intents:StageEntryIntent[]=[];
  const report=runStages([{symbol:"EDGE",bars}],{
    interval:"1m",hours:2,preHours:1/60,stages,indications:["move"],
    brackets:[{range:"Test",tpPct:.004,slPct:.004,holdMin:1}],
    trace:row=>{
      const history=closes.get(row.lane)??[];
      history.push({bar:row.bar,pnl:row.pnl}); closes.set(row.lane,history);
    },
    auditIntent:row=>intents.push(row),
  });
  assert.ok(report.stages[3]!.qualification.prehistory.samples>0 || report.stages[3]!.qualification.evaluation.samples>0);
  assert.ok(report.execution.insufficient>0,"lanes that qualify before 25 closes must be stopped by the final sample gate");
  assert.ok(report.execution.passed>0,"a later exact 25-close window may pass when its PF clears the floor");
  assert.ok(intents.length>0);
  for(const intent of intents){
    const index=(intent.t-start)/step;
    const before=closes.get(intent.lane)!.filter(row=>row.bar<index).slice(-25);
    assert.equal(before.length,25);
    const gp=before.reduce((sum,row)=>sum+Math.max(0,row.pnl),0);
    const gl=before.reduce((sum,row)=>sum+Math.max(0,-row.pnl),0);
    const pf=gl>0?gp/gl:gp>0?4:0;
    assert.ok(pf>=1.05 && pf>1);
    assert.equal(intent.pf,pf);
  }
});

test("Last 0–5 forks independent positive and negative sets through Base, Main, Real and Exec",()=>{
  const stages=[...DEFAULT_STAGES.map(stage=>({...stage,minZ:0,minSamples:4,minPf:1.05,variants:stage.variants?.slice(0,1)})),
    {...DEFAULT_EXEC_STAGE,minZ:0,minSamples:4,minPf:1.05}];
  const history=new Map<string,number[]>();
  const positive=new Set<string>(), negative=new Set<string>();
  const intents:StageEntryIntent[]=[];
  const report=runStages(edgeBooks.slice(0,1),{...base,stages,lastWindows:DEFAULT_LAST_WINDOWS,
    brackets:[{range:"Test",tpPct:.006,slPct:.004,holdMin:60}],indications:["move"],
    auditIntent:row=>intents.push(row),trace:row=>{
      const closes=history.get(row.lane) ?? [];
      closes.push(row.pnl);
      history.set(row.lane,closes);
      const match=[...row.lane.matchAll(/\|last=([0-5]):(neutral|positive|negative)/g)].at(-1)!;
      if (!row.valid || match[2]==="neutral") return;
      const recent=closes.slice(-Number(match[1]));
      assert.equal(recent.length,Number(match[1]));
      const mean=recent.reduce((sum,value)=>sum+value,0)/recent.length;
      if (match[2]==="positive") { assert.ok(mean>0); positive.add(row.lane); }
      else { assert.ok(mean<0); negative.add(row.lane); }
    }});
  assert.ok(positive.size && negative.size);
  assert.equal(report.execution.window,25);
  assert.deepEqual(report.stages.map(stage=>stage.stage),["Base","Main","Real","Exec"]);
  for(let i=0;i<report.stages.length;i++) {
    const stage=report.stages[i]!;
    assert.equal(Object.keys(stage.lastWindows).length,11);
    const parents=i===0 ? 2 : report.stages[i-1]!.everValid;
    assert.ok(parents>0);
    for (const row of Object.values(stage.lastWindows)) assert.equal(row.lanes,parents);
    const evaluated = Object.values(stage.qualification)
      .flatMap(Object.values).reduce((sum, count) => sum + count, 0);
    assert.equal(evaluated, Object.values(stage.brackets).reduce((sum, row) => sum + row.closedSamples, 0));
  }
  assert.ok(intents.length>0,"qualified Exec lanes should produce an entry in the positive-edge fixture");
  for (const intent of intents) assert.match(intent.lane,/ > Real:.* > Exec:/);
});

test("grouped Last replay preserves stage totals and the globally ranked execution book",()=>{
  const stages=DEFAULT_STAGES.map(stage=>({...stage,minZ:0,minSamples:4,minPf:1.05,variants:stage.variants?.slice(0,1)}));
  const opts:StageOpts={...base,stages,lastWindows:DEFAULT_LAST_WINDOWS,
    brackets:[{range:"Test",tpPct:.006,slPct:.004,holdMin:60},{range:"Test2",tpPct:.008,slPct:.006,holdMin:90}],
    indications:["move","break"],batchBrackets:1,
    portfolio:{maxPositions:2,hedge:true}};
  const grouped=runStages(edgeBooks.slice(0,2),{...opts,batchByIndication:true});
  const together=runStages(edgeBooks.slice(0,2),{...opts,batchByIndication:false});
  assert.ok(grouped.book.trades>0);
  assert.deepEqual(grouped.execution,together.execution);
  assert.deepEqual(grouped.bookBySymbol,together.bookBySymbol);
  assert.deepEqual(grouped.bookBreakdown,together.bookBreakdown);
  assert.deepEqual(grouped.stages.map(s=>s.qualification),together.stages.map(s=>s.qualification));
  assert.deepEqual(grouped.stages.map(s=>[s.lanes,s.everValid,s.entriesReceived,s.activeCloses]),
    together.stages.map(s=>[s.lanes,s.everValid,s.entriesReceived,s.activeCloses]));
  assert.ok(Math.abs(grouped.book.net-together.book.net)<1e-10);
});

test("the fast 1m presets preserve equal targets and stops, including two-minute cost-boundary sets",()=>{
  const [config]=stageBaseConfigs("1m",["move"],["micro"],undefined,DEFAULT_PERCENT_GRID,true);
  const fast=config!.brackets.filter(bracket=>bracket.range.startsWith("Sprint")||bracket.range.startsWith("Quick"));
  assert.equal(fast.length,4);
  for (const bracket of fast) {
    assert.ok("tpPct" in bracket);
    assert.equal(bracket.tpPct,bracket.slPct);
    assert.ok(bracket.holdMin<=5);
  }
  assert.deepEqual(fast.filter(bracket=>"holdMin" in bracket && bracket.holdMin===2).map(bracket=>bracket.range),
    ["Sprint 36bp","Sprint 38bp"]);
  assert.ok(!config!.brackets.some(bracket=>bracket.range==="Tick"||bracket.range==="Scalp"));
  const micro=config!.brackets.find(bracket=>bracket.range==="Micro");
  assert.ok(micro && "tpPct" in micro);
  assert.equal(micro.tpPct,.0036);
});

test("the default stage grid keeps only Micro and Low-Range; ATR short and wide grids are opt-in",()=>{
  const defaults=stageBaseConfigs("1m",["move"]);
  assert.ok(defaults[0]!.brackets.length>0);
  assert.ok(defaults[0]!.brackets.every(bracket=>bracket.range==="Micro"||bracket.range==="Low-Range"));
  const atr=stageBaseConfigs("1m",["move"],["atr"]);
  assert.ok(atr[0]!.brackets.some(bracket=>bracket.range.startsWith("short ")));
  assert.ok(atr[0]!.brackets.some(bracket=>bracket.range.startsWith("wide ")));
});

test("the six managed Block counts each receive every qualified parent set",()=>{
  const management=Array.from({length:6},(_,i)=>({id:`test-block-${i+1}`,axisRatio:.15,
    block:{count:i+1,mode:"shared" as const,ratio:.12,targetShare:.6}}));
  const stages=DEFAULT_STAGES.map((stage,i)=>({...stage,minZ:0,minSamples:4,minPf:1.05,
    variants:i===2 ? withStageManagement(stage.variants!.slice(0,1),management) : stage.variants?.slice(0,1)}));
  const report=runStages(edgeBooks.slice(0,2),{...base,stages,indications:["move"],
    brackets:[{range:"Test",tpPct:.006,slPct:.004,holdMin:60}]});
  const [,main,real]=report.stages;
  assert.ok(main!.everValid>0);
  for (const plan of management) {
    const variant=Object.entries(real!.variants).find(([key])=>key.endsWith(plan.id))?.[1];
    assert.ok(variant);
    assert.equal(variant.lanes,main!.everValid);
    assert.ok(variant.trades>0);
  }
  assert.equal(report.execution.window,25);
});

test("each TP × SL pair has its own stage lineage and final admission", () => {
  const closes: Row[] = [];
  const intents: StageEntryIntent[] = [];
  const stages = DEFAULT_STAGES.map(stage => ({ ...stage, minZ: 0, minPf: 1.05, minSamples: 4,
    variants: stage.variants?.slice(0, 1) }));
  const r = runStages(edgeBooks.slice(0, 2), {
    ...base, stages, indications: ["move"],
    brackets: [
      { range: "Test", tpPct: .006, slPct: .004, holdMin: 60 },
      { range: "Below cost", tpPct: .0005, slPct: .004, holdMin: 60 },
    ],
    percentGrid: { tp: [1, 1.25, 1], sl: [.8, 1] },
    trace: row => closes.push(row), auditIntent: row => intents.push(row),
  });
  assert.equal(r.bracketConfigs.length, 8);
  assert.equal(r.execution.window, 25);
  assert.ok(intents.length > 0);
  for (const { id, range } of r.bracketConfigs) {
    const [baseRow, mainRow, realRow] = r.stages.map(stage => stage.brackets[id]!);
    assert.equal(baseRow!.lanes, 4);
    assert.equal(mainRow!.lanes, baseRow!.everValid);
    assert.equal(realRow!.lanes, mainRow!.everValid);
    if (range === "Below cost") {
      assert.equal(baseRow!.closedSamples, 0);
      assert.ok(baseRow!.costRejected > 0);
      assert.equal(mainRow!.entriesReceived, 0);
    } else assert.ok(baseRow!.closedSamples > 0);
  }
  const closedByLane = new Map<string, Row[]>();
  for (const row of closes) {
    const laneRows = closedByLane.get(row.lane) ?? [];
    laneRows.push(row);
    closedByLane.set(row.lane, laneRows);
  }
  for (const intent of intents) {
    const bracket = r.bracketConfigs.find(b => intent.lane.includes(b.id));
    assert.ok(bracket && "tpPct" in bracket);
    assert.ok(Math.abs((intent.target / intent.entry - 1) * intent.side - bracket.tpPct) < 1e-12);
    assert.ok(Math.abs((1 - intent.stop / intent.entry) * intent.side - bracket.slPct) < 1e-12);
    const [first, second] = edgeBooks[0]!.bars;
    const index = (intent.t - first!.t) / (second!.t - first!.t);
    const evidence = closedByLane.get(intent.lane)!.filter(row => row.bar < index).slice(-25);
    assert.equal(evidence.length, 25);
    assert.ok(evidence.reduce((sum, row) => sum + row.pnl, 0) > 0);
    assert.ok(intent.pf >= stages[2]!.minPf);
  }
  assert.equal(Object.values(r.bookBreakdown.bracket ?? {}).reduce((sum, row) => sum + row.trades, 0), r.book.trades);
});

// ---------- Rule 1: PF persists through every stage when Base has a real edge; many orders.
test("R1 edge persists: realized PF stays above 1.25 at Base, Main, Real and in the book", () => {
  const r = runStages(edgeBooks, { ...base, ranges:["atr","micro"], indications: ["move"] });
  for (const s of r.stages) assert.ok(s.pf > 1.25 && s.activeCloses > 100, `${s.stage} pf ${s.pf} n ${s.activeCloses}`);
  assert.equal(r.execution.window, 25);
  assert.ok(r.execution.insufficient > 0);
  assert.equal(r.execution.selected, r.book.trades);
  assert.ok(r.book.pf > 1.25 && r.book.trades >= 25, `book pf ${r.book.pf} n ${r.book.trades}`);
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

// ---------- Regression: pinned output (stable v1.4.0) on a fixed dataset. Update only with docs/STAGES.md.
test("G1 regression snapshot", () => {
  const r = runStages(edgeBooks, { ...base, ranges:["atr","micro"], indications: ["move"] });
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
  lanes: [1020, 1160, 7368],
  everValid: [232, 614, 1149],
  closes: [6754, 4738, 6029],
  pf: [1.56, 1.376, 1.568],
  book: [27, 1.969, 0.3375],
};


test("streamed open and close events match the batch execution book", () => {
  const batchIntents: StageEntryIntent[] = [];
  const onlineIntents: StageEntryIntent[] = [];
  const opts = { ...base, ranges:["atr","micro"] as const, indications: ["move"] as const };
  const expected = runStages(edgeBooks, { ...opts, auditIntent: (intent) => batchIntents.push(intent) });
  assert.ok(expected.book.trades > 0);
  assert.equal(batchIntents.length, expected.book.trades);
  const online = createStagedSession({ ...opts, auditIntent: (intent) => onlineIntents.push(intent) });
  for (const { symbol, bars } of edgeBooks) {
    const chosen = batchIntents.find((intent) => intent.symbol === symbol);
    const index = chosen ? bars.findIndex((bar) => bar.t === chosen.t) : -1;
    if (index < 0) online.append(symbol, bars, { final: true });
    else {
      online.append(symbol, bars.slice(0, index));
      assert.throws(() => online.append(symbol, [bars[index + 1]!]), /missing staged candle/);
      online.openAt(symbol, bars[index]!.t, bars[index]!.o);
      online.openAt(symbol, bars[index]!.t, bars[index]!.o * 2);
      online.append(symbol, bars.slice(index - 1), { final: true });
    }
  }
  assert.deepEqual(onlineIntents, batchIntents);
  assert.deepEqual({ ...online.report(), ms: 0 }, { ...expected, ms: 0 });
  assert.ok(Math.abs(expected.book.net - (expected.book.grossProfit - expected.book.grossLoss)) < 1e-10);
  const capped = runStages(edgeBooks, { ...opts, portfolio: { maxPositions: 1, hedge: false } });
  assert.equal(capped.execution.selected, capped.book.trades);
  assert.equal(capped.execution.portfolioRejected + capped.book.trades, expected.book.trades);
  assert.ok(capped.execution.portfolioRejected > 0);
  assert.deepEqual(capped.stages, expected.stages);
});

test("batch book audit reports each final portfolio close once",()=>{
  const closes:{symbol:string;lane:string;t:number;pnl:number;reason:string}[]=[];
  const report=runStages(edgeBooks.slice(0,2),{...base,indications:["move"],auditBook:row=>closes.push(row)});
  assert.equal(closes.length,report.book.trades);
  assert.ok(Math.abs(closes.reduce((sum,row)=>sum+row.pnl,0)-report.book.net)<1e-10);
});
