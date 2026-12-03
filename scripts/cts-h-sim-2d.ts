import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { REPLAY_SYMBOLS } from "../src/lib/desk/constants.ts";
import { defaultForInterval, normalizeStrategies } from "../src/lib/desk/strategies.ts";
import { REPLAY_WARMUP_BARS } from "../src/lib/desk/process.ts";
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

const settings = normalizeStrategies({ ...defaultForInterval("1h"), axis: true, block: true, dca: true, relate: true });
const symbols = REPLAY_SYMBOLS.slice(0, SYMBOLS);
// The replay needs exactly WARMUP + prehistory + trade bars inside its window, so the capture must hold at least that many.
const history = REPLAY_WARMUP_BARS + PREHOURS + HOURS + 12;

const t0 = performance.now();
// SIM_BACK_HOURS moves the window back in time, in whole hours, so a series of windows can be run with one config.
const BACK = Number(process.env.SIM_BACK_HOURS ?? 0);
const HOUR = 3_600_000;
const endOverride = BACK > 0 ? Math.floor((Date.now() - 3_000) / HOUR) * HOUR - BACK * HOUR : undefined;
const capture = await captureReplay(CONNECTION, symbols, endOverride, history, "1h");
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
