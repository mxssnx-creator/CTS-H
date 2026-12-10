# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-11-29T12:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 65 (wins 28)
- Net (closed, after cost): -0.6211 USDT
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 1.3046 / 1.9257
- PF: 0.677
- Equity at end (net + open marks): -0.6211 USDT, open marks 0.0000
- Drawdown: 1.1057 USDT
- Hourly green share: 27 of the active hours

## Selection diagnostics

```json
{
 "ready": true,
 "symbols": 20,
 "evaluatedConfigs": 14933,
 "disabledConfigs": 7,
 "rejectedPf": 10645,
 "selected": [
  {
   "name": "ETH-USDT break tp1.20_sl1.00 fixed",
   "symbol": "ETH-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.14253465459146114,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.1425346545914612,
    "samples": 4,
    "wins": 3,
    "green": 10,
    "grossProfit": 0.2385346545914614,
    "grossLoss": 0.09600000000000024,
    "pf": 2.484735985327717,
    "drawdown": 0.09600000000000022
   },
   "replay": {
    "net": -0.09734370866915462,
    "openPnl": 0,
    "equity": -0.09734370866915462,
    "samples": 3,
    "wins": 1,
    "green": 2,
    "grossProfit": 0.03668964686550317,
    "grossLoss": 0.13403335553465778,
    "pf": 0.27373519613195174,
    "drawdown": 0.13403335553465778
   }
  },
  {
   "name": "SOL-USDT break tp2.00_sl0.75 breakeven",
   "symbol": "SOL-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.28734173143612907,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.2873417314361291,
    "samples": 4,
    "wins": 3,
    "green": 13,
    "grossProfit": 0.33385486841387724,
    "grossLoss": 0.04651313697774812,
    "pf": 7.177646791993268,
    "drawdown": 0.0678904407086402
   },
   "replay": {
    "net": -0.14859349807362718,
    "openPnl": 0,
    "equity": -0.14859349807362718,
    "samples": 4,
    "wins": 0,
    "green": 13,
    "grossProfit": 0,
    "grossLoss": 0.14859349807362718,
    "pf": 0,
    "drawdown": 0.14859349807362718
   }
  },
  {
   "name": "XRP-USDT break tp1.80_sl1.25 fixed",
   "symbol": "XRP-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.18378318657890408,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.18378318657890405,
    "samples": 6,
    "wins": 5,
    "green": 27,
    "grossProfit": 0.2797831865789041,
    "grossLoss": 0.09600000000000003,
    "pf": 2.9144081935302504,
    "drawdown": 0.09600000000000003
   },
   "replay": {
    "net": 0.007411173325957823,
    "openPnl": 0,
    "equity": 0.007411173325957823,
    "samples": 3,
    "wins": 1,
    "green": 16,
    "grossProfit": 0.04638476830050286,
    "grossLoss": 0.038973594974545035,
    "pf": 1.1901588326865487,
    "drawdown": 0.05972600410026844
   }
  },
  {
   "name": "DOGE-USDT break tp1.40_sl0.75 fixed",
   "symbol": "DOGE-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.33884729454985546,
    "openPnl": 0,
    "equity": 0.33884729454985546,
    "samples": 6,
    "wins": 5,
    "green": 25,
    "grossProfit": 0.4348472945498556,
    "grossLoss": 0.09600000000000011,
    "pf": 4.529659318227657,
    "drawdown": 0.09600000000000011
   },
   "replay": {
    "net": -0.1747804107605906,
    "openPnl": 0,
    "equity": -0.1747804107605906,
    "samples": 4,
    "wins": 1,
    "green": 16,
    "grossProfit": 0.00957187933457556,
    "grossLoss": 0.18435229009516613,
    "pf": 0.051921673062126736,
    "drawdown": 0.1747804107605906
   }
  },
  {
   "name": "AVAX-USDT break tp2.00_sl1.25 fixed",
   "symbol": "AVAX-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.022412073855345563,
    "openPnl": 6.938893903907228e-18,
    "equity": 0.02241207385534557,
    "samples": 4,
    "wins": 2,
    "green": 24,
    "grossProfit": 0.13789601904157628,
    "grossLoss": 0.11548394518623073,
    "pf": 1.194070905866643,
    "drawdown": 0.09599999999999989
   },
   "replay": {
    "net": 0.041739254172797176,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.04173925417279719,
    "samples": 2,
    "wins": 1,
    "green": 15,
    "grossProfit": 0.042649628606101136,
    "grossLoss": 0.0009103744333039589,
    "pf": 46.84844723869912,
    "drawdown": 0.0603435927542159
   }
  },
  {
   "name": "LINK-USDT break tp1.80_sl1.25 fixed",
   "symbol": "LINK-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.10954377415308218,
    "openPnl": -1.3877787807814457e-17,
    "equity": 0.10954377415308217,
    "samples": 6,
    "wins": 4,
    "green": 24,
    "grossProfit": 0.27579926740643307,
    "grossLoss": 0.16625549325335087,
    "pf": 1.658888148652943,
    "drawdown": 0.09600000000000022
   },
   "replay": {
    "net": -0.1730608280826623,
    "openPnl": 0,
    "equity": -0.1730608280826623,
    "samples": 4,
    "wins": 1,
    "green": 17,
    "grossProfit": 0.05428617800423388,
    "grossLoss": 0.22734700608689618,
    "pf": 0.23878114314593046,
    "drawdown": 0.1797933286971073
   }
  },
  {
   "name": "BNB-USDT break tp1.40_sl1.00 fixed",
   "symbol": "BNB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.32375465872958076,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.3237546587295808,
    "samples": 6,
    "wins": 5,
    "green": 18,
    "grossProfit": 0.3832200485254907,
    "grossLoss": 0.05946538979590991,
    "pf": 6.444421702115017,
    "drawdown": 0.07360489674760934
   },
   "replay": {
    "net": -0.17582137812385873,
    "openPnl": 0,
    "equity": -0.17582137812385873,
    "samples": 4,
    "wins": 1,
    "green": 3,
    "grossProfit": 0.02989290759042696,
    "grossLoss": 0.20571428571428568,
    "pf": 0.14531274523124219,
    "drawdown": 0.17582137812385873
   }
  },
  {
   "name": "ARB-USDT break tp2.00_sl1.25 fixed",
   "symbol": "ARB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.029510054325427165,
    "openPnl": -2.42861286636753e-17,
    "equity": 0.02951005432542714,
    "samples": 5,
    "wins": 3,
    "green": 26,
    "grossProfit": 0.14546329483833415,
    "grossLoss": 0.115953240512907,
    "pf": 1.2544996085912952,
    "drawdown": 0.09600000000000015
   },
   "replay": {
    "net": 0.08346179493279707,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.08346179493279708,
    "samples": 2,
    "wins": 2,
    "green": 23,
    "grossProfit": 0.08346179493279707,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.04377729332984837
   }
  },
  {
   "name": "SUI-USDT break tp2.00_sl1.25 fixed",
   "symbol": "SUI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.0843932592007884,
    "openPnl": -1.3877787807814457e-17,
    "equity": 0.08439325920078838,
    "samples": 5,
    "wins": 3,
    "green": 28,
    "grossProfit": 0.1898102341471286,
    "grossLoss": 0.10541697494634021,
    "pf": 1.8005661255575451,
    "drawdown": 0.09600000000000011
   },
   "replay": {
    "net": -0.018458942974335014,
    "openPnl": 0,
    "equity": -0.018458942974335014,
    "samples": 2,
    "wins": 0,
    "green": 16,
    "grossProfit": 0,
    "grossLoss": 0.018458942974335014,
    "pf": 0,
    "drawdown": 0.06651295540458997
   }
  },
  {
   "name": "BCH-USDT break tp1.80_sl1.50 dynamic",
   "symbol": "BCH-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.10995948038955565,
    "openPnl": -1.3877787807814457e-17,
    "equity": 0.10995948038955564,
    "samples": 6,
    "wins": 4,
    "green": 22,
    "grossProfit": 0.23198625829126895,
    "grossLoss": 0.1220267779017133,
    "pf": 1.901109430899853,
    "drawdown": 0.09599999999999981
   },
   "replay": {
    "net": -0.008814388923925102,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.008814388923925116,
    "samples": 6,
    "wins": 4,
    "green": 12,
    "grossProfit": 0.061504914437190264,
    "grossLoss": 0.07031930336111537,
    "pf": 0.8746519305138734,
    "drawdown": 0.07768855539364658
   }
  },
  {
   "name": "LTC-USDT break tp2.00_sl1.00 fixed",
   "symbol": "LTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.20894013785922616,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.2089401378592261,
    "samples": 5,
    "wins": 4,
    "green": 29,
    "grossProfit": 0.3049401378592261,
    "grossLoss": 0.09599999999999995,
    "pf": 3.1764597693669403,
    "drawdown": 0.09599999999999995
   },
   "replay": {
    "net": 0.0959521311065267,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.09595213110652667,
    "samples": 4,
    "wins": 3,
    "green": 15,
    "grossProfit": 0.1749897283674319,
    "grossLoss": 0.0790375972609052,
    "pf": 2.2140061746789463,
    "drawdown": 0.0790375972609052
   }
  },
  {
   "name": "ADA-USDT break tp1.80_sl1.00 fixed",
   "symbol": "ADA-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.16689704436806393,
    "openPnl": 0,
    "equity": 0.16689704436806393,
    "samples": 5,
    "wins": 4,
    "green": 28,
    "grossProfit": 0.262897044368064,
    "grossLoss": 0.09600000000000002,
    "pf": 2.7385108788339996,
    "drawdown": 0.09600000000000002
   },
   "replay": {
    "net": 0.025913095488046954,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.025913095488046968,
    "samples": 5,
    "wins": 3,
    "green": 15,
    "grossProfit": 0.15114646930951797,
    "grossLoss": 0.12523337382147104,
    "pf": 1.2069184491107607,
    "drawdown": 0.09172963061934664
   }
  },
  {
   "name": "HBAR-USDT break tp1.80_sl1.00 fixed",
   "symbol": "HBAR-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.263995217785987,
    "openPnl": 0,
    "equity": 0.263995217785987,
    "samples": 6,
    "wins": 5,
    "green": 27,
    "grossProfit": 0.359995217785987,
    "grossLoss": 0.09599999999999997,
    "pf": 3.7499501852706985,
    "drawdown": 0.09599999999999997
   },
   "replay": {
    "net": 0.13933642433216611,
    "openPnl": -8.326672684688674e-17,
    "equity": 0.13933642433216603,
    "samples": 3,
    "wins": 2,
    "green": 26,
    "grossProfit": 0.16396184899861402,
    "grossLoss": 0.024625424666447893,
    "pf": 6.658234374411086,
    "drawdown": 0.04541723663446037
   }
  },
  {
   "name": "DOT-USDT break tp2.00_sl0.50 fixed",
   "symbol": "DOT-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.4923312552710023,
    "openPnl": 1.1102230246251565e-16,
    "equity": 0.4923312552710024,
    "samples": 4,
    "wins": 3,
    "green": 18,
    "grossProfit": 0.492632565428735,
    "grossLoss": 0.00030131015773269924,
    "pf": 1634.9683300944778,
    "drawdown": 0.14081589321218635
   },
   "replay": {
    "net": 0.0118060246593002,
    "openPnl": -3.469446951953614e-18,
    "equity": 0.011806024659300196,
    "samples": 5,
    "wins": 2,
    "green": 7,
    "grossProfit": 0.1825995557771038,
    "grossLoss": 0.17079353111780357,
    "pf": 1.069124542258905,
    "drawdown": 0.15481623117082063
   }
  },
  {
   "name": "NEAR-USDT break tp1.80_sl1.25 fixed",
   "symbol": "NEAR-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.20456147611704442,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.20456147611704448,
    "samples": 5,
    "wins": 4,
    "green": 24,
    "grossProfit": 0.21480846018699915,
    "grossLoss": 0.010246984069954725,
    "pf": 20.963091063724885,
    "drawdown": 0.05271711396068379
   },
   "replay": {
    "net": 0.030371190960784243,
    "openPnl": 0,
    "equity": 0.030371190960784243,
    "samples": 3,
    "wins": 2,
    "green": 27,
    "grossProfit": 0.08267970013832893,
    "grossLoss": 0.05230850917754468,
    "pf": 1.580616642269403,
    "drawdown": 0.06506806585154912
   }
  },
  {
   "name": "AAVE-USDT ema tp1.40_sl0.50 fixed",
   "symbol": "AAVE-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.6311258574593299,
    "openPnl": -1.1102230246251565e-16,
    "equity": 0.6311258574593298,
    "samples": 4,
    "wins": 4,
    "green": 14,
    "grossProfit": 0.6311258574593299,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.09390477794668334
   },
   "replay": {
    "net": -0.06614199908468933,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.06614199908468935,
    "samples": 3,
    "wins": 1,
    "green": 4,
    "grossProfit": 0.07100085805816779,
    "grossLoss": 0.13714285714285712,
    "pf": 0.5177145900074736,
    "drawdown": 0.13714285714285712
   }
  },
  {
   "name": "UNI-USDT break tp1.40_sl1.50 fixed",
   "symbol": "UNI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.19390195343115987,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.1939019534311599,
    "samples": 6,
    "wins": 5,
    "green": 18,
    "grossProfit": 0.28990195343115965,
    "grossLoss": 0.09599999999999977,
    "pf": 3.0198120149079206,
    "drawdown": 0.10553865924270056
   },
   "replay": {
    "net": -0.07117187636742753,
    "openPnl": 0,
    "equity": -0.07117187636742753,
    "samples": 5,
    "wins": 2,
    "green": 17,
    "grossProfit": 0.08011472323859443,
    "grossLoss": 0.15128659960602198,
    "pf": 0.5295559781714168,
    "drawdown": 0.07356942216178035
   }
  },
  {
   "name": "ATOM-USDT ema tp1.60_sl1.00 breakeven",
   "symbol": "ATOM-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.1722264689749838,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.17222646897498384,
    "samples": 4,
    "wins": 3,
    "green": 18,
    "grossProfit": 0.18197952775897255,
    "grossLoss": 0.009753058783988747,
    "pf": 18.658713311327716,
    "drawdown": 0.09109834805931466
   },
   "replay": {
    "net": -0.15655976047453274,
    "openPnl": 0,
    "equity": -0.15655976047453274,
    "samples": 2,
    "wins": 0,
    "green": 3,
    "grossProfit": 0,
    "grossLoss": 0.15655976047453274,
    "pf": 0,
    "drawdown": 0.15655976047453274
   }
  },
  {
   "name": "FIL-USDT rangeFade tp1.80_sl0.75 dynamic",
   "symbol": "FIL-USDT",
   "indication": "rangeFade",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.2579665765114759,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.257966576511476,
    "samples": 4,
    "wins": 4,
    "green": 15,
    "grossProfit": 0.2579665765114759,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.07314931878492108
   },
   "replay": {
    "net": 0.03364773416196053,
    "openPnl": 0,
    "equity": 0.03364773416196053,
    "samples": 1,
    "wins": 1,
    "green": 4,
    "grossProfit": 0.03364773416196053,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.010599472524158556
   }
  }
 ],
 "prePf": 1.455773186586764,
 "samplesPre": 64623,
 "samplesLive": 64,
 "bookNetPre": 4.224026155588403,
 "bookNetLive": -0.6211079683944662,
 "unavailable": [],
 "coverage": [
  {
   "indication": "break",
   "range": "short",
   "configs": 2876,
   "excluded": 4,
   "withCloses": 2876,
   "reachedSamples": 2732,
   "passed": 1554,
   "bestPf": 37.11667600275268,
   "selected": 0,
   "signalsPre": 151,
   "signalsReplay": 138
  },
  {
   "indication": "ema",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 1080,
   "passed": 707,
   "bestPf": 794.7753592368036,
   "selected": 0,
   "signalsPre": 76,
   "signalsReplay": 76
  },
  {
   "indication": "break",
   "range": "wide",
   "configs": 2097,
   "excluded": 3,
   "withCloses": 2097,
   "reachedSamples": 1951,
   "passed": 1288,
   "bestPf": 1634.9683300944778,
   "selected": 16,
   "signalsPre": 151,
   "signalsReplay": 138
  },
  {
   "indication": "ema",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 526,
   "passed": 279,
   "bestPf": 1110.70911751099,
   "selected": 2,
   "signalsPre": 76,
   "signalsReplay": 76
  },
  {
   "indication": "rangeFade",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 1373,
   "passed": 293,
   "bestPf": 11506.220118223242,
   "selected": 0,
   "signalsPre": 74,
   "signalsReplay": 66
  },
  {
   "indication": "rangeFade",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 659,
   "passed": 167,
   "bestPf": 7991.951219868749,
   "selected": 1,
   "signalsPre": 74,
   "signalsReplay": 66
  }
 ]
}
```

## Performance

- Capture (public candles, 20 markets): 24.4 s
- Replay (selection plus simulation): 0.1 s

## Hourly

| hour (UTC) | closes | wins | losses | realized | open mtm | equity | PF | cum realized |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-11-27 12:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-11-27 13:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-11-27 14:00 | 1 | 0 | 1 | -0.0754 | 0.0000 | -0.0754 | 0.000 | -0.0754 |
| 2026-11-27 15:00 | 7 | 0 | 7 | -0.4800 | -0.3938 | -0.8738 | 0.000 | -0.5554 |
| 2026-11-27 16:00 | 2 | 0 | 2 | -0.0807 | 0.1263 | 0.0456 | 0.000 | -0.6361 |
| 2026-11-27 17:00 | 0 | 0 | 0 | 0.0000 | -0.1603 | -0.1603 | 1.000 | -0.6361 |
| 2026-11-27 18:00 | 0 | 0 | 0 | 0.0000 | 0.0347 | 0.0347 | 1.000 | -0.6361 |
| 2026-11-27 19:00 | 2 | 0 | 2 | -0.1489 | 0.0750 | -0.0739 | 0.000 | -0.7850 |
| 2026-11-27 20:00 | 2 | 1 | 1 | -0.0454 | 0.0494 | 0.0040 | 0.426 | -0.8304 |
| 2026-11-27 21:00 | 0 | 0 | 0 | 0.0000 | 0.0385 | 0.0385 | 1.000 | -0.8304 |
| 2026-11-27 22:00 | 0 | 0 | 0 | 0.0000 | 0.0643 | 0.0643 | 1.000 | -0.8304 |
| 2026-11-27 23:00 | 0 | 0 | 0 | 0.0000 | -0.0496 | -0.0496 | 1.000 | -0.8304 |
| 2026-11-28 00:00 | 1 | 1 | 0 | 0.0603 | 0.0096 | 0.0699 | 4.000 | -0.7701 |
| 2026-11-28 01:00 | 0 | 0 | 0 | 0.0000 | -0.0876 | -0.0876 | 1.000 | -0.7701 |
| 2026-11-28 02:00 | 1 | 0 | 1 | -0.0686 | 0.1129 | 0.0443 | 0.000 | -0.8387 |
| 2026-11-28 03:00 | 0 | 0 | 0 | 0.0000 | -0.0367 | -0.0367 | 1.000 | -0.8387 |
| 2026-11-28 04:00 | 0 | 0 | 0 | 0.0000 | 0.0898 | 0.0898 | 1.000 | -0.8387 |
| 2026-11-28 05:00 | 4 | 2 | 2 | -0.0412 | 0.1561 | 0.1148 | 0.731 | -0.8799 |
| 2026-11-28 06:00 | 0 | 0 | 0 | 0.0000 | -0.1807 | -0.1807 | 1.000 | -0.8799 |
| 2026-11-28 07:00 | 1 | 0 | 1 | -0.0754 | 0.0018 | -0.0736 | 0.000 | -0.9553 |
| 2026-11-28 08:00 | 0 | 0 | 0 | 0.0000 | 0.0920 | 0.0920 | 1.000 | -0.9553 |
| 2026-11-28 09:00 | 0 | 0 | 0 | 0.0000 | 0.0241 | 0.0241 | 1.000 | -0.9553 |
| 2026-11-28 10:00 | 0 | 0 | 0 | 0.0000 | 0.1293 | 0.1293 | 1.000 | -0.9553 |
| 2026-11-28 11:00 | 0 | 0 | 0 | 0.0000 | -0.0538 | -0.0538 | 1.000 | -0.9553 |
| 2026-11-28 12:00 | 1 | 0 | 0 | 0.0000 | 0.0092 | 0.0092 | 1.000 | -0.9553 |
| 2026-11-28 13:00 | 0 | 0 | 0 | 0.0000 | 0.2145 | 0.2145 | 1.000 | -0.9553 |
| 2026-11-28 14:00 | 7 | 4 | 3 | 0.1032 | -0.3273 | -0.2241 | 2.475 | -0.8521 |
| 2026-11-28 15:00 | 0 | 0 | 0 | 0.0000 | 0.0554 | 0.0554 | 1.000 | -0.8521 |
| 2026-11-28 16:00 | 0 | 0 | 0 | 0.0000 | 0.0543 | 0.0543 | 1.000 | -0.8521 |
| 2026-11-28 17:00 | 0 | 0 | 0 | 0.0000 | 0.1148 | 0.1148 | 1.000 | -0.8521 |
| 2026-11-28 18:00 | 1 | 1 | 0 | 0.0543 | -0.0894 | -0.0351 | 4.000 | -0.7978 |
| 2026-11-28 19:00 | 1 | 1 | 0 | 0.0754 | -0.0379 | 0.0375 | 4.000 | -0.7223 |
| 2026-11-28 20:00 | 1 | 1 | 0 | 0.0018 | -0.0198 | -0.0179 | 4.000 | -0.7205 |
| 2026-11-28 21:00 | 0 | 0 | 0 | 0.0000 | 0.0814 | 0.0814 | 1.000 | -0.7205 |
| 2026-11-28 22:00 | 0 | 0 | 0 | 0.0000 | -0.1474 | -0.1474 | 1.000 | -0.7205 |
| 2026-11-28 23:00 | 0 | 0 | 0 | 0.0000 | -0.0476 | -0.0476 | 1.000 | -0.7205 |
| 2026-11-29 00:00 | 0 | 0 | 0 | 0.0000 | 0.1347 | 0.1347 | 1.000 | -0.7205 |
| 2026-11-29 01:00 | 0 | 0 | 0 | 0.0000 | -0.0220 | -0.0220 | 1.000 | -0.7205 |
| 2026-11-29 02:00 | 0 | 0 | 0 | 0.0000 | 0.0355 | 0.0355 | 1.000 | -0.7205 |
| 2026-11-29 03:00 | 1 | 1 | 0 | 0.0008 | 0.0373 | 0.0381 | 4.000 | -0.7197 |
| 2026-11-29 04:00 | 0 | 0 | 0 | 0.0000 | -0.0002 | -0.0002 | 1.000 | -0.7197 |
| 2026-11-29 05:00 | 4 | 2 | 2 | -0.0584 | -0.1676 | -0.2261 | 0.371 | -0.7781 |
| 2026-11-29 06:00 | 0 | 0 | 0 | 0.0000 | 0.0175 | 0.0175 | 1.000 | -0.7781 |
| 2026-11-29 07:00 | 1 | 0 | 1 | -0.0779 | 0.1240 | 0.0461 | 0.000 | -0.8561 |
| 2026-11-29 08:00 | 8 | 6 | 2 | 0.2656 | -0.0141 | 0.2515 | 2.867 | -0.5905 |
| 2026-11-29 09:00 | 0 | 0 | 0 | 0.0000 | 0.1485 | 0.1485 | 1.000 | -0.5905 |
| 2026-11-29 10:00 | 6 | 6 | 0 | 0.3045 | 0.0341 | 0.3386 | 4.000 | -0.2859 |
| 2026-11-29 11:00 | 13 | 2 | 11 | -0.3352 | -0.2291 | -0.5643 | 0.122 | -0.6211 |
