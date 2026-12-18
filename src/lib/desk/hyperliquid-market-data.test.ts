import assert from "node:assert/strict";
import test from "node:test";
import { createHyperliquidCapture } from "./hyperliquid-market-data.ts";

const user="0x"+"1".repeat(40);
const t=1_800_000_000_000;
const makeQuote=(time:number)=>({channel:"l2Book",data:{coin:"BTC",time,levels:[
  [{px:"99.9",sz:"2"}],[{px:"100.1",sz:"3"}],
]}});
test("public quotes reject duplicate snapshots and quote flow uses observed prints",()=>{
  const capture=createHyperliquidCapture(["BTC"],[],100);
  assert.deepEqual(capture.observe(makeQuote(t),t).map(x=>x.kind),["quote"]);
  assert.deepEqual(capture.observe(makeQuote(t),t+1),[]);
  const prints={channel:"trades",data:[1,2,3].map(tid=>({coin:"BTC",side:"B",px:"100",sz:"1",time:t+10,tid}))};
  const items=capture.observe(prints,t+11);
  assert.ok(items[0]?.kind==="signal");
  assert.equal(items[0].signal.side,1);
  assert.deepEqual(capture.observe(prints,t+12),[]);
});

test("wallet snapshots and unapproved accounts cannot emit paper orders",()=>{
  const capture=createHyperliquidCapture(["BTC"],[user]);
  const fill={coin:"BTC",side:"B",px:"100",sz:"1",time:t,startPosition:"-0.5",tid:1};
  const input={channel:"userFills",data:{user,isSnapshot:true,fills:[fill]}};
  assert.deepEqual(capture.observe(input,t),[]);
  assert.deepEqual(capture.observe({...input,data:{user:"unknown",fills:[fill]}},t),[]);
  const items=capture.observe({...input,data:{user,fills:[fill]}},t);
  assert.deepEqual(items.map(row=>row.kind==="signal"?[row.signal.action,row.signal.side]:null),[["exit",-1],["enter",1]]);
  assert.deepEqual(capture.observe({...input,data:{user,fills:[fill]}},t),[]);
});
