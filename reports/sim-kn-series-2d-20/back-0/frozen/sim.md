# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-12-08T11:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 70 (wins 45)
- Net (closed, after cost): 0.2413 USDT
- Audit: 70 legs, pnl sum 0.2413 USDT vs net 0.2413 USDT, match
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 1.9845 / 1.7432
- PF: 1.138
- Equity at end (net + open marks): 0.2413 USDT, open marks -0.0000
- Drawdown: 0.7095 USDT
- Hourly green share: 25 of the active hours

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
    "net": -0.07336819386048525,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.07336819386048526,
    "samples": 9,
    "wins": 5,
    "green": 7,
    "grossProfit": 0.23861195996594375,
    "grossLoss": 0.311980153826429,
    "pf": 0.7648305734815944,
    "drawdown": 0.16232481877646587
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
    "net": -0.0018524959440639754,
    "openPnl": -2.7755575615628914e-17,
    "equity": -0.0018524959440640032,
    "samples": 7,
    "wins": 4,
    "green": 10,
    "grossProfit": 0.22614914186645377,
    "grossLoss": 0.22800163781051774,
    "pf": 0.9918750761536042,
    "drawdown": 0.18268516032668533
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
    "net": 0.019685516539342172,
    "openPnl": -1.734723475976807e-17,
    "equity": 0.019685516539342154,
    "samples": 3,
    "wins": 1,
    "green": 22,
    "grossProfit": 0.04159538175087395,
    "grossLoss": 0.021909865211531772,
    "pf": 1.8984773000329158,
    "drawdown": 0.05140941153227647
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
    "net": -0.05909255464253957,
    "openPnl": 0,
    "equity": -0.05909255464253957,
    "samples": 5,
    "wins": 3,
    "green": 5,
    "grossProfit": 0.10012406957481765,
    "grossLoss": 0.15921662421735722,
    "pf": 0.628854367858796,
    "drawdown": 0.10601678230455523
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
    "net": 0.07613508822065759,
    "openPnl": 0,
    "equity": 0.07613508822065759,
    "samples": 10,
    "wins": 8,
    "green": 12,
    "grossProfit": 0.23520250052922412,
    "grossLoss": 0.15906741230856652,
    "pf": 1.4786341030868544,
    "drawdown": 0.16727111368017109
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
    "net": -0.042880661334157896,
    "openPnl": 6.938893903907228e-18,
    "equity": -0.04288066133415789,
    "samples": 2,
    "wins": 0,
    "green": 22,
    "grossProfit": 0,
    "grossLoss": 0.042880661334157896,
    "pf": 0,
    "drawdown": 0.1273054789994837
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
    "net": -0.021622804689179764,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.021622804689179778,
    "samples": 3,
    "wins": 1,
    "green": 16,
    "grossProfit": 0.14079042592527674,
    "grossLoss": 0.1624132306144565,
    "pf": 0.8668654973035484,
    "drawdown": 0.15576268727480197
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
    "net": 0.22445844558267475,
    "openPnl": 0,
    "equity": 0.22445844558267475,
    "samples": 3,
    "wins": 3,
    "green": 23,
    "grossProfit": 0.22445844558267475,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.0868117510743556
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
    "net": 0.06536349311396583,
    "openPnl": 0,
    "equity": 0.06536349311396583,
    "samples": 4,
    "wins": 3,
    "green": 15,
    "grossProfit": 0.14955382402412318,
    "grossLoss": 0.08419033091015735,
    "pf": 1.7763776719647018,
    "drawdown": 0.11610758642802847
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
    "net": -0.14205637945346908,
    "openPnl": 0,
    "equity": -0.14205637945346908,
    "samples": 5,
    "wins": 2,
    "green": 18,
    "grossProfit": 0.09937722040630079,
    "grossLoss": 0.2414335998597699,
    "pf": 0.41161304998153253,
    "drawdown": 0.19758704133636876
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
    "net": -0.04705211231069824,
    "openPnl": 1.3877787807814457e-17,
    "equity": -0.047052112310698224,
    "samples": 6,
    "wins": 4,
    "green": 9,
    "grossProfit": 0.12213918699733366,
    "grossLoss": 0.1691912993080319,
    "pf": 0.7218999292331543,
    "drawdown": 0.1097279175938532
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
    "net": 0.11819120887915271,
    "openPnl": 0,
    "equity": 0.11819120887915271,
    "samples": 8,
    "wins": 7,
    "green": 12,
    "grossProfit": 0.19966200307617327,
    "grossLoss": 0.08147079419702055,
    "pf": 2.4507187519656592,
    "drawdown": 0.08578615778625695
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
    "net": 0.12539504693639783,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.12539504693639789,
    "samples": 5,
    "wins": 4,
    "green": 9,
    "grossProfit": 0.2068254057339724,
    "grossLoss": 0.08143035879757457,
    "pf": 2.53990537175593,
    "drawdown": 0.08143035879757457
   }
  }
 ],
 "prePf": 0.9750884933752494,
 "samplesPre": 56575,
 "samplesLive": 70,
 "bookNetPre": 3.436592578203295,
 "bookNetLive": 0.24130359703759713,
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
| 2026-12-06 12:00 | 0 | 0 | 0 | 0.0000 | 0.0693 | 0.0693 | 1.000 | 0.0000 |
| 2026-12-06 13:00 | 1 | 0 | 1 | -0.0754 | -0.2802 | -0.3557 | 0.000 | -0.0754 |
| 2026-12-06 14:00 | 1 | 1 | 0 | 0.0293 | 0.0724 | 0.1017 | 4.000 | -0.0461 |
| 2026-12-06 15:00 | 3 | 3 | 0 | 0.1485 | 0.2014 | 0.3499 | 4.000 | 0.1023 |
| 2026-12-06 16:00 | 4 | 4 | 0 | 0.2070 | -0.0281 | 0.1789 | 4.000 | 0.3093 |
| 2026-12-06 17:00 | 0 | 0 | 0 | 0.0000 | -0.0539 | -0.0539 | 1.000 | 0.3093 |
| 2026-12-06 18:00 | 0 | 0 | 0 | 0.0000 | -0.0172 | -0.0172 | 1.000 | 0.3093 |
| 2026-12-06 19:00 | 0 | 0 | 0 | 0.0000 | 0.0442 | 0.0442 | 1.000 | 0.3093 |
| 2026-12-06 20:00 | 2 | 1 | 1 | -0.0068 | 0.0547 | 0.0480 | 0.915 | 0.3025 |
| 2026-12-06 21:00 | 1 | 0 | 1 | -0.0864 | -0.0317 | -0.1181 | 0.000 | 0.2161 |
| 2026-12-06 22:00 | 0 | 0 | 0 | 0.0000 | -0.1223 | -0.1223 | 1.000 | 0.2161 |
| 2026-12-06 23:00 | 0 | 0 | 0 | 0.0000 | 0.0892 | 0.0892 | 1.000 | 0.2161 |
| 2026-12-07 00:00 | 1 | 1 | 0 | 0.0270 | 0.0309 | 0.0580 | 4.000 | 0.2432 |
| 2026-12-07 01:00 | 0 | 0 | 0 | 0.0000 | -0.0168 | -0.0168 | 1.000 | 0.2432 |
| 2026-12-07 02:00 | 3 | 2 | 1 | 0.0157 | 0.0836 | 0.0993 | 1.188 | 0.2589 |
| 2026-12-07 03:00 | 0 | 0 | 0 | 0.0000 | -0.1819 | -0.1819 | 1.000 | 0.2589 |
| 2026-12-07 04:00 | 0 | 0 | 0 | 0.0000 | 0.2079 | 0.2079 | 1.000 | 0.2589 |
| 2026-12-07 05:00 | 5 | 5 | 0 | 0.2268 | -0.0441 | 0.1827 | 4.000 | 0.4857 |
| 2026-12-07 06:00 | 3 | 2 | 1 | 0.0643 | -0.0486 | 0.0158 | 1.825 | 0.5501 |
| 2026-12-07 07:00 | 1 | 1 | 0 | 0.0265 | -0.0678 | -0.0414 | 4.000 | 0.5765 |
| 2026-12-07 08:00 | 3 | 3 | 0 | 0.1464 | 0.1133 | 0.2597 | 4.000 | 0.7229 |
| 2026-12-07 09:00 | 1 | 1 | 0 | 0.0267 | -0.1372 | -0.1105 | 4.000 | 0.7496 |
| 2026-12-07 10:00 | 4 | 0 | 4 | -0.3216 | 0.1286 | -0.1930 | 0.000 | 0.4280 |
| 2026-12-07 11:00 | 1 | 1 | 0 | 0.0314 | 0.0639 | 0.0953 | 4.000 | 0.4594 |
| 2026-12-07 12:00 | 3 | 1 | 2 | 0.1016 | -0.2182 | -0.1166 | 3.595 | 0.5610 |
| 2026-12-07 13:00 | 1 | 1 | 0 | 0.0427 | 0.0438 | 0.0865 | 4.000 | 0.6037 |
| 2026-12-07 14:00 | 6 | 5 | 1 | 0.1041 | 0.0417 | 0.1458 | 2.237 | 0.7078 |
| 2026-12-07 15:00 | 3 | 0 | 3 | -0.2194 | -0.0418 | -0.2612 | 0.000 | 0.4884 |
| 2026-12-07 16:00 | 1 | 1 | 0 | 0.0242 | 0.0736 | 0.0979 | 4.000 | 0.5126 |
| 2026-12-07 17:00 | 1 | 1 | 0 | 0.0416 | -0.0756 | -0.0340 | 4.000 | 0.5542 |
| 2026-12-07 18:00 | 1 | 0 | 1 | -0.0760 | 0.0382 | -0.0378 | 0.000 | 0.4782 |
| 2026-12-07 19:00 | 0 | 0 | 0 | 0.0000 | -0.0159 | -0.0159 | 1.000 | 0.4782 |
| 2026-12-07 20:00 | 1 | 1 | 0 | 0.0254 | -0.0000 | 0.0254 | 4.000 | 0.5037 |
| 2026-12-07 21:00 | 0 | 0 | 0 | 0.0000 | 0.0592 | 0.0592 | 1.000 | 0.5037 |
| 2026-12-07 22:00 | 0 | 0 | 0 | 0.0000 | -0.0138 | -0.0138 | 1.000 | 0.5037 |
| 2026-12-07 23:00 | 0 | 0 | 0 | 0.0000 | -0.0071 | -0.0071 | 1.000 | 0.5037 |
| 2026-12-08 00:00 | 1 | 1 | 0 | 0.0438 | -0.0165 | 0.0274 | 4.000 | 0.5475 |
| 2026-12-08 01:00 | 0 | 0 | 0 | 0.0000 | 0.0061 | 0.0061 | 1.000 | 0.5475 |
| 2026-12-08 02:00 | 2 | 1 | 1 | -0.0401 | -0.0482 | -0.0882 | 0.511 | 0.5074 |
| 2026-12-08 03:00 | 0 | 0 | 0 | 0.0000 | -0.1522 | -0.1522 | 1.000 | 0.5074 |
| 2026-12-08 04:00 | 2 | 0 | 2 | -0.1651 | 0.0411 | -0.1240 | 0.000 | 0.3424 |
| 2026-12-08 05:00 | 2 | 0 | 2 | -0.1673 | 0.0685 | -0.0988 | 0.000 | 0.1750 |
| 2026-12-08 06:00 | 2 | 2 | 0 | 0.0471 | 0.0314 | 0.0785 | 4.000 | 0.2222 |
| 2026-12-08 07:00 | 0 | 0 | 0 | 0.0000 | -0.0100 | -0.0100 | 1.000 | 0.2222 |
| 2026-12-08 08:00 | 1 | 1 | 0 | 0.0240 | 0.0064 | 0.0303 | 4.000 | 0.2461 |
| 2026-12-08 09:00 | 2 | 2 | 0 | 0.1202 | -0.0784 | 0.0418 | 4.000 | 0.3663 |
| 2026-12-08 10:00 | 7 | 3 | 4 | -0.1250 | 0.1378 | 0.0128 | 0.326 | 0.2413 |
