import { LASTN } from "./constants.ts";
import { profitFactor } from "./math.ts";

/** Reads exactly the most recent 25 closed results, newest first. */
export function finalExecutionGate(
  closed: number,
  newest: (offset: number) => number,
  minimumPf: number,
): "insufficient" | "pf" | "passed" {
  const pf = lastExecutionPf(closed, newest);
  if (pf === undefined) return "insufficient";
  return pf >= minimumPf && pf > 1 ? "passed" : "pf";
}

export function lastExecutionPf(closed: number, newest: (offset: number) => number): number | undefined {
  if (closed < LASTN.exec) return undefined;
  let gains = 0;
  let losses = 0;
  for (let offset = 0; offset < LASTN.exec; offset++) {
    const pnl = newest(offset);
    if (!Number.isFinite(pnl)) return undefined;
    if (pnl > 0) gains += pnl;
    else losses -= pnl;
  }
  return profitFactor(gains, losses);
}
