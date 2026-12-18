import assert from "node:assert/strict";
import test from "node:test";
import { selectStagedPaperPositions } from "./staged-paper.ts";
import type { StageEntryIntent } from "./stages.ts";
import { markPositions } from "./process.ts";
import { closePnl } from "./math.ts";

const t = 1_800_000_000_000;
const scope = { system: "CTS-H", connection: "bingx-x02" };
const policy = { maxPositions: 2, hedge: true, trailing: true, normal: true };
const trend: StageEntryIntent = {
  t, symbol: "ETH-USDT", indication: "move", lane: "ETH-main", side: 1, entry: 100,
  target: 103, stop: 99, qty: 0.1, maxHoldBars: 120, coordination: "fixed",
  trail: { trailActivation: 0.55, trailDistance: 0.45 }, pf: 1.8,
};

test("staged paper preserves the chosen risk bracket and respects scoped capacity", () => {
  const better = { ...trend, lane: "ETH-better", pf: 2 };
  const b = { ...trend, symbol: "BTC-USDT", lane: "BTC", pf: 1.7 };
  const c = { ...trend, symbol: "XRP-USDT", lane: "XRP", pf: 1.1 };
  const opened = selectStagedPaperPositions([trend, b, better, c], [], scope, "1m", t + 3001, policy);
  assert.deepEqual(opened.map((position) => position.configId), ["ETH-better", "BTC"]);
  assert.equal(opened[0]!.tp, better.target);
  assert.equal(opened[0]!.sl, better.stop);
  assert.equal(opened[0]!.qty, better.qty);
  assert.equal(opened[0]!.openedAt, t + 3001);
  assert.equal(opened[0]!.connection, scope.connection);
  assert.deepEqual(selectStagedPaperPositions([trend, c], opened, scope, "1m", t + 4000, policy), []);
});

test("permissions and one-symbol mode constrain staged paper intents", () => {
  const trailing = { ...trend, lane: "trail", pf: 3, coordination: "dynamic" as const };
  const direction = { ...trend, lane: "normal", indication: "direction" as const, pf: 4 };
  const ema = { ...trend, lane: "ema", indication: "ema" as const, pf: 1.6 };
  const opened = selectStagedPaperPositions([ema, trailing, direction, trend], [], scope, "1m", t, {
    ...policy, hedge: false, trailing: false, normal: false,
  });
  assert.deepEqual(opened.map((position) => position.configId), ["ETH-main"]);
});

test("a selected staged position carries its funded plan without sharing mutable counters",()=>{
  const scale={entry:100,target:103,stop:99,seedQty:.1,maxQty:.12,riskBudget:.15,notionalBudget:12,
    blockSteps:2,blockFilled:0,blockStepRatio:.1,blockTargetShare:.6,dcaSteps:0,dcaFilled:0,dcaRatio:0,dcaStopShare:0};
  const [position]=selectStagedPaperPositions([{...trend,plan:scale}],[],scope,"1m",t,policy);
  assert.deepEqual(position!.plan,scale);
  assert.notEqual(position!.plan,scale);
});

test("a staged position closes with the taker cost used to qualify its entry",()=>{
  const [position]=selectStagedPaperPositions([{...trend,roundTripCost:.002}],[],scope,"1m",t,policy);
  const [exit]=markPositions([position!],{[trend.symbol]:trend.target},{trail:false,dca:false,equity:10_000}).closed;
  assert.equal(exit!.pnl,closePnl(trend.side,trend.entry,trend.target,trend.qty,.002));
  assert.notEqual(exit!.pnl,closePnl(trend.side,trend.entry,trend.target,trend.qty));
});
