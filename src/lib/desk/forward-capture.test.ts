import assert from "node:assert/strict";
import test from "node:test";
import { completeMarkets, settleEach } from "./forward-capture.ts";

const expected = ["AAA-USDT", "BBB-USDT", "CCC-USDT"];
const full = expected.map((symbol) => ({ symbol, bars: [{ t: 1 }] }));

test("a complete capture counts every expected market", () => {
  assert.equal(completeMarkets(full, expected), 3);
});

test("a market that errored is named and the period is refused, never counted short", () => {
  const books = [...full.slice(0, 2), { symbol: "CCC-USDT", bars: [], error: "BingX 429" }];
  assert.throws(() => completeMarkets(books, expected), /1 of 3 markets missing \(CCC-USDT\)/);
});

test("a market with no candles or no book at all is missing", () => {
  assert.throws(() => completeMarkets([full[0]!, { symbol: "BBB-USDT", bars: [] }], expected), /2 of 3/);
  assert.throws(() => completeMarkets(full.slice(0, 2), expected), /1 of 3 markets missing \(CCC-USDT\)/);
});

test("settleEach keeps input order, never exceeds the limit, and settles failures", async () => {
  let inFlight = 0;
  let peak = 0;
  const results = await settleEach([1, 2, 3, 4, 5, 6], 2, async (n) => {
    inFlight++;
    peak = Math.max(peak, inFlight);
    await new Promise((resolve) => setTimeout(resolve, 5));
    inFlight--;
    if (n === 4) throw new Error("boom");
    return n * 10;
  });
  assert.equal(peak, 2);
  assert.deepEqual(
    results.map((r) => (r.status === "fulfilled" ? r.value : "x")),
    [10, 20, 30, "x", 50, 60],
  );
});
