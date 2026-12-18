import type { Bar, Side } from "./process.ts";

export const TECHNICAL_TACTICS = ["rsi", "psar", "bollinger", "adx", "technical"] as const;
type Indicator = Exclude<typeof TECHNICAL_TACTICS[number], "technical">;
type TechnicalSignal = { tactic: Indicator | "technical"; source: string; side: Side };

function wilder(period:number) {
  let total=0, count=0, value=0;
  return (next:number) => {
    if (count < period) {
      total+=next;
      if (++count < period) return undefined;
      value=total/period;
    } else value+=(next-value)/period;
    return value;
  };
}

function rsi(period:number, low:number) {
  const gains=wilder(period), losses=wilder(period);
  let previous:number|undefined;
  return (bar:Bar, prior:Bar): Side|undefined => {
    const delta=bar.c-prior.c;
    const gain=gains(Math.max(0,delta)), loss=losses(Math.max(0,-delta));
    if (gain===undefined || loss===undefined) return undefined;
    const reading=gain+loss>0 ? 100*gain/(gain+loss) : 50;
    const before=previous;
    previous=reading;
    if (before===undefined) return undefined;
    return before<=low && reading>low ? 1 : before>=100-low && reading<100-low ? -1 : undefined;
  };
}

function bands(period:number, width:number) {
  const values:number[]=[];
  let index=0, offset:number|undefined, sum=0, squares=0, previous=0;
  return (bar:Bar): Side|undefined => {
    offset??=bar.c;
    const relative=bar.c/offset-1;
    let side:Side|undefined;
    if (values.length===period) {
      const mean=sum/period;
      const variance=Math.max(0,squares/period-mean*mean);
      const z=variance>0 ? (relative-mean)/Math.sqrt(variance) : 0;
      if (previous<=-width && z>-width) side=1;
      else if (previous>=width && z<width) side=-1;
      previous=z;
      const old=values[index]!;
      sum-=old;
      squares-=old*old;
    }
    values[index]=relative;
    index=(index+1)%period;
    sum+=relative;
    squares+=relative*relative;
    return side;
  };
}

function psar(step:number, max:number) {
  let direction:Side|undefined, extreme=0, stop=0, factor=step;
  return (bar:Bar, prior:Bar, earlier:Bar): Side|undefined => {
    if (direction===undefined) {
      direction=bar.c>=prior.c ? 1 : -1;
      extreme=direction===1 ? Math.max(bar.h,prior.h) : Math.min(bar.l,prior.l);
      stop=direction===1 ? Math.min(bar.l,prior.l) : Math.max(bar.h,prior.h);
      return undefined;
    }
    const proposed=stop+factor*(extreme-stop);
    stop=direction===1 ? Math.min(proposed,prior.l,earlier.l) : Math.max(proposed,prior.h,earlier.h);
    if ((direction===1 && bar.l<stop) || (direction===-1 && bar.h>stop)) {
      stop=direction===1 ? Math.max(extreme,bar.h) : Math.min(extreme,bar.l);
      direction=direction===1 ? -1 : 1;
      extreme=direction===1 ? bar.h : bar.l;
      factor=step;
      return direction;
    }
    const nextExtreme=direction===1 ? bar.h : bar.l;
    if (direction*(nextExtreme-extreme)>0) {
      extreme=nextExtreme;
      factor=Math.min(max,factor+step);
    }
    return undefined;
  };
}

function adx(period:number, threshold:number) {
  const plus=wilder(period), minus=wilder(period), tr=wilder(period), dx=wilder(period);
  let previousDirection:Side|undefined, previousStrength=0;
  return (bar:Bar, prior:Bar): Side|undefined => {
    const up=bar.h-prior.h, down=prior.l-bar.l;
    const positive=plus(up>down && up>0 ? up : 0), negative=minus(down>up && down>0 ? down : 0);
    const range=tr(Math.max(bar.h-bar.l,Math.abs(bar.h-prior.c),Math.abs(bar.l-prior.c)));
    if (range===undefined || positive===undefined || negative===undefined) return undefined;
    const p=range>0 ? 100*positive/range : 0, m=range>0 ? 100*negative/range : 0;
    const strength=dx(p+m>0 ? 100*Math.abs(p-m)/(p+m) : 0);
    if (strength===undefined) return undefined;
    const direction=p===m ? undefined : p>m ? 1 : -1;
    const signal=strength>=threshold && (direction!==previousDirection || previousStrength<threshold) ? direction : undefined;
    previousDirection=direction;
    previousStrength=strength;
    return signal;
  };
}

const CONFIGS = {
  rsi:[[7,25],[14,30],[21,35]],
  bollinger:[[12,1.75],[20,2],[30,2.25]],
  psar:[[.015,.15],[.02,.2],[.03,.24]],
  adx:[[7,20],[14,25],[21,28]],
} as const;
const calculators = {rsi,bollinger:bands,psar,adx};
const configId=(tactic:Indicator,a:number,b:number)=>`${tactic}-${a}-${b}`;
export const TECHNICAL_CONFIG_IDS = (Object.keys(CONFIGS) as Indicator[]).flatMap(tactic=>
  CONFIGS[tactic].map(([a,b])=>configId(tactic,a,b)));

/** A completed bar advances every enabled configuration exactly once. */
export function createTechnicalIndicators(enabled:(name:Indicator)=>boolean, chosen?:ReadonlySet<string>) {
  const rules=(Object.keys(CONFIGS) as Indicator[]).filter(enabled).flatMap(tactic=>
    CONFIGS[tactic].filter(([a,b])=>!chosen || chosen.has(configId(tactic,a,b)))
      .map(([a,b])=>({tactic,source:configId(tactic,a,b),evaluate:calculators[tactic](a,b)})));
  let earlier:Bar|undefined, prior:Bar|undefined;
  return (bar:Bar) => {
    const signals:TechnicalSignal[]=[];
    if (prior) for (const {tactic,source,evaluate} of rules) {
      const side=evaluate(bar,prior,earlier??prior);
      if (side!==undefined) signals.push({tactic,source,side});
    }
    earlier=prior;
    prior=bar;
    return signals;
  };
}

export function combineTechnical(signals:readonly TechnicalSignal[]): TechnicalSignal[] {
  const groups = [
    {source:"reversion:rsi+bollinger", families:["rsi","bollinger"]},
    {source:"trend:psar+adx", families:["psar","adx"]},
  ] as const;
  const combined:TechnicalSignal[]=[];
  for (const {source,families} of groups) for (const side of [1,-1] as const) {
    if (families.every(family=>signals.some(signal=>signal.tactic===family && signal.side===side) &&
      !signals.some(signal=>signal.tactic===family && signal.side!==side)))
      combined.push({tactic:"technical",source,side});
  }
  return combined;
}
