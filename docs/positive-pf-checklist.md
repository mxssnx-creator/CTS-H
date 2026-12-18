# Checklist: positive executed PF

Status is what is true on the branch today. A box is ticked only when the evidence exists and was produced under the rules below.

## Evaluation rules (fixed before any new result)

- [x] Selection uses prehistory only. The trade window is scored once and never used to choose a config.
- [x] Costs are charged on every leg (`POSITION_RT_COST_PCT`), and net is after cost.
- [x] PF is computed by `profitFactor` everywhere. PF 1.0 is neutral and 1.1 is the floor.
- [x] The gate arithmetic (lane PF, count, net, floors) is recomputed independently (`lanes-audit.test.ts`).
- [x] Two forward configs run separately, each with its own count and its own success rule:
  - the frozen config (`reports/forward-axis`, configHash `f4b1ba8a…`, rule committed 2026-12-03), and
  - the kn-port config (`reports/forward-kn-port`, configHash `38a92a2e…`, frozen at commit `3d7ab3c` on 2026-12-08). Its rule is `reports/forward-kn-port/success-rule.json`.
- [x] The kn-port config was run on the 48h / 20-market diagnostic window, with the other sim variants, before its freeze. That window is not judged.
- [ ] A holdout exists that no selection, tuning or study has touched. **Not yet.** Every historical window in this repo has been used for selection or testing at least once.
- [ ] The frozen forward ledger reaches the pass count (84 periods ending after the rule's commit, PF ≥ 1.10, net positive). **Not met.** The count is 6 of 84 at the time of this commit (PF 0.71, net −0.66). The runner is still backfilling and the count rises as its rows arrive (the checklist report shows the live count).
- [ ] The kn-port forward ledger reaches its pass count (84 periods after its freeze, same pass test). **Running.** First period is due after 2026-12-08T12:00Z.

## Results to date (what the evidence says)

- [x] Forward ledger (frozen config, paper), at this commit: 40 rows, 2026-11-27 20:00Z to 2026-12-04 12:00Z, all backfilled from closed candles (scored about 100 hours after each period closed). Across all rows: 835 closes, net −3.41, PF 0.76. The rule judges only periods ending after its commit (2026-12-03 12:40Z): 6 periods, 109 closes, net −0.66, PF 0.71, so the count is 6 of 84. Those six are out-of-sample for the frozen config, since their candles did not exist when the rule was committed, but they were not scored in real time. Earlier rows, before the rule's commit, do not count (34 rows, 726 closes, net −2.75, PF 0.77). The "9 periods" figure in earlier notes counted from the runner's restart, which the rule does not.
- [x] Three ledger rows (2026-11-28T08:00Z, 2026-11-30T00:00Z, 2026-11-30T04:00Z) came from partial captures, 55 of 60 markets. They are kept as written. Excluding them would change the frozen rule, and any change restarts its count. That is an open decision.
- [x] Older six-window series (frozen config, `reports/sim-series-2d-20/`, run before the coordinated-leg orders change, so its `orders.json` is a standalone trace): 1 of 6 windows positive, net −3.31. Superseded by the series below for comparison; kept as written.
- [x] 3-day, 30-market sim, window ending 09:00Z (`reports/sim-3d-30`, frozen config): 104 closes, net −0.89, PF 0.74. Its `orders.json` is also a standalone trace; `sim.md` and `hourly.json` are the reliable files.
- [x] 3-day, 30-market sim, window ending 11:00Z (`reports/sim-3d-30-kn`, regenerated with coordinated-leg orders and an audit line that matches net in both): frozen 147 closes, net −0.91, PF 0.80; kn-port (Axis gate plus Block recovery) 38 closes, net −1.81, PF 0.20. Not judged. The kn variant fired far fewer entries on this window. Shorts lost in both (frozen −3.02 on 65 short legs, kn −2.00 on 30).
- [x] Staged study on 36 markets: no variant passes on every window.
- [x] Prehistory PF 3.45 against live PF 0.77 (selection bias; diagnosis in `reports/sim-series-2d-20/pf-diagnosis.txt`).
- [x] Per-set max hold (`hold-calc.ts`, opt-in `holdAuto`): hold limit is the 90th percentile of the set's take-profit holds plus one bar, recalculated every N closes (default 6). Diagnostic, not judged: on the six 48h windows it never leaves the 24-bar ceiling (too few fills per set), so results equal frozen; on the 3-day / 30-market window N=6 equals frozen (net −0.91, PF 0.80), N=3 gives −0.97 / 0.79, N=2 gives −0.75 / 0.83. No measurable effect at 1h; it is not in either forward config.
- [x] Six-window diagnostic series, both variants on identical captures (not judged; `reports/sim-kn-series-2d-20/`; orders are now the coordinated legs and each `sim.md` has an audit line that matches net in all twelve runs). Windows: 48 h each, 20 markets, ending at `SIM_BACK_HOURS` 0, 48, 96, 144, 192 and 240 hours before the run (2026-12-08). Frozen: net −0.36 over the six, PF 0.97 pooled, 393 closes, 2 of 6 windows positive. kn-port: net +0.73, PF 1.15 pooled, 191 closes, 3 of 6 positive. Caveats: back-0 is almost the window looked at before the kn-port freeze; the older windows overlap the frozen runner's backfilled periods (not holdouts for it); and six windows is a small sample, where results swing widely between windows. The kn-port number here is a diagnostic only. Its judged result is the forward ledger.
- [x] Diagnostic (not judged, one window, looked at before the kn-port freeze): 48 h / 20 markets, cached capture. Frozen config: net 0.380, PF 1.21, 72 closes. kn-port (Axis gate plus Block recovery): net 0.620, PF 1.80, 38 closes. Axis gate alone: net 0.689, PF 1.76. Block recovery alone: net 0.578, PF 1.28. Block count model: net −0.056, PF 0.98. One window is not a result, and the kn-port number is not a clean test.

## Cross-project check

- [x] `Stable-01` README: its 1m and 5m presets start with no indications enabled, because none cleared PF 1 on both routes. Its 15m preset (MACD, wider targets, 240-minute hold, 1.35 minimum PF) is an untested candidate here.
- [x] `cts-trend-breakout-native-h-20261208`: 185 indication, bracket and direction groups, **none net positive in both folds**. The best short (PF 1.105) rests on nine trades, and its second fold was empty.
- [x] `cts-h-hourly-strategies`, `cts-h-intraday-research`, `cts-h-replay-calibration`, `codex/cts-h-independent-set-gates`: same protocol text; no positive result on a separate holdout is stated.
- [x] `CTS-C`: its own docs show negative validation windows (net −97.5 fit, −119.3 validation).
- [x] CTS-K-N's Axis (`deriveAxisTrades`) and Block (`lib/block-count-state.ts`, `deriveBlockTrades`) ported as opt-in models, tested against K-N's own fixtures (`entry-gates.test.ts`).
- [ ] CTS-K-N's ladder-style Axis (rung spacing, per-range tapes) and its per-configuration block sets are not ported. This repo's Axis is the gate only.
- [x] CTS-C's Block (`shared/cts-lastn/blocks.ts`) compared with K-N's. It is a different implementation: 1,560 policies against K-N's 1,040, short counts 5 to 20 in steps of 3 (K-N: 12, 16, 20, 24), signed Exec blocks that need positive evidence after costs (`lastRequiresPF`), a pass rule for negative polarity of gl ≥ gp × minPf, and compensated sums for near-cancelling totals. Not ported, and its results are not compared here.
- [x] CTS-K-V and CTS-K-C compared (read-only shallow clones; both have the same coordinator, `lib/strategy-coordinator.ts`, with the same Block formula). Their **Block** is a volume multiplier by live open positions on the symbol, `m(n) = 1 + (n − 1) × ratio` (ratio 0.25 to 3.0, stack 2 to 8, default 3). It has no per-count PF floors, no count tapes, no lifecycle and no pause. Their **Axis** is a Cartesian grid of Sets over prev 0 to 12, last 0 to 4, cont 0 to 8 and pause 0 to 8. The pause axis there is a last-N validation window, not K-N's skip-after-losses gate, and nothing in that grid is ported here. K-V and K-C differ only in limits (live Sets 500 against 400, real Sets 12000 against 20000) and in K-C's carried scalar fields. Neither repo's results were run here.
- [ ] Any indication from another project added here, evaluated on data none of us used to pick it. **Not done.**

## Stages and gates

- [x] Base, Main, Real and Exec lanes are gated by PF floor, last-N window and count.
- [x] A cell must be proven (lifetime PF over floor, positive net) before it is valid (PR #5 rule, merged).
- [x] An indication must pass the Base check before it trades (PR #5, merged).
- [x] Post-Base directional replay and trend/breakout research indications are merged (PRs #6, #8, #9), with research indications kept off the 1-hour coordinated list.
- [x] Axis gate and Block count models are opt-in (`axisModel`, `blockModel`), default off. The frozen settings do not change, and the frozen sim reproduces its recorded result.
- [x] The paper engine runs the same gate and count decisions as the replay (`live-gates.ts`, commit `73ab623`). Gate and count state is in memory and starts empty after a restart, as the relation ledger does.
- [ ] Block pause is recorded but not enforced in either path.

## Execution and safety

- [x] Automatic gate with caps (2.5 USDT per position, one open position, 0.5 USDT daily stop) and a PF pause (last 20 closes below 1.10). Tested.
- [x] Demo round trip on VST: open, bracket verified, close, flat. Fixed the take-profit working-type check (MARK_PRICE).
- [ ] Gated entries (shadows and counts) on demo or live: not exercised. The paper engine has the logic and tests, but no run on real orders.
- [ ] Mainnet (x01). **Not started.** The x01 key pair has been pasted into chat and has not been rotated.
- [ ] Positive executed PF on demo or live. **Not met.**

## Limits, caps and ceilings

- [ ] Raise search ceilings (more configs, more indications). **Not done.** A larger search over the same data raises the rate of false positives; it would need a fresh holdout before it could be trusted.
- [ ] The kn-port Block count model is not in the forward config (only Block recovery is). Its effect on the count-model variant is shown only in the diagnostic, which is not judged.

## Next pre-registered tests

1. **In progress:** kn-port forward test (`reports/forward-kn-port`). Runner started 2026-12-08T12:00Z, no backfill. Judged on 84 periods ending after commit `3d7ab3c`, PF ≥ 1.10 and net positive. Lanes and parameters unchanged on the ledger.
2. **Not started:** the `Stable-01` 15-minute MACD preset as a candidate, with its own floors fixed in advance. Capture 15-minute candles from the forward feed only, after this checklist's commit time. Judge it on the same success rule with its own count from zero. Do not tune its settings on any window it is judged on.

## What would make this checklist complete

- A holdout that has never been used (only new candles, or a source of history none of this work has touched).
- A config that passes the success rule on that holdout, with the count met.
- Rotated x01 keys before any real-money order.
