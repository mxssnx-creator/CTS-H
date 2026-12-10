import { writeFileSync } from "node:fs";
import { REPLAY_SYMBOLS } from "../src/lib/desk/constants.ts";
import { captureReplay } from "./cts-h-replay.ts";

// Hourly public candles for the staged study: the history must cover R4 plus its prehistory, so about 1,300 hours.
// Public market data only. Writes an array holding one capture, as the staged study reads it.
const out = process.argv[2] ?? "reports/staged-2026-12/capture-1h.json";
const hours = Number(process.env.CAPTURE_HOURS ?? 1300);
const capture = await captureReplay("bingx-public", REPLAY_SYMBOLS, undefined, hours, "1h");
writeFileSync(out, JSON.stringify([capture]));
console.log(JSON.stringify({ out, markets: capture.books.length, withBars: capture.books.filter((b) => b.bars.length > 0).length, end: new Date(capture.end).toISOString() }));
