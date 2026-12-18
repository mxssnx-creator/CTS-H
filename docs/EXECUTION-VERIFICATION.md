# CTS-H execution verification checklist

- [x] **Lane construction.** The Last grid has neutral 0 and independent positive and negative windows 1–5. TP/SL pair, indication, direction and strategy have separate lane identities.
- [x] **Stage lineage.** Tests trace Base → Main → Real → Exec. A child set receives entries opened while its immediate parent was valid. Exec inherits the Real strategy and builds its own closed evidence.
- [x] **Eligibility.** Tests cover closed-only evidence, minimum samples, per-range and exact-bracket PF floors, minimum target after costs, drawdown caps, Exec's 12-close stage qualification and the separate exact Last-25 gate.
- [x] **Strategy calculations.** Tests cover Axis, Block counts 1–6, DCA, Relate, fast Signals and independent long/short cooldowns. The modeled stop-risk budget is unchanged by a volume increase.
- [x] **Fee accounting.** The replay separates contract maker and taker rates, marks fallback rates, deducts fees per fill, and tests the passive-target assumptions separately.
- [x] **Archive coverage.** The longer capture has 100 aligned markets and 11,580 closed minute bars per market. It includes SOL, XRP and BCH. The full configuration and fast-bracket diagnostics record separate evaluation and prehistory durations.
- [x] **Memory and ranking.** Grouped batch replay releases independent indication trees as it advances. A paired regression verifies the same stage totals, qualified candidates and globally ranked execution book as an ungrouped replay.
- [x] **Code verification.** The current full regression suite passes 391 tests with four skipped. Typecheck and Vite production build pass; lint reports zero errors and four existing warnings. A controlled positive fixture proves Exec may qualify at 12 closes while the final exact Last-25 PF gate still blocks until 25.
- [x] **100 markets with 20 days of prehistory.** The public-market archive contains 36,704 contiguous one-minute bars per market. Five-day staged and portfolio runs used 480 hours of prehistory. The staged window started and ended 22 minutes later to include its additional indicator warmup.
- [ ] **Forward profitability.** The frozen taker profile failed the independent holdout. The test recorded five closes and eleven orders, with net −0.0657 USDT, PF 0.4752 and peak drawdown 0.1564 USDT. The 25-close and PF 1.15 thresholds both failed.
- [ ] **Live parity.** Compare venue fills, fee roles, slippage and protection to the paper trace on a separately authorized connection.

## 100-market replay

The five-day replay ran from 12 to 17 December 2026 at 20:16 Europe/Vienna with 72 hours of prehistory. The six TP/SL pairs used equal target and stop distances from 30 to 90 basis points and separate PF floors. The full grid ran on a 24-hour evaluation window.

| Evaluation | Prehistory | Brackets | Base qualified | Main qualified | Real qualified | Exec qualified | Executed |
|---|---:|---:|---:|---:|---:|---:|---:|
| 24 hours | 48 hours | 111 | 27,178 | 23,144 | 197,844 | 0 | 0 |
| 24 hours | 168 hours | 6 | 1,543 | 107 | 0 | 0 | 0 |
| 5 days | 72 hours | 6 | 1,543 | 107 | 0 | 0 | 0 |

The counts include sets that qualified during prehistory. The five-day evaluation recorded 624 active Base closes and 60 active Main closes. The staged book remained flat across all 30 four-hour execution blocks.

A separate portfolio probe on the same dates compared taker and maker-target fills with identical strategy settings. Taker closed 55 positions across 143 orders, net +0.7399 USDT, PF 1.6893 and peak drawdown 0.4212 USDT. Maker-target closed 70 positions across 181 orders, net +0.6730 USDT, PF 1.5487 and peak drawdown 0.4709 USDT. Trend provided the gains in both models. The six exact fast brackets had zero fills. These modeled fills leave staged eligibility and independent forward profitability open.

The holdout used the same 100 demo markets from 17 December 2026 at 20:16 through 18 December at 08:00 Europe/Vienna. Both candidate profiles passed training gates. The selector froze the taker profile because its training net minus half its drawdown was higher. The forward evaluation recorded its own sample, profit and drawdown checks and preserved the original selection.

The full five-day demo portfolio configuration finished in 475 seconds with 155 closes, 380 orders, net −0.0669 USDT, PF 0.9765 and peak drawdown 0.5570 USDT. The 100-market public portfolio with 480 hours of prehistory had 37 closes and 96 orders at net −0.2233 USDT and PF 0.7461. The public staged run qualified 661 Base lanes and zero Main lanes. The public source supplied its own market histories and used a separate symbol universe.

Across 30, 42, 52, 60, 75 and 90 bp brackets, the TP-specific PF floors were 1.50, 1.45, 1.40, 1.35, 1.35 and 1.30. A matched flat 1.30 test qualified 15 additional Base lanes, and both tests qualified 107 Main and zero Real lanes. The flat floor produced no additional orders.

The Axis and Block comparison crossed two Axis ratios, six nonzero Block counts, two Block ratios and both shared and additive modes. The 50 independent management branches produced 11 closes and 43 orders, including 19 Block additions. The matched ten-scope recovery trial produced the same fills. Recovery and Axis uplifts did not trigger in that trial. The suite separately verifies real loss streaks, one-time increases per independent scope, and stop-risk limits.

## Cost and sprint follow-up

The matched public-market replay removed 29,594,499 rounding-related rejections from the exact 30 bp bracket at a 2.5× cost multiple. It still recorded zero Main qualifiers and zero executions. During evaluation, 51,516,652 of 52,217,319 Base checks failed first on nonpositive window P&L after costs.

The two-minute sprint comparison evaluated all 18 one-minute indications on 100 markets in each of two five-day windows. It compared equal 36/36 and 38/38 bp brackets with 36/30 and 38/42 bp target/stop pairs. All four cleared the 3× modeled cost floor. The earlier and later windows produced 382 and 180 Base lanes that ever qualified, all during prehistory. Neither window qualified a Main lane or executed a position.

The matched 24-hour Scalp and Signals replay found 23,280 cost rejections under taker targets and 15,358 under modeled maker targets. Neither model qualified an execution. All 100 source contracts supply public rates of 5 bp taker and 2 bp maker per leg. Staged paper applies the taker rate and 1 bp per leg of modeled slippage to qualification and paper position accounting. Account-specific rates and actual passive queue fills require separate evidence.

## Last-N and stage coordination trials

The four-stage tuner compared baseline, responsive and inherited-protection profiles on the public and demo 100-market archives. Each study used two 24-hour calibration folds and a later 24-hour fold, with 48 hours of prehistory per fold. Trials used all eleven Last 0–5 lanes, six brackets from 36/36 to 120/90 bp and a 3× cost floor. Every profile retained the separate exact Last-25 execution check.

| Study | Profile | Base qualified | Main qualified | Real qualified | Exec qualified | Executed |
|---|---|---:|---:|---:|---:|---:|
| Public calibration | Baseline | 2,959 | 418 | 0 | 0 | 0 |
| Public calibration | Responsive | 4,895 | 3,041 | 0 | 0 | 0 |
| Public calibration | Inherited protection | 2,959 | 285 | 0 | 0 | 0 |
| Demo calibration | Baseline | 2,483 | 1,049 | 0 | 0 | 0 |
| Demo calibration | Responsive | 4,229 | 4,754 | 24,952 | 0 | 0 |
| Demo calibration | Inherited protection | 2,483 | 812 | 0 | 0 | 0 |

Neither study selected a calibration profile. The later baseline controls produced 10,000 public and 49,688 demo Real qualifiers, with zero Exec qualifiers or executions. The qualification counts aggregate lanes that qualified at any time, including warmup.

The public later baseline created 110,000 Exec lanes. All 217,800 closed Exec checks were during warmup and failed the 12-close stage minimum. The responsive profile on the second demo calibration fold created 203,192 Exec lanes. All 241,692 warmup and 8,118 evaluation checks failed that same minimum. Neither diagnostic reached the separate Last-25 pre-entry decision.

## Evidence continuity trials

The closed-snapshot trial advanced the first eligible entry by 25 candles on a controlled positive fixture. The real public and demo calibration windows produced no Real lane with 25 closes to hand off. Continuing through Real alone added 8,151 blocked-entry shadow observations on the demo window. Continuing through Main and Real added 4,734,510. Both paths admitted zero entries. Broad shadow continuation through every stage exceeded the replay resource limits and was removed from the candidate profiles.

Requiring the final stage to evaluate a 25-close window before its separate entry PF check exposed the remaining bottleneck. All 4,937,064 evaluation checks had fewer than 25 closes in their own lane. No entry passed that check, despite 98,514 Real qualifiers that include warmup.

The same fixed profile ran as a diagnostic on a later 24-hour demo window with the same 100 markets. It added 4,060,650 blocked-entry shadow observations. All 4,261,950 Exec evaluation checks still failed the 25-close sample minimum. No order qualified, and the staged execution defaults remain in place.

## Exec 12-close gate and 100-market long-prehistory retest

The path-25 experiment had mistakenly set Exec's ordinary lane minimum to 25 even though the independent entry gate already requires 25 closed results. Exec now uses a 25-result rolling stage window and a 12-close minimum, so a lane can qualify and continue collecting evidence before it has 25 closes. This does not allow an early entry: the entry gate still reads exactly the newest 25 closes and requires PF above 1 and at least the applicable bracket floor. A deterministic positive fixture confirms that entries are rejected while the lane has fewer than 25 closes and can pass after the exact window is complete.

Both retests used 100 aligned public-market symbols, all 18 one-minute indications, all eleven independent Last windows (neutral 0 and positive/negative 1–5), six previously selected TP/SL controls, a 12-position portfolio cap and contract taker fees plus 1 bp per-side modeled slippage. Each market had contiguous one-minute bars. Calibration and forward windows did not overlap.

| Window | Evaluation | Prehistory | Exec lanes | Exec ever valid | Exec active closes | Exact Last-25 passes | Selected positions |
|---|---:|---:|---:|---:|---:|---:|---:|
| Calibration, ending 2026-12-13 07:00 UTC | 24 h | 467 h | 520,960 | 7,200 | 0 | 0 | 0 |
| Forward, 2026-12-13 07:00 to 2026-12-18 07:00 UTC | 120 h | 480 h | 1,171,940 | 60,604 | 0 | 0 | 0 |

The longer forward window still did not produce an executable four-stage path. Base recorded 66 evaluation closes at PF 0.6659, net −1.1923 USDT and peak drawdown 2.3028 USDT. Main, Real and Exec recorded zero active closes. Exec's 60,604 qualifying lanes include prehistory/shadow evidence; they did not correspond to active entries with all ancestors valid. No active Exec entry reached the final Last-25 check. The new gate removed the artificial 25-sample minimum, but upstream path qualification and negative Base performance remain blockers. This result is not positive, so the profile is not promoted to defaults and the PR remains unmerged.

In the separate public portfolio comparison, the trend control had zero orders. The trend, ADX and Signals profile produced 13 closes and 30 paper orders during calibration, with net −0.3451 USDT and PF 0.1497. Neither profile qualified for the later portfolio replay. The later trend control remained flat.

## Longer default prehistory and independent evaluation settings

- [x] **Longer default.** Replay prehistory defaults to 30 days. Offline replays cap that request to synchronized contiguous data after warmup and the evaluation window. Explicit prehistory requests remain strict.
- [x] **PF defaults.** The overall/minimum PF defaults are lower while remaining above 1. TP-specific Sprint/Micro floors were lowered to 1.15–1.25. The 25-close execution gate remains exact and requires PF above 1 and at least the applicable TP floor.
- [x] **Batched Auto PF.** Default small-sample margin is 0.05, prior sample count 4, recalculation every 5 new closed results. Stage PF floors update per lane; the execution gate still requires exactly the latest 25 closes.
- [x] **Hold-time lanes.** Settings expose automatic hold evaluation, independent closed-sample minimum, and candidate multiplier minimum/maximum/step. Default candidates are 0.5×, 1×, 1.5× and 2× each bracket's base hold.
- [x] **Pause lanes.** Settings expose automatic pause evaluation, independent closed-sample minimum, and pause-bar minimum/maximum/step. Long-win, long-loss, short-win and short-loss are each evaluated in their own lane; default positive candidates are 2 and 6 bars.
- [x] **Four-hour audit.** The staged replay now records active closes by stage and portfolio executions in four-hour blocks for HTML reporting.
- [x] **Code verification.** The current full test suite passes 391 of 395 tests; four are skipped. TypeScript typecheck and the Vite production build pass. Lint reports four existing warnings and no errors.
- [x] **100-market five-day replay.** All 100 markets, 18 indications, six TP/SL brackets and 11 independent Last-N lanes were processed. Requested 720-hour prehistory was capped to the available 491.37 hours.
- [ ] **Positive forward performance.** The replay produced 102 active Base closes at PF 0.5195, net −2.7038 USDT and drawdown 2.7150 USDT. Main, Real and Exec had zero active evaluation closes; zero entries passed Last-25 and the executed book remained flat. More Base closes did not improve profitability.
- [ ] **Promotion and merge.** Do not promote the configuration or merge PR #12 until a non-overlapping forward window produces positive executed net and PF above 1 after the modeled costs.

The detailed stage, bracket, Last-N, variant, qualification and four-hour tables are in [CTS-H-100-Market-Last-25-30d-Prehistory.html](CTS-H-100-Market-Last-25-30d-Prehistory.html). This was a historical public-market simulation, not live execution. It reuses the 100-market archive used in the earlier holdout study, so it is a sensitivity retest rather than independent out-of-sample evidence.

## 8-market random 10-day replay

The seeded sample selected 10 distinct UTC dates from the available 28 November–17 December 2026 archive: 2, 5–9, 11–13 and 15 December. Each window used eight symbols, 72 hours of prehistory, 22 warm-up bars and 24 hours of evaluation. This fits inside the requested two-month range, though the supplied archive spans only 19 days.

The full indication sweep covered all 25 indication families and the 15/20/30/36 bp Tick, Scalp, Micro and Sprint brackets. With 5 bp taker fees per side plus 1 bp slippage per side, the 3× round-trip cost floor was 36 bp. Tick, Scalp and Micro30 were cost rejected. Sprint36 passed the cost filter, but no Base lane stayed valid at an evaluation end; no downstream Real or Exec lane produced an execution.

Defaults were then narrowed to the eight core indications and 12 Micro/Low-Range/sprint bracket configurations; the ATR short/wide grid became opt-in. The 10 exact-default stage runs processed 168,960 Base lanes in 24.1 seconds of stage compute (2.16–2.76 seconds per 24-hour window), with progress on all eight markets. No lane was valid at a window end, no Exec lane was created, and the final exact Last-25 execution check was not reached.

The portfolio replay used the updated Micro-only range and default candle-based sources across 10 days. It processed 1,540,208 candidates in 40.9 seconds of compute. The cost gate rejected 22,684 candidates (1.47%); PF/evidence checks rejected 1,484,417 and no candidate was admitted. There were zero closes and zero orders, so net and PF are undefined. Leader, flow and alert sources were not supplied with events and remain opt-in rather than labeled losing.

The 4-hour stage/book rollups, daily lane counts, indication/range summaries and per-source rejection ledger are in [CTS-H-Random-8-Market-10-Day-Costed-Simulation.html](CTS-H-Random-8-Market-10-Day-Costed-Simulation.html). The PR can be updated with these changes, but stays unmerged until a separate positive forward profile passes its PF and Last-25 conditions.
