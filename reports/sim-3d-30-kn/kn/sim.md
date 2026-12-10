# Two-day trade sim, 30 markets, 1h candles

Window: 72 hours ending 2026-12-08T11:00:00.000Z, with 72 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 30.

## Summary

- Closes: 38 (wins 7)
- Net (closed, after cost): -1.8083 USDT
- Audit: 38 legs, pnl sum -1.8083 USDT vs net -1.8083 USDT, match
- Prehistory: 72 hours, trade sim: 72 hours, 30 markets
- Gross profit / gross loss: 0.4462 / 2.2545
- PF: 0.198
- Equity at end (net + open marks): -1.8083 USDT, open marks 0.0000
- Drawdown: 1.8435 USDT
- Hourly green share: 22 of the active hours

## Selection diagnostics

```json
{
 "ready": true,
 "symbols": 30,
 "evaluatedConfigs": 22395,
 "disabledConfigs": 15,
 "rejectedPf": 19769,
 "selected": [
  {
   "name": "BTC-USDT break tp2.00_sl0.75 fixed",
   "symbol": "BTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.6026299227793919,
    "openPnl": -1.1102230246251565e-16,
    "equity": 0.6026299227793918,
    "samples": 7,
    "wins": 6,
    "green": 23,
    "grossProfit": 0.6986299227793916,
    "grossLoss": 0.09599999999999982,
    "pf": 7.27739502895201,
    "drawdown": 0.12503585896767333
   },
   "replay": {
    "net": -0.08368614559469621,
    "openPnl": 0,
    "equity": -0.08368614559469621,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.08368614559469621,
    "pf": 0,
    "drawdown": 0.08368614559469621
   }
  },
  {
   "name": "ETH-USDT break tp1.80_sl1.00 fixed",
   "symbol": "ETH-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1060660171779821,
   "pre": {
    "net": 0.5193103893276015,
    "openPnl": 0,
    "equity": 0.5193103893276015,
    "samples": 8,
    "wins": 7,
    "green": 25,
    "grossProfit": 0.6153103893276014,
    "grossLoss": 0.09599999999999985,
    "pf": 6.409483222162525,
    "drawdown": 0.16007645573439763
   },
   "replay": {
    "net": -0.08354461802978827,
    "openPnl": 0,
    "equity": -0.08354461802978827,
    "samples": 1,
    "wins": 0,
    "green": 1,
    "grossProfit": 0,
    "grossLoss": 0.08354461802978827,
    "pf": 0,
    "drawdown": 0.08354461802978827
   }
  },
  {
   "name": "SOL-USDT break tp2.00_sl0.75 fixed",
   "symbol": "SOL-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1060660171779821,
   "pre": {
    "net": 0.7258472168842819,
    "openPnl": 0,
    "equity": 0.7258472168842819,
    "samples": 8,
    "wins": 7,
    "green": 28,
    "grossProfit": 0.8218472168842818,
    "grossLoss": 0.09599999999999989,
    "pf": 8.560908509211277,
    "drawdown": 0.17662198031365334
   },
   "replay": {
    "net": -0.08299044012944234,
    "openPnl": 0,
    "equity": -0.08299044012944234,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.08299044012944234,
    "pf": 0,
    "drawdown": 0.08299044012944234
   }
  },
  {
   "name": "XRP-USDT break tp2.00_sl1.25 fixed",
   "symbol": "XRP-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1,
   "pre": {
    "net": 0.3906177493148783,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.39061774931487825,
    "samples": 9,
    "wins": 7,
    "green": 26,
    "grossProfit": 0.49607827479002287,
    "grossLoss": 0.10546052547514462,
    "pf": 4.70392379096329,
    "drawdown": 0.1537523776807434
   },
   "replay": {
    "net": -0.0731998758023416,
    "openPnl": 0,
    "equity": -0.0731998758023416,
    "samples": 1,
    "wins": 0,
    "green": 12,
    "grossProfit": 0,
    "grossLoss": 0.0731998758023416,
    "pf": 0,
    "drawdown": 0.07479088631743658
   }
  },
  {
   "name": "DOGE-USDT break tp1.80_sl1.50 breakeven",
   "symbol": "DOGE-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.1991677037539759,
    "openPnl": 0,
    "equity": 0.1991677037539759,
    "samples": 7,
    "wins": 5,
    "green": 21,
    "grossProfit": 0.29516770375397605,
    "grossLoss": 0.09600000000000014,
    "pf": 3.0746635807705793,
    "drawdown": 0.17441600435072654
   },
   "replay": {
    "net": -0.08100896328914056,
    "openPnl": 0,
    "equity": -0.08100896328914056,
    "samples": 1,
    "wins": 0,
    "green": 7,
    "grossProfit": 0,
    "grossLoss": 0.08100896328914056,
    "pf": 0,
    "drawdown": 0.08307950755461421
   }
  },
  {
   "name": "AVAX-USDT break tp1.60_sl1.50 fixed",
   "symbol": "AVAX-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.2573787028342801,
    "openPnl": 0,
    "equity": 0.2573787028342801,
    "samples": 7,
    "wins": 6,
    "green": 22,
    "grossProfit": 0.35337870283428024,
    "grossLoss": 0.0960000000000001,
    "pf": 3.681028154523749,
    "drawdown": 0.12770463398028328
   },
   "replay": {
    "net": -0.08292614603306218,
    "openPnl": 0,
    "equity": -0.08292614603306218,
    "samples": 1,
    "wins": 0,
    "green": 4,
    "grossProfit": 0,
    "grossLoss": 0.08292614603306218,
    "pf": 0,
    "drawdown": 0.08292614603306218
   }
  },
  {
   "name": "LINK-USDT break tp2.00_sl0.75 fixed",
   "symbol": "LINK-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.34523603621676024,
    "openPnl": 0,
    "equity": 0.34523603621676024,
    "samples": 7,
    "wins": 5,
    "green": 21,
    "grossProfit": 0.537236036216761,
    "grossLoss": 0.19200000000000064,
    "pf": 2.798104355295621,
    "drawdown": 0.21695396810246192
   },
   "replay": {
    "net": -0.08368171529216328,
    "openPnl": 0,
    "equity": -0.08368171529216328,
    "samples": 1,
    "wins": 0,
    "green": 2,
    "grossProfit": 0,
    "grossLoss": 0.08368171529216328,
    "pf": 0,
    "drawdown": 0.09883467587231567
   }
  },
  {
   "name": "BNB-USDT break tp2.00_sl0.75 fixed",
   "symbol": "BNB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1,
   "pre": {
    "net": 0.6104898115359152,
    "openPnl": 0,
    "equity": 0.6104898115359152,
    "samples": 9,
    "wins": 7,
    "green": 21,
    "grossProfit": 0.802489811535915,
    "grossLoss": 0.1919999999999999,
    "pf": 4.179634435082893,
    "drawdown": 0.1262716419772934
   },
   "replay": {
    "net": -0.07499426892678994,
    "openPnl": 0,
    "equity": -0.07499426892678994,
    "samples": 1,
    "wins": 0,
    "green": 1,
    "grossProfit": 0,
    "grossLoss": 0.07499426892678994,
    "pf": 0,
    "drawdown": 0.07499426892678994
   }
  },
  {
   "name": "ARB-USDT break tp1.60_sl1.50 fixed",
   "symbol": "ARB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.1671600267858176,
    "openPnl": 0,
    "equity": 0.1671600267858176,
    "samples": 7,
    "wins": 5,
    "green": 25,
    "grossProfit": 0.3034201924399611,
    "grossLoss": 0.1362601656541435,
    "pf": 2.226771052151106,
    "drawdown": 0.14008829119340613
   },
   "replay": {
    "net": -0.07355375769521014,
    "openPnl": 0,
    "equity": -0.07355375769521014,
    "samples": 1,
    "wins": 0,
    "green": 1,
    "grossProfit": 0,
    "grossLoss": 0.07355375769521014,
    "pf": 0,
    "drawdown": 0.07355375769521014
   }
  },
  {
   "name": "SUI-USDT break tp2.00_sl1.25 fixed",
   "symbol": "SUI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.14270460827648745,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.1427046082764874,
    "samples": 7,
    "wins": 5,
    "green": 21,
    "grossProfit": 0.3347046082764876,
    "grossLoss": 0.1920000000000002,
    "pf": 1.7432531681067045,
    "drawdown": 0.19786034731465682
   },
   "replay": {
    "net": -0.08244928252894822,
    "openPnl": 0,
    "equity": -0.08244928252894822,
    "samples": 1,
    "wins": 0,
    "green": 4,
    "grossProfit": 0,
    "grossLoss": 0.08244928252894822,
    "pf": 0,
    "drawdown": 0.08244928252894822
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
    "net": 0.045314524675693996,
    "openPnl": 0,
    "equity": 0.045314524675693996,
    "samples": 2,
    "wins": 1,
    "green": 6,
    "grossProfit": 0.1286097300469865,
    "grossLoss": 0.08329520537129251,
    "pf": 1.5440232060621288,
    "drawdown": 0.08531594707200277
   }
  },
  {
   "name": "LTC-USDT break tp1.20_sl1.00 fixed",
   "symbol": "LTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.090453403373329,
   "pre": {
    "net": 0.7163811575278487,
    "openPnl": 0,
    "equity": 0.7163811575278487,
    "samples": 11,
    "wins": 10,
    "green": 21,
    "grossProfit": 0.8123811575278488,
    "grossLoss": 0.09600000000000003,
    "pf": 8.462303724248422,
    "drawdown": 0.14765190735888942
   },
   "replay": {
    "net": -0.08306810602704957,
    "openPnl": 0,
    "equity": -0.08306810602704957,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.08306810602704957,
    "pf": 0,
    "drawdown": 0.08306810602704957
   }
  },
  {
   "name": "ADA-USDT break tp1.60_sl1.00 fixed",
   "symbol": "ADA-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.5245902291974273,
    "openPnl": 0,
    "equity": 0.5245902291974273,
    "samples": 6,
    "wins": 6,
    "green": 19,
    "grossProfit": 0.5245902291974273,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.07751414593100997
   },
   "replay": {
    "net": -0.08322903333791107,
    "openPnl": 0,
    "equity": -0.08322903333791107,
    "samples": 1,
    "wins": 0,
    "green": 1,
    "grossProfit": 0,
    "grossLoss": 0.08322903333791107,
    "pf": 0,
    "drawdown": 0.08322903333791107
   }
  },
  {
   "name": "HBAR-USDT break tp0.60_sl2.25 fixed",
   "symbol": "HBAR-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.090453403373329,
   "pre": {
    "net": 0.26739411442115923,
    "openPnl": 0,
    "equity": 0.26739411442115923,
    "samples": 11,
    "wins": 10,
    "green": 16,
    "grossProfit": 0.363394114421159,
    "grossLoss": 0.09599999999999982,
    "pf": 3.7853553585537463,
    "drawdown": 0.14117897973105548
   },
   "replay": {
    "net": -0.09613472541880408,
    "openPnl": 0,
    "equity": -0.09613472541880408,
    "samples": 3,
    "wins": 1,
    "green": 4,
    "grossProfit": 0.047287808193839216,
    "grossLoss": 0.1434225336126433,
    "pf": 0.329709753430758,
    "drawdown": 0.09613472541880408
   }
  },
  {
   "name": "DOT-USDT break tp1.80_sl1.25 fixed",
   "symbol": "DOT-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1,
   "pre": {
    "net": 0.28670362923130505,
    "openPnl": 0,
    "equity": 0.28670362923130505,
    "samples": 9,
    "wins": 7,
    "green": 23,
    "grossProfit": 0.4787036292313048,
    "grossLoss": 0.19199999999999973,
    "pf": 2.4932480689130494,
    "drawdown": 0.1932881048573103
   },
   "replay": {
    "net": -0.08373672904727693,
    "openPnl": 0,
    "equity": -0.08373672904727693,
    "samples": 1,
    "wins": 0,
    "green": 1,
    "grossProfit": 0,
    "grossLoss": 0.08373672904727693,
    "pf": 0,
    "drawdown": 0.08373672904727693
   }
  },
  {
   "name": "NEAR-USDT rangeFade tp1.00_sl1.25 breakeven",
   "symbol": "NEAR-USDT",
   "indication": "rangeFade",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.04880517867161366,
    "openPnl": 0,
    "equity": 0.04880517867161366,
    "samples": 6,
    "wins": 2,
    "green": 14,
    "grossProfit": 0.14480517867161358,
    "grossLoss": 0.09599999999999993,
    "pf": 1.5083872778293093,
    "drawdown": 0.11125206877984825
   },
   "replay": {
    "net": 0,
    "openPnl": -3.469446951953614e-18,
    "equity": -3.469446951953614e-18,
    "samples": 1,
    "wins": 0,
    "green": 1,
    "grossProfit": 0,
    "grossLoss": 0,
    "pf": 1,
    "drawdown": 0.044056236944500254
   }
  },
  {
   "name": "AAVE-USDT break tp1.40_sl1.50 fixed",
   "symbol": "AAVE-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.2568980971597894,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.25689809715978945,
    "samples": 7,
    "wins": 6,
    "green": 21,
    "grossProfit": 0.35289809715978937,
    "grossLoss": 0.09599999999999996,
    "pf": 3.676021845414474,
    "drawdown": 0.1595018513327113
   },
   "replay": {
    "net": -0.08283867838204982,
    "openPnl": 0,
    "equity": -0.08283867838204982,
    "samples": 1,
    "wins": 0,
    "green": 1,
    "grossProfit": 0,
    "grossLoss": 0.08283867838204982,
    "pf": 0,
    "drawdown": 0.08283867838204982
   }
  },
  {
   "name": "UNI-USDT break tp1.40_sl1.50 fixed",
   "symbol": "UNI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1060660171779821,
   "pre": {
    "net": 0.165850565519642,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.16585056551964206,
    "samples": 8,
    "wins": 6,
    "green": 18,
    "grossProfit": 0.3578505655196423,
    "grossLoss": 0.19200000000000025,
    "pf": 1.8638050287481345,
    "drawdown": 0.16421802547584718
   },
   "replay": {
    "net": -0.08352455656678001,
    "openPnl": 0,
    "equity": -0.08352455656678001,
    "samples": 1,
    "wins": 0,
    "green": 5,
    "grossProfit": 0,
    "grossLoss": 0.08352455656678001,
    "pf": 0,
    "drawdown": 0.08371666243462965
   }
  },
  {
   "name": "ATOM-USDT break tp1.60_sl0.75 fixed",
   "symbol": "ATOM-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1060660171779821,
   "pre": {
    "net": 0.6960659081404647,
    "openPnl": -1.1102230246251565e-16,
    "equity": 0.6960659081404645,
    "samples": 8,
    "wins": 7,
    "green": 22,
    "grossProfit": 0.7920659081404647,
    "grossLoss": 0.09600000000000004,
    "pf": 8.250686543129838,
    "drawdown": 0.1737974835669745
   },
   "replay": {
    "net": -0.07658057767391513,
    "openPnl": 0,
    "equity": -0.07658057767391513,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.07658057767391513,
    "pf": 0,
    "drawdown": 0.07658057767391513
   }
  },
  {
   "name": "FIL-USDT break tp2.00_sl1.50 breakeven",
   "symbol": "FIL-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.20939242438613923,
    "openPnl": 0,
    "equity": 0.20939242438613923,
    "samples": 7,
    "wins": 5,
    "green": 16,
    "grossProfit": 0.3053924243861394,
    "grossLoss": 0.09600000000000017,
    "pf": 3.181171087355613,
    "drawdown": 0.13204546762881408
   },
   "replay": {
    "net": -0.06569102007223776,
    "openPnl": 0,
    "equity": -0.06569102007223776,
    "samples": 1,
    "wins": 0,
    "green": 11,
    "grossProfit": 0,
    "grossLoss": 0.06569102007223776,
    "pf": 0,
    "drawdown": 0.06569102007223776
   }
  },
  {
   "name": "INJ-USDT break tp2.00_sl1.50 dynamic",
   "symbol": "INJ-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.05832473709022163,
    "openPnl": 6.938893903907228e-18,
    "equity": 0.05832473709022164,
    "samples": 6,
    "wins": 4,
    "green": 23,
    "grossProfit": 0.16481475519524616,
    "grossLoss": 0.10649001810502454,
    "pf": 1.547701447779824,
    "drawdown": 0.13691554055989305
   },
   "replay": {
    "net": -0.07995216473894365,
    "openPnl": 0,
    "equity": -0.07995216473894365,
    "samples": 1,
    "wins": 0,
    "green": 6,
    "grossProfit": 0,
    "grossLoss": 0.07995216473894365,
    "pf": 0,
    "drawdown": 0.08302104226007145
   }
  },
  {
   "name": "OP-USDT ema tp1.60_sl1.25 breakeven",
   "symbol": "OP-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.18207218733359568,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.18207218733359565,
    "samples": 6,
    "wins": 4,
    "green": 23,
    "grossProfit": 0.27807218733359595,
    "grossLoss": 0.09600000000000025,
    "pf": 2.8965852847249502,
    "drawdown": 0.16219538004432585
   },
   "replay": {
    "net": 0.1072083633510609,
    "openPnl": 0,
    "equity": 0.1072083633510609,
    "samples": 3,
    "wins": 2,
    "green": 12,
    "grossProfit": 0.1072083633510609,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.031169264710495942
   }
  },
  {
   "name": "ETC-USDT break tp1.60_sl1.50 fixed",
   "symbol": "ETC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.0948683298050514,
   "pre": {
    "net": 0.3691295443998335,
    "openPnl": -1.6653345369377348e-16,
    "equity": 0.3691295443998333,
    "samples": 10,
    "wins": 9,
    "green": 31,
    "grossProfit": 0.46512954439983356,
    "grossLoss": 0.09600000000000009,
    "pf": 4.845099420831596,
    "drawdown": 0.10329271067418433
   },
   "replay": {
    "net": -0.08098591730290539,
    "openPnl": 0,
    "equity": -0.08098591730290539,
    "samples": 1,
    "wins": 0,
    "green": 3,
    "grossProfit": 0,
    "grossLoss": 0.08098591730290539,
    "pf": 0,
    "drawdown": 0.08098591730290539
   }
  },
  {
   "name": "APT-USDT break tp2.00_sl1.00 breakeven",
   "symbol": "APT-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.35370972281853086,
    "openPnl": 0,
    "equity": 0.35370972281853086,
    "samples": 6,
    "wins": 4,
    "green": 20,
    "grossProfit": 0.3585354839196231,
    "grossLoss": 0.004825761101092195,
    "pf": 74.29615275370287,
    "drawdown": 0.11069605671178172
   },
   "replay": {
    "net": -0.08353875038683795,
    "openPnl": 0,
    "equity": -0.08353875038683795,
    "samples": 1,
    "wins": 0,
    "green": 1,
    "grossProfit": 0,
    "grossLoss": 0.08353875038683795,
    "pf": 0,
    "drawdown": 0.08353875038683795
   }
  },
  {
   "name": "SEI-USDT break tp1.60_sl1.50 fixed",
   "symbol": "SEI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.3543970240326551,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.35439702403265516,
    "samples": 6,
    "wins": 6,
    "green": 11,
    "grossProfit": 0.3543970240326551,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.0772479371917209
   },
   "replay": {
    "net": -0.08172377980976088,
    "openPnl": 0,
    "equity": -0.08172377980976088,
    "samples": 1,
    "wins": 0,
    "green": 3,
    "grossProfit": 0,
    "grossLoss": 0.08172377980976088,
    "pf": 0,
    "drawdown": 0.08172377980976088
   }
  },
  {
   "name": "WLD-USDT break tp1.80_sl1.00 fixed",
   "symbol": "WLD-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.35678986749392577,
    "openPnl": 0,
    "equity": 0.35678986749392577,
    "samples": 6,
    "wins": 5,
    "green": 22,
    "grossProfit": 0.45278986749392575,
    "grossLoss": 0.0959999999999999,
    "pf": 4.716561119728397,
    "drawdown": 0.15025002425960127
   },
   "replay": {
    "net": -0.08373749213876774,
    "openPnl": 0,
    "equity": -0.08373749213876774,
    "samples": 1,
    "wins": 0,
    "green": 1,
    "grossProfit": 0,
    "grossLoss": 0.08373749213876774,
    "pf": 0,
    "drawdown": 0.084606608080232
   }
  },
  {
   "name": "ALGO-USDT rangeFade tp2.00_sl1.25 fixed",
   "symbol": "ALGO-USDT",
   "indication": "rangeFade",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.2451975090380441,
    "openPnl": 0,
    "equity": 0.2451975090380441,
    "samples": 6,
    "wins": 4,
    "green": 27,
    "grossProfit": 0.283627778440013,
    "grossLoss": 0.038430269401968926,
    "pf": 7.380322408707385,
    "drawdown": 0.1056443895352338
   },
   "replay": {
    "net": 0.1474172029880018,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.14741720298800182,
    "samples": 4,
    "wins": 3,
    "green": 17,
    "grossProfit": 0.1631124694042994,
    "grossLoss": 0.015695266416297617,
    "pf": 10.392462611206588,
    "drawdown": 0.05338891271922605
   }
  },
  {
   "name": "XLM-USDT break tp2.00_sl1.25 fixed",
   "symbol": "XLM-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.13652046024244585,
    "openPnl": 0,
    "equity": 0.13652046024244585,
    "samples": 7,
    "wins": 5,
    "green": 23,
    "grossProfit": 0.32852046024244597,
    "grossLoss": 0.19200000000000006,
    "pf": 1.7110440637627389,
    "drawdown": 0.1957831668406132
   },
   "replay": {
    "net": -0.08260618193336282,
    "openPnl": 0,
    "equity": -0.08260618193336282,
    "samples": 1,
    "wins": 0,
    "green": 1,
    "grossProfit": 0,
    "grossLoss": 0.08260618193336282,
    "pf": 0,
    "drawdown": 0.08260618193336282
   }
  },
  {
   "name": "TRX-USDT break tp2.00_sl1.25 fixed",
   "symbol": "TRX-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.0832050294337843,
   "pre": {
    "net": 0.18417226431303174,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.18417226431303169,
    "samples": 13,
    "wins": 9,
    "green": 31,
    "grossProfit": 0.5298942325698133,
    "grossLoss": 0.34572196825678153,
    "pf": 1.5327178519828386,
    "drawdown": 0.192
   },
   "replay": {
    "net": -0.07607328080001745,
    "openPnl": 0,
    "equity": -0.07607328080001745,
    "samples": 1,
    "wins": 0,
    "green": 5,
    "grossProfit": 0,
    "grossLoss": 0.07607328080001745,
    "pf": 0,
    "drawdown": 0.07901418363836724
   }
  },
  {
   "name": "FET-USDT break tp1.80_sl1.25 breakeven",
   "symbol": "FET-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1060660171779821,
   "pre": {
    "net": 0.12434640890743498,
    "openPnl": 0,
    "equity": 0.12434640890743498,
    "samples": 8,
    "wins": 5,
    "green": 23,
    "grossProfit": 0.3369194443603938,
    "grossLoss": 0.21257303545295875,
    "pf": 1.5849585232787073,
    "drawdown": 0.14059923002285968
   },
   "replay": {
    "net": -0.0828043151992528,
    "openPnl": 0,
    "equity": -0.0828043151992528,
    "samples": 1,
    "wins": 0,
    "green": 2,
    "grossProfit": 0,
    "grossLoss": 0.0828043151992528,
    "pf": 0,
    "drawdown": 0.0828043151992528
   }
  }
 ],
 "prePf": 0.6335912422115841,
 "samplesPre": 156231,
 "samplesLive": 147,
 "bookNetPre": 9.87697683093187,
 "bookNetLive": -1.8083204311426992,
 "unavailable": [],
 "coverage": [
  {
   "indication": "break",
   "range": "short",
   "configs": 4309,
   "excluded": 11,
   "withCloses": 4309,
   "reachedSamples": 4309,
   "passed": 464,
   "bestPf": 244.27727872597112,
   "selected": 1,
   "signalsPre": 340,
   "signalsReplay": 338
  },
  {
   "indication": "ema",
   "range": "short",
   "configs": 4320,
   "excluded": 0,
   "withCloses": 4032,
   "reachedSamples": 3609,
   "passed": 588,
   "bestPf": 104.2102950812762,
   "selected": 0,
   "signalsPre": 256,
   "signalsReplay": 239
  },
  {
   "indication": "break",
   "range": "wide",
   "configs": 3146,
   "excluded": 4,
   "withCloses": 3146,
   "reachedSamples": 3146,
   "passed": 1257,
   "bestPf": 74.3807644730009,
   "selected": 25,
   "signalsPre": 340,
   "signalsReplay": 338
  },
  {
   "indication": "ema",
   "range": "wide",
   "configs": 3150,
   "excluded": 0,
   "withCloses": 2940,
   "reachedSamples": 2054,
   "passed": 157,
   "bestPf": 30.787936705723773,
   "selected": 2,
   "signalsPre": 256,
   "signalsReplay": 239
  },
  {
   "indication": "rangeFade",
   "range": "short",
   "configs": 4320,
   "excluded": 0,
   "withCloses": 4320,
   "reachedSamples": 3312,
   "passed": 113,
   "bestPf": 4,
   "selected": 0,
   "signalsPre": 144,
   "signalsReplay": 175
  },
  {
   "indication": "rangeFade",
   "range": "wide",
   "configs": 3150,
   "excluded": 0,
   "withCloses": 3150,
   "reachedSamples": 2260,
   "passed": 47,
   "bestPf": 7.409891971469132,
   "selected": 2,
   "signalsPre": 144,
   "signalsReplay": 175
  }
 ]
}
```

## Performance

- Capture (public candles, 30 markets): 0.0 s
- Replay (selection plus simulation): 0.2 s

## Hourly

| hour (UTC) | closes | wins | losses | realized | open mtm | equity | PF | cum realized |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-05 11:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-12-05 12:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-12-05 13:00 | 1 | 0 | 1 | -0.0728 | -0.6275 | -0.7003 | 0.000 | -0.0728 |
| 2026-12-05 14:00 | 5 | 1 | 4 | -0.2745 | 0.1025 | -0.1721 | 0.159 | -0.3474 |
| 2026-12-05 15:00 | 0 | 0 | 0 | 0.0000 | 0.3243 | 0.3243 | 1.000 | -0.3474 |
| 2026-12-05 16:00 | 0 | 0 | 0 | 0.0000 | -0.5892 | -0.5892 | 1.000 | -0.3474 |
| 2026-12-05 17:00 | 12 | 0 | 11 | -0.8983 | 0.2544 | -0.6438 | 0.000 | -1.2456 |
| 2026-12-05 18:00 | 0 | 0 | 0 | 0.0000 | 0.2017 | 0.2017 | 1.000 | -1.2456 |
| 2026-12-05 19:00 | 0 | 0 | 0 | 0.0000 | 0.0319 | 0.0319 | 1.000 | -1.2456 |
| 2026-12-05 20:00 | 0 | 0 | 0 | 0.0000 | -0.0541 | -0.0541 | 1.000 | -1.2456 |
| 2026-12-05 21:00 | 0 | 0 | 0 | 0.0000 | -0.1642 | -0.1642 | 1.000 | -1.2456 |
| 2026-12-05 22:00 | 2 | 0 | 2 | -0.1627 | 0.2665 | 0.1038 | 0.000 | -1.4083 |
| 2026-12-05 23:00 | 0 | 0 | 0 | 0.0000 | -0.0691 | -0.0691 | 1.000 | -1.4083 |
| 2026-12-06 00:00 | 0 | 0 | 0 | 0.0000 | -0.0060 | -0.0060 | 1.000 | -1.4083 |
| 2026-12-06 01:00 | 0 | 0 | 0 | 0.0000 | -0.0444 | -0.0444 | 1.000 | -1.4083 |
| 2026-12-06 02:00 | 1 | 0 | 1 | -0.0824 | 0.0744 | -0.0081 | 0.000 | -1.4908 |
| 2026-12-06 03:00 | 2 | 0 | 2 | -0.1665 | 0.1319 | -0.0346 | 0.000 | -1.6572 |
| 2026-12-06 04:00 | 0 | 0 | 0 | 0.0000 | 0.0356 | 0.0356 | 1.000 | -1.6572 |
| 2026-12-06 05:00 | 0 | 0 | 0 | 0.0000 | -0.0170 | -0.0170 | 1.000 | -1.6572 |
| 2026-12-06 06:00 | 0 | 0 | 0 | 0.0000 | 0.0245 | 0.0245 | 1.000 | -1.6572 |
| 2026-12-06 07:00 | 0 | 0 | 0 | 0.0000 | -0.0624 | -0.0624 | 1.000 | -1.6572 |
| 2026-12-06 08:00 | 1 | 0 | 1 | -0.0800 | 0.1296 | 0.0496 | 0.000 | -1.7372 |
| 2026-12-06 09:00 | 2 | 1 | 1 | 0.0476 | -0.0279 | 0.0197 | 1.588 | -1.6896 |
| 2026-12-06 10:00 | 1 | 1 | 0 | 0.0518 | -0.0188 | 0.0330 | 4.000 | -1.6378 |
| 2026-12-06 11:00 | 1 | 1 | 0 | 0.0538 | -0.0302 | 0.0236 | 4.000 | -1.5840 |
| 2026-12-06 12:00 | 2 | 0 | 2 | -0.1389 | 0.0626 | -0.0763 | 0.000 | -1.7229 |
| 2026-12-06 13:00 | 1 | 0 | 1 | -0.0761 | 0.0664 | -0.0097 | 0.000 | -1.7990 |
| 2026-12-06 14:00 | 0 | 0 | 0 | 0.0000 | -0.0130 | -0.0130 | 1.000 | -1.7990 |
| 2026-12-06 15:00 | 1 | 1 | 0 | 0.0473 | 0.0176 | 0.0649 | 4.000 | -1.7517 |
| 2026-12-06 16:00 | 0 | 0 | 0 | 0.0000 | -0.0109 | -0.0109 | 1.000 | -1.7517 |
| 2026-12-06 17:00 | 0 | 0 | 0 | 0.0000 | -0.0058 | -0.0058 | 1.000 | -1.7517 |
| 2026-12-06 18:00 | 0 | 0 | 0 | 0.0000 | 0.0017 | 0.0017 | 1.000 | -1.7517 |
| 2026-12-06 19:00 | 0 | 0 | 0 | 0.0000 | -0.0389 | -0.0389 | 1.000 | -1.7517 |
| 2026-12-06 20:00 | 0 | 0 | 0 | 0.0000 | 0.0018 | 0.0018 | 1.000 | -1.7517 |
| 2026-12-06 21:00 | 0 | 0 | 0 | 0.0000 | 0.0101 | 0.0101 | 1.000 | -1.7517 |
| 2026-12-06 22:00 | 1 | 0 | 1 | -0.0706 | 0.0583 | -0.0123 | 0.000 | -1.8223 |
| 2026-12-06 23:00 | 0 | 0 | 0 | 0.0000 | 0.0194 | 0.0194 | 1.000 | -1.8223 |
| 2026-12-07 00:00 | 1 | 1 | 0 | 0.0595 | -0.0357 | 0.0238 | 4.000 | -1.7627 |
| 2026-12-07 01:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7627 |
| 2026-12-07 02:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7627 |
| 2026-12-07 03:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7627 |
| 2026-12-07 04:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7627 |
| 2026-12-07 05:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7627 |
| 2026-12-07 06:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7627 |
| 2026-12-07 07:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7627 |
| 2026-12-07 08:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7627 |
| 2026-12-07 09:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7627 |
| 2026-12-07 10:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7627 |
| 2026-12-07 11:00 | 0 | 0 | 0 | 0.0000 | -0.0089 | -0.0089 | 1.000 | -1.7627 |
| 2026-12-07 12:00 | 0 | 0 | 0 | 0.0000 | 0.0475 | 0.0475 | 1.000 | -1.7627 |
| 2026-12-07 13:00 | 0 | 0 | 0 | 0.0000 | -0.0007 | -0.0007 | 1.000 | -1.7627 |
| 2026-12-07 14:00 | 1 | 1 | 0 | 0.0534 | -0.0379 | 0.0155 | 4.000 | -1.7093 |
| 2026-12-07 15:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7093 |
| 2026-12-07 16:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7093 |
| 2026-12-07 17:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7093 |
| 2026-12-07 18:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7093 |
| 2026-12-07 19:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7093 |
| 2026-12-07 20:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7093 |
| 2026-12-07 21:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7093 |
| 2026-12-07 22:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7093 |
| 2026-12-07 23:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7093 |
| 2026-12-08 00:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -1.7093 |
| 2026-12-08 01:00 | 0 | 0 | 0 | 0.0000 | 0.0020 | 0.0020 | 1.000 | -1.7093 |
| 2026-12-08 02:00 | 0 | 0 | 0 | 0.0000 | 0.0199 | 0.0199 | 1.000 | -1.7093 |
| 2026-12-08 03:00 | 0 | 0 | 0 | 0.0000 | -0.0202 | -0.0202 | 1.000 | -1.7093 |
| 2026-12-08 04:00 | 0 | 0 | 0 | 0.0000 | -0.0293 | -0.0293 | 1.000 | -1.7093 |
| 2026-12-08 05:00 | 0 | 0 | 0 | 0.0000 | 0.0070 | 0.0070 | 1.000 | -1.7093 |
| 2026-12-08 06:00 | 1 | 0 | 1 | -0.0833 | 0.0163 | -0.0670 | 0.000 | -1.7926 |
| 2026-12-08 07:00 | 1 | 0 | 0 | 0.0000 | -0.0069 | -0.0069 | 1.000 | -1.7926 |
| 2026-12-08 08:00 | 0 | 0 | 0 | 0.0000 | -0.0193 | -0.0193 | 1.000 | -1.7926 |
| 2026-12-08 09:00 | 0 | 0 | 0 | 0.0000 | 0.0173 | 0.0173 | 1.000 | -1.7926 |
| 2026-12-08 10:00 | 1 | 0 | 1 | -0.0157 | 0.0130 | -0.0027 | 0.000 | -1.8083 |
