import { readFileSync, writeFileSync } from "node:fs";

// Renders the staged study as one self-contained HTML page. Reads only committed report files; nothing is fetched.
// Pass rule (fixed before reading): PF at least 1.10 and positive net on every window, research and test.
const study = JSON.parse(readFileSync("reports/staged-2026-12/staged-study.json", "utf8")) as {
  variant: string; window: string; role: string; pf: number; net: number; closes: number; drawdown: number; cells: number;
}[];
const FLOOR = 1.1;
const variants = [...new Set(study.map((r) => r.variant))];
const windows = [...new Set(study.map((r) => r.window))];

const pfClass = (pf: number) => (pf >= FLOOR ? "good" : pf >= 1 ? "warn" : "bad");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const verdict = (variant: string) => {
  const rows = study.filter((r) => r.variant === variant);
  const pass = rows.every((r) => r.pf >= FLOOR && r.net > 0);
  const min = Math.min(...rows.map((r) => r.pf));
  return { pass, min };
};

const body = variants
  .map((v) => {
    const cells = windows
      .map((w) => {
        const r = study.find((x) => x.variant === v && x.window === w)!;
        return `<td class="${pfClass(r.pf)}">${r.pf.toFixed(3)}<br><small>net ${r.net.toFixed(2)} · ${r.closes} closes</small></td>`;
      })
      .join("");
    const { pass, min } = verdict(v);
    return `<tr><th>${esc(v)}</th>${cells}<td class="${pass ? "good" : "bad"}">${pass ? "PASS" : "FAIL"}<br><small>min PF ${min.toFixed(3)}</small></td></tr>`;
  })
  .join("\n");

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CTS-H staged study</title>
<style>
:root{--bg:#fff;--fg:#1d1d1f;--mut:#6e6e73;--good:#117a3d;--warn:#8a6100;--bad:#b3261e;--line:#d2d2d7}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--bg:#111;--fg:#f2f2f2;--mut:#9a9aa0;--good:#4cd38a;--warn:#f0c060;--bad:#ff7b72;--line:#333}}
:root[data-theme="dark"]{--bg:#111;--fg:#f2f2f2;--mut:#9a9aa0;--good:#4cd38a;--warn:#f0c060;--bad:#ff7b72;--line:#333}
body{background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,sans-serif;margin:0;padding:16px}
main{max-width:1100px;margin:0 auto}
h1{font-size:22px} h2{font-size:17px;margin-top:28px}
p,li{color:var(--fg)} .mut{color:var(--mut)}
table{border-collapse:collapse;width:100%;overflow-x:auto;display:block}
th,td{border:1px solid var(--line);padding:6px 8px;text-align:right;vertical-align:top}
th:first-child{text-align:left} td small{color:var(--mut)}
.good{color:var(--good);font-weight:600} .warn{color:var(--warn);font-weight:600} .bad{color:var(--bad);font-weight:600}
</style></head>
<body><main>
<h1>CTS-H staged study, 36 markets, hourly</h1>
<p class="mut">Public BingX candles to 2026-12-03 11:00 UTC. Windows: research R1–R4 (240 h each, 72 h prehistory) and TEST (the latest 240 h). Pass rule, fixed before the run: PF at least ${FLOOR} and positive net on every window.</p>

<h2>Result per variant</h2>
<table>
<tr><th>Variant</th>${windows.map((w) => `<th>${w}</th>`).join("")}<th>Verdict</th></tr>
${body}
</table>
<p class="mut">Cells: coordinated reference uses all 36 markets; staged variants use the cells named in the study. PF colour: green at or above ${FLOOR}, amber 1.00 to ${FLOOR}, red below 1.00.</p>

<h2>Two-day sim, 20 markets</h2>
<p>Coordinated profile, 48 hours ending 2026-12-03 10:00 UTC, with 72 hours prehistory. <b>Zero closes.</b> No configuration qualified in this window, so the sim produced no trades, no hourly rows and no PF. Capture took 24 s; replay 0.0 s because no work was done.</p>

<h2>Gate audit</h2>
<p>Every base and main lane (PF, count, net, cost ratio, required floor, pass or veto) is recomputed with plain loops on seeded random closes. It matches the engine. This checks the arithmetic of the gate. It says nothing about whether any strategy is profitable.</p>

<h2>What this means</h2>
<ul>
<li>No variant passes. Research windows are below PF 1.00 for the coordinated reference and most staged variants.</li>
<li>The coordinated reference reads PF 1.09 on TEST, but that is one window after a search that was already negative on four research windows.</li>
<li>Nothing here supports live trading. The x01 key has not been rotated, and no configuration has passed fresh evaluation.</li>
</ul>
</main></body></html>
`;
writeFileSync("reports/staged-2026-12/report.html", html);
console.log("wrote reports/staged-2026-12/report.html", study.length, "rows");
