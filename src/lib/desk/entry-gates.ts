import { BLOCK_STEPS_DEFAULT, volumeMultiplier } from "./block-count.ts";
import type { StrategySettings } from "./strategies.ts";

// Entry gates, ported from CTS-K-N's family derivations (lib/historic-test-family-derivations.ts), which define what
// Axis and Block do over a configuration's own stream of outcomes.
//
// Axis admits an entry only while the recent outcomes are good enough, and pauses after a run of losses. The outcomes
// are every entry's result, admitted or not, so the gate reads the market, not its own decisions.
//
// Block enlarges the entries that follow a loss (recovery entries). The count is the losing streak, capped. A level
// escalates after each `count` settled recovery losses, up to a step cap. A winning result restores base volume.
//
// Both are pure state machines. The replay gives every entry a decision and reports each close back to the gates.

export const AXIS_DEFAULT = { prev: 12, last: 4, cont: 1, pause: 4 } as const;
export type AxisParams = { prev: number; last: number; cont: number; pause: number };

export const BLOCK_RECOVERY_STEP_MAX = 3;
export const BLOCK_RECOVERY_STACK_CEILING = 5;
export const BLOCK_RECOVERY_SHARED_DEFAULT = 0.8;
export type RecoveryParams = {
  volumeRatio: number;
  incrementSteps: number;
  maxStack: number;
  adjustMode: "shared" | "additive";
  sharedRatio: number;
  activeSkipSteps: number;
  holdWhileNegative: boolean;
  fixedCount?: number;
};

export class AxisGate {
  private readonly prev: number;
  private readonly last: number;
  private readonly cont: number;
  private readonly pause: number;
  private readonly outcomes: number[] = [];
  private consecutive = 0;
  private pauseRemaining = 0;

  constructor(params: Partial<AxisParams> = {}) {
    const config = { ...AXIS_DEFAULT, ...params };
    this.prev = Math.max(1, Math.floor(Number(config.prev) || 1));
    this.last = Math.max(0, Math.floor(Number(config.last) || 0));
    this.cont = Math.max(1, Math.floor(Number(config.cont) || 1));
    this.pause = Math.max(0, Math.floor(Number(config.pause) || 0));
  }

  // Decision for the entry now. A pause consumes one skipped entry, as in K-N.
  admit(): boolean {
    if (this.pauseRemaining > 0) {
      this.pauseRemaining--;
      return false;
    }
    if (this.outcomes.length < this.prev) return true;
    const positives = this.outcomes.slice(-this.prev).filter((value) => value > 0).length;
    return positives >= this.last;
  }

  // Every closed entry, admitted or not, feeds the outcome history.
  observe(result: number): void {
    const value = Number(result) || 0;
    this.outcomes.push(value);
    if (this.outcomes.length > this.prev) this.outcomes.shift();
    if (value > 0) {
      this.consecutive = 0;
      return;
    }
    this.consecutive++;
    if (this.consecutive >= this.cont) {
      this.pauseRemaining = this.pause;
      this.consecutive = 0;
    }
  }
}

export type RecoveryDecision = { ranAtCount: number; multiplier: number; legStep: number };

export class RecoveryGate {
  private readonly stepCap: number;
  private readonly activeSkip: number;
  private readonly fixedCount: number | null;
  private readonly p: RecoveryParams;
  private count: number;
  private level = 1;
  private nonPositiveRun = 0;
  private inRecovery = false;

  constructor(params: RecoveryParams) {
    this.p = params;
    this.stepCap = Math.max(1, Math.min(BLOCK_RECOVERY_STEP_MAX, Math.floor(Number(params.incrementSteps) || BLOCK_RECOVERY_STEP_MAX)));
    this.activeSkip = Math.max(0, Math.min(BLOCK_RECOVERY_STEP_MAX, Math.floor(Number(params.activeSkipSteps) || 0)));
    const fixed = Number(params.fixedCount);
    this.fixedCount = Number.isFinite(fixed) && fixed > 0
      ? Math.min(Math.floor(Number(params.maxStack)) || Math.floor(fixed), Math.floor(fixed))
      : null;
    this.count = this.fixedCount ?? 0;
  }

  // Multiplier an entry opened now carries. Only a recovery entry is enlarged.
  next(): RecoveryDecision {
    const ranAtCount = this.inRecovery ? this.count : 0;
    const raw = ranAtCount > 0
      ? this.p.adjustMode === "shared"
        ? 1 + this.p.sharedRatio * this.level
        : volumeMultiplier(ranAtCount, this.p.volumeRatio, this.stepCap, this.level)
      : 1;
    const multiplier = ranAtCount > 0 ? Math.min(BLOCK_RECOVERY_STACK_CEILING, raw) : 1;
    return { ranAtCount, multiplier: multiplier > 0 ? multiplier : 1, legStep: ranAtCount > 0 ? this.level : 0 };
  }

  // Active skips the first Block steps: those entries are not executed, but they still drive the recovery state.
  executes(legStep: number): boolean {
    return this.activeSkip === 0 || legStep > this.activeSkip;
  }

  observe(result: number, ranAtCount: number): void {
    if (Number(result) > 0) {
      this.count = this.fixedCount ?? 0;
      this.level = 1;
      this.nonPositiveRun = 0;
      this.inRecovery = false;
      return;
    }
    this.inRecovery = true;
    if (ranAtCount > 0) {
      this.nonPositiveRun++;
      if (this.nonPositiveRun % Math.max(1, ranAtCount) === 0) {
        // Hold applies at the last step: a Block that loses there keeps the escalation rather than resetting it.
        const atLastStep = this.level >= this.stepCap;
        this.level = atLastStep && this.p.holdWhileNegative ? this.level : Math.min(this.stepCap, this.level + 1);
      }
    }
    const maxStack = Math.max(0, Math.floor(Number(this.p.maxStack) || 0));
    this.count = this.fixedCount ?? Math.min(maxStack, this.count + 1);
  }
}

export type GateDecision = RecoveryDecision & { admitted: boolean; execute: boolean };

// The gates a configuration runs with. Axis reads every outcome. Block recovery reads the outcomes Axis admitted.
export class EntryGates {
  private readonly axis: AxisGate | null;
  private readonly recovery: RecoveryGate | null;

  constructor(axis: Partial<AxisParams> | null, recovery: RecoveryParams | null) {
    this.axis = axis ? new AxisGate(axis) : null;
    this.recovery = recovery ? new RecoveryGate(recovery) : null;
  }

  decide(): GateDecision {
    const admitted = this.axis ? this.axis.admit() : true;
    const block = this.recovery ? this.recovery.next() : { ranAtCount: 0, multiplier: 1, legStep: 0 };
    const execute = admitted && (this.recovery ? this.recovery.executes(block.legStep) : true);
    return { ...block, admitted, execute };
  }

  closed(pnl: number, decision: GateDecision): void {
    this.axis?.observe(pnl);
    if (decision.admitted) this.recovery?.observe(pnl, decision.ranAtCount);
  }
}

// The gate parameters a configuration runs with, from its settings. Each is null when its model is off. The replay and
// the paper engine both build their gates from here, so the two cannot drift apart.
export function gateParamsOf(
  strategy: Pick<
    StrategySettings,
    | "axis"
    | "axisModel"
    | "axisPrev"
    | "axisLast"
    | "axisCont"
    | "axisPause"
    | "block"
    | "blockModel"
    | "blockRatio"
    | "blockSteps"
    | "blockLevels"
    | "blockMode"
    | "blockActiveSkip"
  >,
): { axis: AxisParams | null; recovery: RecoveryParams | null } {
  const axis: AxisParams | null = strategy.axis && strategy.axisModel === "gate"
    ? {
        prev: strategy.axisPrev ?? AXIS_DEFAULT.prev,
        last: strategy.axisLast ?? AXIS_DEFAULT.last,
        cont: strategy.axisCont ?? AXIS_DEFAULT.cont,
        pause: strategy.axisPause ?? AXIS_DEFAULT.pause,
      }
    : null;
  const recovery: RecoveryParams | null = strategy.block && strategy.blockModel === "recovery"
    ? {
        volumeRatio: strategy.blockRatio,
        incrementSteps: strategy.blockSteps ?? BLOCK_STEPS_DEFAULT,
        maxStack: strategy.blockLevels,
        adjustMode: strategy.blockMode,
        sharedRatio: BLOCK_RECOVERY_SHARED_DEFAULT,
        activeSkipSteps: strategy.blockActiveSkip ?? 0,
        holdWhileNegative: true,
      }
    : null;
  return { axis, recovery };
}
