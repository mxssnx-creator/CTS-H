# Two-day trade sim, 30 markets, 1h candles

Window: 72 hours ending 2026-12-08T11:00:00.000Z, with 72 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 30.

## Summary

- Closes: 147 (wins 71)
- Net (closed, after cost): -0.9112 USDT
- Audit: 147 legs, pnl sum -0.9112 USDT vs net -0.9112 USDT, match
- Prehistory: 72 hours, trade sim: 72 hours, 30 markets
- Gross profit / gross loss: 3.5950 / 4.5062
- PF: 0.798
- Equity at end (net + open marks): -0.9112 USDT, open marks 0.0000
- Drawdown: 1.8446 USDT
- Hourly green share: 33 of the active hours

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
    "net": -0.0880669857481169,
    "openPnl": 1.3877787807814457e-17,
    "equity": -0.08806698574811689,
    "samples": 6,
    "wins": 2,
    "green": 20,
    "grossProfit": 0.2103782410857413,
    "grossLoss": 0.2984452268338582,
    "pf": 0.704914075247908,
    "drawdown": 0.2117702903250657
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
    "net": -0.02979657519587684,
    "openPnl": -2.0816681711721685e-17,
    "equity": -0.029796575195876862,
    "samples": 5,
    "wins": 3,
    "green": 28,
    "grossProfit": 0.14163573166538926,
    "grossLoss": 0.17143230686126612,
    "pf": 0.8261904320053854,
    "drawdown": 0.1553116619130619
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
    "net": 0.10684415600006514,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.10684415600006517,
    "samples": 5,
    "wins": 4,
    "green": 29,
    "grossProfit": 0.19279854041984473,
    "grossLoss": 0.08595438441977958,
    "pf": 2.2430332288608477,
    "drawdown": 0.09817752456227047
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
    "net": -0.12986367395861678,
    "openPnl": -5.551115123125783e-17,
    "equity": -0.12986367395861684,
    "samples": 4,
    "wins": 1,
    "green": 33,
    "grossProfit": 0.054804076012992683,
    "grossLoss": 0.18466774997160945,
    "pf": 0.2967712338587446,
    "drawdown": 0.13621387712814367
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
    "net": -0.060768635532523506,
    "openPnl": -6.938893903907228e-18,
    "equity": -0.06076863553252351,
    "samples": 6,
    "wins": 1,
    "green": 25,
    "grossProfit": 0.04336838386436098,
    "grossLoss": 0.10413701939688448,
    "pf": 0.41645501393770884,
    "drawdown": 0.08604663282442203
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
    "net": -0.0807069391868716,
    "openPnl": 0,
    "equity": -0.0807069391868716,
    "samples": 4,
    "wins": 2,
    "green": 27,
    "grossProfit": 0.09042732960185723,
    "grossLoss": 0.17113426878872884,
    "pf": 0.5283998946668764,
    "drawdown": 0.11498533667117693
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
    "net": -0.06118766816661231,
    "openPnl": -6.938893903907228e-18,
    "equity": -0.061187668166612315,
    "samples": 3,
    "wins": 1,
    "green": 21,
    "grossProfit": 0.045069051212960294,
    "grossLoss": 0.1062567193795726,
    "pf": 0.4241524816135499,
    "drawdown": 0.12692333440809403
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
    "net": -0.0323929723376135,
    "openPnl": 6.938893903907228e-18,
    "equity": -0.03239297233761349,
    "samples": 4,
    "wins": 2,
    "green": 28,
    "grossProfit": 0.09087692649730554,
    "grossLoss": 0.12326989883491904,
    "pf": 0.7372191212633863,
    "drawdown": 0.15186819078091252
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
    "net": -0.10964568530681756,
    "openPnl": 2.7755575615628914e-17,
    "equity": -0.10964568530681754,
    "samples": 4,
    "wins": 1,
    "green": 18,
    "grossProfit": 0.04384706794757081,
    "grossLoss": 0.15349275325438838,
    "pf": 0.28566213725348766,
    "drawdown": 0.12073576468494036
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
    "net": -0.049169066450526225,
    "openPnl": -2.0816681711721685e-17,
    "equity": -0.049169066450526246,
    "samples": 3,
    "wins": 1,
    "green": 18,
    "grossProfit": 0.052105440593296436,
    "grossLoss": 0.10127450704382267,
    "pf": 0.5144971041009343,
    "drawdown": 0.09264333681330877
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
    "net": 0.04774023571583155,
    "openPnl": 2.0816681711721685e-17,
    "equity": 0.047740235715831573,
    "samples": 2,
    "wins": 1,
    "green": 6,
    "grossProfit": 0.13401026985038547,
    "grossLoss": 0.08627003413455392,
    "pf": 1.5533814399722146,
    "drawdown": 0.08836294518171811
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
    "net": 0.0007042233166769593,
    "openPnl": -6.938893903907228e-18,
    "equity": 0.0007042233166769524,
    "samples": 7,
    "wins": 4,
    "green": 23,
    "grossProfit": 0.24635659795275472,
    "grossLoss": 0.2456523746360778,
    "pf": 1.0028667474422757,
    "drawdown": 0.17110632568819215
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
    "net": -0.05551541767515383,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.05551541767515385,
    "samples": 4,
    "wins": 2,
    "green": 25,
    "grossProfit": 0.11626204160548047,
    "grossLoss": 0.17177745928063431,
    "pf": 0.6768177972381241,
    "drawdown": 0.12354669239497332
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
    "net": -0.01736290752190002,
    "openPnl": 3.469446951953614e-18,
    "equity": -0.017362907521900017,
    "samples": 9,
    "wins": 6,
    "green": 27,
    "grossProfit": 0.18988501180294867,
    "grossLoss": 0.20724791932484868,
    "pf": 0.9162215592877211,
    "drawdown": 0.12031034813452211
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
    "net": -0.12672006260834087,
    "openPnl": 0,
    "equity": -0.12672006260834087,
    "samples": 5,
    "wins": 2,
    "green": 25,
    "grossProfit": 0.08963870886546624,
    "grossLoss": 0.21635877147380717,
    "pf": 0.41430586915824713,
    "drawdown": 0.18651304036223343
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
    "net": -0.0571707800047922,
    "openPnl": 0,
    "equity": -0.0571707800047922,
    "samples": 6,
    "wins": 2,
    "green": 6,
    "grossProfit": 0.09074202988794514,
    "grossLoss": 0.14791280989273733,
    "pf": 0.613483240253153,
    "drawdown": 0.1689655048469006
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
    "net": -0.029099742323205502,
    "openPnl": 1.3877787807814457e-17,
    "equity": -0.029099742323205488,
    "samples": 8,
    "wins": 5,
    "green": 29,
    "grossProfit": 0.22001674724468948,
    "grossLoss": 0.24911648956789495,
    "pf": 0.8831882129774692,
    "drawdown": 0.16777600851225533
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
    "net": -0.11712338852881252,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.11712338852881253,
    "samples": 4,
    "wins": 1,
    "green": 28,
    "grossProfit": 0.045560821093577716,
    "grossLoss": 0.16268420962239022,
    "pf": 0.28005681190159704,
    "drawdown": 0.11732235532051394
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
    "net": 0.20179273633069933,
    "openPnl": 0,
    "equity": 0.20179273633069933,
    "samples": 6,
    "wins": 4,
    "green": 29,
    "grossProfit": 0.3621930672138728,
    "grossLoss": 0.1604003308831734,
    "pf": 2.2580568582347493,
    "drawdown": 0.10905279263770841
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
    "net": -0.06334766459898401,
    "openPnl": 1.3877787807814457e-17,
    "equity": -0.063347664598984,
    "samples": 3,
    "wins": 1,
    "green": 33,
    "grossProfit": 0.004689463332976529,
    "grossLoss": 0.06803712793196054,
    "pf": 0.0689250630577198,
    "drawdown": 0.08068916123736235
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
    "net": -0.012147278797833425,
    "openPnl": -2.0816681711721685e-17,
    "equity": -0.012147278797833446,
    "samples": 6,
    "wins": 4,
    "green": 25,
    "grossProfit": 0.10591899188474017,
    "grossLoss": 0.1180662706825736,
    "pf": 0.8971147413430892,
    "drawdown": 0.09533283057428202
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
    "net": 0.10808972908002502,
    "openPnl": -1.3877787807814457e-17,
    "equity": 0.10808972908002501,
    "samples": 3,
    "wins": 2,
    "green": 12,
    "grossProfit": 0.10808972908002502,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.030192119661655772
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
    "net": -0.014991363965250429,
    "openPnl": -6.938893903907228e-18,
    "equity": -0.014991363965250436,
    "samples": 5,
    "wins": 3,
    "green": 25,
    "grossProfit": 0.13974204529811052,
    "grossLoss": 0.15473340926336093,
    "pf": 0.9031148861993038,
    "drawdown": 0.08387827149229488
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
    "net": 0.08116463511018022,
    "openPnl": 0,
    "equity": 0.08116463511018022,
    "samples": 6,
    "wins": 3,
    "green": 19,
    "grossProfit": 0.16768691229654814,
    "grossLoss": 0.08652227718636789,
    "pf": 1.9380778887193717,
    "drawdown": 0.08810568655208052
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
    "net": -0.11728963837446683,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.11728963837446685,
    "samples": 6,
    "wins": 3,
    "green": 32,
    "grossProfit": 0.11823875842003079,
    "grossLoss": 0.2355283967944976,
    "pf": 0.5020148739143163,
    "drawdown": 0.15682864415390302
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
    "net": -0.05021078477023834,
    "openPnl": 2.7755575615628914e-17,
    "equity": -0.05021078477023831,
    "samples": 4,
    "wins": 1,
    "green": 25,
    "grossProfit": 0.06829434606599155,
    "grossLoss": 0.11850513083622989,
    "pf": 0.5762986428019901,
    "drawdown": 0.087628272654526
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
    "net": 0.15273377413738534,
    "openPnl": 0,
    "equity": 0.15273377413738534,
    "samples": 4,
    "wins": 3,
    "green": 17,
    "grossProfit": 0.1692817235769992,
    "grossLoss": 0.016547949439613845,
    "pf": 10.229770413230696,
    "drawdown": 0.055706519313127506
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
    "net": 0.06514531975792956,
    "openPnl": 0,
    "equity": 0.06514531975792956,
    "samples": 4,
    "wins": 3,
    "green": 20,
    "grossProfit": 0.15070172247462676,
    "grossLoss": 0.08555640271669722,
    "pf": 1.761431262761773,
    "drawdown": 0.10975296099353461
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
    "net": -0.0632922002474885,
    "openPnl": 0,
    "equity": -0.0632922002474885,
    "samples": 5,
    "wins": 3,
    "green": 29,
    "grossProfit": 0.1023858075253926,
    "grossLoss": 0.1656780077728811,
    "pf": 0.6179806777115988,
    "drawdown": 0.0868878240871494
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
    "net": -0.3095116864471505,
    "openPnl": -5.551115123125783e-17,
    "equity": -0.30951168644715055,
    "samples": 6,
    "wins": 0,
    "green": 15,
    "grossProfit": 0,
    "grossLoss": 0.3095116864471505,
    "pf": 0,
    "drawdown": 0.31715193829710797
   }
  }
 ],
 "prePf": 0.6335912422115841,
 "samplesPre": 156231,
 "samplesLive": 147,
 "bookNetPre": 9.87697683093187,
 "bookNetLive": -0.9111663082983994,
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
- Replay (selection plus simulation): 0.1 s

## Hourly

| hour (UTC) | closes | wins | losses | realized | open mtm | equity | PF | cum realized |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-05 11:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-12-05 12:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-12-05 13:00 | 1 | 0 | 1 | -0.0754 | -0.6499 | -0.7253 | 0.000 | -0.0754 |
| 2026-12-05 14:00 | 5 | 1 | 4 | -0.2844 | 0.1062 | -0.1782 | 0.159 | -0.3598 |
| 2026-12-05 15:00 | 0 | 0 | 0 | 0.0000 | 0.3359 | 0.3359 | 1.000 | -0.3598 |
| 2026-12-05 16:00 | 0 | 0 | 0 | 0.0000 | -0.6102 | -0.6102 | 1.000 | -0.3598 |
| 2026-12-05 17:00 | 12 | 0 | 11 | -0.9303 | 0.2635 | -0.6668 | 0.000 | -1.2901 |
| 2026-12-05 18:00 | 0 | 0 | 0 | 0.0000 | 0.1167 | 0.1167 | 1.000 | -1.2901 |
| 2026-12-05 19:00 | 0 | 0 | 0 | 0.0000 | -0.0071 | -0.0071 | 1.000 | -1.2901 |
| 2026-12-05 20:00 | 0 | 0 | 0 | 0.0000 | 0.0636 | 0.0636 | 1.000 | -1.2901 |
| 2026-12-05 21:00 | 1 | 1 | 0 | 0.0459 | -0.1287 | -0.0828 | 4.000 | -1.2442 |
| 2026-12-05 22:00 | 3 | 1 | 2 | -0.1409 | 0.2633 | 0.1224 | 0.164 | -1.3851 |
| 2026-12-05 23:00 | 2 | 2 | 0 | 0.0893 | -0.0689 | 0.0204 | 4.000 | -1.2958 |
| 2026-12-06 00:00 | 1 | 1 | 0 | 0.0304 | -0.0275 | 0.0029 | 4.000 | -1.2654 |
| 2026-12-06 01:00 | 0 | 0 | 0 | 0.0000 | -0.0179 | -0.0179 | 1.000 | -1.2654 |
| 2026-12-06 02:00 | 1 | 0 | 1 | -0.0854 | 0.0593 | -0.0261 | 0.000 | -1.3508 |
| 2026-12-06 03:00 | 2 | 0 | 2 | -0.1724 | 0.1620 | -0.0104 | 0.000 | -1.5232 |
| 2026-12-06 04:00 | 0 | 0 | 0 | 0.0000 | -0.0941 | -0.0941 | 1.000 | -1.5232 |
| 2026-12-06 05:00 | 0 | 0 | 0 | 0.0000 | -0.0494 | -0.0494 | 1.000 | -1.5232 |
| 2026-12-06 06:00 | 0 | 0 | 0 | 0.0000 | 0.0483 | 0.0483 | 1.000 | -1.5232 |
| 2026-12-06 07:00 | 0 | 0 | 0 | 0.0000 | 0.0471 | 0.0471 | 1.000 | -1.5232 |
| 2026-12-06 08:00 | 1 | 0 | 1 | -0.0828 | 0.0760 | -0.0068 | 0.000 | -1.6060 |
| 2026-12-06 09:00 | 3 | 2 | 1 | 0.1194 | 0.1710 | 0.2904 | 2.423 | -1.4866 |
| 2026-12-06 10:00 | 4 | 4 | 0 | 0.1949 | 0.0074 | 0.2023 | 4.000 | -1.2917 |
| 2026-12-06 11:00 | 4 | 3 | 1 | 0.0910 | -0.0047 | 0.0863 | 2.279 | -1.2008 |
| 2026-12-06 12:00 | 17 | 13 | 4 | 0.5106 | 0.1670 | 0.6776 | 2.670 | -0.6902 |
| 2026-12-06 13:00 | 3 | 1 | 1 | -0.0742 | -0.3557 | -0.4299 | 0.058 | -0.7644 |
| 2026-12-06 14:00 | 0 | 0 | 0 | 0.0000 | 0.1260 | 0.1260 | 1.000 | -0.7644 |
| 2026-12-06 15:00 | 4 | 4 | 0 | 0.2944 | 0.1593 | 0.4537 | 4.000 | -0.4701 |
| 2026-12-06 16:00 | 1 | 1 | 0 | 0.0452 | 0.0876 | 0.1328 | 4.000 | -0.4249 |
| 2026-12-06 17:00 | 0 | 0 | 0 | 0.0000 | -0.3277 | -0.3277 | 1.000 | -0.4249 |
| 2026-12-06 18:00 | 0 | 0 | 0 | 0.0000 | -0.0502 | -0.0502 | 1.000 | -0.4249 |
| 2026-12-06 19:00 | 0 | 0 | 0 | 0.0000 | 0.1873 | 0.1873 | 1.000 | -0.4249 |
| 2026-12-06 20:00 | 1 | 1 | 0 | 0.0899 | 0.0834 | 0.1734 | 4.000 | -0.3349 |
| 2026-12-06 21:00 | 0 | 0 | 0 | 0.0000 | -0.2566 | -0.2566 | 1.000 | -0.3349 |
| 2026-12-06 22:00 | 4 | 0 | 3 | -0.2124 | -0.2080 | -0.4204 | 0.000 | -0.5473 |
| 2026-12-06 23:00 | 1 | 1 | 0 | 0.0321 | 0.2661 | 0.2982 | 4.000 | -0.5152 |
| 2026-12-07 00:00 | 1 | 1 | 0 | 0.0620 | -0.1312 | -0.0692 | 4.000 | -0.4532 |
| 2026-12-07 01:00 | 0 | 0 | 0 | 0.0000 | 0.2421 | 0.2421 | 1.000 | -0.4532 |
| 2026-12-07 02:00 | 2 | 2 | 0 | 0.1557 | 0.1774 | 0.3331 | 4.000 | -0.2975 |
| 2026-12-07 03:00 | 1 | 1 | 0 | 0.0451 | -0.2757 | -0.2307 | 4.000 | -0.2524 |
| 2026-12-07 04:00 | 1 | 1 | 0 | 0.0474 | 0.1919 | 0.2393 | 4.000 | -0.2051 |
| 2026-12-07 05:00 | 4 | 3 | 0 | 0.1768 | -0.1603 | 0.0164 | 4.000 | -0.0283 |
| 2026-12-07 06:00 | 1 | 1 | 0 | 0.0495 | 0.0636 | 0.1131 | 4.000 | 0.0212 |
| 2026-12-07 07:00 | 0 | 0 | 0 | 0.0000 | 0.0426 | 0.0426 | 1.000 | 0.0212 |
| 2026-12-07 08:00 | 4 | 4 | 0 | 0.3284 | 0.0326 | 0.3611 | 4.000 | 0.3496 |
| 2026-12-07 09:00 | 0 | 0 | 0 | 0.0000 | -0.1693 | -0.1693 | 1.000 | 0.3496 |
| 2026-12-07 10:00 | 2 | 1 | 1 | -0.0368 | -0.2137 | -0.2505 | 0.546 | 0.3128 |
| 2026-12-07 11:00 | 4 | 0 | 2 | -0.1444 | 0.0570 | -0.0874 | 0.000 | 0.1685 |
| 2026-12-07 12:00 | 7 | 1 | 6 | -0.3045 | 0.1150 | -0.1895 | 0.019 | -0.1360 |
| 2026-12-07 13:00 | 0 | 0 | 0 | 0.0000 | 0.0453 | 0.0453 | 1.000 | -0.1360 |
| 2026-12-07 14:00 | 4 | 1 | 3 | -0.1872 | 0.1857 | -0.0015 | 0.228 | -0.3232 |
| 2026-12-07 15:00 | 6 | 2 | 3 | -0.0284 | -0.5481 | -0.5766 | 0.745 | -0.3516 |
| 2026-12-07 16:00 | 0 | 0 | 0 | 0.0000 | 0.6446 | 0.6446 | 1.000 | -0.3516 |
| 2026-12-07 17:00 | 0 | 0 | 0 | 0.0000 | -0.1681 | -0.1681 | 1.000 | -0.3516 |
| 2026-12-07 18:00 | 0 | 0 | 0 | 0.0000 | -0.0861 | -0.0861 | 1.000 | -0.3516 |
| 2026-12-07 19:00 | 0 | 0 | 0 | 0.0000 | -0.0769 | -0.0769 | 1.000 | -0.3516 |
| 2026-12-07 20:00 | 0 | 0 | 0 | 0.0000 | -0.0968 | -0.0968 | 1.000 | -0.3516 |
| 2026-12-07 21:00 | 1 | 0 | 1 | -0.0771 | 0.0631 | -0.0140 | 0.000 | -0.4287 |
| 2026-12-07 22:00 | 2 | 1 | 1 | 0.0097 | 0.0640 | 0.0737 | 1.612 | -0.4190 |
| 2026-12-07 23:00 | 1 | 1 | 0 | 0.0918 | 0.0552 | 0.1470 | 4.000 | -0.3272 |
| 2026-12-08 00:00 | 0 | 0 | 0 | 0.0000 | 0.0947 | 0.0947 | 1.000 | -0.3272 |
| 2026-12-08 01:00 | 0 | 0 | 0 | 0.0000 | 0.0898 | 0.0898 | 1.000 | -0.3272 |
| 2026-12-08 02:00 | 2 | 0 | 1 | -0.0842 | -0.0332 | -0.1174 | 0.000 | -0.4114 |
| 2026-12-08 03:00 | 0 | 0 | 0 | 0.0000 | -0.2488 | -0.2488 | 1.000 | -0.4114 |
| 2026-12-08 04:00 | 0 | 0 | 0 | 0.0000 | -0.1991 | -0.1991 | 1.000 | -0.4114 |
| 2026-12-08 05:00 | 2 | 0 | 2 | -0.1558 | 0.0143 | -0.1414 | 0.000 | -0.5671 |
| 2026-12-08 06:00 | 1 | 0 | 1 | -0.0863 | 0.0137 | -0.0726 | 0.000 | -0.6534 |
| 2026-12-08 07:00 | 2 | 1 | 0 | 0.0545 | 0.1498 | 0.2043 | 4.000 | -0.5989 |
| 2026-12-08 08:00 | 2 | 1 | 1 | -0.0387 | -0.1410 | -0.1798 | 0.554 | -0.6376 |
| 2026-12-08 09:00 | 5 | 2 | 3 | -0.0819 | 0.0583 | -0.0237 | 0.395 | -0.7195 |
| 2026-12-08 10:00 | 21 | 11 | 10 | -0.1916 | 0.2078 | 0.0161 | 0.482 | -0.9112 |
