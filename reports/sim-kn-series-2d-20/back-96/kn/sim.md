# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-12-04T11:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 28 (wins 10)
- Net (closed, after cost): -0.6500 USDT
- Audit: 28 legs, pnl sum -0.6500 USDT vs net -0.6500 USDT, match
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 0.5795 / 1.2295
- PF: 0.471
- Equity at end (net + open marks): -0.6500 USDT, open marks 0.0000
- Drawdown: 0.8543 USDT
- Hourly green share: 15 of the active hours

## Selection diagnostics

```json
{
 "ready": true,
 "symbols": 20,
 "evaluatedConfigs": 14933,
 "disabledConfigs": 7,
 "rejectedPf": 13697,
 "selected": [
  {
   "name": "BTC-USDT rangeFade tp1.80_sl0.50 fixed",
   "symbol": "BTC-USDT",
   "indication": "rangeFade",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.24555980061010368,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.2455598006101037,
    "samples": 7,
    "wins": 4,
    "green": 10,
    "grossProfit": 0.5335598006101041,
    "grossLoss": 0.2880000000000005,
    "pf": 1.8526381965628584,
    "drawdown": 0.10818016212396178
   },
   "replay": {
    "net": -0.08013480714662058,
    "openPnl": 0,
    "equity": -0.08013480714662058,
    "samples": 1,
    "wins": 0,
    "green": 1,
    "grossProfit": 0,
    "grossLoss": 0.08013480714662058,
    "pf": 0,
    "drawdown": 0.09753612668482964
   }
  },
  {
   "name": "ETH-USDT break tp0.80_sl1.25 fixed",
   "symbol": "ETH-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.20752359657197408,
    "openPnl": 0,
    "equity": 0.20752359657197408,
    "samples": 6,
    "wins": 5,
    "green": 16,
    "grossProfit": 0.30352359657197403,
    "grossLoss": 0.09599999999999995,
    "pf": 3.1617041309580647,
    "drawdown": 0.09599999999999995
   },
   "replay": {
    "net": -0.07111902864871926,
    "openPnl": 0,
    "equity": -0.07111902864871926,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.07111902864871926,
    "pf": 0,
    "drawdown": 0.07111902864871926
   }
  },
  {
   "name": "SOL-USDT break tp0.58_sl1.75 fixed",
   "symbol": "SOL-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.10698371449737747,
    "openPnl": 0,
    "equity": 0.10698371449737747,
    "samples": 6,
    "wins": 5,
    "green": 13,
    "grossProfit": 0.20298371449737782,
    "grossLoss": 0.09600000000000034,
    "pf": 2.1144136926810115,
    "drawdown": 0.12893144696288567
   },
   "replay": {
    "net": -0.1715444134098234,
    "openPnl": 0,
    "equity": -0.1715444134098234,
    "samples": 3,
    "wins": 1,
    "green": 2,
    "grossProfit": 0.028365822412766646,
    "grossLoss": 0.19991023582259004,
    "pf": 0.1418927965146309,
    "drawdown": 0.19991023582259004
   }
  },
  {
   "name": "DOGE-USDT ema tp0.80_sl1.25 dynamic",
   "symbol": "DOGE-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.1060660171779821,
   "pre": {
    "net": 0.1545844312239882,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.15458443122398818,
    "samples": 8,
    "wins": 6,
    "green": 9,
    "grossProfit": 0.2505844312239883,
    "grossLoss": 0.09600000000000011,
    "pf": 2.610254491916542,
    "drawdown": 0.09600000000000011
   },
   "replay": {
    "net": -0.0075517768192153,
    "openPnl": 0,
    "equity": -0.0075517768192153,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.0075517768192153,
    "pf": 0,
    "drawdown": 0.0075517768192153
   }
  },
  {
   "name": "AVAX-USDT break tp1.00_sl0.75 fixed",
   "symbol": "AVAX-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.20541619753587048,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.20541619753587054,
    "samples": 6,
    "wins": 4,
    "green": 12,
    "grossProfit": 0.39741619753587,
    "grossLoss": 0.19199999999999945,
    "pf": 2.0698760288326623,
    "drawdown": 0.13286639376426898
   },
   "replay": {
    "net": -0.07282758620689656,
    "openPnl": 0,
    "equity": -0.07282758620689656,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.07282758620689656,
    "pf": 0,
    "drawdown": 0.07282758620689656
   }
  },
  {
   "name": "LINK-USDT break tp0.80_sl1.50 fixed",
   "symbol": "LINK-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.2609579946743472,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.26095799467434716,
    "samples": 6,
    "wins": 6,
    "green": 12,
    "grossProfit": 0.2609579946743472,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.046636816325351826
   },
   "replay": {
    "net": -0.014780975359732829,
    "openPnl": 0,
    "equity": -0.014780975359732829,
    "samples": 2,
    "wins": 1,
    "green": 3,
    "grossProfit": 0.05804661084716371,
    "grossLoss": 0.07282758620689654,
    "pf": 0.7970415315188201,
    "drawdown": 0.07282758620689654
   }
  },
  {
   "name": "BNB-USDT rangeFade tp1.60_sl1.25 breakeven",
   "symbol": "BNB-USDT",
   "indication": "rangeFade",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.2961714128549925,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.29617141285499254,
    "samples": 6,
    "wins": 5,
    "green": 22,
    "grossProfit": 0.2961714128549925,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.06535753120398445
   },
   "replay": {
    "net": -0.07835967121493032,
    "openPnl": 0,
    "equity": -0.07835967121493032,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.07835967121493032,
    "pf": 0,
    "drawdown": 0.07835967121493032
   }
  },
  {
   "name": "ARB-USDT break tp1.20_sl1.50 fixed",
   "symbol": "ARB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.14612780690949986,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.14612780690949984,
    "samples": 7,
    "wins": 5,
    "green": 18,
    "grossProfit": 0.28590281950984037,
    "grossLoss": 0.13977501260034053,
    "pf": 2.0454501429903202,
    "drawdown": 0.09876949045809354
   },
   "replay": {
    "net": -0.07280618785777489,
    "openPnl": 0,
    "equity": -0.07280618785777489,
    "samples": 1,
    "wins": 0,
    "green": 2,
    "grossProfit": 0,
    "grossLoss": 0.07280618785777489,
    "pf": 0,
    "drawdown": 0.07280618785777489
   }
  },
  {
   "name": "SUI-USDT break tp1.00_sl1.25 fixed",
   "symbol": "SUI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.24188541320050178,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.24188541320050183,
    "samples": 6,
    "wins": 5,
    "green": 17,
    "grossProfit": 0.3234686098226385,
    "grossLoss": 0.0815831966221367,
    "pf": 3.9648925663065873,
    "drawdown": 0.0815831966221367
   },
   "replay": {
    "net": -0.07602491194505695,
    "openPnl": 0,
    "equity": -0.07602491194505695,
    "samples": 1,
    "wins": 0,
    "green": 1,
    "grossProfit": 0,
    "grossLoss": 0.07602491194505695,
    "pf": 0,
    "drawdown": 0.07602491194505695
   }
  },
  {
   "name": "BCH-USDT ema tp1.00_sl0.50 fixed",
   "symbol": "BCH-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.14262313569846372,
    "openPnl": 0,
    "equity": 0.14262313569846372,
    "samples": 7,
    "wins": 4,
    "green": 11,
    "grossProfit": 0.39110117450070664,
    "grossLoss": 0.24847803880224295,
    "pf": 1.5739868858670993,
    "drawdown": 0.19271304798440073
   },
   "replay": {
    "net": 0.0762209864562773,
    "openPnl": -1.3877787807814457e-17,
    "equity": 0.07622098645627728,
    "samples": 3,
    "wins": 1,
    "green": 2,
    "grossProfit": 0.19607251506669165,
    "grossLoss": 0.11985152861041434,
    "pf": 1.6359617381605442,
    "drawdown": 0.08809303291413093
   }
  },
  {
   "name": "LTC-USDT break tp0.58_sl2.00 fixed",
   "symbol": "LTC-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.19326128016351213,
    "openPnl": 0,
    "equity": 0.19326128016351213,
    "samples": 6,
    "wins": 6,
    "green": 10,
    "grossProfit": 0.19326128016351213,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.06103082240078721
   },
   "replay": {
    "net": 0.04464016374613668,
    "openPnl": 6.938893903907228e-18,
    "equity": 0.044640163746136684,
    "samples": 6,
    "wins": 5,
    "green": 6,
    "grossProfit": 0.12576941937138525,
    "grossLoss": 0.08112925562524857,
    "pf": 1.5502350958615727,
    "drawdown": 0.08112925562524856
   }
  },
  {
   "name": "HBAR-USDT break tp0.55_sl1.75 fixed",
   "symbol": "HBAR-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.28930224430838397,
    "openPnl": 0,
    "equity": 0.28930224430838397,
    "samples": 7,
    "wins": 7,
    "green": 10,
    "grossProfit": 0.28930224430838397,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.035420406528138354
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
   "name": "NEAR-USDT rangeFade tp1.40_sl1.00 fixed",
   "symbol": "NEAR-USDT",
   "indication": "rangeFade",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.12312447527550519,
    "openPnl": 0,
    "equity": 0.12312447527550519,
    "samples": 6,
    "wins": 4,
    "green": 17,
    "grossProfit": 0.31512447527550475,
    "grossLoss": 0.1919999999999996,
    "pf": 1.6412733087265907,
    "drawdown": 0.11861234469393202
   },
   "replay": {
    "net": 0.15237743674064982,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.1523774367406498,
    "samples": 3,
    "wins": 2,
    "green": 14,
    "grossProfit": 0.1712622925633529,
    "grossLoss": 0.01888485582270308,
    "pf": 9.068763572844652,
    "drawdown": 0.11973496433844047
   }
  },
  {
   "name": "UNI-USDT break tp1.00_sl1.50 fixed",
   "symbol": "UNI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.11526338662643316,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.11526338662643318,
    "samples": 6,
    "wins": 4,
    "green": 19,
    "grossProfit": 0.22454383361176372,
    "grossLoss": 0.10928044698533057,
    "pf": 2.0547484916666354,
    "drawdown": 0.14180599613585992
   },
   "replay": {
    "net": -0.06620689655172413,
    "openPnl": 0,
    "equity": -0.06620689655172413,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.06620689655172413,
    "pf": 0,
    "drawdown": 0.06620689655172413
   }
  },
  {
   "name": "ATOM-USDT ema tp1.00_sl0.75 dynamic",
   "symbol": "ATOM-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.45038599918328626,
    "openPnl": 0,
    "equity": 0.45038599918328626,
    "samples": 7,
    "wins": 6,
    "green": 9,
    "grossProfit": 0.45038599918328626,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.005074926510039601
   },
   "replay": {
    "net": -0.07282758620689656,
    "openPnl": 0,
    "equity": -0.07282758620689656,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.07282758620689656,
    "pf": 0,
    "drawdown": 0.07282758620689656
   }
  },
  {
   "name": "FIL-USDT break tp0.48_sl1.50 fixed",
   "symbol": "FIL-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.14005630540386113,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.14005630540386116,
    "samples": 6,
    "wins": 5,
    "green": 6,
    "grossProfit": 0.2360563054038619,
    "grossLoss": 0.09600000000000078,
    "pf": 2.458919847956875,
    "drawdown": 0.09600000000000075
   },
   "replay": {
    "net": -0.06620689655172413,
    "openPnl": 0,
    "equity": -0.06620689655172413,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.06620689655172413,
    "pf": 0,
    "drawdown": 0.06620689655172413
   }
  }
 ],
 "prePf": 0.8317517007184521,
 "samplesPre": 71325,
 "samplesLive": 92,
 "bookNetPre": 3.3192271947381005,
 "bookNetLive": -0.6499797371829477,
 "unavailable": [],
 "coverage": [
  {
   "indication": "break",
   "range": "short",
   "configs": 2876,
   "excluded": 4,
   "withCloses": 2876,
   "reachedSamples": 2588,
   "passed": 671,
   "bestPf": 22.186028149280006,
   "selected": 4,
   "signalsPre": 132,
   "signalsReplay": 141
  },
  {
   "indication": "ema",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 2422,
   "passed": 210,
   "bestPf": 78.96110685218166,
   "selected": 0,
   "signalsPre": 128,
   "signalsReplay": 134
  },
  {
   "indication": "break",
   "range": "wide",
   "configs": 2097,
   "excluded": 3,
   "withCloses": 2097,
   "reachedSamples": 1531,
   "passed": 135,
   "bestPf": 65.30033887355673,
   "selected": 6,
   "signalsPre": 132,
   "signalsReplay": 141
  },
  {
   "indication": "ema",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 1064,
   "passed": 53,
   "bestPf": 76.19036258043168,
   "selected": 3,
   "signalsPre": 128,
   "signalsReplay": 134
  },
  {
   "indication": "rangeFade",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 1761,
   "passed": 98,
   "bestPf": 80.45052450388937,
   "selected": 0,
   "signalsPre": 91,
   "signalsReplay": 57
  },
  {
   "indication": "rangeFade",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 960,
   "passed": 69,
   "bestPf": 19.965933366917277,
   "selected": 3,
   "signalsPre": 91,
   "signalsReplay": 57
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
| 2026-12-02 11:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-12-02 12:00 | 0 | 0 | 0 | 0.0000 | -0.0076 | -0.0076 | 1.000 | 0.0000 |
| 2026-12-02 13:00 | 1 | 0 | 1 | -0.0076 | -0.0035 | -0.0111 | 0.000 | -0.0076 |
| 2026-12-02 14:00 | 3 | 0 | 3 | -0.1867 | -0.0034 | -0.1901 | 0.000 | -0.1943 |
| 2026-12-02 15:00 | 1 | 0 | 1 | -0.0662 | 0.0145 | -0.0518 | 0.000 | -0.2605 |
| 2026-12-02 16:00 | 0 | 0 | 0 | 0.0000 | -0.0020 | -0.0020 | 1.000 | -0.2605 |
| 2026-12-02 17:00 | 0 | 0 | 0 | 0.0000 | -0.0282 | -0.0282 | 1.000 | -0.2605 |
| 2026-12-02 18:00 | 0 | 0 | 0 | 0.0000 | -0.0242 | -0.0242 | 1.000 | -0.2605 |
| 2026-12-02 19:00 | 0 | 0 | 0 | 0.0000 | 0.0718 | 0.0718 | 1.000 | -0.2605 |
| 2026-12-02 20:00 | 0 | 0 | 0 | 0.0000 | -0.0282 | -0.0282 | 1.000 | -0.2605 |
| 2026-12-02 21:00 | 2 | 1 | 1 | -0.0561 | 0.0108 | -0.0453 | 0.300 | -0.3166 |
| 2026-12-02 22:00 | 0 | 0 | 0 | 0.0000 | -0.0030 | -0.0030 | 1.000 | -0.3166 |
| 2026-12-02 23:00 | 2 | 2 | 0 | 0.0529 | 0.0030 | 0.0559 | 4.000 | -0.2637 |
| 2026-12-03 00:00 | 1 | 0 | 1 | -0.0728 | -0.2014 | -0.2742 | 0.000 | -0.3365 |
| 2026-12-03 01:00 | 2 | 0 | 2 | -0.1519 | 0.0434 | -0.1085 | 0.000 | -0.4884 |
| 2026-12-03 02:00 | 0 | 0 | 0 | 0.0000 | 0.0506 | 0.0506 | 1.000 | -0.4884 |
| 2026-12-03 03:00 | 2 | 0 | 2 | -0.1488 | 0.0630 | -0.0858 | 0.000 | -0.6372 |
| 2026-12-03 04:00 | 0 | 0 | 0 | 0.0000 | 0.0486 | 0.0486 | 1.000 | -0.6372 |
| 2026-12-03 05:00 | 2 | 2 | 0 | 0.0818 | -0.0042 | 0.0776 | 4.000 | -0.5554 |
| 2026-12-03 06:00 | 3 | 1 | 2 | -0.1200 | 0.0000 | -0.1200 | 0.176 | -0.6754 |
| 2026-12-03 07:00 | 0 | 0 | 0 | 0.0000 | -0.0457 | -0.0457 | 1.000 | -0.6754 |
| 2026-12-03 08:00 | 0 | 0 | 0 | 0.0000 | -0.0090 | -0.0090 | 1.000 | -0.6754 |
| 2026-12-03 09:00 | 1 | 0 | 1 | -0.0784 | 0.0317 | -0.0466 | 0.000 | -0.7537 |
| 2026-12-03 10:00 | 0 | 0 | 0 | 0.0000 | 0.0487 | 0.0487 | 1.000 | -0.7537 |
| 2026-12-03 11:00 | 1 | 1 | 0 | 0.0277 | -0.0349 | -0.0072 | 4.000 | -0.7260 |
| 2026-12-03 12:00 | 0 | 0 | 0 | 0.0000 | -0.0046 | -0.0046 | 1.000 | -0.7260 |
| 2026-12-03 13:00 | 2 | 1 | 1 | -0.0472 | -0.0311 | -0.0783 | 0.604 | -0.7732 |
| 2026-12-03 14:00 | 1 | 0 | 1 | -0.0811 | 0.0448 | -0.0363 | 0.000 | -0.8543 |
| 2026-12-03 15:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.8543 |
| 2026-12-03 16:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.8543 |
| 2026-12-03 17:00 | 0 | 0 | 0 | 0.0000 | 0.0004 | 0.0004 | 1.000 | -0.8543 |
| 2026-12-03 18:00 | 1 | 1 | 0 | 0.1961 | 0.0014 | 0.1974 | 4.000 | -0.6582 |
| 2026-12-03 19:00 | 0 | 0 | 0 | 0.0000 | 0.0558 | 0.0558 | 1.000 | -0.6582 |
| 2026-12-03 20:00 | 0 | 0 | 0 | 0.0000 | -0.0500 | -0.0500 | 1.000 | -0.6582 |
| 2026-12-03 21:00 | 0 | 0 | 0 | 0.0000 | -0.0491 | -0.0491 | 1.000 | -0.6582 |
| 2026-12-03 22:00 | 0 | 0 | 0 | 0.0000 | -0.0048 | -0.0048 | 1.000 | -0.6582 |
| 2026-12-03 23:00 | 1 | 0 | 1 | -0.0722 | 0.0049 | -0.0673 | 0.000 | -0.7304 |
| 2026-12-04 00:00 | 0 | 0 | 0 | 0.0000 | 0.0090 | 0.0090 | 1.000 | -0.7304 |
| 2026-12-04 01:00 | 0 | 0 | 0 | 0.0000 | -0.0056 | -0.0056 | 1.000 | -0.7304 |
| 2026-12-04 02:00 | 0 | 0 | 0 | 0.0000 | 0.0473 | 0.0473 | 1.000 | -0.7304 |
| 2026-12-04 03:00 | 0 | 0 | 0 | 0.0000 | 0.0298 | 0.0298 | 1.000 | -0.7304 |
| 2026-12-04 04:00 | 0 | 0 | 0 | 0.0000 | 0.0182 | 0.0182 | 1.000 | -0.7304 |
| 2026-12-04 05:00 | 1 | 1 | 0 | 0.0993 | -0.0573 | 0.0419 | 4.000 | -0.6311 |
| 2026-12-04 06:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.6311 |
| 2026-12-04 07:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.6311 |
| 2026-12-04 08:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.6311 |
| 2026-12-04 09:00 | 0 | 0 | 0 | 0.0000 | -0.0330 | -0.0330 | 1.000 | -0.6311 |
| 2026-12-04 10:00 | 1 | 0 | 1 | -0.0189 | 0.0330 | 0.0141 | 0.000 | -0.6500 |
