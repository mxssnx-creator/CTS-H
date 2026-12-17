# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-12-08T10:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 72 (wins 44)
- Net (closed, after cost): 0.3796 USDT
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 2.1821 / 1.8025
- PF: 1.211
- Equity at end (net + open marks): 0.3796 USDT, open marks 0.0000
- Drawdown: 0.6974 USDT
- Hourly green share: 28 of the active hours

## Selection diagnostics

```json
{
 "ready": true,
 "symbols": 20,
 "evaluatedConfigs": 14933,
 "disabledConfigs": 7,
 "rejectedPf": 13898,
 "selected": [
  {
   "name": "BTC-USDT break tp1.00_sl0.50 fixed",
   "symbol": "BTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.21463321898274818,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.2146332189827482,
    "samples": 6,
    "wins": 3,
    "green": 3,
    "grossProfit": 0.5026332189827474,
    "grossLoss": 0.28799999999999915,
    "pf": 1.745254232578989,
    "drawdown": 0.19199999999999925
   },
   "replay": {
    "net": -0.02692413918128473,
    "openPnl": 0,
    "equity": -0.02692413918128473,
    "samples": 8,
    "wins": 3,
    "green": 6,
    "grossProfit": 0.30644730804645814,
    "grossLoss": 0.3333714472277428,
    "pf": 0.9192368170544268,
    "drawdown": 0.14274565387530455
   }
  },
  {
   "name": "ETH-USDT break tp0.80_sl1.25 fixed",
   "symbol": "ETH-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.37930383517323957,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.3793038351732396,
    "samples": 6,
    "wins": 6,
    "green": 8,
    "grossProfit": 0.37930383517323957,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.03051785653908943
   },
   "replay": {
    "net": -0.001857608030218269,
    "openPnl": 6.938893903907228e-18,
    "equity": -0.001857608030218262,
    "samples": 7,
    "wins": 4,
    "green": 10,
    "grossProfit": 0.22614361027293742,
    "grossLoss": 0.22800121830315567,
    "pf": 0.9918526398935802,
    "drawdown": 0.18268605988304673
   }
  },
  {
   "name": "SOL-USDT break tp1.40_sl1.50 fixed",
   "symbol": "SOL-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.15858515510002008,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.1585851551000201,
    "samples": 6,
    "wins": 5,
    "green": 17,
    "grossProfit": 0.2545851551000201,
    "grossLoss": 0.09599999999999999,
    "pf": 2.6519286989585433,
    "drawdown": 0.10824542056117314
   },
   "replay": {
    "net": 0.06191206239469166,
    "openPnl": -1.3877787807814457e-17,
    "equity": 0.061912062394691644,
    "samples": 4,
    "wins": 2,
    "green": 23,
    "grossProfit": 0.08412773218012906,
    "grossLoss": 0.022215669785437406,
    "pf": 3.7868645416792983,
    "drawdown": 0.0549731099147331
   }
  },
  {
   "name": "XRP-USDT break tp0.48_sl2.00 fixed",
   "symbol": "XRP-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.24660066873244296,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.24660066873244293,
    "samples": 6,
    "wins": 6,
    "green": 8,
    "grossProfit": 0.24660066873244296,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.01140261443638782
   },
   "replay": {
    "net": -0.0792247054236533,
    "openPnl": 0,
    "equity": -0.0792247054236533,
    "samples": 5,
    "wins": 3,
    "green": 4,
    "grossProfit": 0.08332181235850868,
    "grossLoss": 0.162546517782162,
    "pf": 0.5126028751361691,
    "drawdown": 0.10992981011664688
   }
  },
  {
   "name": "AVAX-USDT break tp0.52_sl2.00 fixed",
   "symbol": "AVAX-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.21772892978130823,
    "openPnl": 0,
    "equity": 0.21772892978130823,
    "samples": 6,
    "wins": 6,
    "green": 8,
    "grossProfit": 0.21772892978130823,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.04675147553962897
   },
   "replay": {
    "net": 0.04268997317850781,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.042689973178507784,
    "samples": 9,
    "wins": 7,
    "green": 11,
    "grossProfit": 0.20175779098633567,
    "grossLoss": 0.15906781780782786,
    "pf": 1.2683759277447446,
    "drawdown": 0.1672704116604218
   }
  },
  {
   "name": "BNB-USDT break tp1.20_sl0.50 fixed",
   "symbol": "BNB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.34380352196993247,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.3438035219699324,
    "samples": 6,
    "wins": 4,
    "green": 8,
    "grossProfit": 0.535803521969932,
    "grossLoss": 0.1919999999999995,
    "pf": 2.790643343593403,
    "drawdown": 0.22727954815343782
   },
   "replay": {
    "net": -0.10818911229119922,
    "openPnl": 1.3877787807814457e-17,
    "equity": -0.10818911229119921,
    "samples": 6,
    "wins": 2,
    "green": 6,
    "grossProfit": 0.18724272834826794,
    "grossLoss": 0.29543184063946715,
    "pf": 0.6337933241825862,
    "drawdown": 0.2238114910219999
   }
  },
  {
   "name": "BCH-USDT break tp1.80_sl0.75 fixed",
   "symbol": "BCH-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.41596606134390146,
    "openPnl": -2.220446049250313e-16,
    "equity": 0.41596606134390124,
    "samples": 6,
    "wins": 5,
    "green": 16,
    "grossProfit": 0.5119660613439015,
    "grossLoss": 0.09600000000000007,
    "pf": 5.332979805665637,
    "drawdown": 0.11357554497393879
   },
   "replay": {
    "net": 0.316904726809519,
    "openPnl": 0,
    "equity": 0.316904726809519,
    "samples": 3,
    "wins": 3,
    "green": 16,
    "grossProfit": 0.316904726809519,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.07019008352531071
   }
  },
  {
   "name": "LTC-USDT break tp1.00_sl1.25 fixed",
   "symbol": "LTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.17089782657310343,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.17089782657310348,
    "samples": 6,
    "wins": 4,
    "green": 11,
    "grossProfit": 0.2751329739414389,
    "grossLoss": 0.10423514736833542,
    "pf": 2.639541276506305,
    "drawdown": 0.16995522009881844
   },
   "replay": {
    "net": -0.041241344381099346,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.04124134438109936,
    "samples": 5,
    "wins": 2,
    "green": 16,
    "grossProfit": 0.12173057923515795,
    "grossLoss": 0.1629719236162573,
    "pf": 0.7469420286269155,
    "drawdown": 0.16804325926916322
   }
  },
  {
   "name": "HBAR-USDT break tp1.60_sl0.75 fixed",
   "symbol": "HBAR-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.5055191924648952,
    "openPnl": 0,
    "equity": 0.5055191924648952,
    "samples": 6,
    "wins": 5,
    "green": 11,
    "grossProfit": 0.6015191924648953,
    "grossLoss": 0.09600000000000013,
    "pf": 6.265824921509317,
    "drawdown": 0.159642097155221
   },
   "replay": {
    "net": -0.030300785456301455,
    "openPnl": -1.0408340855860843e-17,
    "equity": -0.030300785456301466,
    "samples": 2,
    "wins": 1,
    "green": 20,
    "grossProfit": 0.007948072589784739,
    "grossLoss": 0.038248858046086194,
    "pf": 0.20779895128393314,
    "drawdown": 0.13572993441693593
   }
  },
  {
   "name": "NEAR-USDT rangeFade tp1.00_sl1.25 breakeven",
   "symbol": "NEAR-USDT",
   "indication": "rangeFade",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.09629113146675512,
    "openPnl": 0,
    "equity": 0.09629113146675512,
    "samples": 6,
    "wins": 3,
    "green": 13,
    "grossProfit": 0.21835393657461866,
    "grossLoss": 0.12206280510786353,
    "pf": 1.7888654646406439,
    "drawdown": 0.11060659701199499
   },
   "replay": {
    "net": 0.03584332027920876,
    "openPnl": 0,
    "equity": 0.03584332027920876,
    "samples": 4,
    "wins": 2,
    "green": 5,
    "grossProfit": 0.10441474885063731,
    "grossLoss": 0.06857142857142856,
    "pf": 1.5227150874051276,
    "drawdown": 0.08751210476170117
   }
  },
  {
   "name": "UNI-USDT break tp0.55_sl1.75 fixed",
   "symbol": "UNI-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.29193916237112943,
    "openPnl": 0,
    "equity": 0.29193916237112943,
    "samples": 6,
    "wins": 6,
    "green": 8,
    "grossProfit": 0.29193916237112943,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.024357350087402557
   },
   "replay": {
    "net": -0.03368106251208883,
    "openPnl": -6.938893903907228e-18,
    "equity": -0.033681062512088834,
    "samples": 6,
    "wins": 4,
    "green": 9,
    "grossProfit": 0.1355097118112939,
    "grossLoss": 0.16919077432338273,
    "pf": 0.8009284924264691,
    "drawdown": 0.10972795164047872
   }
  },
  {
   "name": "ATOM-USDT break tp0.55_sl2.25 fixed",
   "symbol": "ATOM-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.2256997621737191,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.22569976217371912,
    "samples": 6,
    "wins": 6,
    "green": 7,
    "grossProfit": 0.2256997621737191,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.0390383805975594
   },
   "replay": {
    "net": 0.11822999598223946,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.11822999598223947,
    "samples": 8,
    "wins": 7,
    "green": 12,
    "grossProfit": 0.19970919592210815,
    "grossLoss": 0.08147919993986867,
    "pf": 2.4510451264800435,
    "drawdown": 0.085792694456296
   }
  },
  {
   "name": "FIL-USDT break tp0.60_sl1.50 fixed",
   "symbol": "FIL-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.3989446009757402,
    "openPnl": 0,
    "equity": 0.3989446009757402,
    "samples": 7,
    "wins": 7,
    "green": 7,
    "grossProfit": 0.3989446009757402,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.005603043380123136
   },
   "replay": {
    "net": 0.12540245088327379,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.12540245088327373,
    "samples": 5,
    "wins": 4,
    "green": 9,
    "grossProfit": 0.20683574364049268,
    "grossLoss": 0.08143329275721889,
    "pf": 2.5399408109057107,
    "drawdown": 0.08143329275721892
   }
  }
 ],
 "prePf": 0.9803622947333498,
 "samplesPre": 56452,
 "samplesLive": 72,
 "bookNetPre": 3.665913067108936,
 "bookNetLive": 0.3795637722515954,
 "unavailable": [],
 "coverage": [
  {
   "indication": "break",
   "range": "short",
   "configs": 2876,
   "excluded": 4,
   "withCloses": 2876,
   "reachedSamples": 2876,
   "passed": 744,
   "bestPf": 61.19526194138793,
   "selected": 5,
   "signalsPre": 134,
   "signalsReplay": 159
  },
  {
   "indication": "ema",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 929,
   "passed": 0,
   "bestPf": 167.61478254971735,
   "selected": 0,
   "signalsPre": 97,
   "signalsReplay": 88
  },
  {
   "indication": "break",
   "range": "wide",
   "configs": 2097,
   "excluded": 3,
   "withCloses": 2097,
   "reachedSamples": 1875,
   "passed": 288,
   "bestPf": 179.25375607015206,
   "selected": 7,
   "signalsPre": 134,
   "signalsReplay": 159
  },
  {
   "indication": "ema",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 162,
   "passed": 0,
   "bestPf": 261.10889250134113,
   "selected": 0,
   "signalsPre": 97,
   "signalsReplay": 88
  },
  {
   "indication": "rangeFade",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 1440,
   "passed": 0,
   "bestPf": 2.2448410503573246,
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
   "reachedSamples": 751,
   "passed": 3,
   "bestPf": 8.985869591037016,
   "selected": 1,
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
| 2026-12-06 10:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-12-06 11:00 | 0 | 0 | 0 | 0.0000 | -0.0539 | -0.0539 | 1.000 | 0.0000 |
| 2026-12-06 12:00 | 5 | 4 | 1 | 0.2418 | 0.0634 | 0.3052 | 4.526 | 0.2418 |
| 2026-12-06 13:00 | 3 | 1 | 2 | -0.1133 | -0.2102 | -0.3235 | 0.213 | 0.1285 |
| 2026-12-06 14:00 | 1 | 1 | 0 | 0.0293 | 0.0444 | 0.0737 | 4.000 | 0.1578 |
| 2026-12-06 15:00 | 1 | 1 | 0 | 0.0460 | 0.3132 | 0.3592 | 4.000 | 0.2038 |
| 2026-12-06 16:00 | 5 | 5 | 0 | 0.3008 | -0.0584 | 0.2424 | 4.000 | 0.5046 |
| 2026-12-06 17:00 | 0 | 0 | 0 | 0.0000 | -0.0322 | -0.0322 | 1.000 | 0.5046 |
| 2026-12-06 18:00 | 0 | 0 | 0 | 0.0000 | 0.0314 | 0.0314 | 1.000 | 0.5046 |
| 2026-12-06 19:00 | 0 | 0 | 0 | 0.0000 | -0.0553 | -0.0553 | 1.000 | 0.5046 |
| 2026-12-06 20:00 | 1 | 1 | 0 | 0.0733 | -0.0334 | 0.0398 | 4.000 | 0.5778 |
| 2026-12-06 21:00 | 0 | 0 | 0 | 0.0000 | -0.0666 | -0.0666 | 1.000 | 0.5778 |
| 2026-12-06 22:00 | 1 | 0 | 1 | -0.0686 | -0.0943 | -0.1629 | 0.000 | 0.5093 |
| 2026-12-06 23:00 | 0 | 0 | 0 | 0.0000 | 0.0788 | 0.0788 | 1.000 | 0.5093 |
| 2026-12-07 00:00 | 1 | 1 | 0 | 0.0271 | -0.0444 | -0.0174 | 4.000 | 0.5363 |
| 2026-12-07 01:00 | 0 | 0 | 0 | 0.0000 | -0.0250 | -0.0250 | 1.000 | 0.5363 |
| 2026-12-07 02:00 | 2 | 1 | 1 | -0.0606 | 0.1772 | 0.1166 | 0.304 | 0.4757 |
| 2026-12-07 03:00 | 2 | 1 | 1 | -0.0201 | -0.1767 | -0.1968 | 0.707 | 0.4556 |
| 2026-12-07 04:00 | 0 | 0 | 0 | 0.0000 | 0.1638 | 0.1638 | 1.000 | 0.4556 |
| 2026-12-07 05:00 | 4 | 4 | 0 | 0.1831 | -0.0485 | 0.1346 | 4.000 | 0.6387 |
| 2026-12-07 06:00 | 0 | 0 | 0 | 0.0000 | 0.1137 | 0.1137 | 1.000 | 0.6387 |
| 2026-12-07 07:00 | 1 | 1 | 0 | 0.0262 | -0.0719 | -0.0457 | 4.000 | 0.6649 |
| 2026-12-07 08:00 | 4 | 4 | 0 | 0.2108 | 0.0775 | 0.2883 | 4.000 | 0.8757 |
| 2026-12-07 09:00 | 3 | 1 | 2 | -0.1107 | -0.0635 | -0.1742 | 0.193 | 0.7650 |
| 2026-12-07 10:00 | 3 | 0 | 3 | -0.2428 | 0.0470 | -0.1958 | 0.000 | 0.5222 |
| 2026-12-07 11:00 | 1 | 1 | 0 | 0.0314 | -0.0168 | 0.0146 | 4.000 | 0.5536 |
| 2026-12-07 12:00 | 3 | 1 | 2 | 0.0323 | -0.0108 | 0.0215 | 1.822 | 0.5859 |
| 2026-12-07 13:00 | 0 | 0 | 0 | 0.0000 | 0.1545 | 0.1545 | 1.000 | 0.5859 |
| 2026-12-07 14:00 | 5 | 5 | 0 | 0.2610 | -0.1014 | 0.1596 | 4.000 | 0.8469 |
| 2026-12-07 15:00 | 5 | 1 | 4 | -0.1658 | -0.1678 | -0.3336 | 0.438 | 0.6811 |
| 2026-12-07 16:00 | 1 | 1 | 0 | 0.0242 | 0.1121 | 0.1364 | 4.000 | 0.7054 |
| 2026-12-07 17:00 | 1 | 1 | 0 | 0.0416 | -0.0737 | -0.0321 | 4.000 | 0.7470 |
| 2026-12-07 18:00 | 0 | 0 | 0 | 0.0000 | 0.0240 | 0.0240 | 1.000 | 0.7470 |
| 2026-12-07 19:00 | 0 | 0 | 0 | 0.0000 | -0.0092 | -0.0092 | 1.000 | 0.7470 |
| 2026-12-07 20:00 | 1 | 1 | 0 | 0.0254 | -0.0170 | 0.0084 | 4.000 | 0.7724 |
| 2026-12-07 21:00 | 0 | 0 | 0 | 0.0000 | 0.0293 | 0.0293 | 1.000 | 0.7724 |
| 2026-12-07 22:00 | 0 | 0 | 0 | 0.0000 | 0.0103 | 0.0103 | 1.000 | 0.7724 |
| 2026-12-07 23:00 | 0 | 0 | 0 | 0.0000 | 0.0211 | 0.0211 | 1.000 | 0.7724 |
| 2026-12-08 00:00 | 0 | 0 | 0 | 0.0000 | 0.0010 | 0.0010 | 1.000 | 0.7724 |
| 2026-12-08 01:00 | 0 | 0 | 0 | 0.0000 | 0.0514 | 0.0514 | 1.000 | 0.7724 |
| 2026-12-08 02:00 | 5 | 1 | 3 | -0.1868 | -0.0297 | -0.2165 | 0.183 | 0.5856 |
| 2026-12-08 03:00 | 0 | 0 | 0 | 0.0000 | -0.1323 | -0.1323 | 1.000 | 0.5856 |
| 2026-12-08 04:00 | 2 | 0 | 2 | -0.1651 | 0.0167 | -0.1484 | 0.000 | 0.4205 |
| 2026-12-08 05:00 | 2 | 0 | 2 | -0.1673 | 0.0799 | -0.0874 | 0.000 | 0.2532 |
| 2026-12-08 06:00 | 1 | 1 | 0 | 0.0157 | 0.0082 | 0.0239 | 4.000 | 0.2690 |
| 2026-12-08 07:00 | 1 | 1 | 0 | 0.0487 | -0.0246 | 0.0241 | 4.000 | 0.3176 |
| 2026-12-08 08:00 | 1 | 1 | 0 | 0.0240 | 0.0114 | 0.0354 | 4.000 | 0.3416 |
| 2026-12-08 09:00 | 6 | 3 | 3 | 0.0379 | -0.0126 | 0.0254 | 1.421 | 0.3796 |
