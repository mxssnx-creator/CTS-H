# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-12-06T11:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 68 (wins 46)
- Net (closed, after cost): 1.2008 USDT
- Audit: 68 legs, pnl sum 1.2008 USDT vs net 1.2008 USDT, match
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 2.5492 / 1.3484
- PF: 1.890
- Equity at end (net + open marks): 1.2008 USDT, open marks 0.0000
- Drawdown: 1.1316 USDT
- Hourly green share: 18 of the active hours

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
    "net": 0.10098527552650698,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.10098527552650699,
    "samples": 5,
    "wins": 4,
    "green": 8,
    "grossProfit": 0.18766021203529948,
    "grossLoss": 0.0866749365087925,
    "pf": 2.165103541971015,
    "drawdown": 0.10928495039981212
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
    "net": 0.08635558812509733,
    "openPnl": 0,
    "equity": 0.08635558812509733,
    "samples": 4,
    "wins": 3,
    "green": 10,
    "grossProfit": 0.1728839425130926,
    "grossLoss": 0.08652835438799526,
    "pf": 1.9980033566555162,
    "drawdown": 0.08652835438799525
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
    "net": 0.20840208794687265,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.2084020879468726,
    "samples": 5,
    "wins": 4,
    "green": 16,
    "grossProfit": 0.29435647236665224,
    "grossLoss": 0.08595438441977958,
    "pf": 3.424566115546699,
    "drawdown": 0.0981775245622705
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
    "net": 0.09993976706570318,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.0999397670657032,
    "samples": 3,
    "wins": 2,
    "green": 15,
    "grossProfit": 0.1046747693987928,
    "grossLoss": 0.004735002333089629,
    "pf": 22.10659299305807,
    "drawdown": 0.061310265103866654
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
    "net": 0.09569039870628382,
    "openPnl": 0,
    "equity": 0.09569039870628382,
    "samples": 3,
    "wins": 3,
    "green": 6,
    "grossProfit": 0.09569039870628382,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.011720654132397423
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
    "net": 0.04337293064473409,
    "openPnl": 0,
    "equity": 0.04337293064473409,
    "samples": 5,
    "wins": 4,
    "green": 4,
    "grossProfit": 0.08148741711438892,
    "grossLoss": 0.03811448646965483,
    "pf": 2.137964450321686,
    "drawdown": 0.03811448646965483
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
    "net": 0.020767767411168044,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.020767767411168057,
    "samples": 6,
    "wins": 4,
    "green": 10,
    "grossProfit": 0.17499187117369783,
    "grossLoss": 0.1542241037625298,
    "pf": 1.1346596731931455,
    "drawdown": 0.1633967473810837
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
    "net": 0.09722458353414462,
    "openPnl": 0,
    "equity": 0.09722458353414462,
    "samples": 2,
    "wins": 2,
    "green": 8,
    "grossProfit": 0.09722458353414462,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.01881799344511198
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
    "net": -0.1920901713869721,
    "openPnl": -2.7755575615628914e-17,
    "equity": -0.19209017138697213,
    "samples": 5,
    "wins": 2,
    "green": 2,
    "grossProfit": 0.02048125718445644,
    "grossLoss": 0.21257142857142858,
    "pf": 0.0963500001956956,
    "drawdown": 0.19629719440812915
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
    "net": 0.13401026985038547,
    "openPnl": 0,
    "equity": 0.13401026985038547,
    "samples": 1,
    "wins": 1,
    "green": 4,
    "grossProfit": 0.13401026985038547,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.027164985165177166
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
    "net": 0.1776740051339022,
    "openPnl": 1.1102230246251565e-16,
    "equity": 0.1776740051339023,
    "samples": 5,
    "wins": 3,
    "green": 15,
    "grossProfit": 0.26840885960265826,
    "grossLoss": 0.09073485446875607,
    "pf": 2.9581670811527343,
    "drawdown": 0.13492061460103827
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
    "net": 0.024447216804507246,
    "openPnl": 6.938893903907228e-18,
    "equity": 0.024447216804507253,
    "samples": 4,
    "wins": 3,
    "green": 8,
    "grossProfit": 0.10613873230209475,
    "grossLoss": 0.0816915154975875,
    "pf": 1.2992626181017441,
    "drawdown": 0.11570434783104283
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
    "net": 0.09077736290714927,
    "openPnl": 0,
    "equity": 0.09077736290714927,
    "samples": 1,
    "wins": 1,
    "green": 3,
    "grossProfit": 0.09077736290714927,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.04696920549875595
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
    "net": -0.06041141566709225,
    "openPnl": -6.938893903907228e-18,
    "equity": -0.06041141566709226,
    "samples": 6,
    "wins": 2,
    "green": 8,
    "grossProfit": 0.21150506891349424,
    "grossLoss": 0.27191648458058654,
    "pf": 0.7778309918934375,
    "drawdown": 0.19648791315201508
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
    "net": 0.04843824531126479,
    "openPnl": 0,
    "equity": 0.04843824531126479,
    "samples": 1,
    "wins": 1,
    "green": 3,
    "grossProfit": 0.04843824531126479,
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
    "net": 0.043484031670690225,
    "openPnl": 6.938893903907228e-18,
    "equity": 0.04348403167069023,
    "samples": 4,
    "wins": 3,
    "green": 11,
    "grossProfit": 0.12959195278646707,
    "grossLoss": 0.08610792111577685,
    "pf": 1.504994559237164,
    "drawdown": 0.1041325093043948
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
    "net": 0.25158430965512846,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.2515843096551285,
    "samples": 5,
    "wins": 4,
    "green": 12,
    "grossProfit": 0.33089990796025487,
    "grossLoss": 0.0793155983051264,
    "pf": 4.171939883593715,
    "drawdown": 0.1090527926377084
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
    "net": -0.06988091106474154,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.06988091106474155,
    "samples": 3,
    "wins": 0,
    "green": 2,
    "grossProfit": 0,
    "grossLoss": 0.06988091106474154,
    "pf": 0,
    "drawdown": 0.06988091106474155
   }
  }
 ],
 "prePf": 0.5382964945112855,
 "samplesPre": 71680,
 "samplesLive": 68,
 "bookNetPre": 3.807673700490671,
 "bookNetLive": 1.2007713421747326,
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
| 2026-12-04 13:00 | 2 | 2 | 0 | 0.0583 | 0.0018 | 0.0602 | 4.000 | 0.0583 |
| 2026-12-04 14:00 | 1 | 0 | 1 | -0.0754 | 0.0378 | -0.0377 | 0.000 | -0.0171 |
| 2026-12-04 15:00 | 2 | 2 | 0 | 0.0613 | 0.1009 | 0.1622 | 4.000 | 0.0442 |
| 2026-12-04 16:00 | 1 | 1 | 0 | 0.1214 | -0.0803 | 0.0411 | 4.000 | 0.1656 |
| 2026-12-04 17:00 | 0 | 0 | 0 | 0.0000 | 0.0959 | 0.0959 | 1.000 | 0.1656 |
| 2026-12-04 18:00 | 3 | 3 | 0 | 0.1917 | 0.0404 | 0.2321 | 4.000 | 0.3573 |
| 2026-12-04 19:00 | 1 | 1 | 0 | 0.0505 | -0.0825 | -0.0320 | 4.000 | 0.4078 |
| 2026-12-04 20:00 | 5 | 5 | 0 | 0.2590 | -0.1480 | 0.1110 | 4.000 | 0.6669 |
| 2026-12-04 21:00 | 0 | 0 | 0 | 0.0000 | 0.2350 | 0.2350 | 1.000 | 0.6669 |
| 2026-12-04 22:00 | 7 | 7 | 0 | 0.5086 | -0.2009 | 0.3077 | 4.000 | 1.1755 |
| 2026-12-04 23:00 | 9 | 9 | 0 | 0.5946 | 0.0000 | 0.5946 | 4.000 | 1.7700 |
| 2026-12-05 00:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.7700 |
| 2026-12-05 01:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.7700 |
| 2026-12-05 02:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.7700 |
| 2026-12-05 03:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.7700 |
| 2026-12-05 04:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.7700 |
| 2026-12-05 05:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.7700 |
| 2026-12-05 06:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.7700 |
| 2026-12-05 07:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.7700 |
| 2026-12-05 08:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 1.7700 |
| 2026-12-05 09:00 | 0 | 0 | 0 | 0.0000 | -0.0296 | -0.0296 | 1.000 | 1.7700 |
| 2026-12-05 10:00 | 1 | 0 | 1 | -0.0754 | 0.0221 | -0.0533 | 0.000 | 1.6946 |
| 2026-12-05 11:00 | 0 | 0 | 0 | 0.0000 | -0.0175 | -0.0175 | 1.000 | 1.6946 |
| 2026-12-05 12:00 | 0 | 0 | 0 | 0.0000 | -0.0323 | -0.0323 | 1.000 | 1.6946 |
| 2026-12-05 13:00 | 0 | 0 | 0 | 0.0000 | -0.2367 | -0.2367 | 1.000 | 1.6946 |
| 2026-12-05 14:00 | 4 | 0 | 4 | -0.2901 | 0.1703 | -0.1198 | 0.000 | 1.4045 |
| 2026-12-05 15:00 | 0 | 0 | 0 | 0.0000 | 0.0792 | 0.0792 | 1.000 | 1.4045 |
| 2026-12-05 16:00 | 0 | 0 | 0 | 0.0000 | -0.1177 | -0.1177 | 1.000 | 1.4045 |
| 2026-12-05 17:00 | 3 | 0 | 3 | -0.2514 | 0.1480 | -0.1034 | 0.000 | 1.1531 |
| 2026-12-05 18:00 | 2 | 0 | 2 | -0.1440 | -0.0587 | -0.2027 | 0.000 | 1.0091 |
| 2026-12-05 19:00 | 1 | 0 | 1 | -0.0817 | 0.0287 | -0.0530 | 0.000 | 0.9274 |
| 2026-12-05 20:00 | 2 | 1 | 0 | 0.0163 | 0.0463 | 0.0626 | 4.000 | 0.9437 |
| 2026-12-05 21:00 | 1 | 1 | 0 | 0.0908 | -0.0405 | 0.0503 | 4.000 | 1.0344 |
| 2026-12-05 22:00 | 2 | 0 | 2 | -0.1371 | -0.0441 | -0.1813 | 0.000 | 0.8973 |
| 2026-12-05 23:00 | 1 | 0 | 1 | -0.0686 | 0.0400 | -0.0285 | 0.000 | 0.8287 |
| 2026-12-06 00:00 | 0 | 0 | 0 | 0.0000 | 0.0211 | 0.0211 | 1.000 | 0.8287 |
| 2026-12-06 01:00 | 2 | 1 | 1 | -0.0738 | 0.0511 | -0.0227 | 0.054 | 0.7549 |
| 2026-12-06 02:00 | 0 | 0 | 0 | 0.0000 | -0.0298 | -0.0298 | 1.000 | 0.7549 |
| 2026-12-06 03:00 | 2 | 0 | 2 | -0.1385 | 0.0999 | -0.0386 | 0.000 | 0.6165 |
| 2026-12-06 04:00 | 2 | 2 | 0 | 0.0559 | -0.1260 | -0.0701 | 4.000 | 0.6724 |
| 2026-12-06 05:00 | 0 | 0 | 0 | 0.0000 | -0.0080 | -0.0080 | 1.000 | 0.6724 |
| 2026-12-06 06:00 | 0 | 0 | 0 | 0.0000 | 0.0721 | 0.0721 | 1.000 | 0.6724 |
| 2026-12-06 07:00 | 1 | 1 | 0 | 0.0350 | 0.0786 | 0.1135 | 4.000 | 0.7074 |
| 2026-12-06 08:00 | 2 | 1 | 1 | 0.0425 | 0.0043 | 0.0468 | 9.970 | 0.7498 |
| 2026-12-06 09:00 | 1 | 1 | 0 | 0.1340 | 0.0807 | 0.2147 | 4.000 | 0.8838 |
| 2026-12-06 10:00 | 10 | 8 | 2 | 0.3169 | -0.2017 | 0.1152 | 91.380 | 1.2008 |
