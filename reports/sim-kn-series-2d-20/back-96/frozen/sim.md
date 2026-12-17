# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-12-04T11:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 92 (wins 44)
- Net (closed, after cost): -1.0042 USDT
- Audit: 92 legs, pnl sum -1.0042 USDT vs net -1.0042 USDT, match
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 2.0427 / 3.0469
- PF: 0.670
- Equity at end (net + open marks): -1.0042 USDT, open marks -0.0000
- Drawdown: 1.1833 USDT
- Hourly green share: 20 of the active hours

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
    "net": -0.14354343836472677,
    "openPnl": 0,
    "equity": -0.14354343836472677,
    "samples": 3,
    "wins": 1,
    "green": 2,
    "grossProfit": 0.008024754751417382,
    "grossLoss": 0.15156819311614417,
    "pf": 0.0529448467150898,
    "drawdown": 0.19916712696560276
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
    "net": -0.3238139090845804,
    "openPnl": 1.1102230246251565e-16,
    "equity": -0.3238139090845803,
    "samples": 6,
    "wins": 1,
    "green": 4,
    "grossProfit": 0.02986474779394609,
    "grossLoss": 0.3536786568785265,
    "pf": 0.08444034496603325,
    "drawdown": 0.3238139090845803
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
    "net": -0.10331651691692395,
    "openPnl": 0,
    "equity": -0.10331651691692395,
    "samples": 11,
    "wins": 7,
    "green": 8,
    "grossProfit": 0.22918990364501257,
    "grossLoss": 0.33250642056193647,
    "pf": 0.6892796333306322,
    "drawdown": 0.17849470780792576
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
    "net": 0.01900957311880708,
    "openPnl": -3.469446951953614e-18,
    "equity": 0.019009573118807077,
    "samples": 5,
    "wins": 3,
    "green": 6,
    "grossProfit": 0.0761501175252265,
    "grossLoss": 0.05714054440641942,
    "pf": 1.3326809941396265,
    "drawdown": 0.053929254717657735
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
    "net": -0.2932223595427069,
    "openPnl": 5.551115123125783e-17,
    "equity": -0.29322235954270687,
    "samples": 6,
    "wins": 1,
    "green": 3,
    "grossProfit": 0.05575843622560451,
    "grossLoss": 0.3489807957683114,
    "pf": 0.15977508476604704,
    "drawdown": 0.29322235954270687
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
    "net": -0.06024406556310654,
    "openPnl": 6.938893903907228e-18,
    "equity": -0.06024406556310653,
    "samples": 5,
    "wins": 2,
    "green": 8,
    "grossProfit": 0.09804941213439841,
    "grossLoss": 0.15829347769750496,
    "pf": 0.619415364174186,
    "drawdown": 0.14536297555091526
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
    "net": -0.08115823090117882,
    "openPnl": 0,
    "equity": -0.08115823090117882,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.08115823090117882,
    "pf": 0,
    "drawdown": 0.08115823090117882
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
    "net": -0.022151286452535064,
    "openPnl": -6.938893903907228e-18,
    "equity": -0.02215128645253507,
    "samples": 6,
    "wins": 3,
    "green": 10,
    "grossProfit": 0.1436033232473356,
    "grossLoss": 0.16575460969987066,
    "pf": 0.8663609627952787,
    "drawdown": 0.11724023223871924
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
    "net": -0.17704440722921683,
    "openPnl": -2.7755575615628914e-17,
    "equity": -0.17704440722921685,
    "samples": 6,
    "wins": 2,
    "green": 6,
    "grossProfit": 0.0976490606198809,
    "grossLoss": 0.27469346784909776,
    "pf": 0.35548373750745393,
    "drawdown": 0.1959533804774307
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
    "net": 0.44738614342053096,
    "openPnl": 0,
    "equity": 0.44738614342053096,
    "samples": 8,
    "wins": 6,
    "green": 11,
    "grossProfit": 0.5722141692696111,
    "grossLoss": 0.1248280258490801,
    "pf": 4.5840200177597215,
    "drawdown": 0.09358597083715092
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
    "net": 0.06735673514189866,
    "openPnl": -1.3877787807814457e-17,
    "equity": 0.06735673514189865,
    "samples": 8,
    "wins": 6,
    "green": 8,
    "grossProfit": 0.17346461604435548,
    "grossLoss": 0.1061078809024568,
    "pf": 1.634794838696464,
    "drawdown": 0.12212826614908687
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
    "net": -0.14479636482241556,
    "openPnl": -2.7755575615628914e-17,
    "equity": -0.1447963648224156,
    "samples": 7,
    "wins": 3,
    "green": 4,
    "grossProfit": 0.0858036117542203,
    "grossLoss": 0.2305999765766359,
    "pf": 0.37208855364174315,
    "drawdown": 0.15487779374039493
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
    "net": 0.15849551429299424,
    "openPnl": 0,
    "equity": 0.15849551429299424,
    "samples": 3,
    "wins": 2,
    "green": 14,
    "grossProfit": 0.1780548292522227,
    "grossLoss": 0.019559314959228483,
    "pf": 9.103326452044929,
    "drawdown": 0.12401121306481305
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
    "net": -0.0646600702788589,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.06466007027885891,
    "samples": 8,
    "wins": 4,
    "green": 5,
    "grossProfit": 0.16869016412272844,
    "grossLoss": 0.23335023440158734,
    "pf": 0.722905483919158,
    "drawdown": 0.14384227010960451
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
    "net": -0.12313736750633954,
    "openPnl": 1.3877787807814457e-17,
    "equity": -0.12313736750633952,
    "samples": 5,
    "wins": 2,
    "green": 5,
    "grossProfit": 0.09845773556363457,
    "grossLoss": 0.22159510306997413,
    "pf": 0.44431367931693017,
    "drawdown": 0.12565435841367417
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
    "net": -0.15935577891362582,
    "openPnl": 0,
    "equity": -0.15935577891362582,
    "samples": 4,
    "wins": 1,
    "green": 2,
    "grossProfit": 0.027707078229231307,
    "grossLoss": 0.18706285714285711,
    "pf": 0.14811640671173873,
    "drawdown": 0.19572296504795436
   }
  }
 ],
 "prePf": 0.8317517007184521,
 "samplesPre": 71325,
 "samplesLive": 92,
 "bookNetPre": 3.3192271947381005,
 "bookNetLive": -1.0041958296019842,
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
| 2026-12-02 12:00 | 0 | 0 | 0 | 0.0000 | -0.0078 | -0.0078 | 1.000 | 0.0000 |
| 2026-12-02 13:00 | 1 | 0 | 1 | -0.0078 | -0.0036 | -0.0115 | 0.000 | -0.0078 |
| 2026-12-02 14:00 | 3 | 0 | 3 | -0.1934 | -0.0035 | -0.1969 | 0.000 | -0.2012 |
| 2026-12-02 15:00 | 1 | 0 | 1 | -0.0686 | 0.0150 | -0.0536 | 0.000 | -0.2698 |
| 2026-12-02 16:00 | 0 | 0 | 0 | 0.0000 | -0.0322 | -0.0322 | 1.000 | -0.2698 |
| 2026-12-02 17:00 | 0 | 0 | 0 | 0.0000 | 0.0028 | 0.0028 | 1.000 | -0.2698 |
| 2026-12-02 18:00 | 0 | 0 | 0 | 0.0000 | 0.0409 | 0.0409 | 1.000 | -0.2698 |
| 2026-12-02 19:00 | 2 | 2 | 0 | 0.0320 | 0.0066 | 0.0386 | 4.000 | -0.2378 |
| 2026-12-02 20:00 | 0 | 0 | 0 | 0.0000 | -0.0292 | -0.0292 | 1.000 | -0.2378 |
| 2026-12-02 21:00 | 2 | 1 | 1 | -0.0581 | 0.0112 | -0.0469 | 0.300 | -0.2959 |
| 2026-12-02 22:00 | 0 | 0 | 0 | 0.0000 | -0.0122 | -0.0122 | 1.000 | -0.2959 |
| 2026-12-02 23:00 | 3 | 3 | 0 | 0.1197 | 0.0122 | 0.1318 | 4.000 | -0.1763 |
| 2026-12-03 00:00 | 2 | 0 | 2 | -0.1440 | -0.2543 | -0.3983 | 0.000 | -0.3203 |
| 2026-12-03 01:00 | 4 | 1 | 3 | -0.1686 | 0.0906 | -0.0780 | 0.275 | -0.4889 |
| 2026-12-03 02:00 | 0 | 0 | 0 | 0.0000 | 0.0524 | 0.0524 | 1.000 | -0.4889 |
| 2026-12-03 03:00 | 2 | 0 | 2 | -0.1541 | 0.0623 | -0.0918 | 0.000 | -0.6430 |
| 2026-12-03 04:00 | 0 | 0 | 0 | 0.0000 | 0.1275 | 0.1275 | 1.000 | -0.6430 |
| 2026-12-03 05:00 | 3 | 3 | 0 | 0.1614 | -0.0786 | 0.0828 | 4.000 | -0.4816 |
| 2026-12-03 06:00 | 8 | 3 | 5 | -0.2523 | -0.0579 | -0.3102 | 0.253 | -0.7339 |
| 2026-12-03 07:00 | 3 | 2 | 1 | 0.0072 | -0.0203 | -0.0132 | 1.105 | -0.7267 |
| 2026-12-03 08:00 | 0 | 0 | 0 | 0.0000 | -0.0493 | -0.0493 | 1.000 | -0.7267 |
| 2026-12-03 09:00 | 3 | 2 | 1 | 0.0244 | 0.1033 | 0.1277 | 1.301 | -0.7023 |
| 2026-12-03 10:00 | 1 | 1 | 0 | 0.0348 | 0.0823 | 0.1171 | 4.000 | -0.6675 |
| 2026-12-03 11:00 | 1 | 1 | 0 | 0.0287 | -0.0714 | -0.0427 | 4.000 | -0.6388 |
| 2026-12-03 12:00 | 9 | 9 | 0 | 0.3574 | -0.0013 | 0.3560 | 4.000 | -0.2814 |
| 2026-12-03 13:00 | 4 | 1 | 3 | -0.1720 | -0.0318 | -0.2038 | 0.303 | -0.4534 |
| 2026-12-03 14:00 | 1 | 0 | 1 | -0.0840 | 0.0464 | -0.0376 | 0.000 | -0.5374 |
| 2026-12-03 15:00 | 2 | 2 | 0 | 0.1554 | 0.0345 | 0.1899 | 4.000 | -0.3821 |
| 2026-12-03 16:00 | 4 | 2 | 2 | -0.0682 | -0.2577 | -0.3260 | 0.526 | -0.4503 |
| 2026-12-03 17:00 | 5 | 0 | 5 | -0.3604 | 0.1544 | -0.2060 | 0.000 | -0.8107 |
| 2026-12-03 18:00 | 4 | 2 | 2 | 0.0496 | 0.0706 | 0.1202 | 1.320 | -0.7611 |
| 2026-12-03 19:00 | 0 | 0 | 0 | 0.0000 | 0.0578 | 0.0578 | 1.000 | -0.7611 |
| 2026-12-03 20:00 | 0 | 0 | 0 | 0.0000 | -0.0517 | -0.0517 | 1.000 | -0.7611 |
| 2026-12-03 21:00 | 0 | 0 | 0 | 0.0000 | -0.0508 | -0.0508 | 1.000 | -0.7611 |
| 2026-12-03 22:00 | 1 | 1 | 0 | 0.0374 | 0.0031 | 0.0405 | 4.000 | -0.7237 |
| 2026-12-03 23:00 | 2 | 1 | 1 | -0.0602 | -0.0969 | -0.1571 | 0.201 | -0.7840 |
| 2026-12-04 00:00 | 0 | 0 | 0 | 0.0000 | 0.0167 | 0.0167 | 1.000 | -0.7840 |
| 2026-12-04 01:00 | 1 | 0 | 1 | -0.0830 | 0.0512 | -0.0318 | 0.000 | -0.8669 |
| 2026-12-04 02:00 | 1 | 0 | 1 | -0.0776 | 0.0784 | 0.0008 | 0.000 | -0.9445 |
| 2026-12-04 03:00 | 0 | 0 | 0 | 0.0000 | 0.0625 | 0.0625 | 1.000 | -0.9445 |
| 2026-12-04 04:00 | 0 | 0 | 0 | 0.0000 | 0.0618 | 0.0618 | 1.000 | -0.9445 |
| 2026-12-04 05:00 | 2 | 2 | 0 | 0.1505 | -0.0350 | 0.1155 | 4.000 | -0.7940 |
| 2026-12-04 06:00 | 5 | 0 | 5 | -0.3167 | -0.1716 | -0.4882 | 0.000 | -1.1107 |
| 2026-12-04 07:00 | 3 | 3 | 0 | 0.2104 | 0.0866 | 0.2969 | 4.000 | -0.9003 |
| 2026-12-04 08:00 | 0 | 0 | 0 | 0.0000 | -0.0250 | -0.0250 | 1.000 | -0.9003 |
| 2026-12-04 09:00 | 1 | 1 | 0 | 0.0213 | -0.0246 | -0.0034 | 4.000 | -0.8790 |
| 2026-12-04 10:00 | 8 | 1 | 7 | -0.1252 | 0.0357 | -0.0895 | 0.060 | -1.0042 |
