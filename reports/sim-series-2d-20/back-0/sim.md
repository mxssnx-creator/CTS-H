# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-12-03T12:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 73 (wins 29)
- Net (closed, after cost): -0.9666 USDT
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 1.6121 / 2.5788
- PF: 0.625
- Equity at end (net + open marks): -0.9666 USDT, open marks 0.0000
- Drawdown: 1.1175 USDT
- Hourly green share: 21 of the active hours

## Selection diagnostics

```json
{
 "ready": true,
 "symbols": 20,
 "evaluatedConfigs": 14933,
 "disabledConfigs": 7,
 "rejectedPf": 12075,
 "selected": [
  {
   "name": "BTC-USDT break tp2.00_sl0.75 fixed",
   "symbol": "BTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.16063861589900413,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.1606386158990041,
    "samples": 6,
    "wins": 4,
    "green": 17,
    "grossProfit": 0.3526386158990038,
    "grossLoss": 0.1919999999999997,
    "pf": 1.8366594578073143,
    "drawdown": 0.15447997345966782
   },
   "replay": {
    "net": 0.12447185296327357,
    "openPnl": -1.3877787807814457e-17,
    "equity": 0.12447185296327355,
    "samples": 4,
    "wins": 3,
    "green": 13,
    "grossProfit": 0.21162077690312514,
    "grossLoss": 0.08714892393985157,
    "pf": 2.4282660913768885,
    "drawdown": 0.1410224331149981
   }
  },
  {
   "name": "ETH-USDT rangeFade tp1.80_sl1.50 fixed",
   "symbol": "ETH-USDT",
   "indication": "rangeFade",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.15474123320545705,
    "openPnl": 0,
    "equity": 0.15474123320545705,
    "samples": 4,
    "wins": 3,
    "green": 19,
    "grossProfit": 0.17167024938053793,
    "grossLoss": 0.016929016175080885,
    "pf": 10.140592200108623,
    "drawdown": 0.07887656845652444
   },
   "replay": {
    "net": -0.15562779418526498,
    "openPnl": 0,
    "equity": -0.15562779418526498,
    "samples": 2,
    "wins": 0,
    "green": 1,
    "grossProfit": 0,
    "grossLoss": 0.15562779418526498,
    "pf": 0,
    "drawdown": 0.15562779418526498
   }
  },
  {
   "name": "SOL-USDT break tp1.00_sl1.25 fixed",
   "symbol": "SOL-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.14319232404678056,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.1431923240467806,
    "samples": 6,
    "wins": 4,
    "green": 13,
    "grossProfit": 0.24639981045173448,
    "grossLoss": 0.10320748640495388,
    "pf": 2.3874218725271414,
    "drawdown": 0.1443211533929172
   },
   "replay": {
    "net": -0.010287086064711896,
    "openPnl": 1.3877787807814457e-17,
    "equity": -0.010287086064711883,
    "samples": 5,
    "wins": 3,
    "green": 8,
    "grossProfit": 0.14192560607476,
    "grossLoss": 0.15221269213947192,
    "pf": 0.9324163713280501,
    "drawdown": 0.12357274923171956
   }
  },
  {
   "name": "XRP-USDT ema tp2.00_sl1.00 dynamic",
   "symbol": "XRP-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.022337926342304422,
    "openPnl": -2.0816681711721685e-17,
    "equity": 0.0223379263423044,
    "samples": 4,
    "wins": 3,
    "green": 16,
    "grossProfit": 0.06782029230744563,
    "grossLoss": 0.0454823659651412,
    "pf": 1.4911337804947253,
    "drawdown": 0.12456290058548039
   },
   "replay": {
    "net": 0.02689715347887979,
    "openPnl": 0,
    "equity": 0.02689715347887979,
    "samples": 1,
    "wins": 1,
    "green": 8,
    "grossProfit": 0.02689715347887979,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.022698644845587857
   }
  },
  {
   "name": "DOGE-USDT ema tp1.80_sl0.50 fixed",
   "symbol": "DOGE-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.28396792825827943,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.2839679282582795,
    "samples": 5,
    "wins": 3,
    "green": 17,
    "grossProfit": 0.4759679282582795,
    "grossLoss": 0.19200000000000006,
    "pf": 2.478999626345205,
    "drawdown": 0.18050846905923376
   },
   "replay": {
    "net": 0.07362503207950216,
    "openPnl": -1.3877787807814457e-17,
    "equity": 0.07362503207950215,
    "samples": 4,
    "wins": 2,
    "green": 14,
    "grossProfit": 0.23061148591214553,
    "grossLoss": 0.15698645383264337,
    "pf": 1.4689897139659622,
    "drawdown": 0.15698645383264337
   }
  },
  {
   "name": "AVAX-USDT ema tp1.20_sl0.50 fixed",
   "symbol": "AVAX-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.3185610098002468,
    "openPnl": 0,
    "equity": 0.3185610098002468,
    "samples": 6,
    "wins": 4,
    "green": 13,
    "grossProfit": 0.5100620605844128,
    "grossLoss": 0.19150105078416607,
    "pf": 2.6634948398235445,
    "drawdown": 0.174047137999018
   },
   "replay": {
    "net": -0.17807985801488924,
    "openPnl": 0,
    "equity": -0.17807985801488924,
    "samples": 5,
    "wins": 1,
    "green": 4,
    "grossProfit": 0.057089608240542856,
    "grossLoss": 0.23516946625543209,
    "pf": 0.2427594413066121,
    "drawdown": 0.17807985801488924
   }
  },
  {
   "name": "LINK-USDT break tp0.60_sl2.50 dynamic",
   "symbol": "LINK-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.11063692725099653,
    "openPnl": 0,
    "equity": 0.11063692725099653,
    "samples": 5,
    "wins": 4,
    "green": 7,
    "grossProfit": 0.11561628748924269,
    "grossLoss": 0.004979360238246156,
    "pf": 23.219104856322943,
    "drawdown": 0.06568515043536889
   },
   "replay": {
    "net": 0.051274999784473904,
    "openPnl": 0,
    "equity": 0.051274999784473904,
    "samples": 6,
    "wins": 4,
    "green": 6,
    "grossProfit": 0.08650088969013817,
    "grossLoss": 0.03522588990566426,
    "pf": 2.4556055197410065,
    "drawdown": 0.018881833090952177
   }
  },
  {
   "name": "BNB-USDT ema tp1.20_sl1.25 fixed",
   "symbol": "BNB-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.29620417742807625,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.2962041774280762,
    "samples": 5,
    "wins": 5,
    "green": 15,
    "grossProfit": 0.29620417742807625,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.035303647345098
   },
   "replay": {
    "net": 0.045471533177465315,
    "openPnl": 0,
    "equity": 0.045471533177465315,
    "samples": 1,
    "wins": 1,
    "green": 11,
    "grossProfit": 0.045471533177465315,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.037287140297936006
   }
  },
  {
   "name": "ARB-USDT break tp1.60_sl1.25 fixed",
   "symbol": "ARB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.1857758983314428,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.18577589833144287,
    "samples": 6,
    "wins": 5,
    "green": 22,
    "grossProfit": 0.28177589833144256,
    "grossLoss": 0.09599999999999975,
    "pf": 2.9351656076192008,
    "drawdown": 0.1725227312349796
   },
   "replay": {
    "net": -0.03609232527269941,
    "openPnl": -2.7755575615628914e-17,
    "equity": -0.03609232527269944,
    "samples": 5,
    "wins": 3,
    "green": 10,
    "grossProfit": 0.12281189287812658,
    "grossLoss": 0.158904218150826,
    "pf": 0.7728674185449128,
    "drawdown": 0.18350179601034072
   }
  },
  {
   "name": "SUI-USDT ema tp1.80_sl0.75 fixed",
   "symbol": "SUI-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.2364864855540073,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.23648648555400734,
    "samples": 4,
    "wins": 3,
    "green": 17,
    "grossProfit": 0.3324864855540068,
    "grossLoss": 0.09599999999999947,
    "pf": 3.4634008911875895,
    "drawdown": 0.17562809850327393
   },
   "replay": {
    "net": -0.0796418123404999,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.07964181234049991,
    "samples": 3,
    "wins": 1,
    "green": 11,
    "grossProfit": 0.07094529276988705,
    "grossLoss": 0.15058710511038695,
    "pf": 0.47112462064982946,
    "drawdown": 0.19008280272757988
   }
  },
  {
   "name": "BCH-USDT ema tp2.00_sl1.00 breakeven",
   "symbol": "BCH-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.1437898136747077,
    "openPnl": 0,
    "equity": 0.1437898136747077,
    "samples": 4,
    "wins": 2,
    "green": 18,
    "grossProfit": 0.17188790715380317,
    "grossLoss": 0.028098093479095476,
    "pf": 6.117422425179309,
    "drawdown": 0.08615818897278484
   },
   "replay": {
    "net": -0.023430528767061816,
    "openPnl": 6.938893903907228e-18,
    "equity": -0.02343052876706181,
    "samples": 2,
    "wins": 0,
    "green": 12,
    "grossProfit": 0,
    "grossLoss": 0.023430528767061816,
    "pf": 0,
    "drawdown": 0.09941416691270583
   }
  },
  {
   "name": "LTC-USDT ema tp1.80_sl0.75 fixed",
   "symbol": "LTC-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.2868024934076171,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.28680249340761715,
    "samples": 4,
    "wins": 3,
    "green": 19,
    "grossProfit": 0.32500492543255943,
    "grossLoss": 0.038202432024942334,
    "pf": 8.507440710066941,
    "drawdown": 0.06172131520685971
   },
   "replay": {
    "net": -0.0007442443423950063,
    "openPnl": -6.938893903907228e-18,
    "equity": -0.0007442443423950132,
    "samples": 2,
    "wins": 1,
    "green": 3,
    "grossProfit": 0.07652216901512253,
    "grossLoss": 0.07726641335751754,
    "pf": 0.9903678155869442,
    "drawdown": 0.07837748671565362
   }
  },
  {
   "name": "ADA-USDT ema tp2.00_sl1.00 dynamic",
   "symbol": "ADA-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.08336038703325237,
    "openPnl": 0,
    "equity": 0.08336038703325237,
    "samples": 4,
    "wins": 3,
    "green": 19,
    "grossProfit": 0.17936038703325194,
    "grossLoss": 0.09599999999999957,
    "pf": 1.8683373649297161,
    "drawdown": 0.15144335269814513
   },
   "replay": {
    "net": 0.0042645266768682345,
    "openPnl": -6.938893903907228e-18,
    "equity": 0.0042645266768682275,
    "samples": 1,
    "wins": 1,
    "green": 7,
    "grossProfit": 0.0042645266768682345,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.047051339390849586
   }
  },
  {
   "name": "HBAR-USDT ema tp2.00_sl0.75 breakeven",
   "symbol": "HBAR-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.2669273532117169,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.26692735321171684,
    "samples": 4,
    "wins": 3,
    "green": 14,
    "grossProfit": 0.33483154978257157,
    "grossLoss": 0.06790419657085471,
    "pf": 4.930940452747883,
    "drawdown": 0.12215421173877059
   },
   "replay": {
    "net": -0.161160262200462,
    "openPnl": -2.7755575615628914e-17,
    "equity": -0.16116026220046203,
    "samples": 5,
    "wins": 0,
    "green": 2,
    "grossProfit": 0,
    "grossLoss": 0.161160262200462,
    "pf": 0,
    "drawdown": 0.16278002952899978
   }
  },
  {
   "name": "DOT-USDT break tp2.00_sl0.75 fixed",
   "symbol": "DOT-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.338112607304297,
    "openPnl": -1.1102230246251565e-16,
    "equity": 0.3381126073042969,
    "samples": 4,
    "wins": 4,
    "green": 18,
    "grossProfit": 0.338112607304297,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.08955866104669934
   },
   "replay": {
    "net": -0.015398722461727417,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.01539872246172743,
    "samples": 4,
    "wins": 2,
    "green": 5,
    "grossProfit": 0.12864672998107865,
    "grossLoss": 0.14404545244280606,
    "pf": 0.8930981700526676,
    "drawdown": 0.11289230956548256
   }
  },
  {
   "name": "NEAR-USDT ema tp1.40_sl1.25 fixed",
   "symbol": "NEAR-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.3434115952082975,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.34341159520829756,
    "samples": 5,
    "wins": 5,
    "green": 15,
    "grossProfit": 0.3434115952082975,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.07583679147782929
   },
   "replay": {
    "net": -0.15285426229665908,
    "openPnl": 2.7755575615628914e-17,
    "equity": -0.15285426229665905,
    "samples": 4,
    "wins": 1,
    "green": 2,
    "grossProfit": 0.050335885300918044,
    "grossLoss": 0.20319014759757711,
    "pf": 0.24772798236560886,
    "drawdown": 0.2031901475975771
   }
  },
  {
   "name": "AAVE-USDT break tp1.40_sl0.50 fixed",
   "symbol": "AAVE-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.3720344662390948,
    "openPnl": 0,
    "equity": 0.3720344662390948,
    "samples": 6,
    "wins": 4,
    "green": 13,
    "grossProfit": 0.5640344662390945,
    "grossLoss": 0.1919999999999997,
    "pf": 2.937679511661955,
    "drawdown": 0.1919999999999997
   },
   "replay": {
    "net": -0.19293325868901,
    "openPnl": 0,
    "equity": -0.19293325868901,
    "samples": 3,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.19293325868901,
    "pf": 0,
    "drawdown": 0.19293325868901
   }
  },
  {
   "name": "UNI-USDT break tp1.40_sl1.00 fixed",
   "symbol": "UNI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.2824345700715216,
    "openPnl": 1.1102230246251565e-16,
    "equity": 0.28243457007152173,
    "samples": 7,
    "wins": 5,
    "green": 13,
    "grossProfit": 0.4208178817957113,
    "grossLoss": 0.13838331172418963,
    "pf": 3.0409583103086817,
    "drawdown": 0.09600000000000025
   },
   "replay": {
    "net": -0.1712613556192193,
    "openPnl": 0,
    "equity": -0.1712613556192193,
    "samples": 5,
    "wins": 1,
    "green": 9,
    "grossProfit": 0.04237470159575753,
    "grossLoss": 0.21363605721497686,
    "pf": 0.19834995153986051,
    "drawdown": 0.21274957694473415
   }
  },
  {
   "name": "ATOM-USDT rangeFade tp1.80_sl0.75 fixed",
   "symbol": "ATOM-USDT",
   "indication": "rangeFade",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.14087086038966792,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.1408708603896679,
    "samples": 4,
    "wins": 3,
    "green": 18,
    "grossProfit": 0.23687086038966826,
    "grossLoss": 0.09600000000000034,
    "pf": 2.4674047957257024,
    "drawdown": 0.11623711447697802
   },
   "replay": {
    "net": 0.012723035080950115,
    "openPnl": -1.3877787807814457e-17,
    "equity": 0.012723035080950101,
    "samples": 4,
    "wins": 2,
    "green": 13,
    "grossProfit": 0.16679951339249943,
    "grossLoss": 0.1540764783115493,
    "pf": 1.0825761025977216,
    "drawdown": 0.1540764783115493
   }
  },
  {
   "name": "FIL-USDT ema tp1.60_sl0.50 breakeven",
   "symbol": "FIL-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.3189828242848393,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.31898282428483926,
    "samples": 5,
    "wins": 2,
    "green": 13,
    "grossProfit": 0.3189828242848393,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.14306707390821444
   },
   "replay": {
    "net": -0.12784059164566003,
    "openPnl": 0,
    "equity": -0.12784059164566003,
    "samples": 7,
    "wins": 2,
    "green": 6,
    "grossProfit": 0.149317708795783,
    "grossLoss": 0.277158300441443,
    "pf": 0.5387452172926362,
    "drawdown": 0.13714285714285712
   }
  }
 ],
 "prePf": 0.6346367832444418,
 "samplesPre": 82648,
 "samplesLive": 73,
 "bookNetPre": 4.489269496941608,
 "bookNetLive": -0.9666239686588469,
 "unavailable": [],
 "coverage": [
  {
   "indication": "break",
   "range": "short",
   "configs": 2876,
   "excluded": 4,
   "withCloses": 2876,
   "reachedSamples": 2876,
   "passed": 400,
   "bestPf": 23.219104856322943,
   "selected": 1,
   "signalsPre": 147,
   "signalsReplay": 115
  },
  {
   "indication": "ema",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 2843,
   "passed": 800,
   "bestPf": 18.842001333252867,
   "selected": 0,
   "signalsPre": 166,
   "signalsReplay": 120
  },
  {
   "indication": "break",
   "range": "wide",
   "configs": 2097,
   "excluded": 3,
   "withCloses": 2097,
   "reachedSamples": 2018,
   "passed": 508,
   "bestPf": 11.783528727744049,
   "selected": 6,
   "signalsPre": 147,
   "signalsReplay": 115
  },
  {
   "indication": "ema",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 1737,
   "passed": 751,
   "bestPf": 36.46989589162227,
   "selected": 11,
   "signalsPre": 166,
   "signalsReplay": 120
  },
  {
   "indication": "rangeFade",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 1656,
   "passed": 260,
   "bestPf": 16.124212687737753,
   "selected": 0,
   "signalsPre": 88,
   "signalsReplay": 78
  },
  {
   "indication": "rangeFade",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 887,
   "passed": 139,
   "bestPf": 11.405592831328006,
   "selected": 2,
   "signalsPre": 88,
   "signalsReplay": 78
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
| 2026-12-01 12:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-12-01 13:00 | 0 | 0 | 0 | 0.0000 | 0.0378 | 0.0378 | 1.000 | 0.0000 |
| 2026-12-01 14:00 | 2 | 2 | 0 | 0.0965 | -0.0822 | 0.0144 | 4.000 | 0.0965 |
| 2026-12-01 15:00 | 1 | 0 | 1 | -0.0160 | -0.0136 | -0.0296 | 0.000 | 0.0805 |
| 2026-12-01 16:00 | 0 | 0 | 0 | 0.0000 | 0.0109 | 0.0109 | 1.000 | 0.0805 |
| 2026-12-01 17:00 | 0 | 0 | 0 | 0.0000 | -0.0382 | -0.0382 | 1.000 | 0.0805 |
| 2026-12-01 18:00 | 3 | 0 | 3 | -0.2065 | 0.0737 | -0.1328 | 0.000 | -0.1260 |
| 2026-12-01 19:00 | 1 | 1 | 0 | 0.0773 | -0.0873 | -0.0101 | 4.000 | -0.0487 |
| 2026-12-01 20:00 | 0 | 0 | 0 | 0.0000 | 0.0689 | 0.0689 | 1.000 | -0.0487 |
| 2026-12-01 21:00 | 2 | 0 | 2 | -0.1301 | -0.0771 | -0.2071 | 0.000 | -0.1788 |
| 2026-12-01 22:00 | 6 | 3 | 3 | -0.0823 | 0.1222 | 0.0399 | 0.650 | -0.2611 |
| 2026-12-01 23:00 | 0 | 0 | 0 | 0.0000 | 0.0188 | 0.0188 | 1.000 | -0.2611 |
| 2026-12-02 00:00 | 2 | 2 | 0 | 0.0743 | -0.0584 | 0.0159 | 4.000 | -0.1868 |
| 2026-12-02 01:00 | 0 | 0 | 0 | 0.0000 | 0.1039 | 0.1039 | 1.000 | -0.1868 |
| 2026-12-02 02:00 | 0 | 0 | 0 | 0.0000 | -0.0320 | -0.0320 | 1.000 | -0.1868 |
| 2026-12-02 03:00 | 0 | 0 | 0 | 0.0000 | -0.0203 | -0.0203 | 1.000 | -0.1868 |
| 2026-12-02 04:00 | 0 | 0 | 0 | 0.0000 | -0.1423 | -0.1423 | 1.000 | -0.1868 |
| 2026-12-02 05:00 | 0 | 0 | 0 | 0.0000 | 0.0839 | 0.0839 | 1.000 | -0.1868 |
| 2026-12-02 06:00 | 0 | 0 | 0 | 0.0000 | -0.0022 | -0.0022 | 1.000 | -0.1868 |
| 2026-12-02 07:00 | 0 | 0 | 0 | 0.0000 | -0.0548 | -0.0548 | 1.000 | -0.1868 |
| 2026-12-02 08:00 | 5 | 2 | 3 | -0.0780 | -0.0114 | -0.0894 | 0.671 | -0.2649 |
| 2026-12-02 09:00 | 1 | 0 | 1 | -0.0029 | 0.0387 | 0.0358 | 0.000 | -0.2677 |
| 2026-12-02 10:00 | 0 | 0 | 0 | 0.0000 | 0.0603 | 0.0603 | 1.000 | -0.2677 |
| 2026-12-02 11:00 | 3 | 0 | 3 | -0.2356 | -0.0520 | -0.2876 | 0.000 | -0.5033 |
| 2026-12-02 12:00 | 1 | 0 | 1 | -0.0755 | 0.0573 | -0.0181 | 0.000 | -0.5788 |
| 2026-12-02 13:00 | 1 | 1 | 0 | 0.0760 | -0.0629 | 0.0131 | 4.000 | -0.5028 |
| 2026-12-02 14:00 | 1 | 0 | 1 | -0.0589 | 0.0235 | -0.0354 | 0.000 | -0.5617 |
| 2026-12-02 15:00 | 2 | 0 | 2 | -0.1438 | 0.1429 | -0.0009 | 0.000 | -0.7055 |
| 2026-12-02 16:00 | 3 | 2 | 1 | -0.0231 | -0.1172 | -0.1404 | 0.574 | -0.7286 |
| 2026-12-02 17:00 | 1 | 0 | 1 | -0.0229 | 0.0631 | 0.0402 | 0.000 | -0.7515 |
| 2026-12-02 18:00 | 0 | 0 | 0 | 0.0000 | 0.0885 | 0.0885 | 1.000 | -0.7515 |
| 2026-12-02 19:00 | 0 | 0 | 0 | 0.0000 | -0.1058 | -0.1058 | 1.000 | -0.7515 |
| 2026-12-02 20:00 | 1 | 0 | 1 | -0.0686 | 0.0062 | -0.0624 | 0.000 | -0.8201 |
| 2026-12-02 21:00 | 3 | 2 | 1 | 0.1698 | -0.0717 | 0.0981 | 3.476 | -0.6503 |
| 2026-12-02 22:00 | 1 | 0 | 1 | -0.0820 | 0.0508 | -0.0312 | 0.000 | -0.7322 |
| 2026-12-02 23:00 | 4 | 3 | 1 | 0.0839 | 0.0076 | 0.0916 | 2.113 | -0.6483 |
| 2026-12-03 00:00 | 0 | 0 | 0 | 0.0000 | -0.2881 | -0.2881 | 1.000 | -0.6483 |
| 2026-12-03 01:00 | 4 | 0 | 4 | -0.2248 | 0.0859 | -0.1389 | 0.000 | -0.8730 |
| 2026-12-03 02:00 | 1 | 0 | 0 | 0.0000 | 0.0786 | 0.0786 | 1.000 | -0.8730 |
| 2026-12-03 03:00 | 1 | 0 | 1 | -0.0005 | -0.0974 | -0.0979 | 0.000 | -0.8736 |
| 2026-12-03 04:00 | 2 | 0 | 2 | -0.1476 | 0.2414 | 0.0938 | 0.000 | -1.0212 |
| 2026-12-03 05:00 | 2 | 2 | 0 | 0.2164 | -0.0497 | 0.1668 | 4.000 | -0.8048 |
| 2026-12-03 06:00 | 3 | 1 | 2 | -0.1167 | -0.0610 | -0.1777 | 0.149 | -0.9215 |
| 2026-12-03 07:00 | 1 | 1 | 0 | 0.0512 | 0.0170 | 0.0682 | 4.000 | -0.8703 |
| 2026-12-03 08:00 | 1 | 0 | 1 | -0.0500 | 0.0023 | -0.0476 | 0.000 | -0.9203 |
| 2026-12-03 09:00 | 6 | 3 | 3 | -0.0579 | 0.0416 | -0.0163 | 0.743 | -0.9782 |
| 2026-12-03 10:00 | 1 | 0 | 1 | -0.0446 | 0.0261 | -0.0184 | 0.000 | -1.0227 |
| 2026-12-03 11:00 | 7 | 4 | 3 | 0.0561 | -0.0261 | 0.0300 | 2.540 | -0.9666 |
