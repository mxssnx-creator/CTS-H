# Staged lanes: stable reference (v1.4.0)

**Priority: high.** This document defines the correct behaviour of the staged lane engine
(`src/lib/desk/stages.ts`). Use it as the reference for later issues, reviews and ports to other CTS projects.
The reference tests in `src/lib/desk/stages.reference.test.ts` enforce every rule below. A change that breaks one
of them is a regression unless this document is updated in the same change.

## General evaluation standard

Post-Base results are the primary evaluation and decision criterion across CTS projects. The unqualified pre-Base
candidate pool can have a low PF; treat that PF as diagnostic signal coverage, not as execution performance and
never mix it into validated-stage or portfolio PF. Report Base qualification separately, then show each post-Base
stage (Main, Real and Exec) and the executed portfolio with closed-sample counts, PF, net result, drawdown and
entries or executions. A downstream stage with no active closes or executions is incomplete evidence, not a
successful result. Only entries from a parent lane that passed its configured PF and validation gates may be
processed by the next stage.
See [the CTS-wide post-Base policy](CTS-WIDE-POST-BASE-EVALUATION-POLICY.md) for the reporting rule every CTS
port should preserve.

## Rules

1. **Base sets.** Every position configuration (indication x bracket x direction) is its own lane. Long and short
   are separate lanes. A Base lane evaluates every entry its signal gives, continuously, on closed candles.
2. **Evaluation uses closed positions only.** After each close the lane re-evaluates its last N closed results.
   Open positions never count.
3. **Enough samples.** A lane with fewer closed results than the stage's minimum sample count is not evaluated and
   is invalid.
4. **Validation.** A lane is valid when its last-N results have positive net, PF at or above the stage minimum,
   lifetime PF at or above the minimum, drawdown within the cap, a non-losing recent run and (when set) a
   significance level (`minZ`). Optional Auto PF adds a small-sample margin to the configured per-range floor;
   it is recalculated at each configured batch of closed results. **Every stage's minimum PF is above 1.**
5. **Only validated lanes continue.** An entry is *active* when the lane is valid at the moment it opens. Only
   active entries go to the next stage.
6. **New sets per lane.** The first time a lane is valid it creates its own complete new set for the next stage:
   one lane per variant. The set is created once and kept.
7. **Fresh sets.** A new set starts from new, with no prior evaluations. It takes the lane's open positions that
   were opened while the lane was valid (fast-forwarded to the current candle), then every later active entry of
   the lane. It evaluates its own closed results and, when valid, creates its own next set the same way, at any
   depth. (`seed: "evals"` is an opt-in alternative that seeds only with entries opened while the parent was valid.)
   Shadow propagation and closed-result carry across an unvalidated stage are not supported.
8. **Stage ranges.** Base evaluates the last 50 results, Main the last 10, and Real and Exec the last 25. Real and
   Exec windows are capped at 25 even when a replay profile supplies a larger value; minimum sample counts cannot
   exceed their effective window.
9. **Pauses and max hold.** Real tests max-hold multipliers and the long-win, long-loss, short-win and
   short-loss pause settings in separate lanes. Each automatic lane has its own minimum closed-result count;
   no pause direction or result type is inferred from another lane.
10. **Final execution gate.** A valid final-stage lane requires at least 25 closed results. Its latest 25 must have positive net and PF at or above its floor. Each symbol, candle and direction chooses the passing lane with the highest last-25 PF before the entry candle trades. The full stage-window PF resolves equal last-25 scores.
11. **No lookahead.** A close depends only on candles up to that close. Entries fill at the next open after the
    signal candle. When the stop and target are both touched in one candle, the stop fills.

## TP and SL configurations

The staged replay CLI and the staged desk paper mode evaluate four fixed-percent brackets per range by default.
They cross target multipliers `1,1.25` with stop multipliers `0.8,1`. ATR brackets use the existing ATR grid.
Each pair starts an independent Base lane per indication and direction. Main and Real create fresh sets below
qualified parent lanes and simulate their own trailing, hold and pause rules against that pair's bracket.
The execution candidate keeps its selected pair's target and initial stop.

Use the replay CLI to select different factors, supply exact brackets, or reproduce the original percent grid.

```bash
node scripts/cts-h-stages.ts --input capture.json --interval 1m --pre-hours 480 --hours 48 \
  --tp-multipliers 1,1.25,1.5 --sl-multipliers 0.8,1,1.2
```

`--base-brackets file.json` accepts a JSON array with objects such as
`{"range":"Micro test","tpPct":0.006,"slPct":0.003,"holdMin":15}` or
`{"range":"ATR test","tpAtr":0.6,"slOfTp":0.75}`. Exact custom pairs are used as supplied unless multiplier
options are set. Use `--native-percent-brackets` to replay the original percent brackets. The JSON report lists the
exact configurations, lane counts, closed sample counts, cost-filter rejections, and validated sets by stage.
Executed trades are also grouped by exact bracket. The cost filter counts candidate attempts per lane, so a signal
that proposes several brackets can contribute several rejections.

## What "PF stays high" means

PF stays high through the stages **when Base has a persistent edge**. The reference test R1 plants a persistent
edge in synthetic candles: realized PF stays above 1.25 at Base, Main, Real and in the book. Several hundred lane closes qualify for evaluation and the final gate admits a smaller execution set. R2 shows that without an edge nothing reaches the book.

On real BingX data (December 2026, 40 perps, 30 days, 15m, 0.14% round trip), Base lanes validated at PF of about
2.7 realized about 0.7 on their next trades. That is a property of the indications, not of the stages. Check new
indications with the same tests before you expect a high realized PF.

## Tests

| Test | Rule |
|---|---|
| R1 | A real edge keeps PF above 1.25 at every stage with many orders |
| R2 | No edge, no book orders |
| R3 | Next-stage lanes = variants x lanes that ever validated |
| R1 | Latest 25 closes required at execution, with insufficient samples and PF rejections tracked |
| R4 | Fresh sets get exactly their lane's active-valid entries and start with no evaluations |
| R5 | Validity follows closed results only; too few samples is invalid |
| R6 | Minimum PF above 1 at every stage |
| C1 | No lookahead |
| C2 | Percent brackets time-exit at their minute hold |
| L1-L3 | Symbol independence, determinism, internal consistency, performance |
| G1 | Regression snapshot of a fixed dataset |

Run them with `node --experimental-strip-types --test src/lib/desk/stages*.test.ts`.

The coordinated replay accepts `--candidate-selection rolling` to compare all prequalified candidates in each symbol and indication at entry. Each candidate maintains its own closed reference tape. One position can be open per relation in this mode. The paper scorer evaluates a closed-candle signal at the next candle open and applies stop-first fills on ambiguous candles. The staged CLI accepts `--inherit-protection` to carry Main's stop rule into Real while evaluating Real's hold, size and pause independently.


### Paper feed and walk-forward accounting

Enable **Paper entries through Base → Main → Real → Exec** in the desk to use the incremental staged scorer. It evaluates from closed candles and takes the first fresh quote in the next candle as the paper opening price. Historical catch-up candles seed qualification, while opening intents are reserved for the current candle. The desk applies its position cap and scoped paper permissions. Staged entries use the selected lane's bracket, hold, and sizing. Existing overlay controls apply to the coordinated strategy profile.

The batch replay and incremental scorer share the same stage state machine. Historical candle opens and paper quote opens can have different prices. The default prehistory is 30 days, capped by each market's synchronized contiguous candles and the requested evaluation window. Automatic hold and pause lanes use independently configurable sample counts and candidate grids. Historical prehistory initializes the lanes; the feed polls quotes rather than streaming exchange fills.

Set `--max-open` on the staged CLI to apply the paper portfolio selector across markets. After a candle opens, capacity released by a close inside that candle becomes available at the following open.

The tuner pools exact gross gains and losses from the execution book. It reports the training frontier by PF, closes, and realized close-event drawdown. It chooses the candidate on the training folds and evaluates it on the withheld folds. Use `--baseline-only` for the production stage defaults. An insufficient window or a zero-trade result carries its own status in the output.

`node scripts/cts-h-pullback-study.ts --input capture.json --start ISO --end ISO` runs the experimental cross-market pullback study with an adverse-stop fill and a risk-capped quantity. Supply the same `--symbols` universe across folds and rerun with increased `--slip-bps` to test cost sensitivity.

## Axis and Block for staged replay

`--real-management plans.json` appends independent Axis and Block lanes below every qualified Main set. Supply an array with entries such as `{"id":"axis-block2","axisRatio":0.15,"block":{"count":2,"mode":"shared","ratio":0.12,"targetShare":0.60}}`. Each lane has its own closed results and competes through the existing Last-25 execution gate. Axis requires PF of at least 1.5 across 25 lane closes and two most recent positive closes. Block reserves part of the planned position and tests additions at favorable future opens with the original modeled stop-risk budget. Real variant results include Axis entries and Block adds during the evaluation window. The synchronized portfolio lab handles cross-symbol relation exposure and post-loss rules.

## Sequential Last lanes and Exec

The staged CLI defaults to one-minute candles and `--last-range 0,1,2,3,4,5`. Each stage creates one neutral control at 0 and positive-mean and negative-mean lanes at each nonzero sample count. Every branch maintains its own closed results. A negative mean over the newest subset can qualify only when the lane also clears the broader net, PF, drawdown and recent-evidence gates. The intended comparison is between separately evaluated short patterns inside otherwise qualified sets.

Use `--end <ISO timestamp>` to fix the exclusive evaluation end when the source includes later bars. Each market must have a candle in the final interval. The requested prehistory is preceded by 22 indicator warmup candles.

The target cost multiple compares fractions of entry price. A target exactly at the floor is eligible. For example, 30 basis points clears a 2.5× floor on a 12 bp round-trip cost.

The staged report counts the first failed check for each closed lane evaluation, separately for prehistory and evaluation. The order is minimum samples, positive window net, window PF, lifetime PF, drawdown, recent net, confidence and the Last sign. `qualified` counts closes that passed every stage check. These counts include shadow positions and repeated checks of the same lane. The separate `execution` counts describe the final Last-25 check at the next eligible entry.

### Walk-forward stage profiles

The tuner evaluates Base, Main, Real and Exec with all eleven Last 0–5 lanes. It selects a profile using the earlier folds and evaluates the frozen selection on later folds. Profiles need positive net in a majority of folds, positive pooled net, the minimum number of closed executions, sufficient pooled PF and drawdown within the cap. The default score gates are 25 closes, PF 1.15 and a peak drawdown of at most 1 settlement unit per fold. If no profile qualifies in training, the later folds report the baseline control.

| Profile | Base | Main | Real | Exec |
|---|---|---|---|---|
| Baseline | Window 50, min 8 | Window 10, min 8 | Window 25, min 8 | Window 25, min 12 |
| Responsive | Window 32, min 10 | Window 16, min 8 | Window 25, min 8 | Window 25, min 12 |
| Inherited protection | Baseline | Window 20, min 10 | Window 25, min 10, carry Main protection | Window 25, min 12 |
| Responsive path 25 | Window 32, min 10 | Window 16, min 8 | Window 25, min 8 | Window 25, min 12, confidence threshold 1.65; the separate exact Last-25 gate still requires all 25 closes |

Every profile is clamped to a maximum Real/Exec window of 25, including custom profiles passed to the replay API. Its minimum sample count is rejected if it exceeds that effective window. Responsive uses a confidence threshold of 1.65 in its first three stages. Profiles use the configured stage and TP-specific PF floors, the ordinary target cost floor and an independent exact Last-25 execution check. The staged replay CLI enables Auto PF with the same 0.05 margin and five-close recalculation default. Use `--stage-profile` to reproduce a profile. Its optional shared `--window` must accommodate every stage's minimum samples.

Carry-closed-evidence and shadow-propagation profiles from earlier experiments are no longer supported. They were removed because they allowed downstream evidence to outlive the required active-valid parent lineage. Archived trial results remain historical only; the current stage engine creates downstream entries only from active-valid parents.

The tuner compares the baseline, responsive and inherited-protection profiles by default. It now requests 30 days of prehistory and caps that request to archive availability while preserving at least three evaluation folds. Auto PF defaults to a 0.05 small-sample margin, four prior samples and recalculation every five closed results; these values can be overridden. Choose any of the evidence trials with `--stage-profiles`, for example `--stage-profiles baseline,responsive-path-25`.

```bash
node scripts/cts-h-stages-tune.ts --input m1.json --out tune.json \
  --intervals 1m --holds 24 --folds 3 --end 2026-12-10T18:00:00Z \
  --base-brackets brackets.json --progress
```

Each Real lane that qualifies starts a fresh Exec set with the same position configuration and management. Each Exec child has its own Last lane and closes, and entry requires its exact newest 25 results to meet the applicable PF floor. The paper scorer uses the same mode. Set `--last-range 0 --legacy-exec` to reproduce the earlier neutral Real-to-execution path.

The default stage grid uses Micro 36 bp and Low-Range 40 bp, each expanded through the configured TP/SL multiplier grid, plus equal 36, 38, 42 and 52 bp sprint brackets. It starts at the 36 bp modeled cost boundary. Tick, Scalp, Minimal and Short fixed-percent defaults were removed; explicit custom brackets remain available. ATR short/wide brackets remain selectable through `--ranges atr,micro` and are excluded by default. The 10-bar activity-confirmed breakout and imported/research indications remain selectable, but only the eight core indications are enabled by default until the staged replay validates more families. Real tests independent half, base and double hold limits, plus each long/short win/loss pause axis separately. The Settings page exposes the hold multiplier range and step, pause bars range and step, and independent minimum sample counts. `--range-min-pf` and `--bracket-min-pf` are JSON maps of PF floors. The strongest applicable floor controls every validation step, including the final Last-25 check. `--min-target-cost-multiple` controls the minimum target relative to modeled round-trip exchange cost. The default is three times the two taker legs including per-side slippage.

Staged desk paper uses cached public contract taker fees plus 1 bp of modeled adverse slippage per leg. It carries the same modeled cost into stop sizing, protection, marks and position closes. The venue schedule retains maker separately for portfolio replay with the explicit maker-target fill model.

The short-stop comparison adds the following pairs to the equal-distance sprint control. Both use a PF floor of 1.50 and the ordinary cost, sample, and Last-25 gates. Pass an array of the equal controls and these pairs through `--base-brackets`, and set the PF floors through `--range-min-pf`.

| Range | TP | SL | Hold |
|---|---:|---:|---:|
| Sprint 36bp tight stop | 36 bp | 30 bp | 2m |
| Sprint 38bp wider stop | 38 bp | 42 bp | 2m |

For large batch replays the Last grid processes independent indication and bracket batches in sequence and releases their state between runs. The staged CLI accepts `--batch-brackets` to adjust the working set, and `--progress` reports completed markets without changing the configured search. The report merges the winning candidate for each symbol, direction and candle using the same PF, full-window score and lane-order tie breaks, then applies portfolio capacity. Replay tests compare this path against the ungrouped engine.
