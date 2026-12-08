# Checklist: positive executed PF

Status is what is true on the branch today. A box is ticked only when the evidence exists and was produced under the rules below.

## Evaluation rules (fixed before any new result)

- [x] Selection uses prehistory only. The trade window is scored once and never used to choose a config.
- [x] Costs are charged on every leg (`POSITION_RT_COST_PCT`), and net is after cost.
- [x] PF is computed by `profitFactor` everywhere. PF 1.0 is neutral and 1.1 is the floor.
- [x] The gate arithmetic (lane PF, count, net, floors) is recomputed independently (`lanes-audit.test.ts`).
- [ ] A holdout exists that no selection, tuning or study has touched. **Not yet.** Every historical window in this repo has been used for selection or testing at least once.
- [ ] The forward ledger reaches the pass count (84 periods at PF ≥ 1.10, net positive). **Not met.** 9 periods since restart, PF 0.49.

## Results to date (what the evidence says)

- [x] Forward ledger (frozen config, paper): PF 0.49 over 9 post-restart periods, 240 closes, net −2.14.
- [x] Six consecutive 48 h sim windows (frozen config): 1 of 6 windows positive, net −3.31.
- [x] 3-day, 30-market sim: 104 closes, net −0.89, PF 0.74.
- [x] Staged study on 36 markets: no variant passes on every window.
- [x] Prehistory PF 3.45 against live PF 0.77 (selection bias; diagnosis in `reports/sim-series-2d-20/pf-diagnosis.txt`).

## Cross-project check

- [x] `Stable-01` README: its 1m and 5m presets start with no indications enabled, because none cleared PF 1 on both routes. Its 15m preset (MACD, wider targets, 240-minute hold, 1.35 minimum PF) is an untested candidate here.
- [x] `cts-trend-breakout-native-h-20261208`: 185 indication, bracket and direction groups, **none net positive in both folds**. The best short (PF 1.105) rests on nine trades, and its second fold was empty.
- [x] `cts-h-hourly-strategies`, `cts-h-intraday-research`, `cts-h-replay-calibration`, `codex/cts-h-independent-set-gates`: same protocol text; no positive result on a separate holdout is stated.
- [x] `CTS-C`: its own docs show negative validation windows (net −97.5 fit, −119.3 validation).
- [ ] Any indication from another project added here, evaluated on data none of us used to pick it. **Not done.**

## Stages and gates

- [x] Base, Main, Real and Exec lanes are gated by PF floor, last-N window and count.
- [x] A cell must be proven (lifetime PF over floor, positive net) before it is valid (PR #5 rule, merged).
- [x] An indication must pass the Base check before it trades (PR #5, merged).
- [x] Post-Base directional replay and trend/breakout research indications are merged (PRs #6, #8, #9), with research indications kept off the 1-hour coordinated list.

## Execution and safety

- [x] Automatic gate with caps (2.5 USDT per position, one open position, 0.5 USDT daily stop) and a PF pause (last 20 closes below 1.10). Tested.
- [x] Demo round trip on VST: open, bracket verified, close, flat. Fixed the take-profit working-type check (MARK_PRICE).
- [ ] Mainnet (x01). **Not started.** The x01 key pair has been pasted into chat and has not been rotated.
- [ ] Positive executed PF on demo or live. **Not met.**

## Limits, caps and ceilings

- [ ] Raise search ceilings (more configs, more indications). **Not done.** A larger search over the same data raises the rate of false positives; it would need a fresh holdout before it could be trusted.

## Next pre-registered test (not yet run)

1. Take one candidate from another project: the `Stable-01` 15-minute MACD preset, with its own floors fixed in advance.
2. Capture 15-minute candles from the forward feed only, after this checklist's commit time.
3. Judge it on the same success rule (`reports/forward-axis/success-rule.json`), with its own count starting at zero.
4. Do not tune its settings on any window it is judged on.

## What would make this checklist complete

- A holdout that has never been used (only new candles, or a source of history none of this work has touched).
- A config that passes the success rule on that holdout, with the count met.
- Rotated x01 keys before any real-money order.
