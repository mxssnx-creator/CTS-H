# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-11-25T12:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 84 (wins 34)
- Net (closed, after cost): -0.6111 USDT
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 2.0605 / 2.6716
- PF: 0.771
- Equity at end (net + open marks): -0.6111 USDT, open marks -0.0000
- Drawdown: 1.0172 USDT
- Hourly green share: 23 of the active hours

## Selection diagnostics

```json
{
 "ready": true,
 "symbols": 20,
 "evaluatedConfigs": 14933,
 "disabledConfigs": 7,
 "rejectedPf": 11975,
 "selected": [
  {
   "name": "BTC-USDT break tp1.60_sl0.75 dynamic",
   "symbol": "BTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.03685597041288819,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.036855970412888205,
    "samples": 4,
    "wins": 3,
    "green": 18,
    "grossProfit": 0.13285597041288813,
    "grossLoss": 0.09599999999999995,
    "pf": 1.3839163584675855,
    "drawdown": 0.14959777006616468
   },
   "replay": {
    "net": -0.08453641951330845,
    "openPnl": 0,
    "equity": -0.08453641951330845,
    "samples": 3,
    "wins": 1,
    "green": 3,
    "grossProfit": 0.01152296333699278,
    "grossLoss": 0.09605938285030123,
    "pf": 0.11995666633576176,
    "drawdown": 0.11127406640814702
   }
  },
  {
   "name": "ETH-USDT ema tp1.20_sl1.00 fixed",
   "symbol": "ETH-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.026497295048441796,
    "openPnl": 0,
    "equity": 0.026497295048441796,
    "samples": 4,
    "wins": 2,
    "green": 7,
    "grossProfit": 0.1608908848752412,
    "grossLoss": 0.1343935898267994,
    "pf": 1.197161896505558,
    "drawdown": 0.14766679553366885
   },
   "replay": {
    "net": 0.06697893052118686,
    "openPnl": 0,
    "equity": 0.06697893052118686,
    "samples": 1,
    "wins": 1,
    "green": 6,
    "grossProfit": 0.06697893052118686,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.00044948193882570625
   }
  },
  {
   "name": "SOL-USDT break tp1.20_sl1.50 fixed",
   "symbol": "SOL-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.12630210658209626,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.12630210658209623,
    "samples": 4,
    "wins": 3,
    "green": 15,
    "grossProfit": 0.15816933654882456,
    "grossLoss": 0.03186722996672832,
    "pf": 4.963385167583274,
    "drawdown": 0.08394859371246474
   },
   "replay": {
    "net": 0.2013329775213474,
    "openPnl": 0,
    "equity": 0.2013329775213474,
    "samples": 5,
    "wins": 5,
    "green": 16,
    "grossProfit": 0.2013329775213474,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.04241636674316081
   }
  },
  {
   "name": "XRP-USDT ema tp1.60_sl0.75 breakeven",
   "symbol": "XRP-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.06968793302902473,
    "openPnl": 0,
    "equity": 0.06968793302902473,
    "samples": 4,
    "wins": 1,
    "green": 18,
    "grossProfit": 0.06968793302902473,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.11451158902638296
   },
   "replay": {
    "net": 0.08467157427436633,
    "openPnl": 0,
    "equity": 0.08467157427436633,
    "samples": 3,
    "wins": 1,
    "green": 11,
    "grossProfit": 0.08467157427436633,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.06978751287661852
   }
  },
  {
   "name": "DOGE-USDT ema tp1.20_sl0.50 fixed",
   "symbol": "DOGE-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.2767926803166843,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.27679268031668425,
    "samples": 4,
    "wins": 3,
    "green": 9,
    "grossProfit": 0.35016525772461576,
    "grossLoss": 0.07337257740793145,
    "pf": 4.772426839768661,
    "drawdown": 0.1215847278969753
   },
   "replay": {
    "net": -0.15932568708848843,
    "openPnl": 0,
    "equity": -0.15932568708848843,
    "samples": 5,
    "wins": 1,
    "green": 4,
    "grossProfit": 0.07957268982998239,
    "grossLoss": 0.23889837691847082,
    "pf": 0.33308175156475955,
    "drawdown": 0.23889837691847082
   }
  },
  {
   "name": "AVAX-USDT break tp0.80_sl0.75 fixed",
   "symbol": "AVAX-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.1887948936575815,
    "openPnl": 0,
    "equity": 0.1887948936575815,
    "samples": 6,
    "wins": 4,
    "green": 14,
    "grossProfit": 0.3604588215273363,
    "grossLoss": 0.17166392786975473,
    "pf": 2.0997936258386476,
    "drawdown": 0.14390571426438234
   },
   "replay": {
    "net": -0.24261572528979783,
    "openPnl": -2.7755575615628914e-17,
    "equity": -0.24261572528979786,
    "samples": 4,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.24261572528979783,
    "pf": 0,
    "drawdown": 0.24261572528979786
   }
  },
  {
   "name": "LINK-USDT break tp2.00_sl0.50 fixed",
   "symbol": "LINK-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.041758021843191745,
    "openPnl": 0,
    "equity": 0.041758021843191745,
    "samples": 4,
    "wins": 2,
    "green": 17,
    "grossProfit": 0.23375802184319222,
    "grossLoss": 0.19200000000000048,
    "pf": 1.2174896970999565,
    "drawdown": 0.11041425630328264
   },
   "replay": {
    "net": 0.10591804761018601,
    "openPnl": 0,
    "equity": 0.10591804761018601,
    "samples": 2,
    "wins": 1,
    "green": 11,
    "grossProfit": 0.1744894761816146,
    "grossLoss": 0.06857142857142857,
    "pf": 2.5446381943152128,
    "drawdown": 0.11773163485992537
   }
  },
  {
   "name": "BNB-USDT break tp2.00_sl1.25 dynamic",
   "symbol": "BNB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.05078272903927739,
    "openPnl": 0,
    "equity": 0.05078272903927739,
    "samples": 4,
    "wins": 3,
    "green": 20,
    "grossProfit": 0.084827324056059,
    "grossLoss": 0.03404459501678161,
    "pf": 2.4916531982314685,
    "drawdown": 0.0979703519571864
   },
   "replay": {
    "net": -0.022290679876756685,
    "openPnl": 6.938893903907228e-18,
    "equity": -0.02229067987675668,
    "samples": 3,
    "wins": 2,
    "green": 8,
    "grossProfit": 0.008053633969098906,
    "grossLoss": 0.03034431384585559,
    "pf": 0.2654083400933077,
    "drawdown": 0.057603585838229
   }
  },
  {
   "name": "ARB-USDT ema tp1.40_sl1.25 dynamic",
   "symbol": "ARB-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.10875018830281484,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.10875018830281485,
    "samples": 4,
    "wins": 3,
    "green": 17,
    "grossProfit": 0.11941404161112491,
    "grossLoss": 0.01066385330831007,
    "pf": 11.198019905062703,
    "drawdown": 0.07636234906468493
   },
   "replay": {
    "net": 0.21697785636895967,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.21697785636895964,
    "samples": 4,
    "wins": 4,
    "green": 11,
    "grossProfit": 0.21697785636895967,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.02149744288220244
   }
  },
  {
   "name": "SUI-USDT break tp1.00_sl0.75 fixed",
   "symbol": "SUI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1,
   "pre": {
    "net": 0.08930681439969122,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.08930681439969124,
    "samples": 9,
    "wins": 5,
    "green": 19,
    "grossProfit": 0.47330681439969036,
    "grossLoss": 0.3839999999999991,
    "pf": 1.232569829165863,
    "drawdown": 0.2211300251834784
   },
   "replay": {
    "net": -0.277848280094501,
    "openPnl": 0,
    "equity": -0.277848280094501,
    "samples": 6,
    "wins": 1,
    "green": 2,
    "grossProfit": 0.07478724175666118,
    "grossLoss": 0.3526355218511622,
    "pf": 0.21208085153777229,
    "drawdown": 0.277848280094501
   }
  },
  {
   "name": "BCH-USDT ema tp1.20_sl0.50 breakeven",
   "symbol": "BCH-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.3706442634594177,
    "openPnl": 0,
    "equity": 0.3706442634594177,
    "samples": 4,
    "wins": 3,
    "green": 5,
    "grossProfit": 0.3706442634594177,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.078111635180548
   },
   "replay": {
    "net": -0.027936015904201514,
    "openPnl": 0,
    "equity": -0.027936015904201514,
    "samples": 9,
    "wins": 2,
    "green": 8,
    "grossProfit": 0.15558333660363163,
    "grossLoss": 0.18351935250783313,
    "pf": 0.8477761853316853,
    "drawdown": 0.1286973942715585
   }
  },
  {
   "name": "LTC-USDT break tp1.80_sl0.50 breakeven",
   "symbol": "LTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.03801462488779836,
    "openPnl": 0,
    "equity": 0.03801462488779836,
    "samples": 4,
    "wins": 1,
    "green": 15,
    "grossProfit": 0.13401462488779747,
    "grossLoss": 0.09599999999999911,
    "pf": 1.39598567591457,
    "drawdown": 0.2184107511547596
   },
   "replay": {
    "net": -0.18928331696573553,
    "openPnl": 0,
    "equity": -0.18928331696573553,
    "samples": 6,
    "wins": 1,
    "green": 5,
    "grossProfit": 0.1137471219456993,
    "grossLoss": 0.30303043891143483,
    "pf": 0.37536533410408846,
    "drawdown": 0.30303043891143483
   }
  },
  {
   "name": "ADA-USDT ema tp2.00_sl0.50 breakeven",
   "symbol": "ADA-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.32517566803293174,
    "openPnl": 0,
    "equity": 0.32517566803293174,
    "samples": 4,
    "wins": 2,
    "green": 20,
    "grossProfit": 0.32517566803293174,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.1491193750742618
   },
   "replay": {
    "net": -0.15615982472830564,
    "openPnl": 0,
    "equity": -0.15615982472830564,
    "samples": 3,
    "wins": 0,
    "green": 4,
    "grossProfit": 0,
    "grossLoss": 0.15615982472830564,
    "pf": 0,
    "drawdown": 0.1738170527056806
   }
  },
  {
   "name": "HBAR-USDT ema tp2.00_sl0.50 dynamic",
   "symbol": "HBAR-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.05824485041331909,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.0582448504133191,
    "samples": 5,
    "wins": 3,
    "green": 13,
    "grossProfit": 0.2502448504133199,
    "grossLoss": 0.1920000000000008,
    "pf": 1.3033585959027023,
    "drawdown": 0.23426606173536618
   },
   "replay": {
    "net": -0.05205278364897635,
    "openPnl": 6.938893903907228e-18,
    "equity": -0.05205278364897634,
    "samples": 2,
    "wins": 1,
    "green": 4,
    "grossProfit": 0.037276829491585575,
    "grossLoss": 0.08932961314056193,
    "pf": 0.41729531989497975,
    "drawdown": 0.1192566841613047
   }
  },
  {
   "name": "DOT-USDT ema tp1.20_sl0.50 fixed",
   "symbol": "DOT-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.4641438709553665,
    "openPnl": 0,
    "equity": 0.4641438709553665,
    "samples": 5,
    "wins": 4,
    "green": 12,
    "grossProfit": 0.5601438709553661,
    "grossLoss": 0.09599999999999964,
    "pf": 5.834831989118419,
    "drawdown": 0.1352955444005962
   },
   "replay": {
    "net": 0.15479990500128774,
    "openPnl": 0,
    "equity": 0.15479990500128774,
    "samples": 3,
    "wins": 2,
    "green": 4,
    "grossProfit": 0.2233713335727163,
    "grossLoss": 0.06857142857142856,
    "pf": 3.257498614602113,
    "drawdown": 0.12316212798125467
   }
  },
  {
   "name": "AAVE-USDT ema tp2.00_sl0.50 dynamic",
   "symbol": "AAVE-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.4111272744648787,
    "openPnl": -1.1102230246251565e-16,
    "equity": 0.41112727446487857,
    "samples": 4,
    "wins": 4,
    "green": 17,
    "grossProfit": 0.4111272744648787,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.05727055926535653
   },
   "replay": {
    "net": 0.011327867767494768,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.011327867767494781,
    "samples": 4,
    "wins": 2,
    "green": 4,
    "grossProfit": 0.1668870921804551,
    "grossLoss": 0.15555922441296036,
    "pf": 1.0728202895729466,
    "drawdown": 0.1280405618198947
   }
  },
  {
   "name": "UNI-USDT break tp0.60_sl1.00 fixed",
   "symbol": "UNI-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.1229411996834674,
    "openPnl": 0,
    "equity": 0.1229411996834674,
    "samples": 4,
    "wins": 3,
    "green": 9,
    "grossProfit": 0.21894119968346681,
    "grossLoss": 0.09599999999999943,
    "pf": 2.2806374967027927,
    "drawdown": 0.1142429853774567
   },
   "replay": {
    "net": -0.14127320915147645,
    "openPnl": 5.551115123125783e-17,
    "equity": -0.1412732091514764,
    "samples": 6,
    "wins": 2,
    "green": 4,
    "grossProfit": 0.09570964799138065,
    "grossLoss": 0.2369828571428571,
    "pf": 0.40386739000992516,
    "drawdown": 0.2516592621936205
   }
  },
  {
   "name": "ATOM-USDT break tp1.20_sl1.00 breakeven",
   "symbol": "ATOM-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.038037806089502635,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.03803780608950265,
    "samples": 7,
    "wins": 3,
    "green": 15,
    "grossProfit": 0.2437089464107352,
    "grossLoss": 0.20567114032123254,
    "pf": 1.1849447911364346,
    "drawdown": 0.1356564532490177
   },
   "replay": {
    "net": -0.06237280458163283,
    "openPnl": 0,
    "equity": -0.06237280458163283,
    "samples": 8,
    "wins": 3,
    "green": 7,
    "grossProfit": 0.192180167693063,
    "grossLoss": 0.25455297227469587,
    "pf": 0.7549712186651489,
    "drawdown": 0.25455297227469587
   }
  },
  {
   "name": "FIL-USDT break tp1.00_sl1.25 fixed",
   "symbol": "FIL-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.1980210950477719,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.19802109504777193,
    "samples": 4,
    "wins": 3,
    "green": 14,
    "grossProfit": 0.2019623398126445,
    "grossLoss": 0.003941244764872581,
    "pf": 51.243287809143176,
    "drawdown": 0.08136422371600771
   },
   "replay": {
    "net": -0.03737385621288633,
    "openPnl": -4.163336342344337e-17,
    "equity": -0.03737385621288637,
    "samples": 7,
    "wins": 4,
    "green": 9,
    "grossProfit": 0.15740619283334845,
    "grossLoss": 0.19478004904623478,
    "pf": 0.8081227702945339,
    "drawdown": 0.22254147938877764
   }
  }
 ],
 "prePf": 0.7859688706129643,
 "samplesPre": 61663,
 "samplesLive": 84,
 "bookNetPre": 3.0418792856661456,
 "bookNetLive": -0.6110614439912381,
 "unavailable": [],
 "coverage": [
  {
   "indication": "break",
   "range": "short",
   "configs": 2876,
   "excluded": 4,
   "withCloses": 2876,
   "reachedSamples": 2689,
   "passed": 369,
   "bestPf": 41.21257786592778,
   "selected": 1,
   "signalsPre": 149,
   "signalsReplay": 140
  },
  {
   "indication": "ema",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 2774,
   "passed": 1517,
   "bestPf": 37.21926063917334,
   "selected": 0,
   "signalsPre": 119,
   "signalsReplay": 99
  },
  {
   "indication": "break",
   "range": "wide",
   "configs": 2097,
   "excluded": 3,
   "withCloses": 2097,
   "reachedSamples": 1323,
   "passed": 168,
   "bestPf": 51.243287809143176,
   "selected": 9,
   "signalsPre": 149,
   "signalsReplay": 140
  },
  {
   "indication": "ema",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 1375,
   "passed": 899,
   "bestPf": 44.90873583207714,
   "selected": 9,
   "signalsPre": 119,
   "signalsReplay": 99
  },
  {
   "indication": "rangeFade",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 269,
   "passed": 5,
   "bestPf": 4,
   "selected": 0,
   "signalsPre": 49,
   "signalsReplay": 63
  },
  {
   "indication": "rangeFade",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 18,
   "passed": 0,
   "bestPf": 0.9005941885006569,
   "selected": 0,
   "signalsPre": 49,
   "signalsReplay": 63
  }
 ]
}
```

## Performance

- Capture (public candles, 20 markets): 24.3 s
- Replay (selection plus simulation): 0.1 s

## Hourly

| hour (UTC) | closes | wins | losses | realized | open mtm | equity | PF | cum realized |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-11-23 12:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-11-23 13:00 | 1 | 0 | 1 | -0.0686 | 0.0000 | -0.0686 | 0.000 | -0.0686 |
| 2026-11-23 14:00 | 11 | 6 | 5 | 0.0933 | -0.0303 | 0.0629 | 1.272 | 0.0247 |
| 2026-11-23 15:00 | 4 | 1 | 3 | -0.1078 | -0.0016 | -0.1094 | 0.357 | -0.0831 |
| 2026-11-23 16:00 | 1 | 0 | 1 | -0.0768 | 0.0181 | -0.0587 | 0.000 | -0.1599 |
| 2026-11-23 17:00 | 1 | 0 | 1 | -0.0686 | 0.0138 | -0.0547 | 0.000 | -0.2284 |
| 2026-11-23 18:00 | 0 | 0 | 0 | 0.0000 | -0.0114 | -0.0114 | 1.000 | -0.2284 |
| 2026-11-23 19:00 | 0 | 0 | 0 | 0.0000 | 0.0783 | 0.0783 | 1.000 | -0.2284 |
| 2026-11-23 20:00 | 0 | 0 | 0 | 0.0000 | 0.1157 | 0.1157 | 1.000 | -0.2284 |
| 2026-11-23 21:00 | 1 | 0 | 1 | -0.0032 | -0.1423 | -0.1455 | 0.000 | -0.2317 |
| 2026-11-23 22:00 | 1 | 1 | 0 | 0.0509 | 0.2253 | 0.2762 | 4.000 | -0.1808 |
| 2026-11-23 23:00 | 1 | 0 | 1 | -0.0499 | -0.3302 | -0.3801 | 0.000 | -0.2307 |
| 2026-11-24 00:00 | 5 | 1 | 4 | -0.2373 | 0.0390 | -0.1983 | 0.162 | -0.4681 |
| 2026-11-24 01:00 | 4 | 1 | 2 | -0.0801 | 0.0928 | 0.0128 | 0.453 | -0.5481 |
| 2026-11-24 02:00 | 3 | 1 | 2 | -0.0092 | -0.0950 | -0.1042 | 0.880 | -0.5573 |
| 2026-11-24 03:00 | 3 | 1 | 2 | -0.0840 | 0.0085 | -0.0754 | 0.329 | -0.6413 |
| 2026-11-24 04:00 | 3 | 1 | 2 | -0.0348 | -0.0016 | -0.0364 | 0.517 | -0.6761 |
| 2026-11-24 05:00 | 3 | 2 | 1 | 0.0923 | 0.0923 | 0.1845 | 2.179 | -0.5838 |
| 2026-11-24 06:00 | 2 | 0 | 0 | 0.0000 | -0.2411 | -0.2411 | 1.000 | -0.5838 |
| 2026-11-24 07:00 | 2 | 0 | 2 | -0.1363 | -0.0356 | -0.1719 | 0.000 | -0.7201 |
| 2026-11-24 08:00 | 2 | 0 | 2 | -0.1615 | 0.1543 | -0.0071 | 0.000 | -0.8816 |
| 2026-11-24 09:00 | 2 | 0 | 2 | -0.1225 | 0.2791 | 0.1566 | 0.000 | -1.0041 |
| 2026-11-24 10:00 | 3 | 3 | 0 | 0.2999 | -0.1182 | 0.1818 | 4.000 | -0.7042 |
| 2026-11-24 11:00 | 2 | 1 | 0 | 0.0012 | -0.1063 | -0.1050 | 4.000 | -0.7030 |
| 2026-11-24 12:00 | 0 | 0 | 0 | 0.0000 | 0.1129 | 0.1129 | 1.000 | -0.7030 |
| 2026-11-24 13:00 | 3 | 3 | 0 | 0.2183 | -0.0988 | 0.1195 | 4.000 | -0.4847 |
| 2026-11-24 14:00 | 4 | 0 | 3 | -0.1766 | -0.1203 | -0.2969 | 0.000 | -0.6613 |
| 2026-11-24 15:00 | 2 | 2 | 0 | 0.0894 | 0.1960 | 0.2854 | 4.000 | -0.5719 |
| 2026-11-24 16:00 | 1 | 0 | 1 | -0.0010 | -0.0847 | -0.0856 | 0.000 | -0.5729 |
| 2026-11-24 17:00 | 2 | 0 | 2 | -0.1536 | -0.0713 | -0.2249 | 0.000 | -0.7265 |
| 2026-11-24 18:00 | 0 | 0 | 0 | 0.0000 | 0.0270 | 0.0270 | 1.000 | -0.7265 |
| 2026-11-24 19:00 | 0 | 0 | 0 | 0.0000 | 0.0621 | 0.0621 | 1.000 | -0.7265 |
| 2026-11-24 20:00 | 0 | 0 | 0 | 0.0000 | -0.0230 | -0.0230 | 1.000 | -0.7265 |
| 2026-11-24 21:00 | 0 | 0 | 0 | 0.0000 | -0.0033 | -0.0033 | 1.000 | -0.7265 |
| 2026-11-24 22:00 | 0 | 0 | 0 | 0.0000 | -0.0460 | -0.0460 | 1.000 | -0.7265 |
| 2026-11-24 23:00 | 0 | 0 | 0 | 0.0000 | 0.0227 | 0.0227 | 1.000 | -0.7265 |
| 2026-11-25 00:00 | 0 | 0 | 0 | 0.0000 | 0.0348 | 0.0348 | 1.000 | -0.7265 |
| 2026-11-25 01:00 | 0 | 0 | 0 | 0.0000 | 0.0878 | 0.0878 | 1.000 | -0.7265 |
| 2026-11-25 02:00 | 0 | 0 | 0 | 0.0000 | 0.0199 | 0.0199 | 1.000 | -0.7265 |
| 2026-11-25 03:00 | 1 | 0 | 1 | -0.0489 | -0.2149 | -0.2638 | 0.000 | -0.7754 |
| 2026-11-25 04:00 | 0 | 0 | 0 | 0.0000 | 0.1226 | 0.1226 | 1.000 | -0.7754 |
| 2026-11-25 05:00 | 0 | 0 | 0 | 0.0000 | 0.0044 | 0.0044 | 1.000 | -0.7754 |
| 2026-11-25 06:00 | 0 | 0 | 0 | 0.0000 | -0.0147 | -0.0147 | 1.000 | -0.7754 |
| 2026-11-25 07:00 | 3 | 2 | 0 | 0.1058 | 0.1507 | 0.2565 | 4.000 | -0.6696 |
| 2026-11-25 08:00 | 5 | 2 | 3 | -0.1809 | -0.1344 | -0.3153 | 0.092 | -0.8505 |
| 2026-11-25 09:00 | 5 | 3 | 2 | 0.1682 | -0.0344 | 0.1338 | 2.480 | -0.6823 |
| 2026-11-25 10:00 | 0 | 0 | 0 | 0.0000 | 0.0222 | 0.0222 | 1.000 | -0.6823 |
| 2026-11-25 11:00 | 3 | 3 | 0 | 0.0712 | -0.0214 | 0.0499 | 4.000 | -0.6111 |
