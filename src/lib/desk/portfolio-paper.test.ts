import assert from "node:assert/strict";
import test from "node:test";
import { createPaperPortfolio, PORTFOLIO_POLICY, type PaperMarket } from "./portfolio-paper.ts";
import { protectedBracket, targetDistanceFloor, hyperliquidPerpTick } from "./execution-distance.ts";
import { combineSignals, type PortfolioIdea } from "./portfolio-signals.ts";
import { createRecoveryLedger, type Management } from "./portfolio-sizing.ts";

const minute=60_000, initial=1_800_000_000_000;
const policy={...PORTFOLIO_POLICY,portfolioPf:0,tacticPf:0,relationPf:0,slippageBps:0,minimumPf:1.3};
const idea = (t:number, overrides:Partial<PortfolioIdea> = {}):PortfolioIdea => ({
  id:`x:${t}`,symbol:"BTC",source:"fixture",tactic:"alert",side:1,t,reference:100,regime:"trend",
  confidence:1,style:"chase",hold:1,stop:.01,target:.015,exit:"fixed",...overrides,
});
const candle=(t:number, kind:"win"|"lose"|"flat"="win"):PaperMarket=>({
  symbol:"BTC",bar:{t,o:100,h:kind==="win"?102:100,l:kind==="lose"?98:99.5,c:100,v:1,closed:true},
});
function warmed() {
  const engine=createPaperPortfolio({BTC:.00045},policy);
  for(let n=0;n<25;n++){
    const t=initial+n*minute;
    engine.step([candle(t)],[idea(t)],{enabled:false});
  }
  return engine;
}

test("Block counts 1–6 have independent lane evidence and allocate only at favorable future opens",()=>{
  for (const mode of ["shared","additive"] as const) for(let count=1;count<=6;count++) {
    const management:Management={id:`test-${mode}-${count}`,axisRatio:0,block:{count,mode,ratio:.10,targetShare:.6}};
    const engine=createPaperPortfolio({BTC:.00045},{...policy,riskFraction:.08});
    for(let i=0;i<25;i++) {
      const t=initial+i*minute;
      engine.step([candle(t)],[idea(t,{management})],{enabled:false});
    }
    const t=initial+25*minute;
    const different={...management,id:management.id+"-new"};
    engine.step([candle(t,"flat")],[idea(t,{management,hold:count+3}),idea(t,{id:"untrained",management:different})]);
    assert.equal(engine.report().counts.missingEvidence,1);
    assert.equal(engine.report().openPositions,1);
    for(let i=1;i<=count;i++) {
      const open=100+(i===count ? .899 : .9*i/count+.001);
      engine.step([{symbol:"BTC",bar:{t:t+i*minute,o:open,c:open,h:open+.001,l:open-.001,v:1}}],[]);
    }
    engine.step([candle(t+(count+1)*minute)],[]);
    const fill=engine.report().fills[0]!;
    assert.equal(fill.management,management.id);
    // The final opening remained just below the final trigger even though its high touched it.
    assert.equal(fill.blockAdds,count-1);
    assert.equal(fill.executions,count+1);
    assert.ok(fill.entryNotional!<=policy.notional+1e-10);
  }
});

test("post-loss trials do not compound, transfer between sets, or retrigger before a winning close",()=>{
  const ledger=createRecoveryLedger({overall:{losses:2,multiplier:1.10},set:{losses:2,multiplier:.65}});
  const a=idea(initial), b=idea(initial,{symbol:"ETH"});
  ledger.record([{idea:a,net:-1},{idea:a,net:-1}]);
  assert.deepEqual(ledger.match(a,false).map(x=>x.scope),["set"]);
  assert.deepEqual(ledger.match(b,true).map(x=>x.scope),["overall"]);
  ledger.consume(ledger.match(b,true).map(x=>x.key));
  ledger.record([{idea:a,net:-1},{idea:b,net:-1}]);
  assert.deepEqual(ledger.match(b,true),[]);
  ledger.record([{idea:a,net:1},{idea:b,net:-1}]);
  assert.deepEqual(ledger.match(a,true),[]);
});

test("scoped exposure reserves same-source capacity across symbols before either closes",()=>{
  const engine=createPaperPortfolio({BTC:.00045,ETH:.00045},{...policy,axisRatio:0,riskFraction:.08,
    relationExposure:{source:.05}});
  for(let i=0;i<26;i++) {
    const t=initial+i*minute;
    const btc=candle(t);
    engine.step([btc,{...btc,symbol:"ETH"}],[idea(t),idea(t,{id:`eth:${t}`,symbol:"ETH"})],{enabled:i===25});
  }
  const r=engine.report();
  assert.equal(r.closes,1);
  assert.equal(r.counts.blocked,1);
  assert.ok(r.fills[0]!.entryNotional!<=policy.maxExposure*.05+1e-10);
});

test("an admitted recovery increases notional only after realized losses and shadow recovery",()=>{
  function run(uplift:boolean) {
    const engine=createPaperPortfolio({BTC:.00045},{...policy,axisRatio:0,riskFraction:.03,lossStreak:3,
      recovery:uplift ? {overall:{losses:2,multiplier:1.10},symbol:{losses:2,multiplier:1.05}} : undefined});
    for(let i=0;i<50;i++) {
      const t=initial+i*minute;
      const lose=i===45 || i===46;
      engine.step([candle(t,lose ? "lose" : "win")],[idea(t,{confidence:.7})],{enabled:lose || i===49});
    }
    return engine.report().fills;
  }
  const baseline=run(false), uplift=run(true);
  assert.equal(uplift.length,3);
  assert.ok(uplift.slice(0,2).every(fill=>fill.net<0 && !fill.recovery));
  assert.deepEqual(uplift[2]!.recovery,{multiplier:1.10,scopes:["overall"]});
  assert.ok(Math.abs(uplift[2]!.entryNotional! / baseline[2]!.entryNotional! - 1.10)<1e-10);
});

test("an overall recovery leaves an unused source recovery available to another entry",()=>{
  const engine=createPaperPortfolio({BTC:.00045,ETH:.00045},{...policy,axisRatio:0,riskFraction:.03,lossStreak:3,
    recovery:{overall:{losses:2,multiplier:1.10},source:{losses:2,multiplier:1.05}}});
  for(let i=0;i<50;i++) {
    const t=initial+i*minute;
    const lose=i===45 || i===46;
    const btc=candle(t,lose ? "lose" : "win");
    const eth={...candle(t),symbol:"ETH"};
    const ideas=[idea(t,{confidence:.7})];
    if (!lose) ideas.push(idea(t,{id:`eth:${t}`,symbol:"ETH",confidence:.7}));
    engine.step([btc,eth],ideas,{enabled:lose || i===49});
  }
  const fills=engine.report().fills;
  assert.equal(fills.length,4);
  assert.deepEqual(fills.slice(2).map(fill=>fill.recovery),[
    {multiplier:1.10,scopes:["overall"]},{multiplier:1.05,scopes:["source"]},
  ]);
});

test("25 closed shadow fills qualify a lane; 24 and a different exit profile do not",()=>{
  const engine=createPaperPortfolio({BTC:.00045},policy);
  for(let n=0;n<24;n++){
    const t=initial+n*minute;
    engine.step([candle(t)],[idea(t)],{enabled:false});
  }
  let t=initial+24*minute;
  engine.step([candle(t)],[idea(t)]);
  assert.equal(engine.report().counts.missingEvidence,1);
  t+=minute;
  engine.step([candle(t)],[idea(t,{exit:"runner"})]);
  assert.equal(engine.report().counts.missingEvidence,2);
  t+=minute;
  engine.step([candle(t)],[idea(t)]);
  const result=engine.report();
  assert.equal(result.closes,1);
  assert.equal(result.fills[0]!.reason,"target");
  assert.ok(result.net>0);
});

test("qualified entries still realize losses, with the stop winning an ambiguous candle",()=>{
  const engine=warmed();
  const t=initial+25*minute;
  engine.step([{symbol:"BTC",bar:{...candle(t,"win").bar,l:98}}],[idea(t)]);
  assert.equal(engine.report().fills[0]!.reason,"stop");
  assert.equal(engine.report().negativeHours,1);
  assert.ok(engine.report().net<0);
  assert.equal(engine.report().pf,0);
});

test("source exits close matching positions at a later opening price",()=>{
  const engine=warmed();
  const t=initial+25*minute;
  engine.step([candle(t,"flat")],[idea(t,{hold:4})]);
  assert.equal(engine.report().openPositions,1);
  engine.step([candle(t+minute,"win")],[idea(t+minute,{action:"exit"})]);
  assert.equal(engine.report().fills[0]!.reason,"source-exit");
  assert.ok(engine.report().fills[0]!.net<0);
});

test("short targets must clear round-trip cost and executable stop distance",()=>{
  const input={side:1 as const,mid:100,entry:100.01,closeNow:99.99,fee:.00045,slippage:.0001,minRewardRisk:.6};
  assert.equal(protectedBracket({...input,stop:99.97,target:100.05}),undefined);
  assert.equal(protectedBracket({...input,stop:99.995,target:100.5}),undefined);
  assert.ok(protectedBracket({...input,stop:99.85,target:100.5}));
  assert.equal(hyperliquidPerpTick(45_919,5),1);
  const a=targetDistanceFloor({mid:100,bid:99.99,ask:100.01,side:1,fee:.00045,slippage:.0001});
  assert.ok(a.minMidTargetBps>12 && a.minMidTargetBps<15);
});

test("bad or stale quote frames cannot create a fill using a fictitious midpoint",()=>{
  const engine=warmed();
  let t=initial+25*minute;
  const quote={bid:99.9,ask:100.1,bidQty:100,askQty:100,fresh:false};
  engine.step([{...candle(t),quote}],[idea(t)]);
  assert.equal(engine.report().closes,0);
  t+=minute;
  assert.throws(()=>engine.step([candle(t+minute)],[idea(t+minute)]),/contiguous/);
  assert.throws(()=>engine.step([candle(t)],[idea(t+minute)]),/future/);
  engine.step([candle(t)],[idea(t)]);
  assert.equal(engine.report().closes,1);
});

test("one live position per market and a latched loss limit prevent repeated entries",()=>{
  const engine=createPaperPortfolio({BTC:.00045},{...policy,maxDrawdown:.01});
  for(let i=0;i<25;i++){
    const t=initial+i*minute;
    engine.step([candle(t)],[idea(t)],{enabled:false});
  }
  const t=initial+25*minute;
  engine.step([candle(t,"lose")],[idea(t)]);
  assert.equal(engine.report().drawdownHalted,true);
  engine.step([candle(t+minute)],[idea(t+minute)]);
  assert.equal(engine.report().closes,1);
  assert.equal(engine.report().counts.blocked,1);
});

test("Axis grows qualified exposure and preserves the same absolute stop-risk budget",()=>{
  function run(axisRatio:number, outcome:"win"|"lose", riskFraction:number) {
    const engine=createPaperPortfolio({BTC:.00045},{...policy,axisRatio,riskFraction});
    for(let i=0;i<38;i++) {
      const t=initial+i*minute;
      engine.step([candle(t)],[idea(t)],{enabled:false});
    }
    const t=initial+38*minute;
    engine.step([candle(t,outcome)],[idea(t)]);
    return engine.report();
  }
  const scaled=run(.35,"win",.03);
  assert.equal(scaled.counts.axis,1);
  assert.ok(scaled.net>run(0,"win",.03).net);
  assert.equal(run(.35,"lose",.008).net,run(0,"lose",.008).net);
});

test("range qualification and consensus source families are independent",()=>{
  const engine=warmed();
  const t=initial+25*minute;
  engine.step([candle(t)],[idea(t,{range:"micro"})]);
  assert.equal(engine.report().counts.missingEvidence,1);
  const trend=idea(t,{tactic:"trend"});
  const pullback=idea(t,{tactic:"pullback"});
  const activity=idea(t,{tactic:"activity"});
  assert.equal(combineSignals([trend,{...activity,t:t+minute}]).length,0);
  assert.equal(combineSignals([trend,pullback]).length,0);
  assert.deepEqual(combineSignals([trend,pullback,activity]).map(x=>x.source),[
    "combined:activity+price","dominant:activity+price","fast-confirmed:activity+price",
  ]);
  const fast=combineSignals([trend,activity]).at(-1)!;
  assert.equal(fast.hold,4);
  assert.equal(fast.stop,fast.target);
  assert.equal(combineSignals([trend,activity,{...activity,side:-1}]).length,0);
});

test("short and long win and loss pauses stay independent per exact bracket",()=>{
  const engine=createPaperPortfolio({BTC:.00045},{...policy,minRewardRisk:.3,
    directionalPauses:{long:{win:3,loss:0},short:{win:0,loss:2}}});
  const long=(t:number)=>idea(t,{id:`long:${t}`,stop:.03,bracketId:"long-a"});
  const short=(t:number)=>idea(t,{id:`short:${t}`,side:-1,stop:.03,bracketId:"short-a"});
  for(let i=0;i<25;i++) {
    const t=initial+i*minute;
    const market=candle(t);
    engine.step([{...market,bar:{...market.bar,l:98}}],[long(t),short(t)],{enabled:false});
  }
  let t=initial+25*minute;
  engine.step([candle(t)],[long(t)]);
  t+=minute;
  const market=candle(t);
  engine.step([{...market,bar:{...market.bar,h:104,l:100}}],[long(t),short(t)]);
  t+=minute;
  engine.step([candle(t)],[short(t)]);
  assert.equal(engine.report().counts.winPaused,1);
  assert.equal(engine.report().counts.lossPaused,1);
  assert.deepEqual(engine.report().fills.map(fill=>fill.bracketId),["long-a","short-a"]);
});

test("strict relations wait for closed evidence, then admit a qualified lane",()=>{
  const engine=createPaperPortfolio({BTC:.00045},{...policy,relationPf:1.05});
  for(let i=0;i<38;i++) {
    const t=initial+i*minute;
    engine.step([candle(t)],[idea(t)],{enabled:i>=25});
  }
  const result=engine.report();
  assert.equal(result.counts.relationImmature,12);
  assert.equal(result.closes,1);
  assert.ok(result.fills[0]!.evidence!.lane >= policy.minimumPf);
  assert.ok(result.fills[0]!.evidence!.symbolDirection! >= 1.05);
  assert.ok(result.fills[0]!.evidence!.tacticDirectionRegime! >= 1.05);
  assert.ok(result.fills[0]!.evidence!.portfolioDirection! >= 1.05);
});

test("independent relation books let a qualified second side establish its own closed evidence",()=>{
  function run(relationEvidence:"pooled"|"independent") {
    const engine=createPaperPortfolio({BTC:.00045},{...policy,portfolioPf:1.05,tacticPf:1.05,relationPf:1.05,
      minRewardRisk:.3,relationEvidence});
    for(let i=0;i<38;i++) {
      const t=initial+i*minute;
      const market=candle(t);
      const short=idea(t,{id:`z:${t}`,side:-1,stop:.03});
      const long=idea(t,{stop:.03});
      engine.step([{...market,bar:{...market.bar,l:98}}],i===37 ? [short] : [long,short],{enabled:i===37});
    }
    return engine.report();
  }
  assert.equal(run("pooled").counts.relationImmature,1);
  const independent=run("independent");
  assert.equal(independent.closes,1);
  assert.ok(independent.fills[0]!.evidence!.symbolDirection!>=1.05);
  assert.ok(independent.fills[0]!.evidence!.tacticDirectionRegime!>=1.05);
  assert.ok(independent.fills[0]!.evidence!.portfolioDirection!>=1.05);
});

test("payoff ordering compares closed results without lowering the lane PF floor",()=>{
  function run(candidateRanking:"pf"|"payoff") {
    const engine=createPaperPortfolio({BTC:.00045},{...policy,candidateRanking,axisRatio:0});
    for(let i=0;i<26;i++) {
      const t=initial+i*minute;
      engine.step([candle(t)],[
        idea(t,{id:`a:${t}`,source:"smaller",target:.015}),
        idea(t,{id:`z:${t}`,source:"larger",target:.019}),
        ...(i===25 ? [idea(t,{id:`c:${t}`,source:"new",target:.02})] : []),
      ],{enabled:i===25});
    }
    return engine.report();
  }
  assert.equal(run("pf").fills[0]!.source,"smaller");
  const ranked=run("payoff");
  assert.equal(ranked.fills[0]!.source,"larger");
  assert.equal(ranked.counts.missingEvidence,1);
  assert.ok(ranked.fills[0]!.evidence!.lane>=policy.minimumPf);
});

test("the recent PF floor pauses execution while the exact latest 25 remain profitable",()=>{
  function run(recentLanePf:number) {
    const engine=createPaperPortfolio({BTC:.00045},{...policy,recentLanePf,axisRatio:0});
    for(let i=0;i<26;i++) {
      const t=initial+i*minute;
      const market=candle(t,i>=13 && i<25 ? "lose" : "win");
      if (i<13 || i===25) market.bar.h=106;
      engine.step([market],[idea(t,{target:.05})],{enabled:i===25});
    }
    return engine.report();
  }
  assert.equal(run(0).closes,1);
  const recent=run(1.05);
  assert.equal(recent.closes,0);
  assert.equal(recent.counts.poorEvidence,0);
  assert.equal(recent.counts.recentRejected,1);
});

test("the exact TP pair must clear its declared floor in addition to the range and lane floors",()=>{
  const engine=createPaperPortfolio({BTC:.00045},{...policy,axisRatio:0,rangePfFloors:{micro:1.4},bracketPfFloors:{expensive:3.9}});
  for(let i=0;i<26;i++) {
    const t=initial+i*minute;
    engine.step([candle(t,i>=16 && i<25 ? "lose" : "win")],[
      idea(t,{id:`a:${t}`,range:"micro",bracketId:"expensive"}),
      idea(t,{id:`z:${t}`,range:"micro",bracketId:"other"}),
    ],{enabled:i===25});
  }
  const r=engine.report();
  assert.equal(r.counts.poorEvidence,1);
  assert.equal(r.fills[0]!.bracketId,"other");
  assert.equal(r.fills[0]!.evidence!.requiredLanePf,1.4);
});

test("maker target pricing can clear a narrower bracket without reducing the taker stop cost",()=>{
  const basis={side:1 as const,mid:100,entry:100,closeNow:100,fee:.0005,slippage:.0001,minRewardRisk:.6,
    stop:99.6,target:100.4};
  assert.equal(protectedBracket(basis),undefined);
  const passive=protectedBracket({...basis,makerTargetFee:.0002});
  assert.ok(passive);
  assert.ok(passive.reward>.31 && passive.risk>.51);
});

test("maker fees require a resting target and strict trade-through; the stop still wins ambiguity",()=>{
  function run(ambiguous:boolean) {
    const engine=createPaperPortfolio({BTC:.0005},{...policy,axisRatio:0,makerTargetFees:{BTC:.0002}});
    for(let i=0;i<25;i++) {
      const t=initial+i*minute;
      engine.step([candle(t)],[idea(t)],{enabled:false});
    }
    let t=initial+25*minute;
    engine.step([candle(t,"flat")],[idea(t,{hold:4})]);
    t+=minute;
    const limit=100*(1+.015);
    engine.step([{symbol:"BTC",bar:{t,o:100,c:100,h:limit,l:99.5,v:1}}],[]);
    assert.equal(engine.report().closes,0);
    t+=minute;
    engine.step([{symbol:"BTC",bar:{t,o:100,c:100,h:limit+.01,l:ambiguous ? 98 : 99.5,v:1}}],[]);
    return engine.report().fills[0]!;
  }
  const maker=run(false);
  assert.equal(maker.exitLiquidity,"maker");
  const expected=maker.entryNotional! * (.0005+1.015*.0002);
  assert.ok(Math.abs(maker.feePaid!-expected)<1e-12);
  const taker=run(true);
  assert.equal(taker.exitLiquidity,"taker");
  assert.equal(taker.reason,"stop");
});

test("source qualification cannot borrow mature evidence from another configuration",()=>{
  function run(evidenceScope:"tactic"|"source") {
    const engine=createPaperPortfolio({BTC:.00045},{...policy,tacticPf:1.05,evidenceScope});
    for(let i=0;i<38+25+1;i++) {
      const t=initial+i*minute;
      engine.step([candle(t)],[idea(t,{source:i<38 ? "first" : "second"})],{enabled:i===63});
    }
    return engine.report();
  }
  assert.equal(run("tactic").closes,1);
  const second=run("source");
  assert.equal(second.closes,0);
  assert.equal(second.counts.tacticPaused,1);
});

test("initial minimum and absolute size ratio cap apply after qualification",()=>{
  function run(minSizeRatio:number,maxSizeRatio:number) {
    const engine=createPaperPortfolio({BTC:.00045},{...policy,axisRatio:0,riskFraction:.03,minSizeRatio,maxSizeRatio});
    for(let i=0;i<26;i++) {
      const t=initial+i*minute;
      engine.step([candle(t)],[idea(t)],{enabled:i===25});
    }
    return engine.report();
  }
  const baseline=run(0,1);
  const half=run(0,.5);
  assert.ok(Math.abs(half.net*2-baseline.net)<1e-10);
  const belowMinimum=run(.6,1);
  assert.equal(belowMinimum.closes,1);
  assert.equal(run(1.05,1.1).counts.blocked,1);
});
