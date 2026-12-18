# CTS-H portfolio paper lab

The minute replay and public quote lab use the same paper portfolio engine. The capture command subscribes to public market data. The existing CTS-H desk and exchange routes are separate from these command-line workflows.

## Replay

```bash
npm run desk:portfolio -- --input capture.json --start 2026-12-12T16:35:00Z --end 2026-12-17T16:35:00Z --ranges micro,minimal,short,normal,long
npm run desk:portfolio -- --input capture.json --start 2026-12-12T16:35:00Z --end 2026-12-17T16:35:00Z --tactics rsi,psar,bollinger,adx,technical,reversal,signals
npm run desk:hyperliquid-feed -- --symbols BTC,ETH,LINK,SOL --seconds 90 --out quotes.jsonl
npm run desk:quote-lab -- --input quotes.jsonl --meta hyperliquid-meta.json --tp-bps 24 --sl-bps 16 --hold-seconds 15
```

Set the replay dates to the capture's actual coverage. The normal portfolio replay requires at least 480 hours of contiguous closed prehistory on every selected symbol, including BTC. All available synchronized prehistory is replayed with paper admission disabled. Use `--diagnostic-pre-hours` for explicitly labeled shorter archive comparisons. Use `--diagnostic-gates` for comparisons that disable a PF gate or relax evidence maturity. For Hyperliquid, `--funding` accepts records with `symbol`, millisecond `t` and signed decimal `rate`. Funding is assigned to the containing minute and applied to positions carried into that minute. `--signals` accepts a JSON array with `id`, `symbol`, `source`, `tactic` (`flow`, `leader`, or `alert`), `side` (1 or -1), millisecond `t`, `reference`, and optional `action` (`enter` or `exit`). Use feed or alert availability time for `t`. Leaders are explicit public addresses passed to the capture command through `--leaders`.

Use `--progress` to print the replayed minute, timestamp and elapsed time to stderr every four replay hours. JSON results stay on stdout.

## Signal and execution stages

1. Build signals from closed candles and timestamped sources. The native families are trend breakout, BTC and market-relative pullback, range grid, and volume acceleration with relative strength and market breadth. Signals Combined requires multiple families and a two-thirds vote. Trend-Dominant requires 80% agreement and the trend regime. Price tactics share one vote, conflicting family votes cancel, and each consensus mode and family combination has its own identity.
2. Reject stale or chased entries and brackets that fail executable spread, tick, fee, slippage, or minimum net reward/risk checks. Hyperliquid quote fills use visible best bid/ask size. Minute fills apply the supplied slippage to OHLC execution assumptions, with stop priority on ambiguous bars. For Hyperliquid the fee model uses base taker prices on both legs.
3. Run independent closed-trade shadow lanes by market, tactic, source, direction, position range and exit. The CLI defaults to the shortest `micro` range; `--ranges` can select native, minimal, short, normal and long for explicit comparisons. `--exits` selects fixed, break-even, trail and runner with distinct TP and trailing handling.
4. Require the previous 25 closed net results and lane PF 1.05 by default. The `micro` range has its own 1.15 PF floor. Deduplicated tactic and portfolio reference tapes require at least 12 closed samples and hold up to 25, with default PF 1.05. Related tapes for symbol-direction, tactic-direction-regime, and portfolio direction must each mature and clear the 1.05 floor. Store the admission-time PFs with each executed paper position. The engine keeps collecting shadow fills while paper admissions pause.
5. Size against overall slots and directional and tactic-direction exposure. Axis requires lane PF at least 1.50, two positive consecutive shadow closes, and at least two mature related tapes clearing the stronger of 1.10 and the configured relationship floor. `--axis-ratio .35` permits up to 35% additional notional with spare slots. The uplift decreases with total and group position counts. The same absolute stop-risk budget still applies. Use `--axis-ratio 0` for a matched comparison.
6. Apply short loss-streak pauses, hourly loss checks, a portfolio drawdown latch and optional hourly profit lock. Report net closed P&L, marked equity, four-hour and hourly rollups in the report, and entry, slice and exit counts. On quote replay, the 250 ms frame clock measures eligibility for paper execution. Verify venue latency and queue behavior in a dedicated environment before making HFT capacity claims.

The ARX comparison informed the scoped design below. Each row describes the idea implemented locally.

| Article example | CTS-H paper capability |
|---|---|
| ARX | Regime scoring, family agreement and exposure ratios |
| Hyperdash | Bounded chase, sliced entry and trailing |
| Mizar | Source-scoped closed history and drawdown checks |
| Coinrule | Configurable independent entry and exit rules |
| goodcryptoX | Range lanes, capped grid add and timestamped alerts |
| Hyperbot | Observed market flow and an explicit leader allowlist |
| OctoBot | Composable tactics, ranges and exit profiles |

## Technical and reversal research lanes

The named technical tactics are available through `--tactics`. Combine them with the default tactics for a portfolio comparison. `--indicator-configs` accepts comma-separated source IDs to isolate a subset. Each configuration has its own symbol, direction, range and exit Last-25 tape. The closed-bar calculators use streaming Wilder averages or a fixed-size rolling window and reset after data gaps. The candle classifier adjusts stops and targets to recent range and blocks countertrend oscillator signals in a strong adverse trend. For combined Signals, the technical indicators and native price patterns contribute one shared price-family vote.

`--evidence-scope source` also keys supporting tactic and tactic-direction-regime tapes by source configuration. The portfolio, symbol-direction, and portfolio-direction tapes remain portfolio-wide. The normal admission floors and sample counts apply in both modes. Keep chronological evaluation windows separate when comparing the scopes.

| Tactic | Source IDs and conditions |
|---|---|
| RSI | `rsi-7-25`, `rsi-14-30`, `rsi-21-35`. Recovery from oversold or reversal from the symmetric overbought level. |
| Bollinger Bands | `bollinger-12-1.75`, `bollinger-20-2`, `bollinger-30-2.25`. Re-entry within a band estimated from the preceding closes. |
| PSAR | `psar-0.015-0.15`, `psar-0.02-0.2`, `psar-0.03-0.24`. Direction changes after price crosses the prior-state SAR. |
| ADX | `adx-7-20`, `adx-14-25`, `adx-21-28`. Directional change or fresh strength confirmation above the configured threshold. |
| Technical combinations | RSI plus Bollinger Bands or PSAR plus ADX, with agreement on a closed bar. |
| Reversal | Sweep and exhaustion configurations use volume, a range-boundary reclaim, relative underperformance or outperformance, and BTC direction. |

Indicator methods and reversal context are documented by [Fidelity on RSI](https://research2.fidelity.com/fidelity/research/reports/release2/Research/ETFTradingCentral.asp), [Fidelity on Bollinger Bands](https://www.fidelity.com/webcontent/ap010098-etf-content/18.07.0/help/research/learn_er_glossary_1.shtml), [Fidelity on PSAR](https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/PSAR), [Fidelity on DMI and ADX](https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/DMI), and [de Groot et al. on turnover costs and reversals](https://www.sciencedirect.com/science/article/pii/S0378426611002263).

## Exposure and sizing experiments

`--risk-fraction` controls the stop-risk budget relative to base order notional. `--max-size-ratio` caps reserved notional and `--min-size-ratio` rejects a first tranche below a fraction of base notional. `--directional-share` and `--group-share` limit the fraction of total reserved exposure available to a side and a tactic-direction group. `--max-exposure` limits the full portfolio. Axis increases eligible notional only within the resulting headroom. The default `--risk-profile low-drawdown` uses `.005` stop-risk fraction, `.55` directional share, `.30` tactic-direction share, `.05` minimum size ratio, `.80` maximum size ratio, `96` total reserved exposure and `.15` maximum Axis uplift. Use `--risk-profile standard` to reproduce the original sizing baseline. P&L and drawdown comparisons remain in the same quote units across variants.

Research and venue references are available through the [ARX comparison](https://arx.trade/blog/best-hyperliquid-trading-bots/), [Hyperliquid fee table](https://hyperliquid.gitbook.io/hyperliquid-docs/trading/fees), [Hyperliquid WebSocket subscriptions](https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/websocket/subscriptions), and [The Price Impact of Order Book Events](https://arxiv.org/abs/1011.6402). PF and loss limits govern prospective eligibility. Realized net, PF and drawdown depend on future prices, gaps and liquidity.

## Axis, Block and relation experiments

`--axis-ratios 0,.15,.35 --block-counts 0,1,2,3,4,5,6 --block-ratios .12 --block-modes shared,additive` creates independent management lanes. Count zero compares Axis alone. Every branch has a separate 25-close tape and tactic support tape. Shared Block spreads a total ratio across rungs. Additive Block applies the ratio per rung, up to 0.75 total. The ratio determines the reserved portion of entry size, and each eligible favorable open can fill one rung inside the configured portion of the target distance. The per-position stop-risk limit, portfolio reservations and ordinary execution gates apply throughout.

`--relation-exposure '{"source":0.10,"config":0.08,"exit":0.35}'` applies all three caps concurrently. Valid scopes are `overall`, `symbol`, `side`, `symbolSide`, `tactic`, `source`, `range`, `exit`, `config` and `set`. Source distinguishes indication or tactic input. Config combines tactic, source, range, exit and management. Set further includes symbol and direction.

`--relation-sizing '{"overall":{"losses":2,"multiplier":1.10},"set":{"losses":3,"multiplier":0.65}}'` tests sizing after closed paper losses. Each scope keeps its own streak. The strongest throttle takes precedence. Eligible increases use the largest matching multiplier and require a passing Last-25 lane, two recent shadow wins, mature related PF and drawdown headroom. The position retains its pre-increase stop-risk budget. Only the scopes whose multiplier set the increase use up their current streak. A winning close resets that scope for future losses. Rules apply only to the research replay where enabled. Fills include the selected management ID, funded Block additions, entry notional and any applied recovery adjustment.

## Chronological profile selection

`--relation-evidence independent` collects separate shadow reference positions for each symbol and direction, plus independent positions for each tactic, direction and regime. Both collections admit only lanes whose exact last 25 closes already pass the configured PF floor. The portfolio and tactic reference books keep their ordinary caps, and the actual paper book still has one position per symbol. Independent tapes have to mature and clear the same relation PF threshold.

`--candidate-ranking payoff` ranks candidates by the mean net result of their latest 25 closes minus one standard error. The ranking applies to shadow reference selection and paper candidates. Exact Last-25 PF, sample maturity, cost and exposure gates still control admission. `--candidate-ranking pf` and `--relation-evidence pooled` remain the defaults.

```bash
npm run desk:portfolio-walk-forward -- --input capture.json --profiles profiles.json \
  --start 2026-12-11T16:00:00Z --train-hours 72 --test-hours 48 --folds 3
```

The profile file accepts an array such as `[{"id":"benchmark","args":["--risk-profile","standard","--axis-ratio","0"]},{"id":"isolated","args":["--risk-profile","standard","--axis-ratio","0","--relation-evidence","independent","--candidate-ranking","payoff"]}]`. The first profile serves as the benchmark. Each calibration window ends at the forward window's start. The runner requires positive calibration net, sufficient closed positions, PF above the configured floor, and drawdown within the cap. It ranks passing calibration profiles by net minus half the peak drawdown. It leaves the fold inactive when no profile qualifies. The optional `--probe-all` output evaluates every profile in each forward window for diagnosis after the selection has been made. Every fold starts with a flat paper book and replays earlier candles for shadow evidence. A subsequent fold can train on prices that have already occurred. The runner defaults to 20 days of required prehistory and supports shorter labeled diagnostics through `--diagnostic-pre-hours`.

The walk-forward `--start` is the first forward window's start. Training uses the preceding hours. Forward results include `rejected` reasons under the same sample, profit and drawdown checks. The recorded training selection is fixed before evaluating the forward window.

## Short targets, fee roles and range PF

The portfolio CLI evaluates candle-based tactics by default. Leader, public flow and alert sources require supplied events and remain opt-in; the 8-symbol replay had no feed events for them. The default management suite includes fixed, Axis, six independent Block counts, funded DCA and Relate. The Micro range runs the lighter non-Block branches by default. Use `--full-management-grid` to cross the default management suite with every selected range, or use explicit Axis/Block options. `--management native` replays the original execution style per signal.

Fast boundary reclaim, fast compression break and the short Signals agreement branch produce four- or five-minute ideas. Signals can receive scalp ideas as price-family votes even when the direct scalp strategy is disabled. Votes share a symbol and entry time. The default `--fast-bps 49,50,52,60` ladder is above the tested 36 bp staged cost boundary; smaller targets remain available for cost sensitivity studies but are not defaulted. The 250 ms quote study supports configurable ladders and a second signal that requires recent book and trade-flow agreement. The target cost and net reward-to-risk checks run before those sets can accumulate paper evidence.

The default lane floor is PF 1.05 on the last 25 closed results, with the independent Micro range floor at PF 1.15. `--range-min-pf` and `--bracket-min-pf` take JSON objects, for example `{"micro":1.4}` and `{"equal-52bp":1.45}`. The higher applicable floor controls eligibility. The base floor remains in force. Staged replay also applies its range and exact-bracket floors at Base, Main, Real and the final Last-25 check. `--directional-pauses 1,3,1,4` means long-win, long-loss, short-win and short-loss cooldowns in minutes. Timed pauses start on actual closed paper positions; the matching shadow lane continues evaluating.

The fee report shows each contract’s public maker and taker rates, with the symbols using fallback rates identified on staged reports. Immediate entries, additions and stop/time exits use the taker rate. `--fill-model passive-target` models a maker exit at a resting target only after a later observation strictly crosses it. In this mode, the bracket admission check still prices a taker target. `--fill-model maker-target` prices the target as maker for admission and waits for a later strict cross for that exit. Both modes keep taker stop costs, and the stop wins on ambiguous candles. Candle and quote penetration approximate passive fills and cannot establish actual queue priority. The stage CLI uses two taker legs with configurable per-side slippage.
