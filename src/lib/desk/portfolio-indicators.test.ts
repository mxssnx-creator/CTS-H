import assert from "node:assert/strict";
import test from "node:test";
import { combineTechnical, createTechnicalIndicators, TECHNICAL_CONFIG_IDS } from "./portfolio-indicators.ts";
import { createPortfolioRules } from "./portfolio-signals.ts";

function bar(i:number) {
  const c=100+Math.sin(i/9)*3+Math.sin(i/2)*.7+(i%45===0?2:0);
  return {t:i*60_000,o:c,h:c+.12,l:c-.12,c,v:1,closed:true};
}

test("all technical configurations update independently and both confirmed setups fire",()=>{
  const evaluate=createTechnicalIndicators(()=>true);
  const filtered=createTechnicalIndicators(()=>true,new Set(["rsi-14-30"]));
  const sources=new Set<string>(), combinations=new Set<string>();
  for (let i=0;i<800;i++) {
    const candle=bar(i);
    const signals=evaluate(candle);
    assert.deepEqual(filtered(candle),signals.filter(s=>s.source==="rsi-14-30"));
    for (const signal of signals) sources.add(signal.source);
    for (const signal of combineTechnical(signals)) combinations.add(signal.source);
  }
  assert.deepEqual(sources,new Set(TECHNICAL_CONFIG_IDS));
  assert.deepEqual(combinations,new Set(["reversion:rsi+bollinger","trend:psar+adx"]));
});

test("indicator signals are causal and market gaps restart their warmup",()=>{
  const rules=createPortfolioRules("BTC",new Set(["rsi","psar","bollinger","adx","technical"]));
  const symbols=["BTC","ETH"];
  let count=0;
  for(let i=0;i<120;i++) {
    const candle=bar(i);
    for (const idea of rules(symbols.map(symbol=>({symbol,bar:candle})))) {
      assert.equal(idea.t,candle.t+60_000);
      count++;
    }
  }
  assert.ok(count>0);
  assert.deepEqual(rules(symbols.map(symbol=>({symbol,bar:bar(123)}))),[]);
});
