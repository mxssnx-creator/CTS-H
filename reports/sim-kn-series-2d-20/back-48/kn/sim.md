# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-12-06T11:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 47 (wins 34)
- Net (closed, after cost): 1.1085 USDT
- Audit: 47 legs, pnl sum 1.1085 USDT vs net 1.1085 USDT, match
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 2.0081 / 0.8996
- PF: 2.232
- Equity at end (net + open marks): 1.1085 USDT, open marks 0.0000
- Drawdown: 0.7745 USDT
- Hourly green share: 22 of the active hours

## Selection diagnostics

```json
{
 "ready": true,
 "symbols": 20,
 "evaluatedConfigs": 14933,
 "disabledConfigs": 7,
 "rejectedPf": 14293,
 "selected": [
  {
   "name": "BTC-USDT break tp1.20_sl1.25 fixed",
   "symbol": "BTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.12979977898726666,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.1297997789872667,
    "samples": 6,
    "wins": 4,
    "green": 10,
    "grossProfit": 0.26417014628334445,
    "grossLoss": 0.13437036729607782,
    "pf": 1.9659851468684302,
    "drawdown": 0.09630648064732177
   },
   "replay": {
    "net": 0.06874811646444688,
    "openPnl": 0,
    "equity": 0.06874811646444688,
    "samples": 4,
    "wins": 3,
    "green": 5,
    "grossProfit": 0.1524342620591431,
    "grossLoss": 0.08368614559469621,
    "pf": 1.821499376938731,
    "drawdown": 0.08368614559469621
   }
  },
  {
   "name": "ETH-USDT break tp1.80_sl1.00 fixed",
   "symbol": "ETH-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.20602496068009996,
    "openPnl": 0,
    "equity": 0.20602496068009996,
    "samples": 6,
    "wins": 4,
    "green": 14,
    "grossProfit": 0.3452239644037049,
    "grossLoss": 0.1391990037236049,
    "pf": 2.480074965832266,
    "drawdown": 0.13919900372360489
   },
   "replay": {
    "net": 0.04071320538551984,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.040713205385519854,
    "samples": 3,
    "wins": 2,
    "green": 5,
    "grossProfit": 0.12425782341530811,
    "grossLoss": 0.08354461802978827,
    "pf": 1.4873228981788311,
    "drawdown": 0.08354461802978826
   }
  },
  {
   "name": "SOL-USDT break tp2.00_sl0.75 fixed",
   "symbol": "SOL-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.3486157515991344,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.3486157515991343,
    "samples": 6,
    "wins": 4,
    "green": 18,
    "grossProfit": 0.4609924709674324,
    "grossLoss": 0.112376719368298,
    "pf": 4.102206164753734,
    "drawdown": 0.17662198031365334
   },
   "replay": {
    "net": 0.174497608015461,
    "openPnl": 0,
    "equity": 0.174497608015461,
    "samples": 4,
    "wins": 3,
    "green": 10,
    "grossProfit": 0.25748804814490334,
    "grossLoss": 0.08299044012944234,
    "pf": 3.102622997821105,
    "drawdown": 0.08299044012944234
   }
  },
  {
   "name": "XRP-USDT break tp2.00_sl1.25 fixed",
   "symbol": "XRP-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.17874091027425862,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.1787409102742586,
    "samples": 6,
    "wins": 4,
    "green": 16,
    "grossProfit": 0.2768569666472588,
    "grossLoss": 0.09811605637300021,
    "pf": 2.8217294587824964,
    "drawdown": 0.1537523776807434
   },
   "replay": {
    "net": 0.09649356820136874,
    "openPnl": -1.3877787807814457e-17,
    "equity": 0.09649356820136873,
    "samples": 3,
    "wins": 2,
    "green": 15,
    "grossProfit": 0.10106529459193786,
    "grossLoss": 0.004571726390569112,
    "pf": 22.10659299305896,
    "drawdown": 0.05919611803131934
   }
  },
  {
   "name": "DOGE-USDT ema tp0.50_sl2.00 fixed",
   "symbol": "DOGE-USDT",
   "indication": "ema",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.21735607807854668,
    "openPnl": 0,
    "equity": 0.21735607807854668,
    "samples": 6,
    "wins": 6,
    "green": 8,
    "grossProfit": 0.21735607807854668,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.03853341966280945
   },
   "replay": {
    "net": 0.0934983828640553,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.09349838286405532,
    "samples": 3,
    "wins": 3,
    "green": 6,
    "grossProfit": 0.0934983828640553,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.011316493645073374
   }
  },
  {
   "name": "AVAX-USDT break tp0.60_sl2.50 dynamic",
   "symbol": "AVAX-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.062275728929638584,
    "openPnl": -1.3877787807814457e-17,
    "equity": 0.06227572892963857,
    "samples": 6,
    "wins": 4,
    "green": 6,
    "grossProfit": 0.09656232675529336,
    "grossLoss": 0.03428659782565479,
    "pf": 2.816328620480421,
    "drawdown": 0.08118143713837005
   },
   "replay": {
    "net": 0.03466431976210489,
    "openPnl": 0,
    "equity": 0.03466431976210489,
    "samples": 4,
    "wins": 3,
    "green": 3,
    "grossProfit": 0.07146451359487507,
    "grossLoss": 0.03680019383277018,
    "pf": 1.9419602494385964,
    "drawdown": 0.03680019383277018
   }
  },
  {
   "name": "BNB-USDT break tp1.40_sl1.25 fixed",
   "symbol": "BNB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.23183074535627723,
    "openPnl": 8.326672684688674e-17,
    "equity": 0.23183074535627732,
    "samples": 6,
    "wins": 5,
    "green": 11,
    "grossProfit": 0.3278307453562771,
    "grossLoss": 0.09599999999999985,
    "pf": 3.414903597461225,
    "drawdown": 0.12212999946949823
   },
   "replay": {
    "net": 0.08399848408928834,
    "openPnl": -1.3877787807814457e-17,
    "equity": 0.08399848408928832,
    "samples": 4,
    "wins": 3,
    "green": 5,
    "grossProfit": 0.1568260702961849,
    "grossLoss": 0.07282758620689656,
    "pf": 2.153388275847236,
    "drawdown": 0.07282758620689657
   }
  },
  {
   "name": "ARB-USDT ema tp2.00_sl1.25 dynamic",
   "symbol": "ARB-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.0672709756417949,
    "openPnl": 0,
    "equity": 0.0672709756417949,
    "samples": 6,
    "wins": 4,
    "green": 15,
    "grossProfit": 0.1098147541667292,
    "grossLoss": 0.042543778524934316,
    "pf": 2.581217700312357,
    "drawdown": 0.10250023930610558
   },
   "replay": {
    "net": 0.09387201168813962,
    "openPnl": 0,
    "equity": 0.09387201168813962,
    "samples": 2,
    "wins": 2,
    "green": 8,
    "grossProfit": 0.09387201168813962,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.01816909711941845
   }
  },
  {
   "name": "SUI-USDT ema tp0.80_sl0.50 dynamic",
   "symbol": "SUI-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.1060660171779821,
   "pre": {
    "net": 0.31124201393501205,
    "openPnl": 0,
    "equity": 0.31124201393501205,
    "samples": 8,
    "wins": 5,
    "green": 6,
    "grossProfit": 0.5345233729146406,
    "grossLoss": 0.22328135897962859,
    "pf": 2.3939453582571963,
    "drawdown": 0.1667381254237684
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
   "name": "BCH-USDT ema tp1.80_sl0.50 breakeven",
   "symbol": "BCH-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.1060660171779821,
   "pre": {
    "net": 0.37969363329737243,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.3796936332973724,
    "samples": 8,
    "wins": 3,
    "green": 21,
    "grossProfit": 0.4804624774640214,
    "grossLoss": 0.10076884416664895,
    "pf": 4.767966542014164,
    "drawdown": 0.215042594216722
   },
   "replay": {
    "net": 0.1286097300469865,
    "openPnl": 0,
    "equity": 0.1286097300469865,
    "samples": 1,
    "wins": 1,
    "green": 4,
    "grossProfit": 0.1286097300469865,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.026228261538791736
   }
  },
  {
   "name": "LTC-USDT break tp2.00_sl0.75 fixed",
   "symbol": "LTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.340415245252683,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.3404152452526831,
    "samples": 6,
    "wins": 4,
    "green": 9,
    "grossProfit": 0.4401498844346881,
    "grossLoss": 0.09973463918200504,
    "pf": 4.413209773902743,
    "drawdown": 0.13783128528640343
   },
   "replay": {
    "net": 0.17855182667418223,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.17855182667418218,
    "samples": 4,
    "wins": 3,
    "green": 11,
    "grossProfit": 0.2632682159855757,
    "grossLoss": 0.08471638931139348,
    "pf": 3.1076420764095154,
    "drawdown": 0.10225304604749313
   }
  },
  {
   "name": "ADA-USDT ema tp0.50_sl2.00 fixed",
   "symbol": "ADA-USDT",
   "indication": "ema",
   "range": "short",
   "requiredPf": 1.1060660171779821,
   "pre": {
    "net": 0.1654468694622911,
    "openPnl": 0,
    "equity": 0.1654468694622911,
    "samples": 8,
    "wins": 7,
    "green": 9,
    "grossProfit": 0.2614468694622911,
    "grossLoss": 0.09600000000000002,
    "pf": 2.7234048902321986,
    "drawdown": 0.09600000000000003
   },
   "replay": {
    "net": -0.021975467790846248,
    "openPnl": 0,
    "equity": -0.021975467790846248,
    "samples": 3,
    "wins": 2,
    "green": 2,
    "grossProfit": 0.05689909889647904,
    "grossLoss": 0.07887456668732529,
    "pf": 0.7213871503350194,
    "drawdown": 0.07887456668732529
   }
  },
  {
   "name": "HBAR-USDT ema tp1.60_sl0.75 fixed",
   "symbol": "HBAR-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.17379488388001207,
    "openPnl": 0,
    "equity": 0.17379488388001207,
    "samples": 7,
    "wins": 4,
    "green": 15,
    "grossProfit": 0.4617948838800123,
    "grossLoss": 0.28800000000000026,
    "pf": 1.6034544579167078,
    "drawdown": 0.13961838681626143
   },
   "replay": {
    "net": 0.08716976740033616,
    "openPnl": 0,
    "equity": 0.08716976740033616,
    "samples": 1,
    "wins": 1,
    "green": 3,
    "grossProfit": 0.08716976740033616,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.04514712524917913
   }
  },
  {
   "name": "NEAR-USDT ema tp1.00_sl0.50 fixed",
   "symbol": "NEAR-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.16000132171290626,
    "openPnl": 0,
    "equity": 0.16000132171290626,
    "samples": 6,
    "wins": 3,
    "green": 6,
    "grossProfit": 0.4480013217129065,
    "grossLoss": 0.28800000000000026,
    "pf": 1.5555601448364795,
    "drawdown": 0.192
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
   "name": "AAVE-USDT ema tp1.20_sl0.50 dynamic",
   "symbol": "AAVE-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.27103998638486426,
    "openPnl": 0,
    "equity": 0.27103998638486426,
    "samples": 6,
    "wins": 4,
    "green": 9,
    "grossProfit": 0.46106356490649486,
    "grossLoss": 0.19002357852163063,
    "pf": 2.426349237781623,
    "drawdown": 0.23302461912105882
   },
   "replay": {
    "net": 0.04662664230811317,
    "openPnl": 0,
    "equity": 0.04662664230811317,
    "samples": 1,
    "wins": 1,
    "green": 3,
    "grossProfit": 0.04662664230811317,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0
   }
  },
  {
   "name": "UNI-USDT break tp1.20_sl1.50 fixed",
   "symbol": "UNI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.09897703135375363,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.09897703135375366,
    "samples": 7,
    "wins": 5,
    "green": 9,
    "grossProfit": 0.2909770313537534,
    "grossLoss": 0.19199999999999978,
    "pf": 1.515505371634134,
    "drawdown": 0.1750436795624642
   },
   "replay": {
    "net": 0.006559656202155081,
    "openPnl": -6.938893903907228e-18,
    "equity": 0.0065596562021550744,
    "samples": 3,
    "wins": 2,
    "green": 7,
    "grossProfit": 0.08969833865876686,
    "grossLoss": 0.08313868245661178,
    "pf": 1.078900170273668,
    "drawdown": 0.0913139164431053
   }
  },
  {
   "name": "ATOM-USDT break tp1.60_sl0.75 fixed",
   "symbol": "ATOM-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.33698103129527507,
    "openPnl": -1.1102230246251565e-16,
    "equity": 0.33698103129527496,
    "samples": 6,
    "wins": 4,
    "green": 13,
    "grossProfit": 0.4379976057358347,
    "grossLoss": 0.10101657444055963,
    "pf": 4.335898422229335,
    "drawdown": 0.1737974835669745
   },
   "replay": {
    "net": 0.20835235598316038,
    "openPnl": 0,
    "equity": 0.20835235598316038,
    "samples": 4,
    "wins": 3,
    "green": 5,
    "grossProfit": 0.2849329336570755,
    "grossLoss": 0.07658057767391513,
    "pf": 3.7206944934567834,
    "drawdown": 0.07658057767391513
   }
  },
  {
   "name": "FIL-USDT ema tp0.60_sl1.25 breakeven",
   "symbol": "FIL-USDT",
   "indication": "ema",
   "range": "short",
   "requiredPf": 1.1060660171779821,
   "pre": {
    "net": 0.1281667543694844,
    "openPnl": 0,
    "equity": 0.1281667543694844,
    "samples": 8,
    "wins": 5,
    "green": 9,
    "grossProfit": 0.32016675436948405,
    "grossLoss": 0.19199999999999967,
    "pf": 1.6675351790077324,
    "drawdown": 0.10547269090627874
   },
   "replay": {
    "net": -0.06620689655172414,
    "openPnl": 0,
    "equity": -0.06620689655172414,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.06620689655172414,
    "pf": 0,
    "drawdown": 0.06620689655172414
   }
  }
 ],
 "prePf": 0.5382964945112855,
 "samplesPre": 71680,
 "samplesLive": 68,
 "bookNetPre": 3.807673700490671,
 "bookNetLive": 1.1085181383289544,
 "unavailable": [],
 "coverage": [
  {
   "indication": "break",
   "range": "short",
   "configs": 2876,
   "excluded": 4,
   "withCloses": 2876,
   "reachedSamples": 2876,
   "passed": 39,
   "bestPf": 9.537631176776319,
   "selected": 1,
   "signalsPre": 141,
   "signalsReplay": 145
  },
  {
   "indication": "ema",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2592,
   "reachedSamples": 2395,
   "passed": 371,
   "bestPf": 104.2102950812762,
   "selected": 3,
   "signalsPre": 133,
   "signalsReplay": 81
  },
  {
   "indication": "break",
   "range": "wide",
   "configs": 2097,
   "excluded": 3,
   "withCloses": 2097,
   "reachedSamples": 2094,
   "passed": 100,
   "bestPf": 68.30555313826234,
   "selected": 8,
   "signalsPre": 141,
   "signalsReplay": 145
  },
  {
   "indication": "ema",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 1890,
   "reachedSamples": 1283,
   "passed": 82,
   "bestPf": 30.787936705723773,
   "selected": 6,
   "signalsPre": 133,
   "signalsReplay": 81
  },
  {
   "indication": "rangeFade",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 432,
   "passed": 28,
   "bestPf": 4,
   "selected": 0,
   "signalsPre": 57,
   "signalsReplay": 74
  },
  {
   "indication": "rangeFade",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 302,
   "passed": 20,
   "bestPf": 13.100895306003752,
   "selected": 0,
   "signalsPre": 57,
   "signalsReplay": 74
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
| 2026-12-04 11:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-12-04 12:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-12-04 13:00 | 2 | 2 | 0 | 0.0563 | 0.0018 | 0.0581 | 4.000 | 0.0563 |
| 2026-12-04 14:00 | 1 | 0 | 1 | -0.0728 | 0.0365 | -0.0364 | 0.000 | -0.0165 |
| 2026-12-04 15:00 | 2 | 2 | 0 | 0.0592 | 0.0189 | 0.0781 | 4.000 | 0.0427 |
| 2026-12-04 16:00 | 0 | 0 | 0 | 0.0000 | 0.0009 | 0.0009 | 1.000 | 0.0427 |
| 2026-12-04 17:00 | 0 | 0 | 0 | 0.0000 | 0.0926 | 0.0926 | 1.000 | 0.0427 |
| 2026-12-04 18:00 | 3 | 3 | 0 | 0.1851 | 0.0386 | 0.2237 | 4.000 | 0.2278 |
| 2026-12-04 19:00 | 1 | 1 | 0 | 0.0487 | -0.0796 | -0.0308 | 4.000 | 0.2765 |
| 2026-12-04 20:00 | 5 | 5 | 0 | 0.2493 | -0.1426 | 0.1067 | 4.000 | 0.5259 |
| 2026-12-04 21:00 | 0 | 0 | 0 | 0.0000 | 0.2269 | 0.2269 | 1.000 | 0.5259 |
| 2026-12-04 22:00 | 7 | 7 | 0 | 0.4952 | -0.1940 | 0.3012 | 4.000 | 1.0211 |
| 2026-12-04 23:00 | 9 | 9 | 0 | 0.5740 | 0.0000 | 0.5740 | 4.000 | 1.5951 |
| 2026-12-05 00:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.5951 |
| 2026-12-05 01:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.5951 |
| 2026-12-05 02:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.5951 |
| 2026-12-05 03:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.5951 |
| 2026-12-05 04:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.5951 |
| 2026-12-05 05:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.5951 |
| 2026-12-05 06:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.5951 |
| 2026-12-05 07:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.5951 |
| 2026-12-05 08:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.5951 |
| 2026-12-05 09:00 | 0 | 0 | 0 | 0.0000 | -0.0285 | -0.0285 | 1.000 | 1.5951 |
| 2026-12-05 10:00 | 1 | 0 | 1 | -0.0728 | 0.0214 | -0.0515 | 0.000 | 1.5223 |
| 2026-12-05 11:00 | 0 | 0 | 0 | 0.0000 | -0.0169 | -0.0169 | 1.000 | 1.5223 |
| 2026-12-05 12:00 | 0 | 0 | 0 | 0.0000 | -0.0312 | -0.0312 | 1.000 | 1.5223 |
| 2026-12-05 13:00 | 0 | 0 | 0 | 0.0000 | -0.2131 | -0.2131 | 1.000 | 1.5223 |
| 2026-12-05 14:00 | 4 | 0 | 4 | -0.2801 | 0.1699 | -0.1101 | 0.000 | 1.2422 |
| 2026-12-05 15:00 | 0 | 0 | 0 | 0.0000 | 0.0578 | 0.0578 | 1.000 | 1.2422 |
| 2026-12-05 16:00 | 0 | 0 | 0 | 0.0000 | -0.0872 | -0.0872 | 1.000 | 1.2422 |
| 2026-12-05 17:00 | 2 | 0 | 2 | -0.1667 | 0.1149 | -0.0518 | 0.000 | 1.0755 |
| 2026-12-05 18:00 | 2 | 0 | 2 | -0.1390 | -0.0289 | -0.1679 | 0.000 | 0.9365 |
| 2026-12-05 19:00 | 1 | 0 | 1 | -0.0789 | 0.0048 | -0.0740 | 0.000 | 0.8576 |
| 2026-12-05 20:00 | 0 | 0 | 0 | 0.0000 | 0.0402 | 0.0402 | 1.000 | 0.8576 |
| 2026-12-05 21:00 | 1 | 1 | 0 | 0.0872 | -0.0688 | 0.0184 | 4.000 | 0.9448 |
| 2026-12-05 22:00 | 0 | 0 | 0 | 0.0000 | 0.0171 | 0.0171 | 1.000 | 0.9448 |
| 2026-12-05 23:00 | 0 | 0 | 0 | 0.0000 | 0.0103 | 0.0103 | 1.000 | 0.9448 |
| 2026-12-06 00:00 | 0 | 0 | 0 | 0.0000 | 0.0057 | 0.0057 | 1.000 | 0.9448 |
| 2026-12-06 01:00 | 0 | 0 | 0 | 0.0000 | 0.0172 | 0.0172 | 1.000 | 0.9448 |
| 2026-12-06 02:00 | 0 | 0 | 0 | 0.0000 | -0.0230 | -0.0230 | 1.000 | 0.9448 |
| 2026-12-06 03:00 | 1 | 0 | 1 | -0.0847 | 0.0775 | -0.0072 | 0.000 | 0.8601 |
| 2026-12-06 04:00 | 1 | 1 | 0 | 0.0466 | -0.0610 | -0.0144 | 4.000 | 0.9067 |
| 2026-12-06 05:00 | 0 | 0 | 0 | 0.0000 | 0.0009 | 0.0009 | 1.000 | 0.9067 |
| 2026-12-06 06:00 | 0 | 0 | 0 | 0.0000 | 0.0781 | 0.0781 | 1.000 | 0.9067 |
| 2026-12-06 07:00 | 1 | 1 | 0 | 0.0349 | -0.0327 | 0.0021 | 4.000 | 0.9416 |
| 2026-12-06 08:00 | 1 | 0 | 1 | -0.0046 | 0.0701 | 0.0655 | 0.000 | 0.9370 |
| 2026-12-06 09:00 | 1 | 1 | 0 | 0.1286 | -0.0681 | 0.0605 | 4.000 | 1.0656 |
| 2026-12-06 10:00 | 1 | 1 | 0 | 0.0429 | -0.0264 | 0.0166 | 4.000 | 1.1085 |
