import { readFileSync } from "node:fs";
import { POSITION_RT_COST_PCT } from "../src/lib/desk/constants.ts";
import { positionNotional } from "../src/lib/desk/math.ts";
import { BOOK } from "../src/lib/desk/constants.ts";

// Diagnoses the prehistory-to-live PF drop on the six-window series. Reads committed outputs only.
// 1. Selection bias: prehistory PF of the selected cells against their live PF.
// 2. Market direction: the median market move over prehistory and live, per window.
// 3. Cost share: round-trip cost against gross loss, using the desk's cost constant and position size.
type Sel = { pre: { grossProfit: number; grossLoss: number; net: number }; replay: { grossProfit: number; grossLoss: number; net: number; samples: number } };
const dirs = ["back-240", "back-192", "back-144", "back-96", "back-48", "back-0"];
const cap = JSON.parse(readFileSync("reports/staged-2026-12/capture-1h.json", "utf8"))[0] as { end: number; books: { symbol: string; bars: { t: number; c: number }[] }[] };
const HOUR = 3_600_000;
const closeAt = (sym: string, t: number) => {
  const b = cap.books.find((x) => x.symbol === sym);
  return b?.bars.find((x) => x.t === t)?.c;
};
const pf = (gp: number, gl: number) => (gl > 1e-12 ? gp / gl : gp > 0 ? 4 : 1);
const median = (xs: number[]) => (xs.length ? xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)]! : NaN);
const notional = positionNotional(BOOK);
let totalLoss = 0;
let totalCost = 0;
let preGp = 0, preGl = 0, liveGp = 0, liveGl = 0;
console.log("window | pre PF | live PF | median move pre% | median move live% | live closes");
for (const d of dirs) {
  const h = JSON.parse(readFileSync(`reports/sim-series-2d-20/${d}/hourly.json`, "utf8"));
  const end = h.rows.length ? Date.parse(h.rows.at(-1).t + ":00Z") : 0;
  const back = Number(d.split("-")[1]);
  const liveEnd = Math.floor((cap.end - back * HOUR) / HOUR) * HOUR;
  const liveStart = liveEnd - 48 * HOUR;
  const preStart = liveStart - 48 * HOUR;
  const sel = h.diagnostics.selected as Sel[];
  let wgp = 0, wgl = 0, wpgp = 0, wpgl = 0;
  for (const s of sel) {
    wgp += s.replay.grossProfit; wgl += s.replay.grossLoss; wpgp += s.pre.grossProfit; wpgl += s.pre.grossLoss;
  }
  preGp += wpgp; preGl += wpgl; liveGp += wgp; liveGl += wgl;
  totalLoss += wgl;
  const moves = (from: number, to: number) => cap.books.map((b) => {
    const a = closeAt(b.symbol, from), z = closeAt(b.symbol, to);
    return a && z ? ((z - a) / a) * 100 : NaN;
  }).filter((x) => Number.isFinite(x));
  const pm = median(moves(preStart, liveStart));
  const lm = median(moves(liveStart, liveEnd));
  console.log(`${d} | ${pf(wpgp, wpgl).toFixed(3)} | ${pf(wgp, wgl).toFixed(3)} | ${pm.toFixed(2)} | ${lm.toFixed(2)} | ${h.summary.samples}`);
  totalCost += h.summary.samples * notional * POSITION_RT_COST_PCT;
}
console.log(`\nAll six windows: prehistory PF ${pf(preGp, preGl).toFixed(3)}, live PF ${pf(liveGp, liveGl).toFixed(3)}`);
console.log(`Estimated round-trip cost ${totalCost.toFixed(3)} USDT, gross loss ${totalLoss.toFixed(3)} USDT, cost share of gross loss ${(100 * totalCost / totalLoss).toFixed(1)}%`);
