import type { PortfolioIdea } from "./portfolio-signals.ts";

export const SIZING_SCOPES = ["overall","symbol","side","symbolSide","tactic","source","range","exit","config","set"] as const;
export type SizingScope = typeof SIZING_SCOPES[number];
export type BlockPlan = { count: number; ratio: number; mode: "shared" | "additive"; targetShare: number };
export type Management = { id: string; axisRatio: number; block?: BlockPlan;
  dca?: { count: number; ratio: number; stopShare: number }; relateRatio?: number };
export type RecoveryRule = { losses: number; multiplier: number };
export type RecoveryRules = Partial<Record<SizingScope, RecoveryRule>>;
export type ExposureRules = Partial<Record<SizingScope, number>>;

export function validManagement(value: Management) {
  const b = value?.block;
  const d = value?.dca;
  return typeof value?.id === "string" && !!value.id.trim() && !value.id.includes(" > ") &&
    Number.isFinite(value.axisRatio) && value.axisRatio >= 0 && value.axisRatio <= .5 &&
    (value.relateRatio===undefined || (Number.isFinite(value.relateRatio) && value.relateRatio>=0 && value.relateRatio<=.25)) &&
    (!d || (Number.isInteger(d.count) && d.count>=1 && d.count<=3 && Number.isFinite(d.ratio) && d.ratio>0 && d.ratio<=.25 &&
      Number.isFinite(d.stopShare) && d.stopShare>0 && d.stopShare*d.count<1)) &&
    (!b || (Number.isInteger(b.count) && b.count >= 1 && b.count <= 6 &&
      Number.isFinite(b.ratio) && b.ratio > 0 && b.ratio <= .5 &&
      Number.isFinite(b.targetShare) && b.targetShare > 0 && b.targetShare <= .75 &&
      (b.mode === "shared" || (b.mode === "additive" && b.ratio*b.count <= .75))));
}

export const DEFAULT_MANAGEMENT: readonly Management[] = [
  {id:"fixed-size",axisRatio:0},
  {id:"axis",axisRatio:.15},
  ...Array.from({length:6},(_,i):Management=>({id:`block-${i+1}`,axisRatio:0,
    block:{count:i+1,ratio:.12,mode:"shared",targetShare:.6}})),
  {id:"dca",axisRatio:0,dca:{count:2,ratio:.10,stopShare:.3}},
  {id:"relate",axisRatio:0,relateRatio:.10},
];

export function exposureScopes(rules:ExposureRules) {
  const scopes=Object.keys(rules) as SizingScope[];
  if (scopes.some(scope=>!SIZING_SCOPES.includes(scope) || !Number.isFinite(rules[scope]) || !(rules[scope]!>0 && rules[scope]!<=1)))
    throw new Error("Relation exposure shares must be within (0, 1].");
  return scopes;
}

export function sizingKeys(idea: PortfolioIdea): Record<SizingScope, string> {
  const { symbol,side,tactic,source,range="native",exit="trail" } = idea;
  const config = [tactic,source,range,exit,idea.bracketId ?? "native",idea.management?.id ?? "default"];
  return {
    overall:"portfolio", symbol, side:String(side), symbolSide:JSON.stringify([symbol,side]),
    tactic, source:JSON.stringify([tactic,source]), range, exit,
    config:JSON.stringify(config), set:JSON.stringify([symbol,side,...config]),
  };
}

export function createRecoveryLedger(rules: RecoveryRules) {
  const scopes = Object.keys(rules) as SizingScope[];
  if (scopes.some(scope => {
    const rule=rules[scope];
    return !SIZING_SCOPES.includes(scope) || !rule || !Number.isInteger(rule.losses) || rule.losses < 2 ||
      !Number.isFinite(rule.multiplier) || !(rule.multiplier >= .5 && rule.multiplier <= 1.15);
  })) throw new Error("Recovery scope rules need at least two losses and a multiplier between 0.5 and 1.15.");
  const history=new Map<string,{ streak:number; used:boolean }>();
  const entries = (idea:PortfolioIdea) => {
    const keys=sizingKeys(idea);
    return scopes.map(scope=>({scope,key:JSON.stringify([scope,keys[scope]]),rule:rules[scope]!}));
  };
  return {
    match(idea:PortfolioIdea, recoveryConfirmed:boolean) {
      return entries(idea).filter(({key,rule})=>{
        const state=history.get(key);
        return state && state.streak>=rule.losses && (rule.multiplier<1 || (recoveryConfirmed && !state.used));
      });
    },
    consume(keys:readonly string[]) {
      for (const key of keys) {
        const state=history.get(key);
        if (state) state.used=true;
      }
    },
    record(closes:readonly {idea:PortfolioIdea; net:number}[]) {
      const bucket=new Map<string,{ wins:boolean; losses:number }>();
      for (const {idea,net} of closes) for (const {key} of entries(idea)) {
        const row=bucket.get(key)??{wins:false,losses:0};
        if (net>0) row.wins=true;
        if (net<0) row.losses++;
        bucket.set(key,row);
      }
      for (const [key,row] of bucket) {
        if (row.wins) history.delete(key);
        else if (row.losses) {
          const prior=history.get(key);
          history.set(key,{streak:(prior?.streak??0)+row.losses,used:prior?.used??false});
        }
      }
    },
  };
}

export function managementShares(plan:Management) {
  const block=plan.block ? plan.block.ratio*(plan.block.mode==="shared" ? 1 : plan.block.count) : 0;
  const dca=plan.dca ? plan.dca.ratio*plan.dca.count : 0;
  const seed=1/(1+block+dca);
  return {seed,block:block*seed,dca:dca*seed};
}
