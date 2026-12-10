# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-11-23T12:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 59 (wins 25)
- Net (closed, after cost): -1.0065 USDT
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 0.8953 / 1.9018
- PF: 0.471
- Equity at end (net + open marks): -1.0065 USDT, open marks 0.0000
- Drawdown: 1.4425 USDT
- Hourly green share: 20 of the active hours

## Selection diagnostics

```json
{
 "ready": true,
 "symbols": 20,
 "evaluatedConfigs": 14933,
 "disabledConfigs": 7,
 "rejectedPf": 12941,
 "selected": [
  {
   "name": "BTC-USDT break tp1.80_sl1.00 fixed",
   "symbol": "BTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.4298066898547248,
    "openPnl": -1.1102230246251565e-16,
    "equity": 0.4298066898547247,
    "samples": 5,
    "wins": 5,
    "green": 25,
    "grossProfit": 0.4298066898547248,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.05548407454653524
   },
   "replay": {
    "net": -0.07495642588588276,
    "openPnl": 1.3877787807814457e-17,
    "equity": -0.07495642588588275,
    "samples": 4,
    "wins": 2,
    "green": 19,
    "grossProfit": 0.07715678871104119,
    "grossLoss": 0.15211321459692395,
    "pf": 0.5072326484947052,
    "drawdown": 0.17205928474888563
   }
  },
  {
   "name": "ETH-USDT break tp2.00_sl0.75 fixed",
   "symbol": "ETH-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.48428786840250304,
    "openPnl": 0,
    "equity": 0.48428786840250304,
    "samples": 5,
    "wins": 5,
    "green": 25,
    "grossProfit": 0.48428786840250304,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.07879762020849183
   },
   "replay": {
    "net": -0.13677250431593876,
    "openPnl": 0,
    "equity": -0.13677250431593876,
    "samples": 3,
    "wins": 1,
    "green": 16,
    "grossProfit": 0.010469157814144786,
    "grossLoss": 0.14724166213008355,
    "pf": 0.07110187200206693,
    "drawdown": 0.16995120530168306
   }
  },
  {
   "name": "SOL-USDT break tp1.40_sl1.50 fixed",
   "symbol": "SOL-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.13419560828295723,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.1341956082829573,
    "samples": 5,
    "wins": 4,
    "green": 28,
    "grossProfit": 0.23019560828295738,
    "grossLoss": 0.09600000000000013,
    "pf": 2.397870919614136,
    "drawdown": 0.12690419110717116
   },
   "replay": {
    "net": 0.07566480628861674,
    "openPnl": 0,
    "equity": 0.07566480628861674,
    "samples": 4,
    "wins": 3,
    "green": 14,
    "grossProfit": 0.09383447909127995,
    "grossLoss": 0.018169672802663205,
    "pf": 5.164346111809247,
    "drawdown": 0.05287066545395283
   }
  },
  {
   "name": "XRP-USDT break tp2.00_sl1.00 fixed",
   "symbol": "XRP-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.1671126621613936,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.16711266216139353,
    "samples": 4,
    "wins": 3,
    "green": 25,
    "grossProfit": 0.26311266216139345,
    "grossLoss": 0.09599999999999985,
    "pf": 2.7407568975145193,
    "drawdown": 0.12431560632535804
   },
   "replay": {
    "net": -0.07158392518843185,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.07158392518843186,
    "samples": 3,
    "wins": 1,
    "green": 15,
    "grossProfit": 0.020988229583535932,
    "grossLoss": 0.09257215477196779,
    "pf": 0.2267229237046071,
    "drawdown": 0.11130417100830228
   }
  },
  {
   "name": "DOGE-USDT break tp1.60_sl1.25 fixed",
   "symbol": "DOGE-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.17931318202135996,
    "openPnl": -1.1102230246251565e-16,
    "equity": 0.17931318202135985,
    "samples": 5,
    "wins": 4,
    "green": 28,
    "grossProfit": 0.27531318202136,
    "grossLoss": 0.09600000000000006,
    "pf": 2.867845646055832,
    "drawdown": 0.12388151798164074
   },
   "replay": {
    "net": -0.08990850781850608,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.0899085078185061,
    "samples": 3,
    "wins": 0,
    "green": 14,
    "grossProfit": 0,
    "grossLoss": 0.08990850781850608,
    "pf": 0,
    "drawdown": 0.11611132585598659
   }
  },
  {
   "name": "AVAX-USDT break tp2.00_sl1.00 fixed",
   "symbol": "AVAX-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.07256382478886014,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.0725638247888602,
    "samples": 5,
    "wins": 3,
    "green": 25,
    "grossProfit": 0.26456382478886015,
    "grossLoss": 0.19199999999999998,
    "pf": 1.37793658744198,
    "drawdown": 0.13891169091690736
   },
   "replay": {
    "net": -0.0652730109543308,
    "openPnl": 1.3877787807814457e-17,
    "equity": -0.06527301095433079,
    "samples": 2,
    "wins": 1,
    "green": 13,
    "grossProfit": 0.0032984176170977667,
    "grossLoss": 0.06857142857142856,
    "pf": 0.048101923582675774,
    "drawdown": 0.07788624373121596
   }
  },
  {
   "name": "LINK-USDT break tp1.40_sl1.50 fixed",
   "symbol": "LINK-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.13522395278011579,
    "openPnl": 0,
    "equity": 0.13522395278011579,
    "samples": 5,
    "wins": 4,
    "green": 22,
    "grossProfit": 0.23122395278011576,
    "grossLoss": 0.09599999999999996,
    "pf": 2.4085828414595403,
    "drawdown": 0.11778919035828803
   },
   "replay": {
    "net": 0.10670757596733466,
    "openPnl": 0,
    "equity": 0.10670757596733466,
    "samples": 2,
    "wins": 2,
    "green": 16,
    "grossProfit": 0.10670757596733466,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.0364028232115711
   }
  },
  {
   "name": "BNB-USDT break tp2.00_sl1.00 fixed",
   "symbol": "BNB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.32968730406812563,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.3296873040681256,
    "samples": 6,
    "wins": 5,
    "green": 29,
    "grossProfit": 0.4256873040681255,
    "grossLoss": 0.09599999999999989,
    "pf": 4.434242750709646,
    "drawdown": 0.14696097612800546
   },
   "replay": {
    "net": 0.0638938508822738,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.06389385088227383,
    "samples": 3,
    "wins": 2,
    "green": 24,
    "grossProfit": 0.09771989512893105,
    "grossLoss": 0.03382604424665725,
    "pf": 2.888895148849334,
    "drawdown": 0.0662642767241341
   }
  },
  {
   "name": "ARB-USDT break tp2.00_sl1.00 fixed",
   "symbol": "ARB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.3185176711697929,
    "openPnl": -2.220446049250313e-16,
    "equity": 0.3185176711697927,
    "samples": 5,
    "wins": 4,
    "green": 29,
    "grossProfit": 0.3535039331188312,
    "grossLoss": 0.03498626194903829,
    "pf": 10.104078384645732,
    "drawdown": 0.09576816789627553
   },
   "replay": {
    "net": -0.0457680487009937,
    "openPnl": 6.938893903907228e-18,
    "equity": -0.04576804870099369,
    "samples": 2,
    "wins": 1,
    "green": 14,
    "grossProfit": 0.03741580498697712,
    "grossLoss": 0.08318385368797082,
    "pf": 0.4497964848722536,
    "drawdown": 0.0950216752314691
   }
  },
  {
   "name": "SUI-USDT break tp2.00_sl0.75 fixed",
   "symbol": "SUI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.2532000903176183,
    "openPnl": 0,
    "equity": 0.2532000903176183,
    "samples": 4,
    "wins": 3,
    "green": 28,
    "grossProfit": 0.34920009031761845,
    "grossLoss": 0.09600000000000013,
    "pf": 3.6375009408085206,
    "drawdown": 0.16420854319679606
   },
   "replay": {
    "net": -0.00806838192480644,
    "openPnl": 1.3877787807814457e-17,
    "equity": -0.008068381924806425,
    "samples": 4,
    "wins": 2,
    "green": 21,
    "grossProfit": 0.14447139396957853,
    "grossLoss": 0.15253977589438497,
    "pf": 0.9471063735507728,
    "drawdown": 0.15253977589438494
   }
  },
  {
   "name": "BCH-USDT break tp1.80_sl1.25 fixed",
   "symbol": "BCH-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.2029851876141802,
    "openPnl": 0,
    "equity": 0.2029851876141802,
    "samples": 5,
    "wins": 4,
    "green": 25,
    "grossProfit": 0.2803771534408274,
    "grossLoss": 0.07739196582664723,
    "pf": 3.6228198941070096,
    "drawdown": 0.12467772410488101
   },
   "replay": {
    "net": -0.14769144700892115,
    "openPnl": 0,
    "equity": -0.14769144700892115,
    "samples": 4,
    "wins": 2,
    "green": 16,
    "grossProfit": 0.0032626207672636705,
    "grossLoss": 0.1509540677761848,
    "pf": 0.021613334541610785,
    "drawdown": 0.16432406682056971
   }
  },
  {
   "name": "LTC-USDT break tp1.80_sl1.00 fixed",
   "symbol": "LTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.5146736382242078,
    "openPnl": 0,
    "equity": 0.5146736382242078,
    "samples": 6,
    "wins": 6,
    "green": 25,
    "grossProfit": 0.5146736382242078,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.08350099893687762
   },
   "replay": {
    "net": -0.002625615468062982,
    "openPnl": 3.469446951953614e-18,
    "equity": -0.0026256154680629785,
    "samples": 3,
    "wins": 2,
    "green": 15,
    "grossProfit": 0.07280295596050845,
    "grossLoss": 0.07542857142857143,
    "pf": 0.9651907040218923,
    "drawdown": 0.10615042123965152
   }
  },
  {
   "name": "ADA-USDT break tp1.60_sl1.25 fixed",
   "symbol": "ADA-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.08586802542008132,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.08586802542008129,
    "samples": 6,
    "wins": 4,
    "green": 27,
    "grossProfit": 0.27786802542008143,
    "grossLoss": 0.19200000000000017,
    "pf": 1.4472292990629227,
    "drawdown": 0.14602631653197284
   },
   "replay": {
    "net": -0.07122895632056565,
    "openPnl": 0,
    "equity": -0.07122895632056565,
    "samples": 3,
    "wins": 1,
    "green": 17,
    "grossProfit": 0.014375895182972668,
    "grossLoss": 0.08560485150353832,
    "pf": 0.16793318288016032,
    "drawdown": 0.11149959270094749
   }
  },
  {
   "name": "HBAR-USDT break tp2.00_sl0.50 fixed",
   "symbol": "HBAR-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.14997921814719434,
    "openPnl": 0,
    "equity": 0.14997921814719434,
    "samples": 4,
    "wins": 2,
    "green": 20,
    "grossProfit": 0.34197921814719456,
    "grossLoss": 0.19200000000000023,
    "pf": 1.781141761183303,
    "drawdown": 0.14032848884533658
   },
   "replay": {
    "net": -0.04365503101703936,
    "openPnl": 0,
    "equity": -0.04365503101703936,
    "samples": 3,
    "wins": 1,
    "green": 16,
    "grossProfit": 0.052314200177162054,
    "grossLoss": 0.09596923119420142,
    "pf": 0.5451142988871098,
    "drawdown": 0.19075380207400772
   }
  },
  {
   "name": "DOT-USDT break tp1.60_sl1.50 fixed",
   "symbol": "DOT-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.1990354089241852,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.19903540892418523,
    "samples": 5,
    "wins": 4,
    "green": 26,
    "grossProfit": 0.2319802036611451,
    "grossLoss": 0.032944794736959916,
    "pf": 7.041482744492334,
    "drawdown": 0.0755922001612116
   },
   "replay": {
    "net": -0.054487322215535976,
    "openPnl": -2.0816681711721685e-17,
    "equity": -0.054487322215535997,
    "samples": 3,
    "wins": 2,
    "green": 15,
    "grossProfit": 0.026090364876042715,
    "grossLoss": 0.0805776870915787,
    "pf": 0.3237914343010406,
    "drawdown": 0.09681794069010792
   }
  },
  {
   "name": "NEAR-USDT break tp1.60_sl0.75 fixed",
   "symbol": "NEAR-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1060660171779821,
   "pre": {
    "net": 0.7217272306407191,
    "openPnl": -1.1102230246251565e-16,
    "equity": 0.721727230640719,
    "samples": 8,
    "wins": 7,
    "green": 26,
    "grossProfit": 0.8177272306407192,
    "grossLoss": 0.09600000000000013,
    "pf": 8.517991985840814,
    "drawdown": 0.17935110048399738
   },
   "replay": {
    "net": 0.008750205349348783,
    "openPnl": 0,
    "equity": 0.008750205349348783,
    "samples": 2,
    "wins": 1,
    "green": 3,
    "grossProfit": 0.08214997276106978,
    "grossLoss": 0.073399767411721,
    "pf": 1.1192129846987975,
    "drawdown": 0.073399767411721
   }
  },
  {
   "name": "AAVE-USDT break tp2.00_sl1.00 fixed",
   "symbol": "AAVE-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.25815941395423025,
    "openPnl": 0,
    "equity": 0.25815941395423025,
    "samples": 5,
    "wins": 4,
    "green": 24,
    "grossProfit": 0.35415941395423034,
    "grossLoss": 0.0960000000000001,
    "pf": 3.689160562023229,
    "drawdown": 0.11290216661763808
   },
   "replay": {
    "net": -0.2564816771725251,
    "openPnl": 5.551115123125783e-17,
    "equity": -0.25648167717252507,
    "samples": 4,
    "wins": 0,
    "green": 8,
    "grossProfit": 0,
    "grossLoss": 0.2564816771725251,
    "pf": 0,
    "drawdown": 0.25648167717252507
   }
  },
  {
   "name": "UNI-USDT break tp2.00_sl1.00 fixed",
   "symbol": "UNI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.26127680247351304,
    "openPnl": 1.6653345369377348e-16,
    "equity": 0.2612768024735132,
    "samples": 5,
    "wins": 4,
    "green": 26,
    "grossProfit": 0.3572768024735131,
    "grossLoss": 0.09600000000000011,
    "pf": 3.7216333590990907,
    "drawdown": 0.11938589130234128
   },
   "replay": {
    "net": -0.006305668087120469,
    "openPnl": -3.469446951953614e-18,
    "equity": -0.006305668087120473,
    "samples": 2,
    "wins": 0,
    "green": 15,
    "grossProfit": 0,
    "grossLoss": 0.006305668087120469,
    "pf": 0,
    "drawdown": 0.04444219768759186
   }
  },
  {
   "name": "ATOM-USDT break tp1.80_sl1.25 fixed",
   "symbol": "ATOM-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.2667635108324445,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.26676351083244454,
    "samples": 5,
    "wins": 4,
    "green": 26,
    "grossProfit": 0.278069693767548,
    "grossLoss": 0.011306182935103468,
    "pf": 24.594480326706584,
    "drawdown": 0.07853431326250529
   },
   "replay": {
    "net": -0.026777766011808743,
    "openPnl": 1.3877787807814457e-17,
    "equity": -0.02677776601180873,
    "samples": 2,
    "wins": 1,
    "green": 18,
    "grossProfit": 0.05221239846857148,
    "grossLoss": 0.07899016448038022,
    "pf": 0.6609987308171782,
    "drawdown": 0.11697118132224227
   }
  },
  {
   "name": "FIL-USDT rangeFade tp1.80_sl0.75 breakeven",
   "symbol": "FIL-USDT",
   "indication": "rangeFade",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.19331918874757897,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.19331918874757903,
    "samples": 5,
    "wins": 2,
    "green": 21,
    "grossProfit": 0.23533340212948156,
    "grossLoss": 0.04201421338190258,
    "pf": 5.601280690187818,
    "drawdown": 0.1270618087210405
   },
   "replay": {
    "net": -0.1599344833805408,
    "openPnl": 2.7755575615628914e-17,
    "equity": -0.15993448338054078,
    "samples": 3,
    "wins": 0,
    "green": 12,
    "grossProfit": 0,
    "grossLoss": 0.1599344833805408,
    "pf": 0,
    "drawdown": 0.19456824378146714
   }
  }
 ],
 "prePf": 0.6379159995816803,
 "samplesPre": 70604,
 "samplesLive": 59,
 "bookNetPre": 5.357696478825786,
 "bookNetLive": -1.0065023329834366,
 "unavailable": [],
 "coverage": [
  {
   "indication": "break",
   "range": "short",
   "configs": 2876,
   "excluded": 4,
   "withCloses": 2876,
   "reachedSamples": 2876,
   "passed": 694,
   "bestPf": 10.40126256673587,
   "selected": 0,
   "signalsPre": 170,
   "signalsReplay": 149
  },
  {
   "indication": "ema",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 58,
   "passed": 4,
   "bestPf": 1.8156872026998339,
   "selected": 0,
   "signalsPre": 45,
   "signalsReplay": 122
  },
  {
   "indication": "break",
   "range": "wide",
   "configs": 2097,
   "excluded": 3,
   "withCloses": 2097,
   "reachedSamples": 2037,
   "passed": 849,
   "bestPf": 48.606131644528936,
   "selected": 19,
   "signalsPre": 170,
   "signalsReplay": 149
  },
  {
   "indication": "ema",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 15,
   "passed": 6,
   "bestPf": 1.4050396916188983,
   "selected": 0,
   "signalsPre": 45,
   "signalsReplay": 122
  },
  {
   "indication": "rangeFade",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 2736,
   "passed": 336,
   "bestPf": 4,
   "selected": 0,
   "signalsPre": 109,
   "signalsReplay": 50
  },
  {
   "indication": "rangeFade",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 1798,
   "passed": 103,
   "bestPf": 17.06151597197749,
   "selected": 1,
   "signalsPre": 109,
   "signalsReplay": 50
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
| 2026-11-21 12:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-11-21 13:00 | 2 | 2 | 0 | 0.1259 | 0.1687 | 0.2946 | 4.000 | 0.1259 |
| 2026-11-21 14:00 | 0 | 0 | 0 | 0.0000 | -0.1009 | -0.1009 | 1.000 | 0.1259 |
| 2026-11-21 15:00 | 0 | 0 | 0 | 0.0000 | -0.2180 | -0.2180 | 1.000 | 0.1259 |
| 2026-11-21 16:00 | 0 | 0 | 0 | 0.0000 | 0.0167 | 0.0167 | 1.000 | 0.1259 |
| 2026-11-21 17:00 | 1 | 0 | 1 | -0.0734 | 0.0890 | 0.0156 | 0.000 | 0.0525 |
| 2026-11-21 18:00 | 0 | 0 | 0 | 0.0000 | 0.0545 | 0.0545 | 1.000 | 0.0525 |
| 2026-11-21 19:00 | 1 | 0 | 1 | -0.0790 | 0.0648 | -0.0142 | 0.000 | -0.0265 |
| 2026-11-21 20:00 | 0 | 0 | 0 | 0.0000 | -0.0322 | -0.0322 | 1.000 | -0.0265 |
| 2026-11-21 21:00 | 0 | 0 | 0 | 0.0000 | -0.0071 | -0.0071 | 1.000 | -0.0265 |
| 2026-11-21 22:00 | 0 | 0 | 0 | 0.0000 | -0.1628 | -0.1628 | 1.000 | -0.0265 |
| 2026-11-21 23:00 | 0 | 0 | 0 | 0.0000 | 0.1121 | 0.1121 | 1.000 | -0.0265 |
| 2026-11-22 00:00 | 0 | 0 | 0 | 0.0000 | -0.0467 | -0.0467 | 1.000 | -0.0265 |
| 2026-11-22 01:00 | 0 | 0 | 0 | 0.0000 | 0.0121 | 0.0121 | 1.000 | -0.0265 |
| 2026-11-22 02:00 | 0 | 0 | 0 | 0.0000 | -0.3172 | -0.3172 | 1.000 | -0.0265 |
| 2026-11-22 03:00 | 1 | 0 | 1 | -0.0787 | -0.0459 | -0.1246 | 0.000 | -0.1052 |
| 2026-11-22 04:00 | 0 | 0 | 0 | 0.0000 | -0.0143 | -0.0143 | 1.000 | -0.1052 |
| 2026-11-22 05:00 | 1 | 0 | 1 | -0.0835 | -0.0890 | -0.1726 | 0.000 | -0.1888 |
| 2026-11-22 06:00 | 0 | 0 | 0 | 0.0000 | 0.0103 | 0.0103 | 1.000 | -0.1888 |
| 2026-11-22 07:00 | 1 | 0 | 1 | -0.0790 | 0.0624 | -0.0166 | 0.000 | -0.2677 |
| 2026-11-22 08:00 | 2 | 0 | 2 | -0.1371 | 0.3409 | 0.2037 | 0.000 | -0.4049 |
| 2026-11-22 09:00 | 1 | 1 | 0 | 0.0899 | 0.2944 | 0.3843 | 4.000 | -0.3150 |
| 2026-11-22 10:00 | 0 | 0 | 0 | 0.0000 | -0.0371 | -0.0371 | 1.000 | -0.3150 |
| 2026-11-22 11:00 | 2 | 0 | 2 | -0.1533 | 0.0635 | -0.0899 | 0.000 | -0.4683 |
| 2026-11-22 12:00 | 4 | 4 | 0 | 0.2161 | -0.2114 | 0.0047 | 4.000 | -0.2522 |
| 2026-11-22 13:00 | 11 | 6 | 5 | -0.0333 | -0.0349 | -0.0682 | 0.735 | -0.2855 |
| 2026-11-22 14:00 | 0 | 0 | 0 | 0.0000 | -0.0072 | -0.0072 | 1.000 | -0.2855 |
| 2026-11-22 15:00 | 0 | 0 | 0 | 0.0000 | -0.0048 | -0.0048 | 1.000 | -0.2855 |
| 2026-11-22 16:00 | 0 | 0 | 0 | 0.0000 | 0.0452 | 0.0452 | 1.000 | -0.2855 |
| 2026-11-22 17:00 | 0 | 0 | 0 | 0.0000 | -0.0864 | -0.0864 | 1.000 | -0.2855 |
| 2026-11-22 18:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.2855 |
| 2026-11-22 19:00 | 0 | 0 | 0 | 0.0000 | -0.0245 | -0.0245 | 1.000 | -0.2855 |
| 2026-11-22 20:00 | 0 | 0 | 0 | 0.0000 | 0.0219 | 0.0219 | 1.000 | -0.2855 |
| 2026-11-22 21:00 | 0 | 0 | 0 | 0.0000 | 0.0171 | 0.0171 | 1.000 | -0.2855 |
| 2026-11-22 22:00 | 0 | 0 | 0 | 0.0000 | -0.0305 | -0.0305 | 1.000 | -0.2855 |
| 2026-11-22 23:00 | 0 | 0 | 0 | 0.0000 | 0.0555 | 0.0555 | 1.000 | -0.2855 |
| 2026-11-23 00:00 | 0 | 0 | 0 | 0.0000 | -0.0672 | -0.0672 | 1.000 | -0.2855 |
| 2026-11-23 01:00 | 1 | 0 | 1 | -0.0766 | -0.0624 | -0.1390 | 0.000 | -0.3622 |
| 2026-11-23 02:00 | 2 | 0 | 2 | -0.1242 | 0.1408 | 0.0166 | 0.000 | -0.4863 |
| 2026-11-23 03:00 | 7 | 1 | 6 | -0.3585 | -0.1007 | -0.4592 | 0.132 | -0.8449 |
| 2026-11-23 04:00 | 0 | 0 | 0 | 0.0000 | -0.1115 | -0.1115 | 1.000 | -0.8449 |
| 2026-11-23 05:00 | 5 | 0 | 5 | -0.4072 | 0.4925 | 0.0853 | 0.000 | -1.2521 |
| 2026-11-23 06:00 | 0 | 0 | 0 | 0.0000 | -0.1453 | -0.1453 | 1.000 | -1.2521 |
| 2026-11-23 07:00 | 1 | 1 | 0 | 0.0389 | 0.0189 | 0.0578 | 4.000 | -1.2132 |
| 2026-11-23 08:00 | 0 | 0 | 0 | 0.0000 | 0.0462 | 0.0462 | 1.000 | -1.2132 |
| 2026-11-23 09:00 | 3 | 3 | 0 | 0.0770 | -0.1365 | -0.0595 | 4.000 | -1.1362 |
| 2026-11-23 10:00 | 0 | 0 | 0 | 0.0000 | -0.0323 | -0.0323 | 1.000 | -1.1362 |
| 2026-11-23 11:00 | 13 | 7 | 6 | 0.1297 | -0.0004 | 0.1293 | 2.829 | -1.0065 |
