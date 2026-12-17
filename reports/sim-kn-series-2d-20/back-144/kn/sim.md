# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-12-02T11:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 19 (wins 13)
- Net (closed, after cost): 0.0684 USDT
- Audit: 19 legs, pnl sum 0.0684 USDT vs net 0.0684 USDT, match
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 0.4589 / 0.3905
- PF: 1.175
- Equity at end (net + open marks): 0.0684 USDT, open marks 0.0000
- Drawdown: 0.1861 USDT
- Hourly green share: 20 of the active hours

## Selection diagnostics

```json
{
 "ready": true,
 "symbols": 20,
 "evaluatedConfigs": 14933,
 "disabledConfigs": 7,
 "rejectedPf": 14277,
 "selected": [
  {
   "name": "BTC-USDT ema tp0.60_sl1.25 fixed",
   "symbol": "BTC-USDT",
   "indication": "ema",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.14054405316399243,
    "openPnl": 0,
    "equity": 0.14054405316399243,
    "samples": 6,
    "wins": 5,
    "green": 7,
    "grossProfit": 0.19369208548050948,
    "grossLoss": 0.05314803231651706,
    "pf": 3.6443886450395433,
    "drawdown": 0.05314803231651706
   },
   "replay": {
    "net": 0.1393150762041166,
    "openPnl": 0,
    "equity": 0.1393150762041166,
    "samples": 4,
    "wins": 4,
    "green": 5,
    "grossProfit": 0.1393150762041166,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0
   }
  },
  {
   "name": "ETH-USDT ema tp0.60_sl0.75 dynamic",
   "symbol": "ETH-USDT",
   "indication": "ema",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.1460553563404104,
    "openPnl": 0,
    "equity": 0.1460553563404104,
    "samples": 6,
    "wins": 5,
    "green": 5,
    "grossProfit": 0.18940047669581672,
    "grossLoss": 0.04334512035540632,
    "pf": 4.369591666670578,
    "drawdown": 0.04334512035540632
   },
   "replay": {
    "net": -0.05014263727661818,
    "openPnl": 0,
    "equity": -0.05014263727661818,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.05014263727661818,
    "pf": 0,
    "drawdown": 0.05014263727661818
   }
  },
  {
   "name": "SOL-USDT ema tp1.20_sl1.00 fixed",
   "symbol": "SOL-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.14988815390702312,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.14988815390702315,
    "samples": 6,
    "wins": 4,
    "green": 9,
    "grossProfit": 0.3068218273398233,
    "grossLoss": 0.15693367343280018,
    "pf": 1.9551051130604296,
    "drawdown": 0.09600000000000025
   },
   "replay": {
    "net": 0.05221961280651109,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.052219612806511106,
    "samples": 3,
    "wins": 2,
    "green": 5,
    "grossProfit": 0.13141393589348854,
    "grossLoss": 0.07919432308697745,
    "pf": 1.6593858091211842,
    "drawdown": 0.09497273295810293
   }
  },
  {
   "name": "XRP-USDT ema tp0.55_sl2.00 fixed",
   "symbol": "XRP-USDT",
   "indication": "ema",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.06349149831271955,
    "openPnl": 0,
    "equity": 0.06349149831271955,
    "samples": 6,
    "wins": 5,
    "green": 6,
    "grossProfit": 0.15949149831271972,
    "grossLoss": 0.09600000000000017,
    "pf": 1.6613697740908275,
    "drawdown": 0.09600000000000017
   },
   "replay": {
    "net": 0.11576200438064449,
    "openPnl": 0,
    "equity": 0.11576200438064449,
    "samples": 4,
    "wins": 4,
    "green": 4,
    "grossProfit": 0.11576200438064449,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.04749175713595392
   }
  },
  {
   "name": "LINK-USDT ema tp0.52_sl1.00 fixed",
   "symbol": "LINK-USDT",
   "indication": "ema",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.26804222203658074,
    "openPnl": 0,
    "equity": 0.26804222203658074,
    "samples": 6,
    "wins": 6,
    "green": 7,
    "grossProfit": 0.26804222203658074,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.01571068852459176
   },
   "replay": {
    "net": -0.061615895230246506,
    "openPnl": 0,
    "equity": -0.061615895230246506,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.061615895230246506,
    "pf": 0,
    "drawdown": 0.061615895230246506
   }
  },
  {
   "name": "BCH-USDT break tp0.80_sl1.00 fixed",
   "symbol": "BCH-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1060660171779821,
   "pre": {
    "net": 0.23143424956340003,
    "openPnl": 0,
    "equity": 0.23143424956340003,
    "samples": 8,
    "wins": 6,
    "green": 15,
    "grossProfit": 0.4214386792826436,
    "grossLoss": 0.19000442971924364,
    "pf": 2.2180465997838805,
    "drawdown": 0.14223033271704924
   },
   "replay": {
    "net": -0.07282758620689657,
    "openPnl": 0,
    "equity": -0.07282758620689657,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.07282758620689657,
    "pf": 0,
    "drawdown": 0.07282758620689657
   }
  },
  {
   "name": "LTC-USDT break tp1.00_sl0.50 fixed",
   "symbol": "LTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.16727088702968806,
    "openPnl": 0,
    "equity": 0.16727088702968806,
    "samples": 6,
    "wins": 4,
    "green": 6,
    "grossProfit": 0.2925931775193451,
    "grossLoss": 0.12532229048965704,
    "pf": 2.33472574093667,
    "drawdown": 0.12532229048965704
   },
   "replay": {
    "net": -0.05387719328947377,
    "openPnl": 0,
    "equity": -0.05387719328947377,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.05387719328947377,
    "pf": 0,
    "drawdown": 0.05387719328947377
   }
  },
  {
   "name": "DOT-USDT break tp1.60_sl0.75 dynamic",
   "symbol": "DOT-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.2507022717339689,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.250702271733969,
    "samples": 6,
    "wins": 6,
    "green": 7,
    "grossProfit": 0.2507022717339689,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.07468722931155758
   },
   "replay": {
    "net": 0.02969799562967869,
    "openPnl": 0,
    "equity": 0.02969799562967869,
    "samples": 2,
    "wins": 2,
    "green": 10,
    "grossProfit": 0.02969799562967869,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.0636845738291599
   }
  },
  {
   "name": "ATOM-USDT break tp0.80_sl1.25 fixed",
   "symbol": "ATOM-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.209836887051555,
    "openPnl": 0,
    "equity": 0.209836887051555,
    "samples": 7,
    "wins": 6,
    "green": 15,
    "grossProfit": 0.3058368870515549,
    "grossLoss": 0.09599999999999986,
    "pf": 3.1858009067870343,
    "drawdown": 0.15568317433726803
   },
   "replay": {
    "net": -0.030124493840764446,
    "openPnl": 0,
    "equity": -0.030124493840764446,
    "samples": 2,
    "wins": 1,
    "green": 1,
    "grossProfit": 0.042703092366132095,
    "grossLoss": 0.07282758620689654,
    "pf": 0.5863587493455639,
    "drawdown": 0.07282758620689654
   }
  }
 ],
 "prePf": 0.6724618270817811,
 "samplesPre": 66807,
 "samplesLive": 38,
 "bookNetPre": 1.6272655791393387,
 "bookNetLive": 0.0684068831769514,
 "unavailable": [],
 "coverage": [
  {
   "indication": "break",
   "range": "short",
   "configs": 2876,
   "excluded": 4,
   "withCloses": 2876,
   "reachedSamples": 2588,
   "passed": 159,
   "bestPf": 4,
   "selected": 0,
   "signalsPre": 138,
   "signalsReplay": 132
  },
  {
   "indication": "ema",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 2333,
   "passed": 340,
   "bestPf": 15.434658626703643,
   "selected": 4,
   "signalsPre": 120,
   "signalsReplay": 133
  },
  {
   "indication": "break",
   "range": "wide",
   "configs": 2097,
   "excluded": 3,
   "withCloses": 2097,
   "reachedSamples": 1749,
   "passed": 101,
   "bestPf": 38.87335622458703,
   "selected": 4,
   "signalsPre": 138,
   "signalsReplay": 132
  },
  {
   "indication": "ema",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 1193,
   "passed": 56,
   "bestPf": 42.36643422665442,
   "selected": 1,
   "signalsPre": 120,
   "signalsReplay": 133
  },
  {
   "indication": "rangeFade",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 1196,
   "passed": 0,
   "bestPf": 18.201451987053826,
   "selected": 0,
   "signalsPre": 71,
   "signalsReplay": 91
  },
  {
   "indication": "rangeFade",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 413,
   "passed": 0,
   "bestPf": 11.14285935504583,
   "selected": 0,
   "signalsPre": 71,
   "signalsReplay": 91
  }
 ]
}
```

## Performance

- Capture (public candles, 20 markets): 0.0 s
- Replay (selection plus simulation): 0.1 s

## Hourly

| hour (UTC) | closes | wins | losses | realized | open mtm | equity | PF | cum realized |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-11-30 11:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-11-30 12:00 | 2 | 0 | 2 | -0.1040 | -0.0821 | -0.1861 | 0.000 | -0.1040 |
| 2026-11-30 13:00 | 1 | 1 | 0 | 0.0410 | 0.1193 | 0.1603 | 4.000 | -0.0630 |
| 2026-11-30 14:00 | 1 | 1 | 0 | 0.0254 | -0.0175 | 0.0079 | 4.000 | -0.0376 |
| 2026-11-30 15:00 | 1 | 1 | 0 | 0.0771 | -0.0197 | 0.0574 | 4.000 | 0.0395 |
| 2026-11-30 16:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0395 |
| 2026-11-30 17:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0395 |
| 2026-11-30 18:00 | 1 | 0 | 1 | -0.0616 | 0.0000 | -0.0616 | 0.000 | -0.0221 |
| 2026-11-30 19:00 | 1 | 1 | 0 | 0.0427 | 0.0000 | 0.0427 | 4.000 | 0.0206 |
| 2026-11-30 20:00 | 1 | 0 | 1 | -0.0728 | -0.0287 | -0.1016 | 0.000 | -0.0522 |
| 2026-11-30 21:00 | 1 | 0 | 1 | -0.0728 | 0.0287 | -0.0441 | 0.000 | -0.1250 |
| 2026-11-30 22:00 | 2 | 2 | 0 | 0.0793 | 0.0000 | 0.0793 | 4.000 | -0.0458 |
| 2026-11-30 23:00 | 1 | 1 | 0 | 0.0397 | 0.0221 | 0.0618 | 4.000 | -0.0061 |
| 2026-12-01 00:00 | 1 | 1 | 0 | 0.0137 | -0.0221 | -0.0083 | 4.000 | 0.0076 |
| 2026-12-01 01:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0076 |
| 2026-12-01 02:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0076 |
| 2026-12-01 03:00 | 0 | 0 | 0 | 0.0000 | 0.0236 | 0.0236 | 1.000 | 0.0076 |
| 2026-12-01 04:00 | 0 | 0 | 0 | 0.0000 | -0.0223 | -0.0223 | 1.000 | 0.0076 |
| 2026-12-01 05:00 | 0 | 0 | 0 | 0.0000 | -0.0385 | -0.0385 | 1.000 | 0.0076 |
| 2026-12-01 06:00 | 0 | 0 | 0 | 0.0000 | -0.0029 | -0.0029 | 1.000 | 0.0076 |
| 2026-12-01 07:00 | 0 | 0 | 0 | 0.0000 | 0.0197 | 0.0197 | 1.000 | 0.0076 |
| 2026-12-01 08:00 | 0 | 0 | 0 | 0.0000 | -0.0180 | -0.0180 | 1.000 | 0.0076 |
| 2026-12-01 09:00 | 0 | 0 | 0 | 0.0000 | 0.0148 | 0.0148 | 1.000 | 0.0076 |
| 2026-12-01 10:00 | 0 | 0 | 0 | 0.0000 | 0.0090 | 0.0090 | 1.000 | 0.0076 |
| 2026-12-01 11:00 | 0 | 0 | 0 | 0.0000 | 0.0205 | 0.0205 | 1.000 | 0.0076 |
| 2026-12-01 12:00 | 0 | 0 | 0 | 0.0000 | 0.0057 | 0.0057 | 1.000 | 0.0076 |
| 2026-12-01 13:00 | 0 | 0 | 0 | 0.0000 | -0.0295 | -0.0295 | 1.000 | 0.0076 |
| 2026-12-01 14:00 | 0 | 0 | 0 | 0.0000 | 0.0254 | 0.0254 | 1.000 | 0.0076 |
| 2026-12-01 15:00 | 0 | 0 | 0 | 0.0000 | 0.0189 | 0.0189 | 1.000 | 0.0076 |
| 2026-12-01 16:00 | 0 | 0 | 0 | 0.0000 | -0.0189 | -0.0189 | 1.000 | 0.0076 |
| 2026-12-01 17:00 | 0 | 0 | 0 | 0.0000 | -0.0123 | -0.0123 | 1.000 | 0.0076 |
| 2026-12-01 18:00 | 0 | 0 | 0 | 0.0000 | 0.0402 | 0.0402 | 1.000 | 0.0076 |
| 2026-12-01 19:00 | 1 | 1 | 0 | 0.0160 | -0.0354 | -0.0194 | 4.000 | 0.0236 |
| 2026-12-01 20:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0236 |
| 2026-12-01 21:00 | 0 | 0 | 0 | 0.0000 | 0.0030 | 0.0030 | 1.000 | 0.0236 |
| 2026-12-01 22:00 | 1 | 1 | 0 | 0.0357 | -0.0030 | 0.0327 | 4.000 | 0.0594 |
| 2026-12-01 23:00 | 0 | 0 | 0 | 0.0000 | -0.0099 | -0.0099 | 1.000 | 0.0594 |
| 2026-12-02 00:00 | 0 | 0 | 0 | 0.0000 | -0.0203 | -0.0203 | 1.000 | 0.0594 |
| 2026-12-02 01:00 | 1 | 1 | 0 | 0.0244 | 0.0459 | 0.0703 | 4.000 | 0.0837 |
| 2026-12-02 02:00 | 0 | 0 | 0 | 0.0000 | -0.0113 | -0.0113 | 1.000 | 0.0837 |
| 2026-12-02 03:00 | 0 | 0 | 0 | 0.0000 | -0.0093 | -0.0093 | 1.000 | 0.0837 |
| 2026-12-02 04:00 | 0 | 0 | 0 | 0.0000 | -0.0263 | -0.0263 | 1.000 | 0.0837 |
| 2026-12-02 05:00 | 0 | 0 | 0 | 0.0000 | 0.0281 | 0.0281 | 1.000 | 0.0837 |
| 2026-12-02 06:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0837 |
| 2026-12-02 07:00 | 0 | 0 | 0 | 0.0000 | -0.0317 | -0.0317 | 1.000 | 0.0837 |
| 2026-12-02 08:00 | 2 | 1 | 1 | -0.0484 | 0.0348 | -0.0136 | 0.389 | 0.0354 |
| 2026-12-02 09:00 | 1 | 1 | 0 | 0.0331 | 0.0000 | 0.0331 | 4.000 | 0.0684 |
| 2026-12-02 10:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0684 |
