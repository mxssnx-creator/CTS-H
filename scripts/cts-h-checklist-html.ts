import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

// Renders docs/positive-pf-checklist.md and live numbers (diff vs main, forward ledger) as one HTML page.
const md = readFileSync("docs/positive-pf-checklist.md", "utf8").split("\n");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`(.+?)`/g, "<code>$1</code>");
const stat = execFileSync("git", ["diff", "--shortstat", "origin/main", "HEAD"], { encoding: "utf8" }).trim();
const commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
const ledger = readFileSync("reports/forward-axis/ledger.jsonl", "utf8").trim().split("\n").map((l) => JSON.parse(l) as { periodEnd: number; net: number; closes: number; grossProfit: number; grossLoss: number });
const post = ledger.filter((r) => r.periodEnd > Date.parse("2026-11-28T12:00:00Z"));
const gp = post.reduce((a, r) => a + r.grossProfit, 0), gl = post.reduce((a, r) => a + r.grossLoss, 0);
const net = post.reduce((a, r) => a + r.net, 0), closes = post.reduce((a, r) => a + r.closes, 0);
const pf = gl > 0 ? gp / gl : 0;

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
  <div class="card"><b>${post.length}</b><span>forward periods since restart (need 84)</span></div>
  <div class="card"><b>${closes}</b><span>forward closes</span></div>
  <div class="card"><b>${net.toFixed(3)}</b><span>forward net, USDT</span></div>
  <div class="card"><b>${pf.toFixed(3)}</b><span>forward PF (need ≥ 1.10)</span></div>
</div>
<p class="note">Forward numbers are paper trades of the frozen config. The success rule is in reports/forward-axis/success-rule.json. The checklist markdown is docs/positive-pf-checklist.md.</p>
</main></body></html>
`;
mkdirSync("reports/checklist", { recursive: true });
writeFileSync("reports/checklist/report.html", html);
console.log("wrote reports/checklist/report.html", stat);
