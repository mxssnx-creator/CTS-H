import { readFileSync, writeFileSync } from "node:fs";

// Renders a sim output folder (hourly.json, orders.json) as one self-contained HTML page. Reads committed files only.
const dir = process.argv[2] ?? "reports/sim-3d-30";
const hourly = JSON.parse(readFileSync(`${dir}/hourly.json`, "utf8")) as {
  summary: { samples: number; wins: number; net: number; pf: number; drawdown: number; grossProfit: number; grossLoss: number; openPnl: number; equity: number };
  diagnostics: {
    selected: { name: string; symbol: string; indication: string; range: string; requiredPf: number }[];
    coverage: { indication: string; range: string; configs: number; excluded: number; withCloses: number; reachedSamples: number; passed: number; selected: number; bestPf: number; signalsPre: number; signalsReplay: number }[];
    evaluatedConfigs: number; rejectedPf: number; symbols: number;
  };
  captureMs: number;
  replayMs: number;
  rows: { t: string; closes: number; wins: number; losses: number; realized: number; mtm: number; equity: number; pf: number; cum: number }[];
};
type Order = { symbol: string; name: string; indication: string; range: string; coordination: string; tpAtr: number; slOfTp: number; t: string; side: string; entry: number; exit: number; pnl: number; cost: number; reason: "tp" | "sl" | "time" | "end"; hold: number; blockCount?: number; gated?: boolean };
const orders = JSON.parse(readFileSync(`${dir}/orders.json`, "utf8")) as Order[];

const esc = (s: string | number) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const f = (n: number, d = 3) => (Number.isFinite(n) ? n.toFixed(d) : "–");
const agg = (rows: Order[]) => {
  let gp = 0, gl = 0, net = 0, wins = 0;
  for (const r of rows) {
    net += r.pnl;
    if (r.pnl > 0) { gp += r.pnl; wins++; } else gl += -r.pnl;
  }
  return { n: rows.length, wins, net, pf: gl > 1e-12 ? gp / gl : gp > 0 ? 4 : 1, winRate: rows.length ? wins / rows.length : 0 };
};
const cls = (pf: number) => (pf >= 1.1 ? "good" : pf >= 1 ? "warn" : "bad");
const table = (headers: string[], body: string[][], pfCol = -1) =>
  `<table><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr>${body
    .map((cells) => `<tr>${cells.map((c, j) => `<td${j === pfCol ? ` class="${cls(Number(c))}"` : ""}>${c}</td>`).join("")}</tr>`)
    .join("")}</table>`;
const groupRows = (key: (o: Order) => string) => {
  const m = new Map<string, Order[]>();
  for (const o of orders) m.set(key(o), [...(m.get(key(o)) ?? []), o]);
  return [...m.entries()].map(([k, rows]) => ({ key: k, ...agg(rows), rows }));
};
const groupTable = (title: string, groups: ReturnType<typeof groupRows>, label: string) =>
  `<h2>${esc(title)}</h2>` +
  table(
    [label, "Orders", "Wins", "Win rate", "Net (USDT)", "PF"],
    groups.sort((a, b) => b.n - a.n).map((g) => [esc(g.key), String(g.n), String(g.wins), `${(g.winRate * 100).toFixed(0)}%`, f(g.net), f(g.pf)]),
    5,
  );

const s = hourly.summary;
const symbols = groupRows((o) => o.symbol).sort((a, b) => b.net - a.net);
const winners = symbols.filter((g) => g.net > 0);
const losers = symbols.filter((g) => g.net <= 0).reverse();
const exitCounts = (["tp", "sl", "time", "end"] as const).map((r) => [r, orders.filter((o) => o.reason === r).length]);
const sideCounts = ["long", "short"].map((side) => orders.filter((o) => o.side === side).length);

const windowStart = hourly.rows[0]?.t ?? "";
const windowEnd = hourly.rows.at(-1)?.t ?? "";
const body = `
<h1>CTS-H trade sim: ${hourly.diagnostics.symbols} markets, ${hourly.rows.length} hours</h1>
<p class="mut">Coordinated profile (Axis, Block, DCA, Relate), 1-hour candles. Trade window ${esc(windowStart)} to ${esc(windowEnd)} UTC. Prehistory selects the configs; the trade window is scored. Public market data only.</p>

<h2>Summary</h2>
<div class="cards">
  <div class="card"><b>${s.samples}</b><span>closes</span></div>
  <div class="card"><b>${s.wins}</b><span>wins (${s.samples ? ((100 * s.wins) / s.samples).toFixed(0) : 0}%)</span></div>
  <div class="card ${s.net >= 0 ? "good" : "bad"}"><b>${f(s.net)}</b><span>net USDT</span></div>
  <div class="card ${cls(s.pf)}"><b>${f(s.pf)}</b><span>profit factor</span></div>
  <div class="card"><b>${f(s.drawdown)}</b><span>max drawdown</span></div>
  <div class="card"><b>${f(s.grossProfit)} / ${f(s.grossLoss)}</b><span>gross profit / loss</span></div>
  <div class="card"><b>${f(s.equity)}</b><span>equity at end</span></div>
  <div class="card"><b>${hourly.diagnostics.selected.length}</b><span>selected configs</span></div>
</div>
<p class="mut">Capture ${(hourly.captureMs / 1000).toFixed(1)} s, replay ${(hourly.replayMs / 1000).toFixed(1)} s. Configs evaluated ${hourly.diagnostics.evaluatedConfigs}, rejected on PF ${hourly.diagnostics.rejectedPf}.</p>

<h2>Stages: selection funnel per indication and range</h2>
<p class="mut">Configs are tested on prehistory, through the gate stages in turn: configs, markets with closes, reached minimum samples, passed PF, selected.</p>
${table(
  ["Indication", "Range", "Configs", "Excluded", "With closes", "Reached samples", "Passed PF", "Selected", "Best PF", "Signals pre", "Signals live"],
  hourly.diagnostics.coverage.map((c) => [esc(c.indication), esc(c.range), String(c.configs), String(c.excluded), String(c.withCloses), String(c.reachedSamples), String(c.passed), String(c.selected), f(c.bestPf), String(c.signalsPre), String(c.signalsReplay)]),
)}

<h2>Selected configs (one per market)</h2>
${table(
  ["Market", "Indication", "Range", "Config", "Required PF"],
  hourly.diagnostics.selected.map((x) => [esc(x.symbol), esc(x.indication), esc(x.range), esc(x.name), f(x.requiredPf)]),
)}

${groupTable("Results by indication", groupRows((o) => o.indication), "Indication")}
${groupTable("Results by range", groupRows((o) => o.range), "Range")}
${groupTable("Results by coordination", groupRows((o) => o.coordination), "Coordination")}
${groupTable("Results by take-profit step (tp ATR multiple)", groupRows((o) => `tp ${o.tpAtr.toFixed(2)}`), "Take-profit")}
${groupTable("Results by stop step (stop as fraction of target)", groupRows((o) => `sl ${o.slOfTp.toFixed(2)}`), "Stop")}
${groupTable("Results by exit type", groupRows((o) => o.reason), "Exit")}
${groupTable("Results by side", groupRows((o) => o.side), "Side")}
${groupTable("Results by Axis gate (executed through the gate or not)", groupRows((o) => (o.gated ? "gated" : "ungated")), "Axis gate")}
${groupTable("Results by Block count", groupRows((o) => `count ${o.blockCount ?? 0}`), "Block count")}

<h2>Orders by exit type</h2>
${table(["Exit", "Count"], exitCounts.map(([r, n]) => [esc(r), String(n)]))}
<p class="mut">Long ${sideCounts[0]} orders, short ${sideCounts[1]} orders. Orders are the executed legs of this variant's coordinated replay over the trade window: the same trades that make up the net above (the audit line in sim.md checks that they sum to it).</p>

<h2>Winning symbols</h2>
${table(["Symbol", "Orders", "Wins", "Net (USDT)", "PF"], winners.map((g) => [esc(g.key), String(g.n), String(g.wins), f(g.net), f(g.pf)]), 4)}
<h2>Losing symbols</h2>
${table(["Symbol", "Orders", "Wins", "Net (USDT)", "PF"], losers.map((g) => [esc(g.key), String(g.n), String(g.wins), f(g.net), f(g.pf)]), 4)}

<h2>Orders</h2>
${table(
  ["Time (UTC)", "Symbol", "Side", "Config", "Entry", "Exit", "Exit type", "Hold (bars)", "PnL", "Cost"],
  orders.map((o) => [esc(o.t), esc(o.symbol), esc(o.side), esc(o.name), f(o.entry, 4), f(o.exit, 4), esc(o.reason), String(o.hold), f(o.pnl, 4), f(o.cost, 4)]),
)}

<h2>Hourly</h2>
${table(
  ["Hour (UTC)", "Closes", "Wins", "Losses", "Realized", "Open MTM", "Equity", "PF", "Cum realized"],
  hourly.rows.map((r) => [esc(r.t), String(r.closes), String(r.wins), String(r.losses), f(r.realized, 4), f(r.mtm, 4), f(r.equity, 4), f(r.pf), f(r.cum, 4)]),
)}
`;

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CTS-H trade sim report</title>
<style>
:root{--bg:#fff;--fg:#1d1d1f;--mut:#6e6e73;--good:#117a3d;--warn:#8a6100;--bad:#b3261e;--line:#d2d2d7;--card:#f5f5f7}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--bg:#111;--fg:#f2f2f2;--mut:#9a9aa0;--good:#4cd38a;--warn:#f0c060;--bad:#ff7b72;--line:#333;--card:#1c1c1e}}
:root[data-theme="dark"]{--bg:#111;--fg:#f2f2f2;--mut:#9a9aa0;--good:#4cd38a;--warn:#f0c060;--bad:#ff7b72;--line:#333;--card:#1c1c1e}
body{background:var(--bg);color:var(--fg);font:14px/1.5 system-ui,sans-serif;margin:0;padding:16px}
main{max-width:1200px;margin:0 auto}
h1{font-size:21px} h2{font-size:16px;margin-top:26px}
.mut{color:var(--mut)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
.card{background:var(--card);border-radius:8px;padding:10px}
.card b{display:block;font-size:18px} .card span{color:var(--mut);font-size:12px}
.wrap{overflow-x:auto}
table{border-collapse:collapse;width:100%;display:block;overflow-x:auto}
th,td{border:1px solid var(--line);padding:5px 7px;text-align:right;white-space:nowrap}
th:first-child,td:first-child{text-align:left}
.good{color:var(--good);font-weight:600} .warn{color:var(--warn);font-weight:600} .bad{color:var(--bad);font-weight:600}
</style></head>
<body><main>${body}</main></body></html>
`;
writeFileSync(`${dir}/report.html`, html);
console.log(`wrote ${dir}/report.html`);
