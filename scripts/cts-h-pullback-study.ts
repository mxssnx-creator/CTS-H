import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { BOOK } from "../src/lib/desk/constants.ts";
import { lastExecutionPf } from "../src/lib/desk/execution-gate.ts";
import { closePnl, positionNotional, profitFactor, stopCappedQty } from "../src/lib/desk/math.ts";
import { replayCosts, type Capture } from "./cts-h-replay.ts";

const { values } = parseArgs({
  options: {
    input: { type: "string" },
    start: { type: "string" },
    end: { type: "string" },
    symbols: { type: "string" },
    "slip-bps": { type: "string", default: "1" },
    "stop-pct": { type: "string", default: "4" },
  },
});

if (!values.input || !values.start || !values.end)
  throw new Error("Usage: node scripts/cts-h-pullback-study.ts --input capture.json --start ISO --end ISO");
const parsed = JSON.parse(readFileSync(values.input, "utf8")) as Capture | Capture[];
const capture = Array.isArray(parsed) ? parsed[0] : parsed;
if (!capture || (capture.interval && capture.interval !== "1m")) throw new Error("Use a one-minute capture.");
const minute = 60_000;
const start = Date.parse(values.start);
const end = Date.parse(values.end);
const stop = Number(values["stop-pct"]) / 100;
const slippage = Number(values["slip-bps"]);
if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end || start % minute || end % minute)
  throw new Error("Use a nonempty, minute-aligned time range.");
if (!(stop > 0 && stop < 1) || !Number.isFinite(slippage) || slippage < 0)
  throw new Error("Use a positive stop distance below 100% and nonnegative slippage.");

const universe = values.symbols ? new Set(values.symbols.split(",")) : undefined;
const books = capture.books.filter((book) => !universe || universe.has(book.symbol))
  .sort((a, b) => a.symbol.localeCompare(b.symbol));
const index = books.find((book) => book.symbol === "BTC-USDT");
if (!index || books.length < 2 || new Set(books.map((book) => book.symbol)).size !== books.length ||
  (universe && universe.size !== books.length)) throw new Error("Use distinct markets including BTC-USDT.");
const t0 = index.bars[0]?.t;
const count = index.bars.length;
const from = (start - t0!) / minute;
const until = (end - t0!) / minute;
const lookback = 15;
const hold = 30;
const threshold = 0.006;
const pfFloor = 1.3;
const maxPositions = 12;
if (!Number.isInteger(from) || from <= lookback || !Number.isInteger(until) || until > count ||
    books.some((book) => book.error || book.bars.length !== count ||
      book.bars.some((bar, i) => bar.t !== t0! + i * minute || bar.closed === false || !(bar.o > 0 && bar.c > 0))))
  throw new Error("The requested universe needs synchronized closed candles and prehistory.");

const { costs, feesEstimated } = replayCosts(capture, slippage);
const mean = new Float64Array(count);
const marketReturns = new Map(books.map((book) => {
  const relative = Float64Array.from(book.bars, (bar, i) =>
    i < lookback ? 0 : Math.log(bar.c / book.bars[i - lookback]!.c));
  for (let i = lookback; i < count; i++) mean[i]! += relative[i]! / books.length;
  return [book.symbol, relative];
}));
const btc = marketReturns.get(index.symbol)!;

type Leg = { side: number; entry: number; stop: number; qty: number; opens: number; closes: number; executed: boolean };
const universeState = books.map((book) => ({
  ...book, history: [[], []] as [number[], number[]], leg: null as Leg | null,
  returns: marketReturns.get(book.symbol)!, cost: costs[book.symbol]!,
}));
let grossProfit = 0;
let grossLoss = 0;
let peak = 0;
let drawdown = 0;
let active = 0;
let raw = 0;
const fills: { symbol: string; opened: number; closed: number; side: number; net: number; exit: "stop" | "time" }[] = [];
const notional = positionNotional(BOOK);
for (let i = lookback + 1; i < until; i++) {
  const side = Math.sign(btc[i - 1]!);
  // Only test entries whose full planned hold fits before the selected study boundary.
  if (Math.abs(btc[i - 1]!) >= threshold && i + hold <= until) {
    const candidates = universeState.flatMap((state) => {
      const residual = state.returns[i - 1]! - mean[i - 1]!;
      if (state.leg || Math.abs(residual) < threshold || Math.sign(residual) === side) return [];
      const tape = state.history[side > 0 ? 0 : 1];
      const pf = lastExecutionPf(tape.length, (offset) => tape.at(-1 - offset)!);
      return [{ state, score: i >= from && pf !== undefined && pf >= pfFloor ? pf : 0 }];
    }).sort((a, b) => b.score - a.score || a.state.symbol.localeCompare(b.state.symbol));
    for (const { state, score } of candidates) {
      const entry = state.bars[i]!.o;
      const executed = score > 0 && active < maxPositions;
      if (executed) active++;
      state.leg = { side, entry, stop: entry * (1 - side * stop), executed, opens: i, closes: i + hold - 1,
        qty: stopCappedQty(notional, entry, entry * stop, state.cost, side) };
    }
  }
  let mark = 0;
  for (const state of universeState) {
    const leg = state.leg;
    if (!leg) continue;
    const bar = state.bars[i]!;
    const hit = leg.side > 0 ? bar.l <= leg.stop : bar.h >= leg.stop;
    if (hit || i === leg.closes) {
      const exit = !hit ? bar.c : leg.side > 0 ? Math.min(bar.o, leg.stop) : Math.max(bar.o, leg.stop);
      const net = closePnl(leg.side, leg.entry, exit, leg.qty, state.cost);
      const tape = state.history[leg.side > 0 ? 0 : 1];
      tape.push(net);
      if (tape.length > 25) tape.shift();
      if (leg.opens >= from) raw++;
      if (leg.executed) {
        active--;
        if (net > 0) grossProfit += net;
        else grossLoss -= net;
        fills.push({ symbol: state.symbol, opened: state.bars[leg.opens]!.t, closed: bar.t,
          side: leg.side, net, exit: hit ? "stop" : "time" });
      }
      state.leg = null;
    } else if (leg.executed) mark += closePnl(leg.side, leg.entry, bar.c, leg.qty, state.cost);
  }
  const equity = grossProfit - grossLoss + mark;
  peak = Math.max(peak, equity);
  drawdown = Math.max(drawdown, peak - equity);
}

console.log(JSON.stringify({
  mode: "candle research", start, end, stop, slippage, feesEstimated, symbols: books.map((book) => book.symbol),
  lookback, hold, threshold, pfFloor, maxPositions, raw, closes: fills.length,
  portfolio: { grossProfit, grossLoss, pf: fills.length ? profitFactor(grossProfit, grossLoss) : null,
    net: grossProfit - grossLoss, drawdown },
  fills,
}, null, 2));
