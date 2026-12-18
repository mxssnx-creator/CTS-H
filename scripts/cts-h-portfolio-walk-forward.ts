import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseArgs, promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { walkForward, type ReplayProfile, type ReplayResult, type Window } from "../src/lib/desk/portfolio-walk-forward.ts";

const {values}=parseArgs({options:{
  input:{type:"string"},profiles:{type:"string"},start:{type:"string"},
  "train-hours":{type:"string",default:"72"},"test-hours":{type:"string",default:"48"},
  folds:{type:"string",default:"3"},"minimum-closes":{type:"string",default:"8"},
  "minimum-pf":{type:"string",default:"1.15"},"maximum-drawdown":{type:"string",default:"1"},
  "diagnostic-pre-hours":{type:"string"},"probe-all":{type:"boolean"},
}});
if (!values.input || !values.profiles || !values.start)
  throw new Error("Usage: --input capture.json --profiles profiles.json --start ISO [--train-hours 72] [--test-hours 48]");
const profiles=JSON.parse(await readFile(values.profiles,"utf8")) as ReplayProfile[];
const reserved=new Set(["--input","--start","--end","--diagnostic-pre-hours","--diagnostic-gates","--sparse-evidence-trial"]);
if (!Array.isArray(profiles) || !profiles.length || profiles.some(profile=>typeof profile?.id!=="string" ||
  !profile.id.trim() || !Array.isArray(profile.args) || profile.args.some(arg=>typeof arg!=="string" || reserved.has(arg.split("=")[0]!))))
  throw new Error("Each profile needs an ID and CLI arguments. The runner controls windows and diagnostic history.");

const input=resolve(values.input);
const script=fileURLToPath(new URL("./cts-h-portfolio-lab.ts",import.meta.url));
const execute=promisify(execFile);
const running=new Set<Promise<void>>();
async function evaluate(profile:ReplayProfile,window:Window) {
  // Captures are parsed by each isolated worker, so keep the memory use bounded.
  while (running.size>=3) await Promise.race(running);
  const args=[script,"--input",input,"--start",new Date(window.start).toISOString(),
    "--end",new Date(window.end).toISOString(),...profile.args];
  if (values["diagnostic-pre-hours"]!==undefined) args.push("--diagnostic-pre-hours",values["diagnostic-pre-hours"]);
  const task=execute(process.execPath,args,{maxBuffer:24*1024*1024});
  const done=task.then(()=>{},()=>{});
  running.add(done);
  try {
    const r=JSON.parse((await task).stdout) as ReplayResult;
    const {start,end,closes,executions,net,pf,drawdown,grossProfit,grossLoss,prehistoryHours}=r;
    return {start,end,closes,executions,net,pf,drawdown,grossProfit,grossLoss,prehistoryHours};
  } finally { running.delete(done); }
}
const hour=3_600_000;
const report=await walkForward(profiles,Date.parse(values.start),Number(values["train-hours"])*hour,
  Number(values["test-hours"])*hour,Number(values.folds),{
    minCloses:Number(values["minimum-closes"]),minPf:Number(values["minimum-pf"]),maxDrawdown:Number(values["maximum-drawdown"]),
  },evaluate,values["probe-all"]);
console.log(JSON.stringify({input,profiles,...report},null,2));
