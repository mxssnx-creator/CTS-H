// Per-set max hold, calculated from the set's own closes and recalculated after every N further closes.
// Rule: the hold limit is the `quantile` of the bars it took the set's take-profits to fill, plus one bar, clamped to
// [minHold, ceiling]. Trades that run past it have historically been stop-outs or time exits. Until `samples` take-profit
// fills exist the ceiling applies, so a new set behaves exactly as before.
export type HoldSample = { hold: number; reason: "tp" | "sl" | "time" | "end" };

export type HoldParams = { samples: number; quantile: number; minHold: number };
export const HOLD_DEFAULTS: HoldParams = { samples: 6, quantile: 0.9, minHold: 2 };

export function optimalHold(closes: readonly HoldSample[], ceiling: number, params: HoldParams = HOLD_DEFAULTS): number {
  const tp = closes.filter((c) => c.reason === "tp" && c.hold > 0).map((c) => c.hold).sort((a, b) => a - b);
  if (tp.length < params.samples) return ceiling;
  const idx = Math.min(tp.length - 1, Math.ceil(params.quantile * tp.length) - 1);
  return Math.max(params.minHold, Math.min(ceiling, tp[idx]! + 1));
}

// Holds the set currently uses: recalculated only when the close count crosses a multiple of `samples`, over the last
// `window` closes, so it does not jitter between closes.
export class HoldCalc {
  private closes: HoldSample[] = [];
  private current: number;
  private readonly ceiling: number;
  private readonly params: HoldParams;
  private readonly window: number;
  constructor(ceiling: number, params: HoldParams = HOLD_DEFAULTS, window = 30) {
    this.ceiling = ceiling;
    this.params = params;
    this.window = window;
    this.current = ceiling;
  }
  get maxHold(): number {
    return this.current;
  }
  record(sample: HoldSample): void {
    this.closes.push(sample);
    if (this.closes.length > this.window) this.closes.shift();
    this.n++;
    if (this.n % this.params.samples === 0) this.current = optimalHold(this.closes, this.ceiling, this.params);
  }
  private n = 0;
}
