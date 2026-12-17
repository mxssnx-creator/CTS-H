import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { REPLAY_SYMBOLS } from "../src/lib/desk/constants.ts";
import { defaultForInterval, normalizeStrategies } from "../src/lib/desk/strategies.ts";
import { REPLAY_WARMUP_BARS, traceTrades } from "../src/lib/desk/process.ts";
import { BOOK } from "../src/lib/desk/constants.ts";
import { positionNotional, positionRtCost } from "../src/lib/desk/math.ts";
import { captureReplay, runReplay } from "./cts-h-replay.ts";

// Two-day trade simulation on the first 20 markets, with the same coordinated Axis/Block/DCA/Relate settings as the
// x01 forward runner, on 1-hour candles. Public market data only: no account keys are read.
//
//   bun/node: node --experimental-strip-types scripts/cts-h-sim-2d.ts [outDir]

const SYMBOLS = Number(process.env.SIM_SYMBOLS ?? 20);
const HOURS = Number(process.env.SIM_HOURS ?? 48);
const PREHOURS = Number(process.env.SIM_PREHOURS ?? 48);
const SLIP_BPS = 1;
const CONNECTION = "bingx-public" as const;
const outDir = process.argv[2] ?? "reports/sim-2d-20";

// Named variants of the same coordinated profile. "frozen" is the forward configuration, byte for byte.
// "count" replaces the Block scale-in with CTS-K-N's Block counts (up to 6 counts, judged on each count's own record).
// K-N defaults only, none tuned here: Axis gate prev 12 / last 4 / cont 1 / pause 4; Block recovery ratio 0.2, 3 steps,
// stack 3, additive. Each variant changes one gate, except "kn", which runs both.
const VARIANTS: Record<string, Parameters<typeof normalizeStrategies>[0]> = {
  frozen: {},
  count: { blockModel: "count", blockLevels: 6 },
  axisGate: { axisModel: "gate", block: false },
  blockRecovery: { axis: false, blockModel: "recovery", blockLevels: 3, blockRatio: 0.2, blockSteps: 3 },
  hold: { holdAuto: true, holdSamples: Number(process.env.SIM_HOLD_SAMPLES ?? 6) },
  kn: { axisModel: "gate", blockModel: "recovery", blockLevels: 3, blockRatio: 0.2, blockSteps: 3 },
};
const variant = process.env.SIM_VARIANT ?? "frozen";
if (!(variant in VARIANTS)) throw new Error(`Unknown SIM_VARIANT ${variant}`);
const settings = normalizeStrategies({ ...defaultForInterval("1h"), axis: true, block: true, dca: true, relate: true, ...VARIANTS[variant] });
const symbols = REPLAY_SYMBOLS.slice(0, SYMBOLS);
// The replay needs exactly WARMUP + prehistory + trade bars inside its window, so the capture must hold at least that many.
const history = REPLAY_WARMUP_BARS + PREHOURS + HOURS + 12;

const t0 = performance.now();
// SIM_BACK_HOURS moves the window back in time, in whole hours, so a series of windows can be run with one config.
const BACK = Number(process.env.SIM_BACK_HOURS ?? 0);
const HOUR = 3_600_000;
const endOverride = BACK > 0 ? Math.floor((Date.now() - 3_000) / HOUR) * HOUR - BACK * HOUR : undefined;
// SIM_CAPTURE caches the candles, so two variants can be compared on exactly the same window.
const cachePath = process.env.SIM_CAPTURE;
const capture = cachePath && existsSync(cachePath)
  ? JSON.parse(readFileSync(cachePath, "utf8"))
  : await captureReplay(CONNECTION, symbols, endOverride, history, "1h");
if (cachePath && !existsSync(cachePath)) writeFileSync(cachePath, JSON.stringify(capture));
const captureMs = performance.now() - t0;

const t1 = performance.now();
const run = runReplay(capture, HOURS, SLIP_BPS, "coordinated", settings, { preHours: PREHOURS, selectedOnly: true });
const replayMs = performance.now() - t1;

const replay = run.variants[0]!.replay;
const hours = run.report.bookLive;
const cols = ["hour (UTC)", "closes", "wins", "losses", "realized", "open mtm", "equity", "PF", "cum realized"];
let cum = 0;
const rows = hours.map((h) => {
  cum += h.realized;
  return {
    t: new Date(h.t).toISOString().slice(0, 16).replace("T", " "),
    closes: h.trades,
    wins: h.wins,
    losses: h.losses,
    realized: h.realized,
    mtm: h.mtm,
    equity: h.realized + h.mtm,
    pf: h.pf,
    cum,
  };
});

// Orders: each selected config replayed on its own market over the trade window, with the trade legs as the engine
// books them for that config alone. The coordinated gate and sizing are not applied here, so these are the orders
// of each config, not the coordinated run's exact fills. PnL is scaled from the trace size to the sim's position size.
const scale = positionNotional(BOOK) / positionNotional(10_000);
const tradeStart = capture.end - HOURS * HOUR;
const standalone = (run.report.selected as { name: string; symbol: string; indication: string; range: string }[]).flatMap((item) => {
  const book = capture.books.find((b) => b.symbol === item.symbol);
  const m = /tp([\d.]+)_sl([\d.]+) (\w+)$/.exec(item.name);
  if (!book || !m) return [];
  const legs = traceTrades(book.bars, item.indication as never, Number(m[1]), Number(m[2]), m[3] as never, "1h");
  return legs
    .filter((leg) => leg.t >= tradeStart && leg.t < capture.end)
    .map((leg) => ({
      symbol: item.symbol,
      name: item.name,
      indication: item.indication,
      range: item.range,
      coordination: m[3],
      tpAtr: Number(m[1]),
      slOfTp: Number(m[2]),
      t: new Date(leg.t).toISOString().slice(0, 16).replace("T", " "),
      side: leg.side === 1 ? "long" : "short",
      entry: leg.entry,
      exit: leg.exit,
      pnl: leg.pnl * scale,
      cost: leg.cost * scale,
      reason: leg.reason,
      hold: leg.hold,
    }));
});
// The variant's own orders: the closed legs of its coordinated replay, with the gates and counts it ran. These are the
// trades behind `net` below. The standalone traces above are kept in orders-standalone.json for reference only.
const iso = (t: number) => new Date(t).toISOString().slice(0, 16).replace("T", " ");
const legs = run.report.legs ?? [];
const orders = legs.map((leg) => ({
  symbol: leg.symbol,
  name: `${leg.indication} ${leg.range} tp${leg.tpAtr} sl${leg.slOfTp} ${leg.coordination}`,
  indication: leg.indication,
  range: leg.range,
  coordination: leg.coordination,
  tpAtr: leg.tpAtr,
  slOfTp: leg.slOfTp,
  t: iso(leg.openT),
  side: leg.side === 1 ? "long" : "short",
  entry: leg.entry,
  exit: leg.exit,
  pnl: leg.pnl,
  cost: positionRtCost(leg.entry, leg.exit, leg.qty, leg.cost),
  reason: leg.reason,
  hold: Math.round((leg.closeT - leg.openT) / HOUR),
  blockCount: leg.blockCount,
  gated: leg.gated,
}));
if (!orders.length) console.warn("No legs recorded: check that the variant has Axis or Block on.");
// Audit: the legs are the trades behind the replay's net, so their pnl must sum to it. A mismatch means the order file
// and the summary disagree, and the run should not be read.
const legNet = orders.reduce((sum, order) => sum + order.pnl, 0);
const variantNet = replay.net;
const auditOk = Math.abs(legNet - variantNet) <= 1e-6 * Math.max(1, Math.abs(variantNet));
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "orders.json"), JSON.stringify(orders, null, 1));
writeFileSync(join(outDir, "orders-standalone.json"), JSON.stringify(standalone, null, 1));

const f = (n: number, d = 4) => n.toFixed(d);
const rep = run.report as unknown as Record<string, unknown>;
const diagnostics = {
  ready: rep.ready,
  symbols: rep.symbols,
  evaluatedConfigs: rep.evaluatedConfigs,
  disabledConfigs: rep.disabledConfigs,
  rejectedPf: rep.rejectedPf,
  selected: rep.selected,
  prePf: rep.prePf,
  samplesPre: rep.samplesPre,
  samplesLive: rep.samplesLive,
  bookNetPre: rep.bookNetPre,
  bookNetLive: rep.bookNetLive,
  unavailable: rep.unavailable,
  coverage: rep.coverage,
};
const lines = [
  `# Two-day trade sim, ${SYMBOLS} markets, 1h candles`,
  "",
  `Window: ${HOURS} hours ending ${new Date(capture.end).toISOString()}, with ${PREHOURS} hours of prehistory for selection.`,
  `Profile: coordinated (Axis, Block, DCA, Relate). Slippage ${SLIP_BPS} bps. Markets with data: ${capture.books.filter((b) => !b.error && b.bars.length > 0).length}.`,
  "",
  "## Summary",
  "",
  `- Closes: ${replay.samples} (wins ${replay.wins})`,
  `- Net (closed, after cost): ${f(replay.net)} USDT`,
  `- Audit: ${orders.length} legs, pnl sum ${f(legNet)} USDT vs net ${f(variantNet)} USDT, ${auditOk ? "match" : "MISMATCH"}`,
  `- Prehistory: ${PREHOURS} hours, trade sim: ${HOURS} hours, ${SYMBOLS} markets`,
  `- Gross profit / gross loss: ${f(replay.grossProfit)} / ${f(replay.grossLoss)}`,
  `- PF: ${f(replay.pf, 3)}`,
  `- Equity at end (net + open marks): ${f(replay.equity)} USDT, open marks ${f(replay.openPnl)}`,
  `- Drawdown: ${f(replay.drawdown)} USDT`,
  `- Hourly green share: ${replay.green} of the active hours`,
  "",
  "## Selection diagnostics",
  "",
  "```json",
  JSON.stringify(diagnostics, null, 1),
  "```",
  "",
  "## Performance",
  "",
  `- Capture (public candles, ${SYMBOLS} markets): ${(captureMs / 1000).toFixed(1)} s`,
  `- Replay (selection plus simulation): ${(replayMs / 1000).toFixed(1)} s`,
  "",
  "## Hourly",
  "",
  `| ${cols.join(" | ")} |`,
  `| ${cols.map(() => "---").join(" | ")} |`,
  ...rows.map(
    (r) =>
      `| ${r.t} | ${r.closes} | ${r.wins} | ${r.losses} | ${f(r.realized)} | ${f(r.mtm)} | ${f(r.equity)} | ${f(r.pf, 3)} | ${f(r.cum)} |`,
  ),
  "",
];

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "sim.md"), lines.join("\n"));
writeFileSync(join(outDir, "hourly.json"), JSON.stringify({ summary: replay, diagnostics, captureMs, replayMs, rows }, null, 1));
console.log(lines.join("\n"));
