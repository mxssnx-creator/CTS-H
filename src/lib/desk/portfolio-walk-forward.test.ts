import assert from "node:assert/strict";
import test from "node:test";
import { walkForward, type ReplayProfile, type Window } from "./portfolio-walk-forward.ts";

const profiles=[{id:"base",args:[]},{id:"other",args:[]}];
const gates={minCloses:8,minPf:1.15,maxDrawdown:1};
function result(window:Window, net:number, closes=10) {
  return {...window,net,closes,executions:closes*2,pf:(1+Math.max(net,0))/(1+Math.max(-net,0)),
    drawdown:.1,prehistoryHours:480,grossProfit:1+Math.max(net,0),grossLoss:1+Math.max(-net,0)};
}

test("walk-forward selection uses training results only and preserves an inactive fold",async()=>{
  const calls:{id:string;start:number;end:number}[]=[];
  const run=async(profile:ReplayProfile,window:Window)=>{
    calls.push({id:profile.id,...window});
    if (window.end-window.start===20) {
      if (window.end===100) return result(window,profile.id==="other" ? 1 : .2);
      return result(window,1,1);
    }
    return result(window,profile.id==="other" ? -.3 : .5);
  };
  const report=await walkForward(profiles,100,20,10,2,gates,run,true);
  assert.deepEqual(report.folds.map(fold=>fold.selected),["other",null]);
  assert.equal(report.selected.net,-.3);
  assert.equal(report.benchmark.net,1);
  assert.deepEqual(report.folds[0]?.tests.map(row=>[row.id,row.rejected]),[
    ["base",[]],["other",["profit"]],
  ]);
  assert.equal(report.folds[1]?.selected,null);
  assert.deepEqual(calls.map(x=>[x.start,x.end]),[
    [80,100],[80,100],[100,110],[100,110],
    [90,110],[90,110],[110,120],[110,120],
  ]);
});

test("walk-forward rejects a replay outside the requested chronological window",async()=>{
  await assert.rejects(walkForward(profiles,100,20,10,1,gates,async(_profile,window)=>
    result({...window,end:window.end+1},1)),/wrong window/);
});
