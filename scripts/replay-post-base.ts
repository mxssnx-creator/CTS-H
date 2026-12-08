import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DEFAULT_FLOORS, INDICATIONS } from "../src/lib/desk/constants.ts";
import { simulateSessions, type Bar, type ReplayOpts } from "../src/lib/desk/process.ts";
import { defaultForInterval } from "../src/lib/desk/strategies.ts";

type Candle = {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

const [, , directory, ...cutoffs] = process.argv;
if (!directory || !cutoffs.length || cutoffs.some((value) =>
  !value.endsWith("Z") || !Number.isFinite(Date.parse(value)) || Date.parse(value) % 60_000 !== 0
)) {
  throw new Error("Usage: node scripts/replay-post-base.ts <candle-directory> <UTC-end> [UTC-end ...]");
}
const files = readdirSync(directory).filter((file) => /^[A-Z0-9]+-USDT\.json$/.test(file)).sort();
if (!files.length) throw new Error("The directory must contain SYMBOL-USDT.json 1-minute candle arrays.");

const fees = 0.0011;
const strategies = { ...defaultForInterval("1m"), enabledIndications: INDICATIONS };
const entries = files.map((file) => {
  const symbol = file.slice(0, -5);
  const candles = JSON.parse(readFileSync(join(directory, file), "utf8")) as Candle[];
  const bars: Bar[] = candles.map(({ timestamp, open, high, low, close, volume }) => ({
    t: timestamp, o: open, h: high, l: low, c: close, v: volume, closed: true,
  }));
  const reports = cutoffs.map((cutoff) => {
    const end = Date.parse(cutoff);
    const rows: Parameters<NonNullable<ReplayOpts["onBaseQualified"]>>[0][] = [];
    const result = simulateSessions([{ symbol, bars }], 10_000, DEFAULT_FLOORS, {
      end, interval: "1m", hours: 24, preHours: 47, profile: "coordinated", trailing: false,
      reselectHours: 0, strategies, costs: { [symbol]: fees }, onBaseQualified: (row) => rows.push(row),
    });
    return { end, ready: result.ready, configurations: result.evaluatedConfigs, rows };
  });
  return { symbol, reports };
});
console.log(JSON.stringify({ roundTripCost: fees, holdoutHours: 24, historyHours: 47, entries }, null, 2));
