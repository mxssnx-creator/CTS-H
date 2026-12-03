import { checkCaps, FORWARD_RULES, pauseCheck, type CapRules, type CapState } from "./forward-rules.ts";

// Automatic entry gate. It replaces the per-ticket operator approval with the frozen forward rules: the caps and the
// pause. Every ticket still goes through the existing signOff (risk) and send (order) steps. Nothing here sends an order
// on its own; the caller supplies the execution functions, so the gate can be tested without BingX.

export type AutoContext = {
  notionalUsdt: number;
  caps: CapState;
  // Net P&L of the most recent closed trades on this connection, oldest first.
  closeNets: number[];
  // Defaults to the frozen real-account caps. The demo passes its own caps, and the logic stays the same.
  rules?: CapRules;
};

export type AutoGate = { ok: true; pf: number } | { ok: false; reason: string };

export function autoGate(ctx: AutoContext): AutoGate {
  const pause = pauseCheck(ctx.closeNets);
  if (pause.paused) return { ok: false, reason: `paused: PF ${pause.pf.toFixed(3)} over the last ${pause.n} closes is below ${FORWARD_RULES.pause.minPf}` };
  const cap = checkCaps(ctx.caps, ctx.notionalUsdt, ctx.rules);
  if (!cap.ok) return { ok: false, reason: cap.reason };
  return { ok: true, pf: pause.pf };
}

export type AutoExecution = {
  signOff(id: string): Promise<unknown>;
  approve(id: string, confirmation: string): unknown;
  send(id: string, confirmation: string): Promise<unknown>;
};

export type AutoOutcome = { status: "sent"; id: string } | { status: "blocked"; id: string; reason: string };

// Runs one ticket through the gate and the existing steps. The confirmation is the ticket ID itself, because no human
// types it in automatic mode, and the gate has already decided. A blocked ticket is never approved or sent.
export async function autoExecute(exec: AutoExecution, id: string, ctx: AutoContext): Promise<AutoOutcome> {
  const gate = autoGate(ctx);
  if (!gate.ok) return { status: "blocked", id, reason: gate.reason };
  await exec.signOff(id);
  exec.approve(id, id);
  await exec.send(id, id);
  return { status: "sent", id };
}
