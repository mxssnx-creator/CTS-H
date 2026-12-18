import { profitFactor } from "./math.ts";

export type Window = { start:number; end:number };
export type ReplayProfile = { id:string; args:string[] };
export type ReplayResult = {
  start:number; end:number; closes:number; executions:number; net:number; pf:number|null;
  drawdown:number; grossProfit:number; grossLoss:number; prehistoryHours:number;
};
export type SelectionGates = { minCloses:number; minPf:number; maxDrawdown:number };

export async function walkForward(
  profiles:readonly ReplayProfile[], firstTest:number, trainMs:number, testMs:number, count:number,
  gates:SelectionGates, evaluate:(profile:ReplayProfile, window:Window)=>Promise<ReplayResult>,
  probeAll=false,
) {
  if (!profiles.length || new Set(profiles.map(profile=>profile.id)).size!==profiles.length ||
      !Number.isSafeInteger(firstTest) || !Number.isSafeInteger(trainMs) || !Number.isSafeInteger(testMs) ||
      trainMs<=0 || testMs<=0 || !Number.isSafeInteger(count) || count<1 ||
      !Number.isSafeInteger(gates.minCloses) || gates.minCloses<1 ||
      !Number.isFinite(gates.minPf) || gates.minPf<=1 ||
      !Number.isFinite(gates.maxDrawdown) || gates.maxDrawdown<=0)
    throw new Error("Invalid chronological windows, profiles or selection gates.");
  const evaluateWindow=async(profile:ReplayProfile,window:Window)=>{
    const result=await evaluate(profile,window);
    if(result.start!==window.start || result.end!==window.end) throw new Error("Replay returned the wrong window.");
    return result;
  };
  const rejections=(result:ReplayResult)=>[
    ...(result.closes<gates.minCloses ? ["sample"] : []),
    ...((result.pf??0)<gates.minPf || result.net<=0 ? ["profit"] : []),
    ...(result.drawdown>gates.maxDrawdown ? ["drawdown"] : []),
  ];
  const folds=[];
  for(let i=0;i<count;i++) {
    const start=firstTest+i*testMs;
    const train={start:start-trainMs,end:start}, test={start,end:start+testMs};
    const training=await Promise.all(profiles.map(async profile=>{
      const result=await evaluateWindow(profile,train);
      return {id:profile.id,result,rejected:rejections(result),score:result.net-result.drawdown*.5};
    }));
    const eligible=training.filter(row=>!row.rejected.length)
      .sort((a,b)=>b.score-a.score || b.result.closes-a.result.closes || a.id.localeCompare(b.id));
    const selected=eligible[0]?.id ?? null;
    const tests=await Promise.all(profiles.filter((profile,index)=>probeAll || index===0 || profile.id===selected)
      .map(async profile=>{
        const result=await evaluateWindow(profile,test);
        return {id:profile.id,result,rejected:rejections(result)};
      }));
    folds.push({train,test,training,selected,tests});
  }
  const tally=(results:ReplayResult[])=>{
    let closes=0,executions=0,net=0,grossProfit=0,grossLoss=0;
    for(const result of results) {
      closes+=result.closes;
      executions+=result.executions;
      net+=result.net;
      grossProfit+=result.grossProfit;
      grossLoss+=result.grossLoss;
    }
    return {windows:results.length,closes,executions,net,pf:closes ? profitFactor(grossProfit,grossLoss) : null};
  };
  return {
    gates,probeAll,benchmarkId:profiles[0]!.id,folds,
    selected:tally(folds.flatMap(fold=>fold.tests.filter(row=>row.id===fold.selected).map(row=>row.result))),
    benchmark:tally(folds.flatMap(fold=>fold.tests.filter(row=>row.id===profiles[0]!.id).map(row=>row.result))),
  };
}
