import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { isCandleInterval } from "../src/lib/desk/intervals.ts";
import { DEFAULT_STAGES, runStages, type StageGate } from "../src/lib/desk/stages.ts";
import type { Capture } from "./cts-h-replay.ts";

const { values } = parseArgs({
  options: {
    input: { type: "string" },
    hours: { type: "string", default: "24" },
    "pre-hours": { type: "string", default: "72" },
    interval: { type: "string", default: "15m" },
    "min-pf": { type: "string" },
    "max-dd": { type: "string" },
    window: { type: "string" },
  },
});
if (!values.input) throw new Error("Usage: node scripts/cts-h-stages.ts --input candles.json [--hours 24] [--pre-hours 72] [--interval 15m] [--min-pf N] [--max-dd FRACTION] [--window N]");
const interval = values.interval!;
if (!isCandleInterval(interval)) throw new Error("Choose a supported candle interval.");
const num = (v: string | undefined) => (v === undefined ? undefined : Number(v));
const stages: StageGate[] = DEFAULT_STAGES.map((s) => ({
  ...s,
  minPf: num(values["min-pf"]) ?? s.minPf,
  maxDrawdown: num(values["max-dd"]) ?? s.maxDrawdown,
  window: num(values.window) ?? s.window,
}));
const captures = JSON.parse(readFileSync(values.input, "utf8")) as Capture[];
console.log(JSON.stringify(captures.map((capture) => ({
  connection: capture.connection,
  ...runStages(capture.books.filter((b) => !b.error), {
    interval, hours: Number(values.hours), preHours: Number(values["pre-hours"]), stages,
  }),
})), null, 2));
