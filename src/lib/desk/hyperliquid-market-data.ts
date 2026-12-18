import type { ExternalSignal } from "./portfolio-signals.ts";
import type { PaperQuote } from "./portfolio-paper.ts";

export type CapturedQuote = {
  kind: "quote"; symbol: string; received: number; exchangeTime: number;
} & Omit<PaperQuote, "fresh">;
export type CapturedSignal = { kind: "signal"; received: number; signal: ExternalSignal };

type RecordValue = Record<string, unknown>;
const record = (value: unknown) =>
  value !== null && typeof value === "object" ? value as RecordValue : undefined;

export function createHyperliquidCapture(
  symbols: readonly string[], leaders: readonly string[] = [], flowMinimum = 50_000,
) {
  const available = new Set(symbols);
  const approved = new Set(leaders.map(x => x.toLowerCase()));
  const books = new Map<string, CapturedQuote>();
  type Flow = { t: number; signed: number; absolute: number };
  const flow = new Map<string, { rows: Flow[]; signed: number; absolute: number; last: number; signalAt: number }>();
  const capturedIds = new Set<string>();
  const subscriptions = [
    ...symbols.flatMap(coin => [{type:"l2Book",coin},{type:"trades",coin}]),
    ...leaders.map(user => ({type:"userFills",user})),
  ];

  function observe(message: unknown, received: number): (CapturedQuote | CapturedSignal)[] {
    const envelope = record(message);
    const data = record(envelope?.data);
    if (!Number.isSafeInteger(received)) return [];
    if (envelope?.channel === "l2Book" && data && typeof data.coin === "string" && available.has(data.coin)) {
      const levels = data.levels;
      if (!Array.isArray(levels) || !Array.isArray(levels[0]) || !Array.isArray(levels[1])) return [];
      const buy = record(levels[0][0]), sell = record(levels[1][0]);
      const next = {kind:"quote" as const,symbol:data.coin,received,exchangeTime:Number(data.time),
        bid:Number(buy?.px),ask:Number(sell?.px),bidQty:Number(buy?.sz),askQty:Number(sell?.sz)};
      const prior = books.get(next.symbol);
      if (![next.bid,next.ask,next.bidQty,next.askQty].every(x=>Number.isFinite(x)&&x>0) ||
          next.bid>=next.ask || !Number.isSafeInteger(next.exchangeTime) ||
          (prior && next.exchangeTime<=prior.exchangeTime)) return [];
      books.set(next.symbol,next);
      return [next];
    }

    if (envelope?.channel === "userFills" && data && data.isSnapshot !== true &&
        typeof data.user === "string" && approved.has(data.user.toLowerCase()) && Array.isArray(data.fills)) {
      const source = `wallet:${data.user.toLowerCase()}`;
      const output: CapturedSignal[] = [];
      for (const raw of data.fills) {
        const fill = record(raw);
        if (!fill || typeof fill.coin !== "string" || !available.has(fill.coin)) continue;
        const side = fill.side === "B" ? 1 : fill.side === "A" ? -1 : 0;
        const prior = Number(fill.startPosition);
        const size = Number(fill.sz);
        const after = prior + side * size;
        if (!side || !Number.isFinite(prior) || !Number.isFinite(size) || size <= 0) continue;
        const closing = prior !== 0 && (after === 0 || Math.sign(prior) !== Math.sign(after));
        const opening = after !== 0 && Math.sign(after) === side &&
          (Math.sign(prior) !== side || Math.abs(after) > Math.abs(prior));
        const reference=Number(fill.px);
        const t=Number(fill.time);
        if (!side || !Number.isFinite(reference) || reference <= 0 ||
          !Number.isSafeInteger(t) || typeof fill.tid !== "number" ||
          !Number.isSafeInteger(fill.tid) || Math.abs(received-t)>60_000) continue;
        const id=`${source}:${fill.tid}`;
        if(capturedIds.has(id)) continue;
        if(capturedIds.size >= 4096) capturedIds.delete(capturedIds.values().next().value!);
        capturedIds.add(id);
        if (closing) output.push({kind:"signal",received,signal:{id:`${id}:exit`,source,symbol:fill.coin,
          side:Math.sign(prior) as 1|-1, t:received,reference,tactic:"leader", action:"exit"}});
        if (opening) output.push({kind:"signal",received,signal:{id,source,symbol:fill.coin,side,
          t:received,reference,tactic:"leader", action:"enter"}});
      }
      return output;
    }

    if (envelope?.channel !== "trades" || !Array.isArray(envelope.data)) return [];
    const output: CapturedSignal[]=[];
    for (const raw of envelope.data) {
      const trade=record(raw);
      if (!trade || typeof trade.coin !== "string" || !available.has(trade.coin) ||
        (trade.side !== "B" && trade.side !== "A")) continue;
      const symbol=trade.coin;
      const quote=books.get(symbol);
      const time=Number(trade.time);
      const size=Number(trade.sz);
      const px=Number(trade.px);
      if (!quote || received-quote.received>2500 || !Number.isSafeInteger(time) ||
        !Number.isFinite(size) || size<=0 || !Number.isFinite(px) || px<=0) continue;
      const state=flow.get(symbol) ?? {rows:[],signed:0,absolute:0,last:-Infinity,signalAt:-Infinity};
      if (time<state.last) continue;
      state.last=time;
      flow.set(symbol,state);
      const absolute=px*size,signed=trade.side==="B"?absolute:-absolute;
      if (typeof trade.tid==="number") {
        const id=`trade:${symbol}:${trade.tid}`;
        if (capturedIds.has(id)) continue;
        if (capturedIds.size>=4096) capturedIds.delete(capturedIds.values().next().value!);
        capturedIds.add(id);
      }
      state.rows.push({t:time,signed,absolute});state.signed+=signed;state.absolute+=absolute;
      while(state.rows.length>4096 || state.rows[0]!.t<time-5000) {
        const expired=state.rows.shift()!;state.signed-=expired.signed;state.absolute-=expired.absolute;
      }
      if(state.rows.length<3 || state.absolute<flowMinimum || Math.abs(state.signed)<state.absolute*.65 ||
        received-state.signalAt<5000) continue;
      state.signalAt=received;
      output.push({kind:"signal",received,signal:{id:`public-flow:${symbol}:${received}`,symbol,
        source:"public-trade-imbalance",tactic:"flow",side:state.signed>0?1:-1,t:received,
        reference:(quote.ask+quote.bid)/2}});
    }
    return output;
  }

  return {subscriptions,observe};
}
