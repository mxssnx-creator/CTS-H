import { readFileSync, writeFileSync } from "node:fs";

// Breaks the six-window sim series into indications, ranges, coordinations and configs. Reads committed sim output only.
type Sel = { name: string; symbol: string; indication: string; range: string; requiredPf: number;
  pre: { net: number; grossProfit: number; grossLoss: number; samples: number };
  replay: { net: number; grossProfit: number; grossLoss: number; samples: number; wins: number } };
const dirs = ["back-0", "back-48", "back-96", "back-144", "back-192", "back-240"];
const rows: (Sel & { window: string; coordination: string; config: string })[] = [];
for (const d of dirs) {
  const h = JSON.parse(readFileSync(`reports/sim-series-2d-20/${d}/hourly.json`, "utf8"));
  for (const s of h.diagnostics.selected as Sel[]) {
    const parts = s.name.split(" ");
    rows.push({ ...s, window: d, coordination: parts[parts.length - 1]!, config: parts.slice(2, -1).join(" ") || "" });
  }
}
const pf = (gp: number, gl: number) => (gl > 1e-12 ? gp / gl : gp > 0 ? 4 : 1);
type Agg = { n: number; closes: number; wins: number; net: number; gp: number; gl: number; preNet: number; preGp: number; preGl: number };
function group(key: (r: (typeof rows)[number]) => string) {
  const m = new Map<string, Agg>();
  for (const r of rows) {
    const k = key(r);
    const a = m.get(k) ?? { n: 0, closes: 0, wins: 0, net: 0, gp: 0, gl: 0, preNet: 0, preGp: 0, preGl: 0 };
    a.n++; a.closes += r.replay.samples; a.wins += r.replay.wins; a.net += r.replay.net; a.gp += r.replay.grossProfit; a.gl += r.replay.grossLoss;
    a.preNet += r.pre.net; a.preGp += r.pre.grossProfit; a.preGl += r.pre.grossLoss;
    m.set(k, a);
  }
  return [...m.entries()].sort((x, y) => y[1].n - x[1].n);
}
const table = (title: string, entries: [string, Agg][]) => [
  `## ${title}`, "",
  "| Group | Selections | Live closes | Live wins | Live net | Live PF | Prehistory net | Prehistory PF |",
  "|---|---|---|---|---|---|---|---|",
  ...entries.map(([k, a]) => `| ${k} | ${a.n} | ${a.closes} | ${a.wins} | ${a.net.toFixed(3)} | ${pf(a.gp, a.gl).toFixed(3)} | ${a.preNet.toFixed(3)} | ${pf(a.preGp, a.preGl).toFixed(3)} |`),
  "",
];
const lines = [
  "# Six-window sim series: breakdown by indication, range, coordination and config", "",
  `Selections across ${dirs.length} windows of 48 h each, 20 markets, coordinated profile. Live = the 48 h trade window; prehistory = the 48 h selection window. Each selection is one market.`, "",
  ...table("By indication", group((r) => r.indication)),
  ...table("By range", group((r) => r.range)),
  ...table("By indication and range", group((r) => `${r.indication} / ${r.range}`)),
  ...table("By coordination", group((r) => r.coordination)),
  ...table("By window", group((r) => r.window)),
  ...table("By selected config (one row per market and window)", group((r) => r.name)),
];
writeFileSync("reports/sim-series-2d-20/breakdown.md", lines.join("\n"));
console.log(lines.join("\n"));
