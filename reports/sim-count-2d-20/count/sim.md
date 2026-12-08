# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-12-08T10:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 72 (wins 44)
- Net (closed, after cost): -0.0562 USDT
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 3.3433 / 3.3996
- PF: 0.983
- Equity at end (net + open marks): -0.0562 USDT, open marks -0.0000
- Drawdown: 1.6651 USDT
- Hourly green share: 26 of the active hours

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
    "net": -0.29287598673413395,
    "openPnl": 0,
    "equity": -0.29287598673413395,
    "samples": 8,
    "wins": 3,
    "green": 6,
    "grossProfit": 0.406612049832242,
    "grossLoss": 0.6994880365663759,
    "pf": 0.5812995056044217,
    "drawdown": 0.42259608319143616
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
    "net": -0.11905958838933525,
    "openPnl": 0,
    "equity": -0.11905958838933525,
    "samples": 7,
    "wins": 4,
    "green": 10,
    "grossProfit": 0.35230037781198953,
    "grossLoss": 0.4713599662013248,
    "pf": 0.7474125998675009,
    "drawdown": 0.4206069887708028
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
    "net": 0.053377347715009085,
    "openPnl": -6.938893903907228e-18,
    "equity": 0.05337734771500908,
    "samples": 4,
    "wins": 2,
    "green": 23,
    "grossProfit": 0.09422306004174452,
    "grossLoss": 0.04084571232673545,
    "pf": 2.306804182726202,
    "drawdown": 0.11072884385157952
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
    "net": -0.035694028747653345,
    "openPnl": 0,
    "equity": -0.035694028747653345,
    "samples": 5,
    "wins": 3,
    "green": 4,
    "grossProfit": 0.14635807116836896,
    "grossLoss": 0.1820520999160223,
    "pf": 0.8039350891084562,
    "drawdown": 0.09757209991602231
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
    "net": 0.025208422933603467,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.02520842293360348,
    "samples": 9,
    "wins": 7,
    "green": 11,
    "grossProfit": 0.3517168772292917,
    "grossLoss": 0.3265084542956882,
    "pf": 1.0772060343367849,
    "drawdown": 0.3439635740140081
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
    "net": -0.38856014424993984,
    "openPnl": 5.551115123125783e-17,
    "equity": -0.3885601442499398,
    "samples": 6,
    "wins": 2,
    "green": 6,
    "grossProfit": 0.20971185575006007,
    "grossLoss": 0.5982719999999999,
    "pf": 0.35052928392112637,
    "drawdown": 0.5180572084284365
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
    "net": 0.5608490277254796,
    "openPnl": 0,
    "equity": 0.5608490277254796,
    "samples": 3,
    "wins": 3,
    "green": 16,
    "grossProfit": 0.5608490277254796,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.1493644977418612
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
    "net": -0.07265717290384652,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.07265717290384653,
    "samples": 5,
    "wins": 2,
    "green": 16,
    "grossProfit": 0.18204271917523895,
    "grossLoss": 0.2546998920790855,
    "pf": 0.7147341826070105,
    "drawdown": 0.21684151440865368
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
    "net": -0.032227417135829266,
    "openPnl": 0,
    "equity": -0.032227417135829266,
    "samples": 2,
    "wins": 1,
    "green": 20,
    "grossProfit": 0.010611303875787717,
    "grossLoss": 0.04283872101161698,
    "pf": 0.24770356409357203,
    "drawdown": 0.14698210592999664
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
    "net": 0.033455461617065065,
    "openPnl": 0,
    "equity": 0.033455461617065065,
    "samples": 4,
    "wins": 2,
    "green": 5,
    "grossProfit": 0.11025546161706506,
    "grossLoss": 0.0768,
    "pf": 1.4356179898055348,
    "drawdown": 0.0957406761902726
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
    "net": -0.13994745281323662,
    "openPnl": 0,
    "equity": -0.13994745281323662,
    "samples": 6,
    "wins": 4,
    "green": 9,
    "grossProfit": 0.2200905149469202,
    "grossLoss": 0.36003796776015684,
    "pf": 0.6112980703566682,
    "drawdown": 0.26512028220497075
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
    "net": 0.19381353048312167,
    "openPnl": 0,
    "equity": 0.19381353048312167,
    "samples": 8,
    "wins": 7,
    "green": 12,
    "grossProfit": 0.3672012679551622,
    "grossLoss": 0.17338773747204053,
    "pf": 2.117804138336916,
    "drawdown": 0.17821885133043913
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
    "net": 0.15807447881102063,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.15807447881102066,
    "samples": 5,
    "wins": 4,
    "green": 9,
    "grossProfit": 0.3313645257983824,
    "grossLoss": 0.17329004698736175,
    "pf": 1.9121959486949023,
    "drawdown": 0.17329004698736172
   }
  }
 ],
 "prePf": 0.9803622947333498,
 "samplesPre": 56452,
 "samplesLive": 72,
 "bookNetPre": 3.665913067108936,
 "bookNetLive": -0.05624352168867493,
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
| 2026-12-06 11:00 | 0 | 0 | 0 | 0.0000 | -0.0603 | -0.0603 | 1.000 | 0.0000 |
| 2026-12-06 12:00 | 5 | 4 | 1 | 0.2708 | 0.0710 | 0.3418 | 4.526 | 0.2708 |
| 2026-12-06 13:00 | 3 | 1 | 2 | -0.2720 | -0.2867 | -0.5588 | 0.112 | -0.0013 |
| 2026-12-06 14:00 | 1 | 1 | 0 | 0.0313 | 0.0810 | 0.1123 | 4.000 | 0.0300 |
| 2026-12-06 15:00 | 1 | 1 | 0 | 0.0515 | 0.3923 | 0.4438 | 4.000 | 0.0815 |
| 2026-12-06 16:00 | 5 | 5 | 0 | 0.4050 | -0.0614 | 0.3436 | 4.000 | 0.4865 |
| 2026-12-06 17:00 | 0 | 0 | 0 | 0.0000 | -0.0524 | -0.0524 | 1.000 | 0.4865 |
| 2026-12-06 18:00 | 0 | 0 | 0 | 0.0000 | 0.0296 | 0.0296 | 1.000 | 0.4865 |
| 2026-12-06 19:00 | 0 | 0 | 0 | 0.0000 | -0.0542 | -0.0542 | 1.000 | 0.4865 |
| 2026-12-06 20:00 | 1 | 1 | 0 | 0.0789 | -0.0286 | 0.0503 | 4.000 | 0.5654 |
| 2026-12-06 21:00 | 0 | 0 | 0 | 0.0000 | -0.1491 | -0.1491 | 1.000 | 0.5654 |
| 2026-12-06 22:00 | 1 | 0 | 1 | -0.1459 | -0.1645 | -0.3104 | 0.000 | 0.4195 |
| 2026-12-06 23:00 | 0 | 0 | 0 | 0.0000 | 0.1767 | 0.1767 | 1.000 | 0.4195 |
| 2026-12-07 00:00 | 1 | 1 | 0 | 0.0576 | -0.0880 | -0.0305 | 4.000 | 0.4771 |
| 2026-12-07 01:00 | 0 | 0 | 0 | 0.0000 | -0.0188 | -0.0188 | 1.000 | 0.4771 |
| 2026-12-07 02:00 | 2 | 1 | 1 | -0.0411 | 0.2938 | 0.2527 | 0.578 | 0.4359 |
| 2026-12-07 03:00 | 2 | 1 | 1 | -0.0428 | -0.3689 | -0.4117 | 0.707 | 0.3931 |
| 2026-12-07 04:00 | 0 | 0 | 0 | 0.0000 | 0.3295 | 0.3295 | 1.000 | 0.3931 |
| 2026-12-07 05:00 | 4 | 4 | 0 | 0.3871 | -0.0651 | 0.3220 | 4.000 | 0.7802 |
| 2026-12-07 06:00 | 0 | 0 | 0 | 0.0000 | 0.1963 | 0.1963 | 1.000 | 0.7802 |
| 2026-12-07 07:00 | 1 | 1 | 0 | 0.0557 | -0.1431 | -0.0875 | 4.000 | 0.8359 |
| 2026-12-07 08:00 | 4 | 4 | 0 | 0.3728 | 0.1496 | 0.5224 | 4.000 | 1.2086 |
| 2026-12-07 09:00 | 3 | 1 | 2 | -0.2356 | -0.1337 | -0.3692 | 0.193 | 0.9731 |
| 2026-12-07 10:00 | 3 | 0 | 3 | -0.5167 | 0.1221 | -0.3945 | 0.000 | 0.4564 |
| 2026-12-07 11:00 | 1 | 1 | 0 | 0.0351 | 0.0047 | 0.0399 | 4.000 | 0.4916 |
| 2026-12-07 12:00 | 3 | 1 | 2 | 0.0368 | -0.0801 | -0.0433 | 1.849 | 0.5284 |
| 2026-12-07 13:00 | 0 | 0 | 0 | 0.0000 | 0.2068 | 0.2068 | 1.000 | 0.5284 |
| 2026-12-07 14:00 | 5 | 5 | 0 | 0.3182 | -0.1358 | 0.1823 | 4.000 | 0.8466 |
| 2026-12-07 15:00 | 5 | 1 | 4 | -0.2720 | -0.2335 | -0.5055 | 0.493 | 0.5745 |
| 2026-12-07 16:00 | 1 | 1 | 0 | 0.0272 | 0.1243 | 0.1515 | 4.000 | 0.6017 |
| 2026-12-07 17:00 | 1 | 1 | 0 | 0.0466 | -0.0875 | -0.0409 | 4.000 | 0.6483 |
| 2026-12-07 18:00 | 0 | 0 | 0 | 0.0000 | 0.0325 | 0.0325 | 1.000 | 0.6483 |
| 2026-12-07 19:00 | 0 | 0 | 0 | 0.0000 | -0.0021 | -0.0021 | 1.000 | 0.6483 |
| 2026-12-07 20:00 | 1 | 1 | 0 | 0.0518 | -0.0274 | 0.0245 | 4.000 | 0.7001 |
| 2026-12-07 21:00 | 0 | 0 | 0 | 0.0000 | 0.0387 | 0.0387 | 1.000 | 0.7001 |
| 2026-12-07 22:00 | 0 | 0 | 0 | 0.0000 | 0.0149 | 0.0149 | 1.000 | 0.7001 |
| 2026-12-07 23:00 | 0 | 0 | 0 | 0.0000 | 0.0245 | 0.0245 | 1.000 | 0.7001 |
| 2026-12-08 00:00 | 0 | 0 | 0 | 0.0000 | 0.0136 | 0.0136 | 1.000 | 0.7001 |
| 2026-12-08 01:00 | 0 | 0 | 0 | 0.0000 | 0.0959 | 0.0959 | 1.000 | 0.7001 |
| 2026-12-08 02:00 | 5 | 1 | 3 | -0.2945 | -0.1123 | -0.4068 | 0.224 | 0.4056 |
| 2026-12-08 03:00 | 0 | 0 | 0 | 0.0000 | -0.2888 | -0.2888 | 1.000 | 0.4056 |
| 2026-12-08 04:00 | 2 | 0 | 2 | -0.3393 | 0.0565 | -0.2828 | 0.000 | 0.0663 |
| 2026-12-08 05:00 | 2 | 0 | 2 | -0.3422 | 0.1859 | -0.1563 | 0.000 | -0.2759 |
| 2026-12-08 06:00 | 1 | 1 | 0 | 0.0335 | 0.0139 | 0.0473 | 4.000 | -0.2424 |
| 2026-12-08 07:00 | 1 | 1 | 0 | 0.0545 | -0.0726 | -0.0181 | 4.000 | -0.1879 |
| 2026-12-08 08:00 | 1 | 1 | 0 | 0.0510 | 0.0668 | 0.1178 | 4.000 | -0.1368 |
| 2026-12-08 09:00 | 6 | 3 | 3 | 0.0806 | -0.0060 | 0.0746 | 1.455 | -0.0562 |
