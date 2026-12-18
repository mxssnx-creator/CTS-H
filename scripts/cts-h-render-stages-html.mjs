import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

const { values } = parseArgs({options:{input:{type:"string"},output:{type:"string"}}});
if(!values.input||!values.output) throw new Error("Usage: node scripts/cts-h-render-stages-html.mjs --input replay.json --output report.html");
const parsed=JSON.parse(readFileSync(values.input,"utf8"));
const reports=Array.isArray(parsed)?parsed:[parsed];
const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const n=(value,digits=2)=>Number.isFinite(value)?Number(value).toLocaleString("en-US",{minimumFractionDigits:digits,maximumFractionDigits:digits}):"—";
const pf=(value,trades)=>trades===0?"—":Number.isFinite(value)?n(value,3):"—";
const table=(headers,rows)=>`<div class="scroll"><table><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${esc(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const cards=r=>[
  ["Markets",r.symbols.length], ["Prehistory",n(r.preHours,2)+" h"], ["Evaluation",n(r.hours,0)+" h"],
  ["TP/SL brackets",r.bracketConfigs.length], ["Executed",r.book.trades], ["Net",n(r.book.net,4)+" USDT"],
  ["Executed PF",pf(r.book.pf,r.book.trades)], ["Run time",n(r.ms/1000,1)+" s"],
];
const sections=reports.map((r,index)=>{
  const stages=r.stages;
  const gates=r.gates.map(g=>[g.name,n(g.minPf,2),n(g.maxDrawdown*100,2)+"%",g.minSamples,g.window,
    n(g.autoPfPenalty??0,3),g.autoPfSamples??"—",g.autoPfRecalcSamples??"—"]);
  const stageRows=stages.map(s=>[s.stage,s.lanes,s.everValid,s.validAtEnd,s.entriesReceived,s.activeCloses,pf(s.pf,s.activeCloses),n(s.net,4),n(s.drawdown,4)]);
  const fourHourRows=(r.fourHourBlocks??[]).map(block=>[
    `${block.start.replace("T"," ").replace("Z"," UTC")} – ${block.end.slice(11,16)} UTC`,
    ...stages.flatMap(stage=>{const a=block.stages[stage.stage]??{};return [a.closes??0,n(a.net,4),pf(a.pf,a.closes??0)];}),
    block.book.closes,n(block.book.net,4),pf(block.book.pf,block.book.closes),
  ]);
  const stageHeader=["Stage","Lanes","Ever qualified","Valid at end","Entries received","Active closes","PF","Net USDT","Peak DD"];
  const blockHeader=["4-hour block",...stages.flatMap(stage=>[`${stage.stage} closes`,`${stage.stage} net`,`${stage.stage} PF`]),"Book trades","Book net","Book PF"];
  const bracketRows=stages.flatMap(stage=>Object.entries(stage.brackets).map(([id,row])=>{
    const config=r.bracketConfigs.find(item=>item.id===id);
    const gate=r.gates.find(item=>item.name===stage.stage);
    const effectiveFloor=Math.max(gate?.minPf??1.01,r.rangePfFloors?.[config?.range]??0,r.bracketPfFloors?.[id]??0);
    return [stage.stage,id,n(effectiveFloor,2),row.lanes,row.everValid,row.validAtEnd,row.entriesReceived,row.closedSamples,row.costRejected,
      row.active.trades,pf(row.active.pf,row.active.trades),n(row.active.net,4),n(row.active.drawdown,4)];
  }));
  const lastRows=stages.flatMap(stage=>Object.entries(stage.lastWindows).map(([key,row])=>[
    stage.stage,key,row.lanes,row.everValid,row.validAtEnd,row.closedSamples,row.active.trades,pf(row.active.pf,row.active.trades),n(row.active.net,4),
  ]));
  const variantRows=stages.flatMap(stage=>Object.entries(stage.variants).map(([key,row])=>[
    stage.stage,key,row.minSamples??r.gates.find(g=>g.name===stage.stage)?.minSamples??"—",row.lanes,row.validAtEnd,row.trades,pf(row.pf,row.trades),n(row.net,4),row.axisEntries,row.blockAdds,
  ]));
  const failureRows=stages.flatMap(stage=>["prehistory","evaluation"].map(period=>{
    const q=stage.qualification[period];
    return [stage.stage,period,q.qualified,q.samples,q.net,q.windowPf,q.lifetimePf,q.drawdown,q.recentNet,q.confidence,q.lastSign];
  }));
  const symbolRows=Object.entries(r.bookBySymbol).sort(([a],[b])=>a.localeCompare(b)).map(([symbol,row])=>[symbol,row.trades,n(row.net,4)]);
  const indicationRows=(r.indicationResults??[]).map(row=>[row.stage,row.indication,row.range,row.symbols,row.closes,row.wins,
    n(row.winRate*100,1)+"%",pf(row.pf,row.closes),n(row.net,4),n(row.drawdown,4)]);
  const laneRows=stages.flatMap(stage=>Object.entries(stage.indications??{}).map(([key,row])=>[
    stage.stage,...key.split("|"),row.lanes,row.everValid,row.validAtEnd,row.entriesReceived,row.closedSamples,row.costRejected,
    row.active.trades,pf(row.active.pf,row.active.trades),n(row.active.net,4),n(row.active.drawdown,4),
  ]));
  const feeRows=Object.entries(r.feeSchedule).map(([symbol,fee])=>[symbol,fee.source,n(fee.taker*100,3)+"%",n(fee.maker*100,3)+"%"]);
  const exactWindow=`${r.execution.window} closes`;
  const executionState=stages.at(-1)?.everValid===0
    ? "No Exec lane qualified, so no entry reached the final Last-25 check."
    : r.execution.selected>0
      ? `${r.execution.selected} closed executions were selected after the exact Last-25 check.`
      : "No execution was selected after the final Last-25 check.";
  return `<section class="run">
    <h2>Replay ${index+1}: ${esc(r.runLabel??r.profile)}</h2>
    ${r.runDescription?`<p>${esc(r.runDescription)}</p>`:""}
    <p class="muted">${esc(r.connection)} · ${esc(new Date(r.evaluationEnd??Date.now()).toISOString())} end · ${esc(r.interval)} candles · taker fees on entry and exit · ${esc(r.slipBps)} bp adverse slippage per side · TP cost floor ${esc(r.minTpCost)}× round-trip costs · ${r.feesEstimated.length} markets use fallback fee data</p>
    <div class="cards">${cards(r).map(([label,value])=>`<div class="card"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join("")}</div>
    <div class="warning"><strong>Result:</strong> ${r.book.trades===0?"no execution trades":"executed book net "+n(r.book.net,4)+" USDT, PF "+pf(r.book.pf,r.book.trades)}. ${esc(executionState)} Exact Last-${esc(exactWindow)} gate: ${esc(r.execution.passed)} candidates passed, ${esc(r.execution.selected)} selected; ${esc(r.execution.belowPf)} failed PF and ${esc(r.execution.insufficient)} lacked samples.</div>
    <h3>Post-Base qualification and stage results</h3>
    <p class="muted">The unqualified pre-Base candidate pool is not included in these PF values. Active closes below are positions opened only after the lane passed its stage gate; each stage has its own closed-result evidence.</p>
    ${table(["Stage","Min PF floor","Max drawdown","Min closes","PF window","Auto-PF margin","Prior N","Recalc every N"],gates)}
    ${table(stageHeader,stageRows)}
    <h3>Closed outcomes every four hours</h3>
    <p class="muted">Stage columns count only active closes during evaluation. Book columns count portfolio-selected executions after the exact Last-N gate.</p>
    ${table(blockHeader,fourHourRows)}
    <h3>TP/SL and Last-N lane details</h3>
    ${table(["Stage","TP/SL","Effective PF floor","Lanes","Ever qualified","Valid at end","Entries","Closed samples","Cost rejects","Active closes","PF","Net USDT","Peak DD"],bracketRows)}
    ${table(["Stage","Last-N lane","Lanes","Ever qualified","Valid at end","Closed samples","Active closes","PF","Net USDT"],lastRows)}
    <h3>Coordination and variant results</h3>
    ${table(["Stage","Variant","Minimum closes","Lanes","Valid at end","Active closes","PF","Net USDT","Axis entries","Block additions"],variantRows)}
    <h3>Active outcomes by indication and range</h3>
    <p class="muted">These are active closed positions in the evaluation window, after taker fees and modeled slippage; sample sizes are shown for context.</p>
    ${table(["Stage","Indication","Range","Markets","Closes","Wins","Win rate","PF","Net USDT","Peak DD"],indicationRows)}
    <h3>Lane processing and qualification by indication</h3>
    <p class="muted">Lane counts include the independent Last-N combinations. Closed samples and cost rejects are accumulated within those lanes; active closes are evaluation positions opened while their stage lane was valid.</p>
    ${table(["Stage","Indication","Range","Lanes","Ever valid","Valid at end","Entries","Closed samples","Cost rejects","Active closes","PF","Net USDT","Peak DD"],laneRows)}
    <h3>Qualification outcomes</h3>
    ${table(["Stage","Period","Passed","Insufficient samples","Nonpositive net rejects","Window PF rejects","Lifetime PF rejects","Drawdown rejects","Recent net rejects","Confidence rejects","Last-sign rejects"],failureRows)}
    <h3>Market and fee coverage</h3>
    <p>${r.symbols.length} markets processed: ${r.symbols.map(esc).join(", ")}</p>
    ${table(["Symbol","Executed trades","Net USDT"],symbolRows)}
    ${table(["Symbol","Fee source","Taker fee / side","Maker fee / side"],feeRows)}
  </section>`;
});
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CTS-H 15-market 20-day replay validation</title><style>
:root{color-scheme:light dark;font:14px/1.5 system-ui,sans-serif}body{max-width:1500px;margin:auto;padding:28px;background:#0b1220;color:#e5edf8}h1,h2,h3{line-height:1.2}h1{font-size:30px}h2{font-size:22px;border-bottom:1px solid #344155;padding-bottom:10px}h3{margin-top:30px;font-size:17px}.muted{color:#a7b6cb}.run{margin:38px 0}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:20px 0}.card{background:#121d2e;border:1px solid #30415a;border-radius:10px;padding:12px}.card span{display:block;color:#a7b6cb;font-size:12px}.card strong{display:block;font-size:19px;margin-top:3px}.warning{padding:14px;border:1px solid #9a6a2f;background:#382916;border-radius:8px;margin:16px 0}.scroll{overflow:auto;margin:14px 0}table{border-collapse:collapse;min-width:800px;width:100%;font-size:12px}th,td{text-align:right;border-bottom:1px solid #263549;padding:7px 9px;white-space:nowrap}th{position:sticky;top:0;background:#172439;color:#f4f8ff}td:nth-child(1),th:nth-child(1){text-align:left}tbody tr:nth-child(even){background:#101a29}p{overflow-wrap:anywhere}@media print{body{background:#fff;color:#111;max-width:none}.card,th,.warning{background:#fff;color:#111;border-color:#aaa}.muted{color:#444}table{font-size:9px}}
</style></head><body><h1>CTS-H 15-market, 20-day staged replay validation</h1><p class="muted">Generated ${esc(new Date().toISOString())}. Historical public-market replay; paper simulation only. A PF is shown as unavailable when there are no closed trades. PF gates evaluate closed results and do not guarantee future performance.</p>${sections.join("")}</body></html>`;
writeFileSync(values.output,html);
console.log(`Wrote ${values.output} (${html.length.toLocaleString("en-US")} characters, ${reports.length} replay report(s)).`);
