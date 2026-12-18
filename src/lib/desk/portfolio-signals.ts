import type { Bar, Side } from "./process.ts";
import type { Management } from "./portfolio-sizing.ts";
import { combineTechnical, createTechnicalIndicators, TECHNICAL_TACTICS } from "./portfolio-indicators.ts";

export type Regime = "trend" | "range" | "compression" | "transition" | "crisis";
export const PORTFOLIO_TACTICS = ["pullback", "trend", "activity", "grid", "leader", "flow", "alert", "signals", "reversal", "scalp", ...TECHNICAL_TACTICS] as const;
export type Tactic = typeof PORTFOLIO_TACTICS[number];
export const POSITION_RANGES = {
  native: [1,1], micro: [.22,.10], minimal: [.35,.2], short: [.65,.45], normal: [1,1], long: [1.35,1.7],
} as const;
export type PositionRange = keyof typeof POSITION_RANGES;
export type ExitProfile = "fixed" | "break-even" | "trail" | "runner";
export type PortfolioIdea = {
  id: string;
  symbol: string;
  source: string;
  tactic: Tactic;
  side: Side;
  t: number;
  reference: number;
  regime: Regime;
  confidence: number;
  style: "chase" | "twap" | "grid";
  hold: number;
  stop: number;
  target: number;
  exit?: ExitProfile;
  range?: PositionRange;
  bracketId?: string;
  management?: Management;
  action?: "enter" | "exit";
};
export type ExternalSignal = {
  id: string; symbol: string; source: string; tactic: "leader" | "flow" | "alert";
  side: Side; t: number; reference: number; action?: "enter" | "exit";
};

const MINUTE = 60_000;
const LOOKBACK = 15;
const PRICE_TACTICS = new Set<Tactic>(["trend", "pullback", "grid", "reversal", "scalp", ...TECHNICAL_TACTICS]);

/** Count price-based signals once and give each other source family one vote per entry time. */
export function combineSignals(ideas: readonly PortfolioIdea[]): PortfolioIdea[] {
  const markets = new Map<string, PortfolioIdea[]>();
  const family = (idea: PortfolioIdea) => PRICE_TACTICS.has(idea.tactic) ? "price" : idea.tactic;
  for (const idea of ideas) {
    if (idea.action === "exit" || idea.tactic === "signals") continue;
    const key = JSON.stringify([idea.symbol,idea.t]);
    const orders = markets.get(key) ?? [];
    orders.push(idea);
    markets.set(key,orders);
  }
  const combined: PortfolioIdea[] = [];
  for (const orders of markets.values()) {
    const votes = new Map<string, PortfolioIdea>();
    for (const idea of orders) {
      const key = `${family(idea)}:${idea.side}`;
      const previous = votes.get(key);
      if (!previous || idea.confidence > previous.confidence) votes.set(key,idea);
    }
    const pick = (side: Side) => [...votes.values()].filter(idea => idea.side === side &&
      !votes.has(`${family(idea)}:${-side}`));
    const long = pick(1), short = pick(-1);
    for (const [support, opposing] of [[long,short],[short,long]] as const) {
      if (support.length < 2 || support.length <= opposing.length) continue;
      const ratio = support.length / (support.length + opposing.length);
      const base = support[0]!;
      const source = support.map(family).sort().join("+");
      for (const [mode, minimum, confidence] of [["combined", 2/3, .78], ["dominant", .8, .9]] as const) {
        if (ratio < minimum || (mode === "dominant" && base.regime !== "trend")) continue;
        combined.push({ ...base, id: `signals:${base.symbol}:${base.t}:${base.side}:${mode}:${source}`, tactic:"signals",
          source:`${mode}:${source}`, style:"chase", confidence, hold:Math.min(20,...support.map(idea=>idea.hold)),
          stop:Math.min(...support.map(idea=>idea.stop)), target:Math.min(...support.map(idea=>idea.target)) });
      }
      if (ratio>=.8 && support.some(idea=>idea.tactic==="flow" || idea.tactic==="activity")) {
        const distance=Math.min(.006,...support.map(idea=>idea.target));
        combined.push({...base,id:`signals:${base.symbol}:${base.t}:${base.side}:fast:${source}`,tactic:"signals",
          source:`fast-confirmed:${source}`,style:"chase",confidence:.76,hold:4,stop:distance,target:distance});
      }
    }
  }
  return combined;
}

/** Rules consume completed candles and emit recommendations for the subsequent market event. */
export function createPortfolioRules(indexSymbol: string, tactics: ReadonlySet<Tactic>, technicalConfigs?:ReadonlySet<string>) {
  const trails = new Map<string, Bar[]>();
  const technical = new Map<string, ReturnType<typeof createTechnicalIndicators>>();
  const active = (tactic: Tactic) => tactics.has(tactic) || tactics.has("signals");
  const includeTechnical = TECHNICAL_TACTICS.some(tactic=>tactics.has(tactic));

  return function next(closed: readonly { symbol: string; bar: Bar }[], external: readonly ExternalSignal[] = []) {
    const returns = new Map<string, number>();
    const indications = new Map<string, ReturnType<ReturnType<typeof createTechnicalIndicators>>>();
    const frame = new Map<string, { bar: Bar; regime: Regime; range: number; priorHigh: number; priorLow: number;
      volumeRatio: number; impulse: number; recentHigh: number; recentLow: number }>();
    for (const { symbol, bar } of closed) {
      let history = trails.get(symbol) ?? [];
      if (history.length && history.at(-1)!.t + MINUTE !== bar.t) {
        history=[];
        technical.delete(symbol);
      }
      if (includeTechnical) {
        const evaluate=technical.get(symbol) ?? createTechnicalIndicators(
          tactic=>tactics.has(tactic) || tactics.has("technical"),technicalConfigs);
        technical.set(symbol,evaluate);
        const signals=evaluate(bar);
        if (signals.length) indications.set(symbol,signals);
      }
      const anchor = history.at(-LOOKBACK);
      if (anchor) {
        const move = Math.log(bar.c / anchor.c);
        let path = Math.abs(Math.log(bar.c / history.at(-1)!.c));
        let high = -Infinity, low = Infinity, volume = 0, recentHigh=-Infinity,recentLow=Infinity;
        for (let i = history.length - LOOKBACK; i < history.length; i++) {
          const prior = history[i]!;
          high = Math.max(high, prior.h);
          low = Math.min(low, prior.l);
          volume += prior.v;
          if (i>=history.length-5) {
            recentHigh=Math.max(recentHigh,prior.h);
            recentLow=Math.min(recentLow,prior.l);
          }
          if (i > history.length - LOOKBACK) path += Math.abs(Math.log(prior.c / history[i-1]!.c));
        }
        const range = (high - low) / bar.c;
        const efficiency = path ? Math.abs(move) / path : 0;
        const regime: Regime = (bar.h - bar.l) / bar.c >= .025 || range >= .065 ? "crisis"
          : range <= .0025 ? "compression"
          : efficiency >= .42 && Math.abs(move) >= .003 ? "trend"
          : efficiency <= .25 ? "range" : "transition";
        frame.set(symbol, { bar, regime, range, priorHigh: high, priorLow: low,
          volumeRatio: volume > 0 ? bar.v * LOOKBACK / volume : 0,recentHigh,recentLow,
          impulse: Math.log(bar.c / history.at(-1)!.c) });
        returns.set(symbol, move);
      }
      history.push(bar);
      if (history.length > LOOKBACK) history.shift();
      trails.set(symbol, history);
    }

    const index = returns.get(indexSymbol);
    const mean = [...returns.values()].reduce((sum, move) => sum + move, 0) / returns.size;
    const completeUniverse = returns.size === closed.length && returns.size >= 2 && index !== undefined;
    const breadth = [...returns.values()].reduce((sum, move) => sum + Math.sign(move), 0) / returns.size;
    const ideas: PortfolioIdea[] = [];
    for (const [symbol, market] of frame) {
      const { bar, regime, priorHigh, priorLow, range, volumeRatio, impulse,recentHigh,recentLow } = market;
      const move = returns.get(symbol)!;
      const common = { symbol, t: bar.t + MINUTE, reference: bar.c, regime };
      if (regime === "crisis") continue;
      if (active("pullback") && completeUniverse && Math.abs(index) >= .006 &&
          Math.abs(move - mean) >= .006 && Math.sign(move - mean) !== Math.sign(index)) {
        ideas.push({ ...common, id: `pullback:${symbol}:${bar.t}`, source: "market-relative", tactic: "pullback",
          side: Math.sign(index) as Side, confidence: regime === "trend" ? 1 : .85,
          style: "chase", hold: 30, stop: .04, target: .08 });
      }
      if (active("trend") && regime === "trend") {
        const side = (bar.c > priorHigh && move > 0) ? 1 : (bar.c < priorLow && move < 0) ? -1 : 0;
        if (side && (index === undefined || Math.sign(index) === side)) {
          ideas.push({ ...common, id: `trend:${symbol}:${bar.t}`, source: "trend-break", tactic: "trend", side,
            confidence: .9, style: "twap", hold: 60, stop: Math.max(.006, range * .55),
            target: Math.max(.009, range * 1.4) });
        }
      }
      const impulseSide = Math.sign(impulse) as Side;
      if (active("activity") && completeUniverse && regime !== "compression" &&
          volumeRatio >= 1.8 && Math.abs(impulse) >= .0015 && impulseSide * (move - mean) >= .001 &&
          impulseSide * index >= .001 && impulseSide * breadth >= .25) {
        ideas.push({ ...common, id: `activity:${symbol}:${bar.t}`, source: "volume-breadth", tactic: "activity",
          side: impulseSide, confidence: Math.min(.95, .65 + Math.min(.3, (volumeRatio - 1.8) * .1)),
          style: "chase", hold: 15, stop: Math.max(.0025, range * .36), target: Math.max(.004, range * .75) });
      }
      if (active("grid") && regime === "range" && range >= .005) {
        const mid = (priorHigh + priorLow) / 2;
        const side = bar.c < mid && bar.l <= priorLow && bar.c > priorLow ? 1
          : bar.c > mid && bar.h >= priorHigh && bar.c < priorHigh ? -1 : 0;
        if (side) ideas.push({ ...common, id: `grid:${symbol}:${bar.t}`, source: "range-grid", tactic: "grid", side,
          confidence: .65, style: "grid", hold: 45, stop: Math.max(.005, range * .7),
          target: Math.max(.006, Math.abs(bar.c - mid) / bar.c) });
      }
      if (active("scalp") && completeUniverse && (regime === "range" || regime === "transition") &&
          range >= .004 && range <= .02 && volumeRatio >= 1.15) {
        const wick=bar.h-bar.l;
        const location=wick>0 ? (bar.c-bar.l)/wick : .5;
        const side=bar.l<priorLow && bar.c>priorLow && location>=.65 ? 1
          : bar.h>priorHigh && bar.c<priorHigh && location<=.35 ? -1 : 0;
        if (side && side*index>=-.002) ideas.push({...common,id:`scalp:${symbol}:${bar.t}`,tactic:"scalp",
          source:"fast-boundary-reclaim",side,confidence:.68,style:"chase",hold:5,
          stop:Math.max(.0018,range*.24),target:Math.max(.0032,range*.50)});
      }
      if (active("scalp") && completeUniverse && (regime==="trend" || regime==="transition") &&
          volumeRatio>=1.5 && Math.abs(impulse)>=.001 && (recentHigh-recentLow)/bar.c<=.007) {
        const side=bar.c>recentHigh && index>=.0005 ? 1 : bar.c<recentLow && index<=-.0005 ? -1 : 0;
        if (side && side*breadth>=.2) {
          const distance=Math.min(.006,Math.max(.003,(recentHigh-recentLow)/bar.c));
          ideas.push({...common,id:`scalp:break:${symbol}:${bar.t}`,tactic:"scalp",source:"fast-compression-break",
            side,confidence:.72,style:"chase",hold:4,stop:distance,target:distance});
        }
      }
      if (active("reversal") && completeUniverse && (regime === "range" || regime === "transition")) {
        const width=bar.h-bar.l;
        const closeLocation=width>0 ? (bar.c-bar.l)/width : .5;
        const turns = [
          { key:"sweep", volume:1.35, close:.68, relative:.002, hold:12 },
          { key:"exhaustion", volume:2, close:.78, relative:.004, hold:20 },
        ] as const;
        for (const turn of turns) {
          if (volumeRatio < turn.volume) continue;
          const side = bar.l<priorLow && bar.c>priorLow && closeLocation>=turn.close && move-mean < -turn.relative ? 1
            : bar.h>priorHigh && bar.c<priorHigh && closeLocation<=1-turn.close && move-mean > turn.relative ? -1 : 0;
          if (!side || side*index < -.0025) continue;
          ideas.push({...common,id:`reversal:${turn.key}:${symbol}:${bar.t}`,tactic:"reversal",source:turn.key,side,
            confidence:.7,style:"chase", hold:turn.hold,stop:Math.max(.0025,width/bar.c*1.1),target:Math.max(.004,range*.65)});
        }
      }
      const observed=indications.get(symbol) ?? [];
      const technicalSignals=tactics.has("technical") ? [...observed,...combineTechnical(observed)] : observed;
      for (const {tactic,source,side} of technicalSignals) {
        const meanReversion=tactic==="rsi" || tactic==="bollinger" || source.startsWith("reversion:");
        if (meanReversion ? regime==="trend" && side*move<0 : regime==="compression") continue;
        ideas.push({...common,id:`technical:${source}:${symbol}:${bar.t}`,tactic,source,side,
          confidence:tactic==="technical" ? .82 : .68,style:"chase",hold:meanReversion ? 14 : 22,
          stop:Math.max(.0025,range*.35),target:Math.max(.004,range*.70)});
      }
    }

    for (const signal of external) {
      const market = frame.get(signal.symbol);
      if (!market || !active(signal.tactic) || (market.regime === "crisis" && signal.action !== "exit") ||
          signal.t > market.bar.t + MINUTE || signal.t < market.bar.t) continue;
      const aligned = Math.sign(returns.get(signal.symbol)!) === signal.side;
      if (signal.action !== "exit" && (signal.tactic === "flow" || market.regime === "trend") && !aligned) continue;
      ideas.push({ ...signal, t: market.bar.t + MINUTE, regime: market.regime,
        confidence: aligned ? .85 : .55, style: signal.tactic === "leader" ? "twap" : "chase",
        hold: 30, stop: .012, target: .018 });
    }
    const direct = ideas.filter(idea => tactics.has(idea.tactic));
    return tactics.has("signals") ? [...direct,...combineSignals(ideas)] : direct;
  };
}
