import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { EXTRA_SYMBOLS, REPLAY_SYMBOLS as BASE_SYMBOLS } from "../src/lib/desk/constants.ts";
import { HOUR_MS } from "../src/lib/desk/intervals.ts";
import { defaultForInterval, normalizeStrategies } from "../src/lib/desk/strategies.ts";
import { captureReplay, runReplay } from "./cts-h-replay.ts";
import { completeMarkets } from "../src/lib/desk/forward-capture.ts";

// Paper forward test of the frozen x01 configuration. No orders are sent and no account keys are read: every candle comes
// from BingX public market data. The configuration is the one in the x01 report: the coordinated profile with Axis,
// Block, DCA and Relate, on 1-hour candles.
//
// Each closed 4-hour period is run once, with the replay window ending on that period's close and 72 hours of
// prehistory before the period. A period is therefore scored only with data that existed when it closed, and the
// result is appended to the ledger the first time it is known. Nothing already in the ledger is rewritten.
//
//   run   <outDir> [profile]   freeze the configuration now and keep recording periods as they close
//   once  <outDir> [profile]   run the most recent closed period and print it, without writing the ledger (plumbing check)

const PERIOD_MS = 4 * HOUR_MS;
const SETTLE_MS = 5 * 60_000;
const PREHOURS = 72;
const HOLDOUT_HOURS = 4;
const HISTORY_HOURS = 132;
const SLIP_BPS = 1;
const CONNECTION = "bingx-x01" as const;

// Profiles: "frozen" is the x01 configuration the ledger in reports/forward-axis was frozen with, byte for byte.
// "kn-port" is the same coordinated profile with CTS-K-N's Axis gate (prev 12 / last 4 / cont 1 / pause 4) and Block
// recovery (ratio 0.2, 3 steps, stack 3, additive). Both are K-N defaults, not tuned here. Each profile has its own
// directory, freeze and success count.
const PROFILES: Record<string, Parameters<typeof normalizeStrategies>[0]> = {
  frozen: {},
  // Coordinations only (fixed / dynamic / breakeven), no Axis, Block, DCA or Relate, at the lowest volume factor.
  "coord-low": { axis: false, block: false, dca: false, relate: false, volumeFactor: 0.1 },
  "kn-port": { axisModel: "gate", blockModel: "recovery", blockLevels: 3, blockRatio: 0.2, blockSteps: 3 },
};
const [mode = "once", outDir = "reports/forward-axis", variant = "frozen"] = process.argv.slice(2);
if (mode !== "run" && mode !== "once") throw new Error("Choose run or once.");
if (!(variant in PROFILES)) throw new Error(`Unknown profile ${variant}`);
const settings = normalizeStrategies({ ...defaultForInterval("1h"), axis: true, block: true, dca: true, relate: true, ...PROFILES[variant] });
// coord-low runs 80 markets; the other profiles keep the original 60 so their frozen ledgers are not changed.
const REPLAY_SYMBOLS: readonly string[] = variant === "coord-low" ? [...BASE_SYMBOLS, ...EXTRA_SYMBOLS] : BASE_SYMBOLS;
const configHash = createHash("sha256").update(JSON.stringify(settings)).digest("hex");
const commit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();

const ledgerPath = join(outDir, "ledger.jsonl");
const freezePath = join(outDir, "freeze.json");
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const floorTo = (t: number, step: number) => Math.floor(t / step) * step;

type LedgerRow = {
  periodStart: number;
  periodEnd: number;
  net: number;
  closes: number;
  grossProfit: number;
  grossLoss: number;
  pf: number;
  drawdown: number;
  markets: number;
  configHash: string;
  commit: string;
  recordedAt: number;
  // How long after the period closed it was scored. A large lag means the period was backfilled from closed candles.
  lagMs: number;
};

async function scorePeriod(end: number): Promise<LedgerRow> {
  const capture = await captureReplay(CONNECTION, REPLAY_SYMBOLS, end, HISTORY_HOURS, "1h");
  // Every market must be present: a partial capture throws here, so the period is retried and never written short.
  const markets = completeMarkets(capture.books, REPLAY_SYMBOLS);
  const run = runReplay(capture, HOLDOUT_HOURS, SLIP_BPS, "coordinated", settings, {
    preHours: PREHOURS,
    selectedOnly: true,
  });
  const replay = run.variants[0]!.replay;
  return {
    periodStart: end - PERIOD_MS,
    periodEnd: end,
    net: replay.net,
    closes: replay.samples,
    grossProfit: replay.grossProfit,
    grossLoss: replay.grossLoss,
    pf: replay.pf,
    drawdown: replay.drawdown,
    markets,
    configHash,
    commit,
    recordedAt: Date.now(),
    lagMs: Date.now() - end,
  };
}

function lastRecorded(): number | null {
  if (!existsSync(ledgerPath)) return null;
  const lines = readFileSync(ledgerPath, "utf8").trim().split("\n").filter(Boolean);
  return lines.length ? (JSON.parse(lines[lines.length - 1]!) as LedgerRow).periodEnd : null;
}

async function main(): Promise<void> {
  if (mode === "once") {
    const end = floorTo(Date.now() - SETTLE_MS, PERIOD_MS);
    const row = await scorePeriod(end);
    console.log(JSON.stringify({ ...row, note: "plumbing check, not written to the ledger" }, null, 1));
    return;
  }
  mkdirSync(outDir, { recursive: true });
  if (!existsSync(freezePath)) {
    writeFileSync(
      freezePath,
      JSON.stringify({ frozenAt: new Date().toISOString(), commit, configHash, connection: CONNECTION, profile: "coordinated", variant, settings, prehours: PREHOURS, holdoutHours: HOLDOUT_HOURS, slipBps: SLIP_BPS, symbols: REPLAY_SYMBOLS.length }, null, 1),
    );
  }
  // Periods that close after the freeze are the only ones recorded. The first is the first boundary after the freeze.
  // Ceiling: the first recorded period starts at or after the freeze, so no period straddles it.
  // Resume from the ledger, or from the first boundary after the freeze. Periods that closed while the run was down are
  // scored from their closed candles, which is causal because a closed candle never changes.
  const frozenAt = Date.parse((JSON.parse(readFileSync(freezePath, "utf8")) as { frozenAt: string }).frozenAt);
  let last = lastRecorded() ?? Math.ceil(frozenAt / PERIOD_MS) * PERIOD_MS;
  console.log(`forward run from ${new Date(last).toISOString()}, config ${configHash.slice(0, 12)}, commit ${commit.slice(0, 9)}`);
  for (;;) {
    const due = floorTo(Date.now() - SETTLE_MS, PERIOD_MS);
    if (due > last) {
      let end = last + PERIOD_MS;
      let attempt = 0;
      while (end <= due) {
        try {
          const row = await scorePeriod(end);
          appendFileSync(ledgerPath, `${JSON.stringify(row)}\n`);
          console.log(`${new Date(end).toISOString()} net ${row.net.toFixed(3)} closes ${row.closes} PF ${row.pf.toFixed(3)} markets ${row.markets}`);
          last = end;
          end += PERIOD_MS;
          attempt = 0;
        } catch (error) {
          // The same period is retried with backoff (1, 2, 4, 8, then 10 minutes). It is never written unless complete.
          attempt++;
          const waitMs = Math.min(10 * 60_000, 60_000 * 2 ** Math.min(attempt - 1, 4));
          console.error(`${new Date(end).toISOString()} failed (attempt ${attempt}, retry in ${waitMs / 1000}s): ${error instanceof Error ? error.message : String(error)}`);
          await sleep(waitMs);
        }
      }
    }
    const nextAt = floorTo(Date.now(), PERIOD_MS) + PERIOD_MS + SETTLE_MS;
    await sleep(Math.max(60_000, nextAt - Date.now()));
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.stack ?? error.message : "forward run failed");
  process.exitCode = 1;
});
