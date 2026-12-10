# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-11-28T11:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 88 (wins 51)
- Net (closed, after cost): -0.4644 USDT
- Audit: 88 legs, pnl sum -0.4644 USDT vs net -0.4644 USDT, match
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 2.1190 / 2.5834
- PF: 0.820
- Equity at end (net + open marks): -0.4644 USDT, open marks 0.0000
- Drawdown: 1.5874 USDT
- Hourly green share: 25 of the active hours

## Selection diagnostics

```json
{
 "ready": true,
 "symbols": 20,
 "evaluatedConfigs": 14933,
 "disabledConfigs": 7,
 "rejectedPf": 12715,
 "selected": [
  {
   "name": "SOL-USDT break tp0.60_sl1.25 fixed",
   "symbol": "SOL-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.428206567627645,
    "openPnl": 0,
    "equity": 0.428206567627645,
    "samples": 7,
    "wins": 7,
    "green": 19,
    "grossProfit": 0.428206567627645,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.08103091458890546
   },
   "replay": {
    "net": -0.055928147633975384,
    "openPnl": 0,
    "equity": -0.055928147633975384,
    "samples": 4,
    "wins": 2,
    "green": 2,
    "grossProfit": 0.08379147690489211,
    "grossLoss": 0.1397196245388675,
    "pf": 0.5997115808279518,
    "drawdown": 0.14348792001516344
   }
  },
  {
   "name": "XRP-USDT break tp0.50_sl2.25 fixed",
   "symbol": "XRP-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.1060660171779821,
   "pre": {
    "net": 0.26163188717405156,
    "openPnl": 0,
    "equity": 0.26163188717405156,
    "samples": 8,
    "wins": 8,
    "green": 21,
    "grossProfit": 0.26163188717405156,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.06934417974711969
   },
   "replay": {
    "net": -0.014025953203802816,
    "openPnl": 0,
    "equity": -0.014025953203802816,
    "samples": 4,
    "wins": 3,
    "green": 4,
    "grossProfit": 0.06140261822476861,
    "grossLoss": 0.07542857142857143,
    "pf": 0.8140498628283718,
    "drawdown": 0.07542857142857143
   }
  },
  {
   "name": "DOGE-USDT break tp1.00_sl0.75 fixed",
   "symbol": "DOGE-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.5393946912588807,
    "openPnl": -2.220446049250313e-16,
    "equity": 0.5393946912588805,
    "samples": 6,
    "wins": 6,
    "green": 23,
    "grossProfit": 0.5393946912588807,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.08771199985464406
   },
   "replay": {
    "net": -0.03442295595770324,
    "openPnl": 0,
    "equity": -0.03442295595770324,
    "samples": 6,
    "wins": 3,
    "green": 6,
    "grossProfit": 0.13425615958112866,
    "grossLoss": 0.16867911553883191,
    "pf": 0.795926390485616,
    "drawdown": 0.18910062707903347
   }
  },
  {
   "name": "AVAX-USDT break tp0.80_sl1.25 fixed",
   "symbol": "AVAX-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.4396850698567215,
    "openPnl": 0,
    "equity": 0.4396850698567215,
    "samples": 7,
    "wins": 7,
    "green": 26,
    "grossProfit": 0.4396850698567215,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.06548004182329875
   },
   "replay": {
    "net": -0.042581203742900336,
    "openPnl": 6.938893903907228e-18,
    "equity": -0.04258120374290033,
    "samples": 5,
    "wins": 3,
    "green": 4,
    "grossProfit": 0.11300569551288031,
    "grossLoss": 0.15558689925578065,
    "pf": 0.7263188356694609,
    "drawdown": 0.17361227135639043
   }
  },
  {
   "name": "LINK-USDT break tp1.00_sl1.00 fixed",
   "symbol": "LINK-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.4838891305853792,
    "openPnl": 0,
    "equity": 0.4838891305853792,
    "samples": 6,
    "wins": 6,
    "green": 20,
    "grossProfit": 0.4838891305853792,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.07919432910547605
   },
   "replay": {
    "net": -0.07869662387457103,
    "openPnl": 0,
    "equity": -0.07869662387457103,
    "samples": 7,
    "wins": 3,
    "green": 8,
    "grossProfit": 0.14767613240438776,
    "grossLoss": 0.2263727562789588,
    "pf": 0.6523582379427615,
    "drawdown": 0.14612471985484415
   }
  },
  {
   "name": "BNB-USDT break tp0.55_sl2.00 fixed",
   "symbol": "BNB-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.20444706574685073,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.2044470657468508,
    "samples": 6,
    "wins": 6,
    "green": 11,
    "grossProfit": 0.20444706574685073,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.07770762640285497
   },
   "replay": {
    "net": -0.23941737758448642,
    "openPnl": 2.7755575615628914e-17,
    "equity": -0.2394173775844864,
    "samples": 6,
    "wins": 2,
    "green": 4,
    "grossProfit": 0.04024182542309222,
    "grossLoss": 0.2796592030075786,
    "pf": 0.14389594545902246,
    "drawdown": 0.26093783260165115
   }
  },
  {
   "name": "ARB-USDT break tp1.40_sl1.25 fixed",
   "symbol": "ARB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.2556563517606852,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.25565635176068524,
    "samples": 6,
    "wins": 5,
    "green": 27,
    "grossProfit": 0.35165635176068516,
    "grossLoss": 0.096,
    "pf": 3.663086997507137,
    "drawdown": 0.096
   },
   "replay": {
    "net": 0.29234852855061916,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.2923485285506192,
    "samples": 5,
    "wins": 5,
    "green": 22,
    "grossProfit": 0.29234852855061916,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.06775081783871684
   }
  },
  {
   "name": "SUI-USDT break tp1.00_sl1.50 fixed",
   "symbol": "SUI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.09238004480084219,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.09238004480084214,
    "samples": 6,
    "wins": 4,
    "green": 25,
    "grossProfit": 0.22751852647016257,
    "grossLoss": 0.13513848166932038,
    "pf": 1.68359540272839,
    "drawdown": 0.09600000000000022
   },
   "replay": {
    "net": -0.020420976283475355,
    "openPnl": -2.42861286636753e-17,
    "equity": -0.02042097628347538,
    "samples": 6,
    "wins": 4,
    "green": 14,
    "grossProfit": 0.14176367176915125,
    "grossLoss": 0.1621846480526266,
    "pf": 0.8740881055718107,
    "drawdown": 0.21081959103767844
   }
  },
  {
   "name": "BCH-USDT break tp0.80_sl1.25 fixed",
   "symbol": "BCH-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.3782205314722941,
    "openPnl": 0,
    "equity": 0.3782205314722941,
    "samples": 6,
    "wins": 6,
    "green": 20,
    "grossProfit": 0.3782205314722941,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.07820634139003767
   },
   "replay": {
    "net": 0.13691748137221493,
    "openPnl": 0,
    "equity": 0.13691748137221493,
    "samples": 6,
    "wins": 5,
    "green": 8,
    "grossProfit": 0.22136633966883093,
    "grossLoss": 0.08444885829661601,
    "pf": 2.6213064822180243,
    "drawdown": 0.08444885829661601
   }
  },
  {
   "name": "LTC-USDT break tp1.00_sl1.50 fixed",
   "symbol": "LTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.25363360994711226,
    "openPnl": 0,
    "equity": 0.25363360994711226,
    "samples": 6,
    "wins": 5,
    "green": 24,
    "grossProfit": 0.27705830885542543,
    "grossLoss": 0.023424698908313137,
    "pf": 11.827614516620354,
    "drawdown": 0.07733903858535116
   },
   "replay": {
    "net": 0.09099649037167584,
    "openPnl": 0,
    "equity": 0.09099649037167584,
    "samples": 5,
    "wins": 4,
    "green": 8,
    "grossProfit": 0.17569649386485892,
    "grossLoss": 0.08470000349318306,
    "pf": 2.0743386849919028,
    "drawdown": 0.08470000349318306
   }
  },
  {
   "name": "ADA-USDT break tp0.55_sl2.00 fixed",
   "symbol": "ADA-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.1060660171779821,
   "pre": {
    "net": 0.30626638213544083,
    "openPnl": 0,
    "equity": 0.30626638213544083,
    "samples": 8,
    "wins": 8,
    "green": 17,
    "grossProfit": 0.30626638213544083,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.07724494558608866
   },
   "replay": {
    "net": -0.01965138524808308,
    "openPnl": 0,
    "equity": -0.01965138524808308,
    "samples": 4,
    "wins": 3,
    "green": 5,
    "grossProfit": 0.05577718618048837,
    "grossLoss": 0.07542857142857144,
    "pf": 0.739470271332232,
    "drawdown": 0.11458562877733444
   }
  },
  {
   "name": "HBAR-USDT break tp1.20_sl1.00 fixed",
   "symbol": "HBAR-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.4285009690607798,
    "openPnl": -1.6653345369377348e-16,
    "equity": 0.4285009690607796,
    "samples": 6,
    "wins": 6,
    "green": 25,
    "grossProfit": 0.4285009690607798,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.09318940136100246
   },
   "replay": {
    "net": -0.12202320768635413,
    "openPnl": -1.1102230246251565e-16,
    "equity": -0.12202320768635425,
    "samples": 4,
    "wins": 1,
    "green": 15,
    "grossProfit": 0.05493065302903705,
    "grossLoss": 0.17695386071539118,
    "pf": 0.31042359181632295,
    "drawdown": 0.20654624446840014
   }
  },
  {
   "name": "DOT-USDT break tp1.20_sl1.25 fixed",
   "symbol": "DOT-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.24739614934009208,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.24739614934009205,
    "samples": 6,
    "wins": 5,
    "green": 27,
    "grossProfit": 0.3433961493400917,
    "grossLoss": 0.09599999999999967,
    "pf": 3.5770432222926343,
    "drawdown": 0.09599999999999967
   },
   "replay": {
    "net": -0.045255651734269445,
    "openPnl": 0,
    "equity": -0.045255651734269445,
    "samples": 5,
    "wins": 3,
    "green": 7,
    "grossProfit": 0.11028510117644726,
    "grossLoss": 0.1555407529107167,
    "pf": 0.7090431228640958,
    "drawdown": 0.18019824318337313
   }
  },
  {
   "name": "NEAR-USDT break tp0.80_sl1.50 fixed",
   "symbol": "NEAR-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.2497047290114794,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.24970472901147933,
    "samples": 6,
    "wins": 5,
    "green": 24,
    "grossProfit": 0.28511964075709734,
    "grossLoss": 0.035414911745617964,
    "pf": 8.050835840142293,
    "drawdown": 0.0740307994665117
   },
   "replay": {
    "net": -0.15125894243474217,
    "openPnl": 0,
    "equity": -0.15125894243474217,
    "samples": 2,
    "wins": 0,
    "green": 5,
    "grossProfit": 0,
    "grossLoss": 0.15125894243474217,
    "pf": 0,
    "drawdown": 0.1857133044683592
   }
  },
  {
   "name": "AAVE-USDT break tp0.52_sl1.75 fixed",
   "symbol": "AAVE-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.2578207436526316,
    "openPnl": 0,
    "equity": 0.2578207436526316,
    "samples": 6,
    "wins": 6,
    "green": 10,
    "grossProfit": 0.2578207436526316,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.05506395298353778
   },
   "replay": {
    "net": -0.14191897844533025,
    "openPnl": 0,
    "equity": -0.14191897844533025,
    "samples": 6,
    "wins": 3,
    "green": 4,
    "grossProfit": 0.08749961202759814,
    "grossLoss": 0.2294185904729284,
    "pf": 0.3813972174060723,
    "drawdown": 0.17502054102794526
   }
  },
  {
   "name": "UNI-USDT break tp1.20_sl1.25 fixed",
   "symbol": "UNI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.30185715062993385,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.3018571506299338,
    "samples": 6,
    "wins": 5,
    "green": 21,
    "grossProfit": 0.34605479562397623,
    "grossLoss": 0.044197644994042405,
    "pf": 7.829711190961023,
    "drawdown": 0.06965469181938821
   },
   "replay": {
    "net": -0.05149975023568336,
    "openPnl": 1.3877787807814457e-17,
    "equity": -0.051499750235683345,
    "samples": 6,
    "wins": 3,
    "green": 11,
    "grossProfit": 0.14275229687607455,
    "grossLoss": 0.19425204711175792,
    "pf": 0.7348818146248193,
    "drawdown": 0.11824901577769584
   }
  },
  {
   "name": "ATOM-USDT ema tp1.20_sl0.75 fixed",
   "symbol": "ATOM-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.23794717938905327,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.23794717938905324,
    "samples": 6,
    "wins": 4,
    "green": 17,
    "grossProfit": 0.42994717938905347,
    "grossLoss": 0.19200000000000025,
    "pf": 2.2393082259846504,
    "drawdown": 0.1082167561821967
   },
   "replay": {
    "net": 0.012288735652767516,
    "openPnl": 0,
    "equity": 0.012288735652767516,
    "samples": 4,
    "wins": 2,
    "green": 8,
    "grossProfit": 0.16747836464686006,
    "grossLoss": 0.15518962899409255,
    "pf": 1.0791852892001905,
    "drawdown": 0.15518962899409255
   }
  },
  {
   "name": "FIL-USDT break tp0.80_sl1.00 fixed",
   "symbol": "FIL-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.4407445552608386,
    "openPnl": 0,
    "equity": 0.4407445552608386,
    "samples": 7,
    "wins": 6,
    "green": 23,
    "grossProfit": 0.4823967142348936,
    "grossLoss": 0.041652158974055005,
    "pf": 11.581553660528785,
    "drawdown": 0.11146565705715428
   },
   "replay": {
    "net": 0.020111772925246907,
    "openPnl": -3.469446951953614e-18,
    "equity": 0.020111772925246903,
    "samples": 3,
    "wins": 2,
    "green": 5,
    "grossProfit": 0.08868320149667548,
    "grossLoss": 0.06857142857142857,
    "pf": 1.293296688493184,
    "drawdown": 0.07264857264960731
   }
  }
 ],
 "prePf": 1.1960554850950453,
 "samplesPre": 52472,
 "samplesLive": 88,
 "bookNetPre": 5.807382808710712,
 "bookNetLive": -0.4644381451928529,
 "unavailable": [],
 "coverage": [
  {
   "indication": "break",
   "range": "short",
   "configs": 2876,
   "excluded": 4,
   "withCloses": 2876,
   "reachedSamples": 2876,
   "passed": 1570,
   "bestPf": 162.43768025320054,
   "selected": 5,
   "signalsPre": 165,
   "signalsReplay": 117
  },
  {
   "indication": "ema",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 144,
   "passed": 82,
   "bestPf": 2.4787105873394846,
   "selected": 0,
   "signalsPre": 35,
   "signalsReplay": 98
  },
  {
   "indication": "break",
   "range": "wide",
   "configs": 2097,
   "excluded": 3,
   "withCloses": 2097,
   "reachedSamples": 1651,
   "passed": 543,
   "bestPf": 124.03170219632,
   "selected": 12,
   "signalsPre": 165,
   "signalsReplay": 117
  },
  {
   "indication": "ema",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 80,
   "passed": 23,
   "bestPf": 3.809344879933458,
   "selected": 1,
   "signalsPre": 35,
   "signalsReplay": 98
  },
  {
   "indication": "rangeFade",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 411,
   "passed": 0,
   "bestPf": 1.8621312002774422,
   "selected": 0,
   "signalsPre": 57,
   "signalsReplay": 75
  },
  {
   "indication": "rangeFade",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 184,
   "passed": 0,
   "bestPf": 2.692263173340616,
   "selected": 0,
   "signalsPre": 57,
   "signalsReplay": 75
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
| 2026-11-26 11:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-11-26 12:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-11-26 13:00 | 0 | 0 | 0 | 0.0000 | 0.0091 | 0.0091 | 1.000 | 0.0000 |
| 2026-11-26 14:00 | 0 | 0 | 0 | 0.0000 | 0.0362 | 0.0362 | 1.000 | 0.0000 |
| 2026-11-26 15:00 | 5 | 5 | 0 | 0.2177 | -0.0452 | 0.1725 | 4.000 | 0.2177 |
| 2026-11-26 16:00 | 0 | 0 | 0 | 0.0000 | 0.0079 | 0.0079 | 1.000 | 0.2177 |
| 2026-11-26 17:00 | 0 | 0 | 0 | 0.0000 | -0.0024 | -0.0024 | 1.000 | 0.2177 |
| 2026-11-26 18:00 | 0 | 0 | 0 | 0.0000 | -0.1069 | -0.1069 | 1.000 | 0.2177 |
| 2026-11-26 19:00 | 2 | 1 | 1 | -0.0598 | 0.0516 | -0.0082 | 0.308 | 0.1579 |
| 2026-11-26 20:00 | 1 | 0 | 1 | -0.0813 | 0.0858 | 0.0045 | 0.000 | 0.0766 |
| 2026-11-26 21:00 | 1 | 1 | 0 | 0.0215 | -0.0435 | -0.0220 | 4.000 | 0.0981 |
| 2026-11-26 22:00 | 3 | 0 | 3 | -0.2293 | -0.2125 | -0.4418 | 0.000 | -0.1312 |
| 2026-11-26 23:00 | 2 | 0 | 2 | -0.1665 | 0.0625 | -0.1040 | 0.000 | -0.2977 |
| 2026-11-27 00:00 | 0 | 0 | 0 | 0.0000 | 0.0963 | 0.0963 | 1.000 | -0.2977 |
| 2026-11-27 01:00 | 0 | 0 | 0 | 0.0000 | -0.0026 | -0.0026 | 1.000 | -0.2977 |
| 2026-11-27 02:00 | 6 | 6 | 0 | 0.3611 | 0.0638 | 0.4249 | 4.000 | 0.0634 |
| 2026-11-27 03:00 | 7 | 7 | 0 | 0.2497 | 0.0561 | 0.3058 | 4.000 | 0.3131 |
| 2026-11-27 04:00 | 3 | 3 | 0 | 0.1996 | -0.0214 | 0.1781 | 4.000 | 0.5127 |
| 2026-11-27 05:00 | 4 | 4 | 0 | 0.1893 | 0.0256 | 0.2149 | 4.000 | 0.7020 |
| 2026-11-27 06:00 | 1 | 1 | 0 | 0.0530 | -0.2736 | -0.2206 | 4.000 | 0.7550 |
| 2026-11-27 07:00 | 5 | 2 | 3 | -0.1830 | 0.0938 | -0.0893 | 0.272 | 0.5719 |
| 2026-11-27 08:00 | 3 | 3 | 0 | 0.1094 | 0.0386 | 0.1480 | 4.000 | 0.6813 |
| 2026-11-27 09:00 | 0 | 0 | 0 | 0.0000 | 0.0208 | 0.0208 | 1.000 | 0.6813 |
| 2026-11-27 10:00 | 1 | 0 | 1 | -0.0791 | 0.1362 | 0.0571 | 0.000 | 0.6022 |
| 2026-11-27 11:00 | 0 | 0 | 0 | 0.0000 | -0.0460 | -0.0460 | 1.000 | 0.6022 |
| 2026-11-27 12:00 | 1 | 0 | 1 | -0.0644 | -0.0226 | -0.0870 | 0.000 | 0.5378 |
| 2026-11-27 13:00 | 0 | 0 | 0 | 0.0000 | -0.0686 | -0.0686 | 1.000 | 0.5378 |
| 2026-11-27 14:00 | 5 | 1 | 4 | -0.2629 | 0.0610 | -0.2019 | 0.154 | 0.2748 |
| 2026-11-27 15:00 | 14 | 1 | 13 | -0.8403 | -0.1534 | -0.9938 | 0.054 | -0.5655 |
| 2026-11-27 16:00 | 0 | 0 | 0 | 0.0000 | 0.0424 | 0.0424 | 1.000 | -0.5655 |
| 2026-11-27 17:00 | 1 | 0 | 1 | -0.0782 | -0.0551 | -0.1333 | 0.000 | -0.6437 |
| 2026-11-27 18:00 | 0 | 0 | 0 | 0.0000 | 0.0211 | 0.0211 | 1.000 | -0.6437 |
| 2026-11-27 19:00 | 1 | 0 | 1 | -0.0847 | 0.0483 | -0.0364 | 0.000 | -0.7284 |
| 2026-11-27 20:00 | 0 | 0 | 0 | 0.0000 | 0.0267 | 0.0267 | 1.000 | -0.7284 |
| 2026-11-27 21:00 | 0 | 0 | 0 | 0.0000 | 0.0131 | 0.0131 | 1.000 | -0.7284 |
| 2026-11-27 22:00 | 0 | 0 | 0 | 0.0000 | 0.0023 | 0.0023 | 1.000 | -0.7284 |
| 2026-11-27 23:00 | 1 | 1 | 0 | 0.0367 | -0.0528 | -0.0161 | 4.000 | -0.6917 |
| 2026-11-28 00:00 | 1 | 1 | 0 | 0.0370 | 0.0849 | 0.1219 | 4.000 | -0.6546 |
| 2026-11-28 01:00 | 0 | 0 | 0 | 0.0000 | -0.0035 | -0.0035 | 1.000 | -0.6546 |
| 2026-11-28 02:00 | 0 | 0 | 0 | 0.0000 | 0.0369 | 0.0369 | 1.000 | -0.6546 |
| 2026-11-28 03:00 | 1 | 1 | 0 | 0.0452 | -0.0972 | -0.0521 | 4.000 | -0.6095 |
| 2026-11-28 04:00 | 1 | 0 | 1 | -0.0798 | 0.1852 | 0.1054 | 0.000 | -0.6892 |
| 2026-11-28 05:00 | 6 | 5 | 1 | 0.1696 | -0.0439 | 0.1257 | 4.397 | -0.5196 |
| 2026-11-28 06:00 | 0 | 0 | 0 | 0.0000 | -0.3183 | -0.3183 | 1.000 | -0.5196 |
| 2026-11-28 07:00 | 2 | 1 | 1 | -0.0253 | 0.0177 | -0.0076 | 0.660 | -0.5449 |
| 2026-11-28 08:00 | 0 | 0 | 0 | 0.0000 | 0.0625 | 0.0625 | 1.000 | -0.5449 |
| 2026-11-28 09:00 | 0 | 0 | 0 | 0.0000 | 0.0906 | 0.0906 | 1.000 | -0.5449 |
| 2026-11-28 10:00 | 10 | 7 | 3 | 0.0805 | 0.0925 | 0.1730 | 2.367 | -0.4644 |
