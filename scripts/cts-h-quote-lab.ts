import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { targetDistanceFloor } from "../src/lib/desk/execution-distance.ts";
import type { CapturedQuote, CapturedSignal } from "../src/lib/desk/hyperliquid-market-data.ts";
import { createPaperPortfolio, PORTFOLIO_POLICY, type PaperMarket } from "../src/lib/desk/portfolio-paper.ts";
import type { ExitProfile, PortfolioIdea } from "../src/lib/desk/portfolio-signals.ts";
import { HYPERLIQUID_PERP_FEES } from "../src/lib/desk/venue-fees.ts";
import { DEFAULT_FAST_BRACKET_PF } from "../src/lib/desk/range-qualification.ts";

type QuoteSignal = Omit<CapturedSignal["signal"],"tactic"> & {tactic:PortfolioIdea["tactic"]};

const { values } = parseArgs({options:{
  input:{type:"string"}, meta:{type:"string"}, "frame-ms":{type:"string",default:"250"},
  "stale-ms":{type:"string",default:"1800"}, "warmup-seconds":{type:"string",default:"20"},
  "tp-bps":{type:"string",default:"24"}, "sl-bps":{type:"string",default:"16"},
  "hold-seconds":{type:"string",default:"15"}, "slip-bps":{type:"string",default:"1"},
  "fast-bps":{type:"string",default:"20,30,40,50,60"},"fill-model":{type:"string",default:"taker"},
}});
if(!values.input) throw new Error("Usage: --input captured-quotes.jsonl [--meta hyperliquid-meta.json]");
const frameMs=Number(values["frame-ms"]), staleMs=Number(values["stale-ms"]);
const warmup=1000*Number(values["warmup-seconds"]),hold=Number(values["hold-seconds"]);
const target=Number(values["tp-bps"])/10000,stop=Number(values["sl-bps"])/10000;
const fastBps=values["fast-bps"]==="off" ? [] : [...new Set(values["fast-bps"]!.split(",").map(Number))];
const fillModel=values["fill-model"];
if(!Number.isInteger(frameMs)||frameMs<50||frameMs>1000||
  !Number.isInteger(staleMs)||staleMs<frameMs||!Number.isFinite(warmup)||warmup<0||
  !(target>0&&target<1&&stop>0&&stop<1&&hold>0&&Number.isFinite(hold)) ||
  fastBps.some(bps=>!Number.isFinite(bps)||bps<=0||bps>=1000) ||
  (fillModel!=="taker" && fillModel!=="passive-target" && fillModel!=="maker-target"))
  throw new Error("Invalid quote study timing or bracket.");
const rows=readFileSync(values.input,"utf8").split("\n").filter(line=>line.trim()).map(line=>
  JSON.parse(line) as CapturedQuote | CapturedSignal);
if(!rows.length || rows.some((r,i)=>!Number.isSafeInteger(r.received)||(i>0&&r.received<rows[i-1]!.received)))
  throw new Error("Expected an ordered receive-time tape.");
const symbols=[...new Set(rows.flatMap(r=>r.kind==="quote"?[r.symbol]:[]))].sort();
if(!symbols.length)throw new Error("No quote snapshots.");
const meta=values.meta?JSON.parse(readFileSync(values.meta,"utf8")) as {universe:{name:string;szDecimals:number}[]}:null;
const sizes=new Map(meta?.universe.map(row=>[row.name,row.szDecimals])??[]);
const policy={...PORTFOLIO_POLICY,slippageBps:Number(values["slip-bps"]),recentLanePf:1.05,
  bracketPfFloors:DEFAULT_FAST_BRACKET_PF,passiveAdmission:fillModel==="maker-target",
  makerTargetFees:fillModel!=="taker" ? Object.fromEntries(symbols.map(s=>[s,HYPERLIQUID_PERP_FEES.maker!])) : undefined};
const fees=Object.fromEntries(symbols.map(s=>[s,HYPERLIQUID_PERP_FEES.taker]));
const engine=createPaperPortfolio(fees,policy,{frameMs,signalMaxAgeMs:staleMs});
const spread=new Map(symbols.map(s=>[s,[] as ReturnType<typeof targetDistanceFloor>[]]));
const quotes=new Map<string,CapturedQuote>();
const flow=new Map<string,{t:number;ema:number;lastSignal:number;count:number}>();
const tradeFlow=new Map<string,CapturedSignal["signal"]>();
const bookFlow=new Map<string,CapturedSignal["signal"]>();
let cursor=0,frameCount=0,tradable=0,stale=0,evalFrom=Infinity, quoteRows=0, signalRows=0;
const started=Math.ceil(rows[0]!.received/frameMs)*frameMs;
const finish=Math.ceil(rows.at(-1)!.received/frameMs)*frameMs+frameMs;
function idea(signal: QuoteSignal,exit:ExitProfile,t:number,reference=signal.reference):PortfolioIdea {
  return {...signal,t,reference,id:`${signal.id}:${exit}`,confidence:.65,regime:"transition",
    target,stop,hold:hold/60,style:"chase",exit};
}
function pushIdeas(ideas:PortfolioIdea[],signal:QuoteSignal,includeBreakEven:boolean) {
  for(const exit of ["fixed","break-even","trail"] as const) {
    if(exit==="break-even" && !includeBreakEven) continue;
    const base=idea(signal,exit,signal.t);
    ideas.push(base);
    if (signal.action==="exit" || exit==="trail") continue;
    for (const bps of fastBps) ideas.push({...base,bracketId:`equal-${bps}bp`,id:`${base.id}:equal-${bps}bp`,
      target:bps/10000,stop:bps/10000});
  }
}
function pushConfirmed(ideas:PortfolioIdea[],symbol:string) {
  const trade=tradeFlow.get(symbol),book=bookFlow.get(symbol);
  if (!trade || !book || trade.side!==book.side || Math.abs(trade.t-book.t)>staleMs) return;
  const latest=trade.t>=book.t ? trade : book;
  pushIdeas(ideas,{...latest,id:`confirmed:${trade.id}:${book.id}`,source:"book-and-trade-agreement",tactic:"signals"},true);
}
for (let t=started;t<=finish;t+=frameMs) {
  const ideas:PortfolioIdea[]=[];
  while(cursor<rows.length&&rows[cursor]!.received<t) {
    const row=rows[cursor++]!;
    if(row.kind==="signal"){
      signalRows++;
      if(t-row.received<=staleMs&&symbols.includes(row.signal.symbol)) {
        const signal={...row.signal,t:row.received};
        pushIdeas(ideas,signal,false);
        if (signal.source==="public-trade-imbalance" && signal.action!=="exit") {
          tradeFlow.set(signal.symbol,signal);
          pushConfirmed(ideas,signal.symbol);
        }
      }
      continue;
    }
    quoteRows++;
    const prior=quotes.get(row.symbol);
    if(prior&&prior.exchangeTime>=row.exchangeTime)continue;
    quotes.set(row.symbol,row);
    const mid=(row.bid+row.ask)/2;
    for(const side of [1,-1] as const)spread.get(row.symbol)!.push(targetDistanceFloor({
      mid,bid:row.bid,ask:row.ask,side,fee:fees[row.symbol]!,slippage:policy.slippageBps/10_000,
      sizeDecimals:sizes.get(row.symbol),
    }));
    if(!prior||row.exchangeTime-prior.exchangeTime>staleMs)continue;
    // Signed change in best bid/ask queues, normalized by displayed size.
    const delta=(row.bid>=prior.bid?row.bidQty:0)-(row.bid<=prior.bid?prior.bidQty:0)
      -(row.ask<=prior.ask?row.askQty:0)+(row.ask>=prior.ask?prior.askQty:0);
    const score=delta/Math.max(1e-12,row.bidQty+row.askQty+prior.bidQty+prior.askQty);
    const state=flow.get(row.symbol)??{t:0,ema:0,lastSignal:-Infinity,count:0};
    if(row.exchangeTime-state.t>staleMs){state.ema=0;state.count=0;}
    state.t=row.exchangeTime;state.ema=.65*state.ema+.35*score;state.count++;
    flow.set(row.symbol,state);
    if(state.count<3||Math.abs(state.ema)<.16||row.received-state.lastSignal<1500||t-row.received>staleMs)continue;
    state.lastSignal=row.received;
    const signal={id:`book:${row.symbol}:${row.exchangeTime}`,symbol:row.symbol,source:"book-imbalance",
      side:state.ema>0?1 as const:-1 as const,tactic:"flow" as const,t:row.received,reference:mid};
    pushIdeas(ideas,signal,true);
    bookFlow.set(signal.symbol,signal);
    pushConfirmed(ideas,signal.symbol);
  }
  if(quotes.size!==symbols.length)continue;
  if(frameCount===0)evalFrom=t+warmup;
  frameCount++;
  const markets:PaperMarket[]=symbols.map(symbol=>{
    const row=quotes.get(symbol)!;
    const mid=(row.bid+row.ask)/2;
    const fresh=t-row.received<=staleMs&&t-row.exchangeTime<=staleMs;
    if(fresh)tradable++;else stale++;
    return {symbol,bar:{t,o:mid,h:mid,l:mid,c:mid,v:0,closed:true},
      quote:{bid:row.bid,ask:row.ask,bidQty:row.bidQty,askQty:row.askQty,fresh},sizeDecimals:sizes.get(symbol)};
  });
  engine.step(markets,ideas,{enabled:t>=evalFrom,final:t===finish});
}
function quantile(values:number[], q:number) {
  const ordered=[...values].sort((a,b)=>a-b);
  return ordered.length?ordered[Math.floor((ordered.length-1)*q)]:null;
}
console.log(JSON.stringify({symbols,frameMs,staleMs,warmup,hold,target,stop,fastBps,fillModel,feeSchedule:HYPERLIQUID_PERP_FEES,quoteRows,signalRows,frameCount,
  bookObservations:{fresh:tradable,stale},
  distances:symbols.map(symbol=>{
    const observed=spread.get(symbol)!;
    return {symbol,samples:observed.length/2,spreadBps:quantile(observed.map(x=>x.spreadBps),.5),
      targetFloorMedianBps:quantile(observed.map(x=>x.minMidTargetBps),.5),
      targetFloor95Bps:quantile(observed.map(x=>x.minMidTargetBps),.95),
      stopFloorMedianBps:quantile(observed.map(x=>x.minMidStopBps),.5)};
  }),...engine.report()},null,2));
