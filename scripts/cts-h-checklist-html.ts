import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

// Renders docs/positive-pf-checklist.md and live numbers (diff vs main, forward ledger) as one HTML page.
const md = readFileSync("docs/positive-pf-checklist.md", "utf8").split("\n");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`(.+?)`/g, "<code>$1</code>");
const stat = execFileSync("git", ["diff", "--shortstat", "origin/main", "HEAD"], { encoding: "utf8" }).trim();
const commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
// A config's rule judges only the periods that end after the commit that adds its success-rule file (its own count).
type Row = { periodEnd: number; net: number; closes: number; grossProfit: number; grossLoss: number; markets: number };
const ruleCommit = (file: string) => Date.parse(execFileSync("git", ["log", "-1", "--format=%cI", "--", file], { encoding: "utf8" }).trim());
function judgedStats(ledgerPath: string, ruleFile: string) {
  const rows: Row[] = existsSync(ledgerPath)
    ? readFileSync(ledgerPath, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l) as Row)
    : [];
  const cut = ruleCommit(ruleFile);
  const judged = rows.filter((r) => r.periodEnd > cut);
  const gp = judged.reduce((a, r) => a + r.grossProfit, 0), gl = judged.reduce((a, r) => a + r.grossLoss, 0);
  return {
    rows: rows.length,
    partial: rows.filter((r) => r.markets < 60).length,
    judged: judged.length,
    closes: judged.reduce((a, r) => a + r.closes, 0),
    net: judged.reduce((a, r) => a + r.net, 0),
    pf: gl > 0 ? gp / gl : 0,
  };
}
const frozen = judgedStats("reports/forward-axis/ledger.jsonl", "reports/forward-axis/success-rule.json");
const kn = judgedStats("reports/forward-kn-port/ledger.jsonl", "reports/forward-kn-port/success-rule.json");

let body = "";
let inList = false;
for (const line of md) {
  if (line.startsWith("# ")) { body += `<h1>${esc(line.slice(2))}</h1>`; continue; }
  if (line.startsWith("## ")) { if (inList) { body += "</ul>"; inList = false; } body += `<h2>${esc(line.slice(3))}</h2>`; continue; }
  const m = /^- \[( |x)\] (.*)$/.exec(line);
  if (m) {
    if (!inList) { body += "<ul class=\"checks\">"; inList = true; }
    body += `<li class="${m[1] === "x" ? "done" : "open"}"><span class="box">${m[1] === "x" ? "✔" : "✘"}</span>${esc(m[2])}</li>`;
    continue;
  }
  if (/^\d+\. /.test(line)) { if (!inList) { body += "<ol>"; inList = true; } body += `<li>${esc(line.replace(/^\d+\. /, ""))}</li>`; continue; }
  if (/^- /.test(line)) { if (!inList) { body += "<ul>"; inList = true; } body += `<li>${esc(line.slice(2))}</li>`; continue; }
  if (line.trim() === "") { if (inList) { body += "</ul>"; inList = false; } continue; }
  body += `<p>${esc(line)}</p>`;
}
if (inList) body += "</ul>";

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CTS-H positive PF checklist</title>
<style>
:root{--bg:#fff;--fg:#1d1d1f;--mut:#6e6e73;--good:#117a3d;--bad:#b3261e;--line:#d2d2d7;--card:#f5f5f7}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--bg:#111;--fg:#f2f2f2;--mut:#9a9aa0;--good:#4cd38a;--bad:#ff7b72;--line:#333;--card:#1c1c1e}}
:root[data-theme="dark"]{--bg:#111;--fg:#f2f2f2;--mut:#9a9aa0;--good:#4cd38a;--bad:#ff7b72;--line:#333;--card:#1c1c1e}
body{background:var(--bg);color:var(--fg);font:15px/1.55 system-ui,sans-serif;margin:0;padding:16px}
main{max-width:960px;margin:0 auto} h1{font-size:22px} h2{font-size:17px;margin-top:26px}
code{background:var(--card);padding:1px 4px;border-radius:4px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin:12px 0}
.card{background:var(--card);border-radius:8px;padding:10px} .card b{display:block;font-size:18px} .card span{color:var(--mut);font-size:12px}
ul.checks{list-style:none;padding-left:0} ul.checks li{padding:4px 0}
.box{display:inline-block;width:20px;font-weight:700} li.done .box{color:var(--good)} li.open .box{color:var(--bad)}
li.open{color:var(--fg)} li.done{color:var(--fg)}
.note{color:var(--mut);font-size:13px}
</style></head>
<body><main>
${body}
<h2>Live numbers</h2>
<div class="cards">
  <div class="card"><b>${esc(stat || "none")}</b><span>diff vs main (HEAD ${commit})</span></div>
  <div class="card"><b>${frozen.judged}</b><span>frozen config: periods judged by its rule (need 84)</span></div>
  <div class="card"><b>${frozen.pf.toFixed(3)}</b><span>frozen PF over judged periods (need ≥ 1.10)</span></div>
  <div class="card"><b>${frozen.net.toFixed(3)}</b><span>frozen net over judged periods, USDT</span></div>
  <div class="card"><b>${frozen.rows}</b><span>frozen ledger rows, incl. backfill (${frozen.partial} partial)</span></div>
  <div class="card"><b>${kn.judged}</b><span>kn-port config: periods judged by its rule (need 84)</span></div>
  <div class="card"><b>${kn.pf.toFixed(3)}</b><span>kn-port PF over judged periods (need ≥ 1.10)</span></div>
  <div class="card"><b>${kn.net.toFixed(3)}</b><span>kn-port net over judged periods, USDT</span></div>
</div>
<p class="note">Forward numbers are paper trades. Each config has its own rule and count: reports/forward-axis/success-rule.json (frozen) and reports/forward-kn-port/success-rule.json (kn-port). Rows that end before a rule's commit are not judged. The checklist markdown is docs/positive-pf-checklist.md.</p>
</main></body></html>
`;
mkdirSync("reports/checklist", { recursive: true });
writeFileSync("reports/checklist/report.html", html);
console.log("wrote reports/checklist/report.html", stat);
