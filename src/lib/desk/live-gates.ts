// Entry gates and Block counts, shared by the replay (managedHoldout, process.ts) and the paper engine (store.ts). Each
// configuration has its Axis and Block-recovery gates, and each tape (configuration and direction) has its Block count
// lifecycles. The decisions are made where the entry is considered, in the same order in both paths. Like the relation
// ledger, this state is in memory and starts empty after a restart.
//
// Every entry the gates do not execute runs as a shadow (process.ts), so the gates read the configuration's whole
// outcome stream, as K-N's derivation does. A shadow is not a position: it has no capacity and no money.
import { advanceLifecycle, BLOCK_STEPS_DEFAULT, type CountLifecycle } from "./block-count.ts";
import { EntryGates, type GateDecision, gateParamsOf } from "./entry-gates.ts";
import { RelationLedger, type StrategySettings } from "./strategies.ts";

export class LiveGates {
  private readonly gates = new Map<string, EntryGates>();
  private counts = new RelationLedger();
  // Per tape, the lifecycle of each Block count. A tape is `${configuration}|${side}`.
  private lifecycles = new Map<string, Map<number, CountLifecycle>>();
  private signature = "";
  private settings: StrategySettings | null = null;

  // Gates and counts belong to one set of settings. Changing any of them starts their state again, as a new replay would.
  private sync(strategy: StrategySettings) {
    if (strategy === this.settings) return;
    this.settings = strategy;
    const signature = JSON.stringify([
      gateParamsOf(strategy),
      strategy.block,
      strategy.blockModel,
      strategy.blockLevels,
      strategy.blockRatio,
      strategy.blockSteps,
      strategy.blockPf,
      strategy.blockPfRatio,
      strategy.blockMinSamples,
      strategy.blockLookback,
    ]);
    if (signature === this.signature) return;
    this.signature = signature;
    this.gates.clear();
    this.lifecycles.clear();
    this.counts = new RelationLedger();
  }

  // The gates' decision for an entry about to be considered, or null when no gate model is on. Calling it advances the
  // gates, so call it only for an entry the replay would also consider: a free configuration whose exit levels are valid.
  decide(key: string, strategy: StrategySettings): GateDecision | null {
    this.sync(strategy);
    const { axis, recovery } = gateParamsOf(strategy);
    if (!axis && !recovery) return null;
    let gates = this.gates.get(key);
    if (!gates) {
      gates = new EntryGates(axis, recovery);
      this.gates.set(key, gates);
    }
    return gates.decide();
  }

  // Reports a settled outcome to its configuration's gates. Executed entries and shadows both settle here.
  settle(key: string, pnl: number, decision: GateDecision): void {
    this.gates.get(key)?.closed(pnl, decision);
  }

  // Block counts. A count is judged against the tape's normal PF, which is its base-volume closes. A count in its pause
  // is unavailable (see `countPaused`).
  baseCloses(tape: string): readonly number[] {
    return this.counts.recent(`${tape}|base`);
  }

  countCloses(tape: string, count: number): readonly number[] {
    return this.counts.recent(`${tape}|block${count}`);
  }

  countLifecycle(tape: string, count: number): CountLifecycle | undefined {
    return this.lifecycles.get(tape)?.get(count);
  }

  // Records a settled leg on its tape. Count 0 is base volume. Every later close on the tape counts down the pauses of the
  // other counts on it, as K-N's Block pauses advance on later realized PnLs of the same set; the leg's own count then
  // takes its own result, and a profit starts its own pause.
  settleCount(tape: string, count: number, pnl: number, strategy: StrategySettings): void {
    this.sync(strategy);
    let lifecycles = this.lifecycles.get(tape);
    if (!lifecycles) {
      lifecycles = new Map();
      this.lifecycles.set(tape, lifecycles);
    }
    for (const [other, state] of lifecycles) {
      if (other !== count && state.remaining > 0) lifecycles.set(other, { ...state, remaining: state.remaining - 1 });
    }
    if (count <= 0) {
      this.counts.record(`${tape}|base`, pnl);
      return;
    }
    this.counts.record(`${tape}|block${count}`, pnl);
    lifecycles.set(
      count,
      advanceLifecycle(lifecycles.get(count), {
        count,
        netPnl: pnl,
        steps: strategy.blockSteps ?? BLOCK_STEPS_DEFAULT,
        pauseCount: count,
      }),
    );
  }
}
