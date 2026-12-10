// A forward period is scored only from a complete capture: every market in the frozen set must return candles.
// A missing market is a rate limit or a network gap, not a result, so the period is retried and never written short.
export type CapturedBook = { symbol: string; bars: readonly unknown[]; error?: string };

export function completeMarkets(books: readonly CapturedBook[], expected: readonly string[]): number {
  const byName = new Map(books.map((book) => [book.symbol, book] as const));
  const missing = expected.filter((symbol) => {
    const book = byName.get(symbol);
    return !book || Boolean(book.error) || book.bars.length === 0;
  });
  if (missing.length)
    throw new Error(
      `Incomplete capture: ${missing.length} of ${expected.length} markets missing (${missing.slice(0, 5).join(", ")}).`,
    );
  return expected.length;
}

// Runs work over items with at most `limit` requests in flight, and settles each item like Promise.allSettled.
export async function settleEach<T, R>(
  items: readonly T[],
  limit: number,
  work: (item: T) => Promise<R>,
): Promise<PromiseSettledResult<R>[]> {
  const out: PromiseSettledResult<R>[] = new Array(items.length);
  let next = 0;
  const lane = async () => {
    while (next < items.length) {
      const index = next++;
      try {
        out[index] = { status: "fulfilled", value: await work(items[index]!) };
      } catch (reason) {
        out[index] = { status: "rejected", reason };
      }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, lane));
  return out;
}
