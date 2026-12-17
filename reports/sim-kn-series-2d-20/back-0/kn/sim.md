# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-12-08T11:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 36 (wins 24)
- Net (closed, after cost): 0.3243 USDT
- Audit: 36 legs, pnl sum 0.3243 USDT vs net 0.3243 USDT, match
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 1.1460 / 0.8217
- PF: 1.395
- Equity at end (net + open marks): 0.3243 USDT, open marks -0.0000
- Drawdown: 0.4779 USDT
- Hourly green share: 29 of the active hours

## Selection diagnostics

```json
{
 "ready": true,
 "symbols": 20,
 "evaluatedConfigs": 14933,
 "disabledConfigs": 7,
 "rejectedPf": 13649,
 "selected": [
  {
   "name": "BTC-USDT break tp0.55_sl1.25 fixed",
   "symbol": "BTC-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.20459952520187868,
    "openPnl": 0,
    "equity": 0.20459952520187868,
    "samples": 6,
    "wins": 5,
    "green": 7,
    "grossProfit": 0.3005995252018787,
    "grossLoss": 0.096,
    "pf": 3.1312450541862367,
    "drawdown": 0.16246351264421627
   },
   "replay": {
    "net": -0.07282758620689654,
    "openPnl": 0,
    "equity": -0.07282758620689654,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.07282758620689654,
    "pf": 0,
    "drawdown": 0.07282758620689654
   }
  },
  {
   "name": "ETH-USDT break tp0.80_sl1.25 fixed",
   "symbol": "ETH-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.3906800478845259,
    "openPnl": 0,
    "equity": 0.3906800478845259,
    "samples": 6,
    "wins": 6,
    "green": 9,
    "grossProfit": 0.3906800478845259,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.03010121464510198
   },
   "replay": {
    "net": 0.1014667703712202,
    "openPnl": 0,
    "equity": 0.1014667703712202,
    "samples": 4,
    "wins": 3,
    "green": 7,
    "grossProfit": 0.17429435657811676,
    "grossLoss": 0.07282758620689656,
    "pf": 2.3932463734684593,
    "drawdown": 0.07282758620689656
   }
  },
  {
   "name": "SOL-USDT break tp1.40_sl1.50 fixed",
   "symbol": "SOL-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.17287777205331106,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.1728777720533111,
    "samples": 6,
    "wins": 5,
    "green": 18,
    "grossProfit": 0.26887777205331104,
    "grossLoss": 0.09599999999999996,
    "pf": 2.8008101255553246,
    "drawdown": 0.10823846602474743
   },
   "replay": {
    "net": -0.001565703653956294,
    "openPnl": 4.336808689942018e-19,
    "equity": -0.0015657036539562935,
    "samples": 1,
    "wins": 0,
    "green": 13,
    "grossProfit": 0,
    "grossLoss": 0.001565703653956294,
    "pf": 0,
    "drawdown": 0.05108663733120757
   }
  },
  {
   "name": "XRP-USDT break tp0.50_sl2.00 fixed",
   "symbol": "XRP-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.24713809286222904,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.24713809286222907,
    "samples": 6,
    "wins": 6,
    "green": 8,
    "grossProfit": 0.24713809286222904,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.011061387277648937
   },
   "replay": {
    "net": -0.035592658743087625,
    "openPnl": -6.938893903907228e-18,
    "equity": -0.03559265874308763,
    "samples": 2,
    "wins": 1,
    "green": 3,
    "grossProfit": 0.04530615084608409,
    "grossLoss": 0.08089880958917171,
    "pf": 0.5600348271644816,
    "drawdown": 0.08089880958917171
   }
  },
  {
   "name": "AVAX-USDT break tp0.52_sl2.00 fixed",
   "symbol": "AVAX-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.22807364625929802,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.228073646259298,
    "samples": 6,
    "wins": 6,
    "green": 9,
    "grossProfit": 0.22807364625929802,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.04678821954178353
   },
   "replay": {
    "net": 0.057942641011979046,
    "openPnl": 0,
    "equity": 0.057942641011979046,
    "samples": 5,
    "wins": 4,
    "green": 7,
    "grossProfit": 0.1307702272188756,
    "grossLoss": 0.07282758620689656,
    "pf": 1.7956139154106971,
    "drawdown": 0.07282758620689656
   }
  },
  {
   "name": "BNB-USDT break tp1.80_sl1.00 fixed",
   "symbol": "BNB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.09481746702217873,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.0948174670221787,
    "samples": 6,
    "wins": 4,
    "green": 13,
    "grossProfit": 0.28681746702217886,
    "grossLoss": 0.19200000000000012,
    "pf": 1.4938409740738474,
    "drawdown": 0.20445542967328123
   },
   "replay": {
    "net": -0.0399860801637456,
    "openPnl": 0,
    "equity": -0.0399860801637456,
    "samples": 1,
    "wins": 0,
    "green": 11,
    "grossProfit": 0,
    "grossLoss": 0.0399860801637456,
    "pf": 0,
    "drawdown": 0.10297515234952476
   }
  },
  {
   "name": "ARB-USDT break tp1.60_sl0.50 fixed",
   "symbol": "ARB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.1362746359826027,
    "openPnl": 0,
    "equity": 0.1362746359826027,
    "samples": 6,
    "wins": 3,
    "green": 7,
    "grossProfit": 0.4242746359826025,
    "grossLoss": 0.2879999999999998,
    "pf": 1.4731758193840374,
    "drawdown": 0.19199999999999984
   },
   "replay": {
    "net": -0.0825905554285087,
    "openPnl": 0,
    "equity": -0.0825905554285087,
    "samples": 1,
    "wins": 0,
    "green": 3,
    "grossProfit": 0,
    "grossLoss": 0.0825905554285087,
    "pf": 0,
    "drawdown": 0.1495040445498456
   }
  },
  {
   "name": "BCH-USDT break tp1.80_sl0.75 fixed",
   "symbol": "BCH-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.46962850357048147,
    "openPnl": 1.1102230246251565e-16,
    "equity": 0.4696285035704816,
    "samples": 6,
    "wins": 5,
    "green": 17,
    "grossProfit": 0.5656285035704817,
    "grossLoss": 0.09600000000000013,
    "pf": 5.891963578859176,
    "drawdown": 0.11354248473400286
   },
   "replay": {
    "net": 0.21981721932345138,
    "openPnl": 0,
    "equity": 0.21981721932345138,
    "samples": 3,
    "wins": 3,
    "green": 23,
    "grossProfit": 0.21981721932345138,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.0877424314192956
   }
  },
  {
   "name": "LTC-USDT break tp1.20_sl1.25 fixed",
   "symbol": "LTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.17915935003607106,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.17915935003607103,
    "samples": 6,
    "wins": 4,
    "green": 15,
    "grossProfit": 0.27823194768023984,
    "grossLoss": 0.09907259764416877,
    "pf": 2.808364313607114,
    "drawdown": 0.15851436480300296
   },
   "replay": {
    "net": 0.06142551511703452,
    "openPnl": 0,
    "equity": 0.06142551511703452,
    "samples": 3,
    "wins": 2,
    "green": 11,
    "grossProfit": 0.14271273116822092,
    "grossLoss": 0.0812872160511864,
    "pf": 1.7556602144961515,
    "drawdown": 0.08334895051964648
   }
  },
  {
   "name": "HBAR-USDT break tp1.00_sl1.25 fixed",
   "symbol": "HBAR-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1060660171779821,
   "pre": {
    "net": 0.39989138616261777,
    "openPnl": 0,
    "equity": 0.39989138616261777,
    "samples": 8,
    "wins": 7,
    "green": 11,
    "grossProfit": 0.49589138616261796,
    "grossLoss": 0.09600000000000018,
    "pf": 5.1655352725272605,
    "drawdown": 0.1572550633906707
   },
   "replay": {
    "net": -0.023034448915129617,
    "openPnl": 6.938893903907228e-18,
    "equity": -0.02303444891512961,
    "samples": 2,
    "wins": 1,
    "green": 3,
    "grossProfit": 0.053615811473144516,
    "grossLoss": 0.07665026038827413,
    "pf": 0.6994863579269276,
    "drawdown": 0.07665026038827413
   }
  },
  {
   "name": "UNI-USDT break tp0.55_sl1.75 fixed",
   "symbol": "UNI-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.29199249967859103,
    "openPnl": 0,
    "equity": 0.29199249967859103,
    "samples": 6,
    "wins": 6,
    "green": 8,
    "grossProfit": 0.29199249967859103,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.024352988232595574
   },
   "replay": {
    "net": -0.04761565860535527,
    "openPnl": 0,
    "equity": -0.04761565860535527,
    "samples": 2,
    "wins": 1,
    "green": 5,
    "grossProfit": 0.03530559721965022,
    "grossLoss": 0.0829212558250055,
    "pf": 0.4257725822937135,
    "drawdown": 0.08593066127229948
   }
  },
  {
   "name": "ATOM-USDT break tp0.55_sl2.25 fixed",
   "symbol": "ATOM-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.2245980788116111,
    "openPnl": 0,
    "equity": 0.2245980788116111,
    "samples": 6,
    "wins": 6,
    "green": 7,
    "grossProfit": 0.2245980788116111,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.03929490951055126
   },
   "replay": {
    "net": 0.06601828027775462,
    "openPnl": -1.3877787807814457e-17,
    "equity": 0.06601828027775461,
    "samples": 6,
    "wins": 5,
    "green": 8,
    "grossProfit": 0.14467973674384244,
    "grossLoss": 0.07866145646608781,
    "pf": 1.8392710133229753,
    "drawdown": 0.07866145646608783
   }
  },
  {
   "name": "FIL-USDT break tp0.60_sl1.50 fixed",
   "symbol": "FIL-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.39686157267789857,
    "openPnl": 0,
    "equity": 0.39686157267789857,
    "samples": 7,
    "wins": 7,
    "green": 7,
    "grossProfit": 0.39686157267789857,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.0059122398348807614
   },
   "replay": {
    "net": 0.12085331597802054,
    "openPnl": 0,
    "equity": 0.12085331597802054,
    "samples": 5,
    "wins": 4,
    "green": 9,
    "grossProfit": 0.1994757313687831,
    "grossLoss": 0.07862241539076256,
    "pf": 2.5371356295449012,
    "drawdown": 0.07862241539076256
   }
  }
 ],
 "prePf": 0.9750884933752494,
 "samplesPre": 56575,
 "samplesLive": 70,
 "bookNetPre": 3.436592578203295,
 "bookNetLive": 0.32431105036278074,
 "unavailable": [],
 "coverage": [
  {
   "indication": "break",
   "range": "short",
   "configs": 2876,
   "excluded": 4,
   "withCloses": 2876,
   "reachedSamples": 2876,
   "passed": 904,
   "bestPf": 57.716631391467985,
   "selected": 6,
   "signalsPre": 145,
   "signalsReplay": 151
  },
  {
   "indication": "ema",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 739,
   "passed": 0,
   "bestPf": 167.86988869040297,
   "selected": 0,
   "signalsPre": 91,
   "signalsReplay": 91
  },
  {
   "indication": "break",
   "range": "wide",
   "configs": 2097,
   "excluded": 3,
   "withCloses": 2097,
   "reachedSamples": 1927,
   "passed": 380,
   "bestPf": 224.17677337867855,
   "selected": 7,
   "signalsPre": 145,
   "signalsReplay": 151
  },
  {
   "indication": "ema",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 112,
   "passed": 0,
   "bestPf": 261.4964985741202,
   "selected": 0,
   "signalsPre": 91,
   "signalsReplay": 91
  },
  {
   "indication": "rangeFade",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 1584,
   "passed": 0,
   "bestPf": 1.879248687830494,
   "selected": 0,
   "signalsPre": 74,
   "signalsReplay": 77
  },
  {
   "indication": "rangeFade",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 837,
   "passed": 0,
   "bestPf": 2.8131219025768175,
   "selected": 0,
   "signalsPre": 74,
   "signalsReplay": 77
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
| 2026-12-06 11:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-12-06 12:00 | 0 | 0 | 0 | 0.0000 | 0.0669 | 0.0669 | 1.000 | 0.0000 |
| 2026-12-06 13:00 | 1 | 0 | 1 | -0.0728 | -0.2706 | -0.3434 | 0.000 | -0.0728 |
| 2026-12-06 14:00 | 1 | 1 | 0 | 0.0281 | 0.0699 | 0.0981 | 4.000 | -0.0447 |
| 2026-12-06 15:00 | 3 | 3 | 0 | 0.1433 | 0.1945 | 0.3378 | 4.000 | 0.0986 |
| 2026-12-06 16:00 | 4 | 4 | 0 | 0.1998 | -0.0254 | 0.1744 | 4.000 | 0.2985 |
| 2026-12-06 17:00 | 0 | 0 | 0 | 0.0000 | -0.0534 | -0.0534 | 1.000 | 0.2985 |
| 2026-12-06 18:00 | 0 | 0 | 0 | 0.0000 | -0.0152 | -0.0152 | 1.000 | 0.2985 |
| 2026-12-06 19:00 | 0 | 0 | 0 | 0.0000 | 0.0422 | 0.0422 | 1.000 | 0.2985 |
| 2026-12-06 20:00 | 2 | 1 | 1 | -0.0042 | 0.0526 | 0.0484 | 0.945 | 0.2943 |
| 2026-12-06 21:00 | 1 | 0 | 1 | -0.0826 | -0.0326 | -0.1152 | 0.000 | 0.2117 |
| 2026-12-06 22:00 | 0 | 0 | 0 | 0.0000 | -0.1263 | -0.1263 | 1.000 | 0.2117 |
| 2026-12-06 23:00 | 0 | 0 | 0 | 0.0000 | 0.1126 | 0.1126 | 1.000 | 0.2117 |
| 2026-12-07 00:00 | 1 | 1 | 0 | 0.0261 | -0.0100 | 0.0161 | 4.000 | 0.2378 |
| 2026-12-07 01:00 | 0 | 0 | 0 | 0.0000 | 0.0058 | 0.0058 | 1.000 | 0.2378 |
| 2026-12-07 02:00 | 3 | 2 | 1 | 0.0150 | 0.0870 | 0.1019 | 1.185 | 0.2528 |
| 2026-12-07 03:00 | 0 | 0 | 0 | 0.0000 | -0.1707 | -0.1707 | 1.000 | 0.2528 |
| 2026-12-07 04:00 | 0 | 0 | 0 | 0.0000 | 0.1725 | 0.1725 | 1.000 | 0.2528 |
| 2026-12-07 05:00 | 4 | 4 | 0 | 0.1767 | -0.0371 | 0.1396 | 4.000 | 0.4294 |
| 2026-12-07 06:00 | 1 | 1 | 0 | 0.0996 | -0.0584 | 0.0412 | 4.000 | 0.5291 |
| 2026-12-07 07:00 | 0 | 0 | 0 | 0.0000 | -0.0489 | -0.0489 | 1.000 | 0.5291 |
| 2026-12-07 08:00 | 2 | 2 | 0 | 0.0766 | 0.0949 | 0.1715 | 4.000 | 0.6057 |
| 2026-12-07 09:00 | 0 | 0 | 0 | 0.0000 | -0.0897 | -0.0897 | 1.000 | 0.6057 |
| 2026-12-07 10:00 | 3 | 0 | 3 | -0.2344 | 0.0156 | -0.2188 | 0.000 | 0.3713 |
| 2026-12-07 11:00 | 0 | 0 | 0 | 0.0000 | 0.0547 | 0.0547 | 1.000 | 0.3713 |
| 2026-12-07 12:00 | 2 | 0 | 2 | -0.0416 | -0.1198 | -0.1613 | 0.000 | 0.3297 |
| 2026-12-07 13:00 | 0 | 0 | 0 | 0.0000 | 0.0073 | 0.0073 | 1.000 | 0.3297 |
| 2026-12-07 14:00 | 3 | 2 | 1 | -0.0144 | 0.0347 | 0.0203 | 0.822 | 0.3153 |
| 2026-12-07 15:00 | 1 | 0 | 1 | -0.0728 | 0.0788 | 0.0060 | 0.000 | 0.2425 |
| 2026-12-07 16:00 | 0 | 0 | 0 | 0.0000 | -0.0661 | -0.0661 | 1.000 | 0.2425 |
| 2026-12-07 17:00 | 0 | 0 | 0 | 0.0000 | 0.0037 | 0.0037 | 1.000 | 0.2425 |
| 2026-12-07 18:00 | 0 | 0 | 0 | 0.0000 | 0.0393 | 0.0393 | 1.000 | 0.2425 |
| 2026-12-07 19:00 | 0 | 0 | 0 | 0.0000 | -0.0072 | -0.0072 | 1.000 | 0.2425 |
| 2026-12-07 20:00 | 0 | 0 | 0 | 0.0000 | 0.0164 | 0.0164 | 1.000 | 0.2425 |
| 2026-12-07 21:00 | 0 | 0 | 0 | 0.0000 | 0.0209 | 0.0209 | 1.000 | 0.2425 |
| 2026-12-07 22:00 | 0 | 0 | 0 | 0.0000 | -0.0381 | -0.0381 | 1.000 | 0.2425 |
| 2026-12-07 23:00 | 0 | 0 | 0 | 0.0000 | -0.0196 | -0.0196 | 1.000 | 0.2425 |
| 2026-12-08 00:00 | 0 | 0 | 0 | 0.0000 | -0.0172 | -0.0172 | 1.000 | 0.2425 |
| 2026-12-08 01:00 | 0 | 0 | 0 | 0.0000 | 0.0117 | 0.0117 | 1.000 | 0.2425 |
| 2026-12-08 02:00 | 1 | 1 | 0 | 0.0403 | -0.0220 | 0.0183 | 4.000 | 0.2827 |
| 2026-12-08 03:00 | 0 | 0 | 0 | 0.0000 | -0.0583 | -0.0583 | 1.000 | 0.2827 |
| 2026-12-08 04:00 | 1 | 0 | 1 | -0.0786 | 0.0844 | 0.0057 | 0.000 | 0.2041 |
| 2026-12-08 05:00 | 0 | 0 | 0 | 0.0000 | 0.0039 | 0.0039 | 1.000 | 0.2041 |
| 2026-12-08 06:00 | 1 | 1 | 0 | 0.0301 | 0.0163 | 0.0464 | 4.000 | 0.2343 |
| 2026-12-08 07:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.2343 |
| 2026-12-08 08:00 | 0 | 0 | 0 | 0.0000 | 0.0310 | 0.0310 | 1.000 | 0.2343 |
| 2026-12-08 09:00 | 1 | 1 | 0 | 0.0901 | -0.0310 | 0.0591 | 4.000 | 0.3243 |
| 2026-12-08 10:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.3243 |
