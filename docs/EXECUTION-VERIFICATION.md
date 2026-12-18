# CTS-H execution verification checklist

- [x] **Lane construction.** The Last grid has neutral 0 and independent positive and negative windows 1–5. TP/SL pair, indication, direction and strategy have separate lane identities.
- [x] **Stage lineage.** Tests trace Base → Main → Real → Exec. A child set receives entries opened while its immediate parent was valid. Exec inherits the Real strategy and builds its own closed evidence.
- [x] **Eligibility.** Tests cover closed-only evidence, minimum samples, per-range and exact-bracket PF floors, minimum target after costs, drawdown caps and the final exact Last-25 gate.
- [x] **Strategy calculations.** Tests cover Axis, Block counts 1–6, DCA, Relate, fast Signals and independent long/short cooldowns. The modeled stop-risk budget is unchanged by a volume increase.
- [x] **Fee accounting.** The replay separates contract maker and taker rates, marks fallback rates, deducts fees per fill, and tests the passive-target assumptions separately.
- [x] **Archive coverage.** The longer capture has 100 aligned markets and 11,580 closed minute bars per market. It includes SOL, XRP and BCH. The full configuration and fast-bracket diagnostics record separate evaluation and prehistory durations.
- [x] **Memory and ranking.** Grouped batch replay releases independent indication trees as it advances. A paired regression verifies the same stage totals, qualified candidates and globally ranked execution book as an ungrouped replay.
- [x] **Code verification.** Typecheck and the Vite bundle build passed. The regression suite passed 378 tests with four skipped, including a positive synthetic Exec fixture.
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
