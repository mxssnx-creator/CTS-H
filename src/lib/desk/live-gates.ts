// Entry gates and Block counts for the paper engine (store.ts). This holds the state managedHoldout (process.ts) keeps for a
// replay: each configuration's Axis and Block-recovery gates, and the Block count tapes with their lifecycles. The
// decisions themselves are made in openFromPerforming, in the same order as the replay. Like the relation ledger, this
// state is in memory and starts empty after a restart.
//
// Every entry the gates do not execute runs as a shadow (process.ts), so the gates read the configuration's whole
// outcome stream, as K-N's derivation does. A shadow is not a position: it has no capacity and no money.
import { advanceLifecycle, BLOCK_STEPS_DEFAULT, type CountLifecycle } from "./block-count.ts";
import { EntryGates, type GateDecision, gateParamsOf } from "./entry-gates.ts";
import { RelationLedger, type StrategySettings } from "./strategies.ts";

export class LiveGates {
  private readonly gates = new Map<string, EntryGates>();
  private counts = new RelationLedger();
  private readonly lifecycle = new Map<string, CountLifecycle>();
  private signature = "";

  // Gates and counts belong to one set of settings. Changing any of them starts their state again, as a new replay would.
  private sync(strategy: StrategySettings) {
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
    this.lifecycle.clear();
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

  // Block counts. A count is judged against the configuration's normal PF, which is its base-volume closes. Each count has
  // its own tape and lifecycle per configuration and direction, as in managedHoldout.
  baseCloses(tape: string): readonly number[] {
    return this.counts.recent(`${tape}|base`);
  }

  countCloses(tape: string, count: number): readonly number[] {
    return this.counts.recent(`${tape}|block${count}`);
  }

  countLifecycle(tape: string, count: number): CountLifecycle | undefined {
    return this.lifecycle.get(`${tape}|${count}`);
  }

  // Records a settled leg. A count of 0 is a base-volume leg.
  settleCount(tape: string, count: number, pnl: number, strategy: StrategySettings): void {
    if (count <= 0) {
      this.counts.record(`${tape}|base`, pnl);
      return;
    }
    this.counts.record(`${tape}|block${count}`, pnl);
    const id = `${tape}|${count}`;
    this.lifecycle.set(
      id,
      advanceLifecycle(this.lifecycle.get(id), {
        count,
        netPnl: pnl,
        steps: strategy.blockSteps ?? BLOCK_STEPS_DEFAULT,
        pauseCount: count,
      }),
    );
  }
}
