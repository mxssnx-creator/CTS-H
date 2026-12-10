import { createHash } from "node:crypto";
import { profitFactor } from "./math.ts";

// Rules for the x01 forward test, fixed before any period they judge closes. They are not tuned on the forward ledger.
// The lane floors are the shipped lane policy (lanes.ts), unchanged. The caps and the pause rule are risk limits, set
// from the account balance and the minimum order size, not from forward results. Changing any value here changes
// the hash in reports/forward-axis/rules.json, and the test fails until that file is re-frozen deliberately.

export const FORWARD_RULES = {
  caps: {
    // Account balance is about 3.25 USDT. BingX minimum order is about 2 USDT notional on the symbols checked.
    maxNotionalUsdt: 2.5,
    maxOpenPositions: 1,
    // About 15% of the balance. Once realized loss for the UTC day reaches this, no new entries until the next day.
    dailyLossStopUsdt: 0.5,
  },
  pause: {
    // Live closes evaluated, the most recent this many. Automatic entries stop when PF falls below minPf.
    window: 20,
    minPf: 1.1,
  },
} as const;

export type CapState = { openPositions: number; dayLossUsdt: number };
export type CapRules = { maxNotionalUsdt: number; maxOpenPositions: number; dailyLossStopUsdt: number };
export type CapCheck = { ok: true } | { ok: false; reason: string };

export function checkCaps(state: CapState, orderNotionalUsdt: number, rules: CapRules = FORWARD_RULES.caps): CapCheck {
  if (!Number.isFinite(orderNotionalUsdt) || orderNotionalUsdt <= 0) return { ok: false, reason: "order notional is not a positive number" };
  if (orderNotionalUsdt > rules.maxNotionalUsdt + 1e-12) return { ok: false, reason: "order notional above the per-position cap" };
  if (state.openPositions >= rules.maxOpenPositions) return { ok: false, reason: "at the open-position cap" };
  if (state.dayLossUsdt >= rules.dailyLossStopUsdt - 1e-12) return { ok: false, reason: "daily loss stop reached" };
  return { ok: true };
}

export type PauseState = { paused: boolean; n: number; pf: number };

// Judged on the most recent `window` closed trades, net after cost. Paused only once a full window exists.
export function pauseCheck(closeNets: number[], rules = FORWARD_RULES.pause): PauseState {
  const recent = closeNets.slice(-rules.window);
  let profit = 0;
  let loss = 0;
  for (const net of recent) {
    if (!Number.isFinite(net)) continue;
    if (net > 0) profit += net;
    else loss += -net;
  }
  const pf = profitFactor(profit, loss);
  return { paused: recent.length >= rules.window && pf < rules.minPf, n: recent.length, pf };
}

export function forwardRulesHash(): string {
  return createHash("sha256").update(JSON.stringify(FORWARD_RULES)).digest("hex");
}
