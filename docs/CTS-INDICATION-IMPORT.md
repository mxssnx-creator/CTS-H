# Cross-CTS indication and Signals import

This import brings complementary indication families from the CTS codebase into the CTS-H staged OHLCV path. It
does not copy historical PF claims into CTS-H. Each signal is calculated from completed local candles and is gated
through the same Base → Main → Real → Exec validation path as the existing indications.

## Source families reviewed

| Project source | Reusable family | CTS-H handling |
| --- | --- | --- |
| CTS-C `shared/cts-indications` and `docs/SIGNALS-RESEARCH-20261112.md` | ADX trend/pullback, oscillator reclaim, diverse source families and a multi-source coordinator | Added ADX directional transition, stochastic/CCI reclaim, rolling VWAP and a distinct-family `Signals` coordinator. The imported source ratios are not treated as proven entry thresholds. |
| CTS-K-N `docs/common-indicators.md` and `lib/common-indicators/ao/` | Common OHLCV indicators, including PSAR, ADX, RSI, volume and structure families | Added local PSAR reversal, OBV confirmation, stochastic, CCI and rolling VWAP features to `Series` and the indication board. |
| CTS-A-O `shared/cts-indications/source-manifest.json` | Versioned shared indication implementations and source identities | Used as an implementation inventory. The October 2026 Signal PF report was explicitly withdrawn after finding a runtime parity error, so its PF values were not imported as evidence. |
| CTS-S / CTS-A-O `shared/cts-trend-breakout/signals.mjs` | Trend and breakout profiles across 1/5/15/30-minute frames and recovery, efficiency, activity and range features | CTS-H already uses this shared package for its four registered minute research indications. They remain minute-only and are still stage-qualified. |
| CTS-H `portfolio-indicators.ts` and `portfolio-signals.ts` | RSI, PSAR, Bollinger, ADX, source-family combination and external leader/flow/alert inputs | Retained as the portfolio signal path. External inputs remain distinct from the local candle-based signal coordinator. |

## Added CTS-H indications

| Indication | Rule summary | Data requirement |
| --- | --- | --- |
| ADX directional trend | ADX(14) strength gate with a fresh +DI/−DI direction transition | Completed bars and Wilder-smoothed directional movement |
| PSAR reversal | Emits only when the Parabolic SAR trend state flips | Completed OHLC bars |
| Stochastic extreme reclaim | %K/%D cross while the oscillator is at an extreme | 14-bar range and 3-bar %D |
| OBV trend confirmation | OBV crosses its EMA in the direction of recent price movement | Completed close and volume |
| CCI extreme reclaim | CCI(20) returns through ±100 | Typical-price rolling mean deviation |
| Rolling VWAP cross | Price crosses a 60-bar volume-weighted typical price with direction and activity checks | Completed OHLCV; no wall-clock feed |
| Multi-source confirmation (`Signals`) | Requires two distinct source families on one side, with no opposing family vote; emits on the transition into agreement | Existing and added local OHLCV indications |

These are candidates for the staged evaluator, not claims of profitability. Configuration selection, costs, closed
sample counts, Last-N checks, minimum PF and downstream validation remain responsible for deciding whether any
candidate can execute. A registered signal can correctly emit and still fail those gates.

## Processing and test coverage

- The indication catalog drives the Settings checkboxes and staged configuration expansion.
- Only the eight established core indications are enabled by default after the 8-market replay. Imported
  cross-CTS and minute research families remain available for explicit evaluation, but are opt-in until they
  qualify through forward PF gates.
- `signalAt` memoizes per-series/per-indication traces so that the added Signals coordinator can reuse the same
  causal source values without rescanning each source for every bracket.
- Tests check causal invariance, actual candidate emission for each imported family, opt-in default status, and the
  existing closed-bar/next-open replay path.
- Signals must still pass post-Base and exact Last-25 execution qualification; no candidate is forced into execution.
