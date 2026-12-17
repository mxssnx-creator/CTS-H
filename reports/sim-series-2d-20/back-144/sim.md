# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-11-27T12:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 96 (wins 58)
- Net (closed, after cost): 1.0776 USDT
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 3.3773 / 2.2997
- PF: 1.469
- Equity at end (net + open marks): 1.0776 USDT, open marks 0.0000
- Drawdown: 0.7459 USDT
- Hourly green share: 25 of the active hours

## Selection diagnostics

```json
{
 "ready": true,
 "symbols": 20,
 "evaluatedConfigs": 14933,
 "disabledConfigs": 7,
 "rejectedPf": 12735,
 "selected": [
  {
   "name": "ETH-USDT break tp1.40_sl1.50 fixed",
   "symbol": "ETH-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.16910169844405992,
    "openPnl": 0,
    "equity": 0.16910169844405992,
    "samples": 4,
    "wins": 4,
    "green": 19,
    "grossProfit": 0.16910169844405992,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.0455376619104725
   },
   "replay": {
    "net": -0.03447553662716239,
    "openPnl": 0,
    "equity": -0.03447553662716239,
    "samples": 4,
    "wins": 2,
    "green": 10,
    "grossProfit": 0.0832997953038905,
    "grossLoss": 0.1177753319310529,
    "pf": 0.707277100714564,
    "drawdown": 0.06959737142901326
   }
  },
  {
   "name": "SOL-USDT break tp2.00_sl1.00 fixed",
   "symbol": "SOL-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.27258452244022613,
    "openPnl": 0,
    "equity": 0.27258452244022613,
    "samples": 4,
    "wins": 4,
    "green": 21,
    "grossProfit": 0.27258452244022613,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.050272797860654195
   },
   "replay": {
    "net": 0.13728971541174784,
    "openPnl": 0,
    "equity": 0.13728971541174784,
    "samples": 4,
    "wins": 3,
    "green": 13,
    "grossProfit": 0.21392286895026882,
    "grossLoss": 0.07663315353852099,
    "pf": 2.791518540898056,
    "drawdown": 0.07663315353852099
   }
  },
  {
   "name": "XRP-USDT break tp1.20_sl1.25 fixed",
   "symbol": "XRP-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.22050422486013246,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.22050422486013252,
    "samples": 4,
    "wins": 4,
    "green": 17,
    "grossProfit": 0.22050422486013246,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.07785754928126573
   },
   "replay": {
    "net": 0.007125719050066745,
    "openPnl": 0,
    "equity": 0.007125719050066745,
    "samples": 7,
    "wins": 4,
    "green": 20,
    "grossProfit": 0.1892394985202232,
    "grossLoss": 0.1821137794701565,
    "pf": 1.0391278412363871,
    "drawdown": 0.09453710827669079
   }
  },
  {
   "name": "DOGE-USDT break tp1.40_sl1.00 fixed",
   "symbol": "DOGE-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.22010206209877786,
    "openPnl": 0,
    "equity": 0.22010206209877786,
    "samples": 5,
    "wins": 4,
    "green": 19,
    "grossProfit": 0.31610206209877767,
    "grossLoss": 0.09599999999999981,
    "pf": 3.2927298135289407,
    "drawdown": 0.16275702224961291
   },
   "replay": {
    "net": 0.18464579767871678,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.18464579767871675,
    "samples": 6,
    "wins": 5,
    "green": 25,
    "grossProfit": 0.2624577027988738,
    "grossLoss": 0.07781190512015707,
    "pf": 3.372976183960371,
    "drawdown": 0.07781190512015707
   }
  },
  {
   "name": "AVAX-USDT break tp1.20_sl1.25 fixed",
   "symbol": "AVAX-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.2513930317712459,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.25139303177124595,
    "samples": 4,
    "wins": 4,
    "green": 22,
    "grossProfit": 0.2513930317712459,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.06499833855020849
   },
   "replay": {
    "net": 0.11126980806057604,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.11126980806057601,
    "samples": 6,
    "wins": 5,
    "green": 19,
    "grossProfit": 0.20237816464412078,
    "grossLoss": 0.09110835658354474,
    "pf": 2.221290913732415,
    "drawdown": 0.11019480296937682
   }
  },
  {
   "name": "LINK-USDT rangeFade tp1.20_sl0.75 breakeven",
   "symbol": "LINK-USDT",
   "indication": "rangeFade",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.21265548082640318,
    "openPnl": 0,
    "equity": 0.21265548082640318,
    "samples": 4,
    "wins": 2,
    "green": 7,
    "grossProfit": 0.21265548082640318,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.0725223964391676
   },
   "replay": {
    "net": -0.15116873116619517,
    "openPnl": -5.551115123125783e-17,
    "equity": -0.15116873116619522,
    "samples": 6,
    "wins": 2,
    "green": 5,
    "grossProfit": 0.12938512093344523,
    "grossLoss": 0.2805538520996404,
    "pf": 0.46117748861809715,
    "drawdown": 0.19503437598130943
   }
  },
  {
   "name": "BNB-USDT break tp1.20_sl1.25 fixed",
   "symbol": "BNB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.18375279179894705,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.18375279179894707,
    "samples": 4,
    "wins": 3,
    "green": 20,
    "grossProfit": 0.18840622756203051,
    "grossLoss": 0.004653435763083457,
    "pf": 40.48755310145055,
    "drawdown": 0.0687100066863037
   },
   "replay": {
    "net": 0.18144214607179796,
    "openPnl": 0,
    "equity": 0.18144214607179796,
    "samples": 6,
    "wins": 5,
    "green": 16,
    "grossProfit": 0.22923681582051855,
    "grossLoss": 0.047794669748720604,
    "pf": 4.796284125943875,
    "drawdown": 0.06089511202777101
   }
  },
  {
   "name": "ARB-USDT ema tp2.00_sl0.75 breakeven",
   "symbol": "ARB-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.23439702683491048,
    "openPnl": 0,
    "equity": 0.23439702683491048,
    "samples": 4,
    "wins": 2,
    "green": 17,
    "grossProfit": 0.23439702683491048,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.12234397563038188
   },
   "replay": {
    "net": 0.0020630496847909435,
    "openPnl": 2.0816681711721685e-17,
    "equity": 0.0020630496847909643,
    "samples": 4,
    "wins": 1,
    "green": 9,
    "grossProfit": 0.08786467129623443,
    "grossLoss": 0.08580162161144349,
    "pf": 1.0240444136840858,
    "drawdown": 0.12139474581056414
   }
  },
  {
   "name": "SUI-USDT break tp1.80_sl0.75 fixed",
   "symbol": "SUI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.2504993026349578,
    "openPnl": 0,
    "equity": 0.2504993026349578,
    "samples": 4,
    "wins": 3,
    "green": 22,
    "grossProfit": 0.346499302634958,
    "grossLoss": 0.09600000000000022,
    "pf": 3.609367735780804,
    "drawdown": 0.16225960707976708
   },
   "replay": {
    "net": -0.02230006203531322,
    "openPnl": 2.7755575615628914e-17,
    "equity": -0.022300062035313192,
    "samples": 6,
    "wins": 3,
    "green": 19,
    "grossProfit": 0.22276261661544944,
    "grossLoss": 0.24506267865076264,
    "pf": 0.909002618603166,
    "drawdown": 0.18640267936272925
   }
  },
  {
   "name": "BCH-USDT ema tp1.60_sl0.75 fixed",
   "symbol": "BCH-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.09690038797758935,
    "openPnl": 0,
    "equity": 0.09690038797758935,
    "samples": 5,
    "wins": 3,
    "green": 15,
    "grossProfit": 0.2889003879775893,
    "grossLoss": 0.19199999999999995,
    "pf": 1.5046895207166116,
    "drawdown": 0.14675681023801582
   },
   "replay": {
    "net": 0.07900375313900634,
    "openPnl": 0,
    "equity": 0.07900375313900634,
    "samples": 1,
    "wins": 1,
    "green": 1,
    "grossProfit": 0.07900375313900634,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0
   }
  },
  {
   "name": "LTC-USDT break tp1.80_sl0.50 fixed",
   "symbol": "LTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.03706266901681096,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.037062669016810976,
    "samples": 4,
    "wins": 2,
    "green": 14,
    "grossProfit": 0.22906266901681124,
    "grossLoss": 0.19200000000000028,
    "pf": 1.1930347344625567,
    "drawdown": 0.22703765819989793
   },
   "replay": {
    "net": 0.2659338928875679,
    "openPnl": -1.6653345369377348e-16,
    "equity": 0.26593389288756775,
    "samples": 6,
    "wins": 4,
    "green": 13,
    "grossProfit": 0.41816246431613935,
    "grossLoss": 0.15222857142857144,
    "pf": 2.7469381101848493,
    "drawdown": 0.10701559591312565
   }
  },
  {
   "name": "ADA-USDT break tp1.60_sl1.25 breakeven",
   "symbol": "ADA-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.20671602597288619,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.20671602597288624,
    "samples": 4,
    "wins": 3,
    "green": 22,
    "grossProfit": 0.20671602597288619,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.061679935466223086
   },
   "replay": {
    "net": -0.01454571712106062,
    "openPnl": 0,
    "equity": -0.01454571712106062,
    "samples": 5,
    "wins": 2,
    "green": 10,
    "grossProfit": 0.0548159333228968,
    "grossLoss": 0.06936165044395742,
    "pf": 0.7902916521167094,
    "drawdown": 0.06162115498755334
   }
  },
  {
   "name": "HBAR-USDT break tp1.80_sl0.75 fixed",
   "symbol": "HBAR-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.2582220642415756,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.2582220642415757,
    "samples": 5,
    "wins": 4,
    "green": 22,
    "grossProfit": 0.3542220642415759,
    "grossLoss": 0.09600000000000022,
    "pf": 3.6898131691830733,
    "drawdown": 0.1907132028976472
   },
   "replay": {
    "net": 0.03320224094420101,
    "openPnl": 0,
    "equity": 0.03320224094420101,
    "samples": 7,
    "wins": 4,
    "green": 18,
    "grossProfit": 0.27330628600458057,
    "grossLoss": 0.24010404506037958,
    "pf": 1.1382827221251168,
    "drawdown": 0.17802183107710595
   }
  },
  {
   "name": "DOT-USDT break tp1.80_sl1.50 fixed",
   "symbol": "DOT-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.06741304244996671,
    "openPnl": 0,
    "equity": 0.06741304244996671,
    "samples": 4,
    "wins": 3,
    "green": 25,
    "grossProfit": 0.16341304244996652,
    "grossLoss": 0.09599999999999981,
    "pf": 1.7022191921871546,
    "drawdown": 0.16497695759392378
   },
   "replay": {
    "net": 0.1290368221057471,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.12903682210574707,
    "samples": 4,
    "wins": 3,
    "green": 15,
    "grossProfit": 0.1299055771552229,
    "grossLoss": 0.0008687550494758185,
    "pf": 149.53073047875134,
    "drawdown": 0.04757888520642342
   }
  },
  {
   "name": "NEAR-USDT break tp1.80_sl1.25 fixed",
   "symbol": "NEAR-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.09046172057004552,
    "openPnl": -1.3877787807814457e-17,
    "equity": 0.0904617205700455,
    "samples": 4,
    "wins": 3,
    "green": 24,
    "grossProfit": 0.18646172057004556,
    "grossLoss": 0.09600000000000004,
    "pf": 1.9423095892713071,
    "drawdown": 0.16760319501043247
   },
   "replay": {
    "net": 0.14473314726557315,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.14473314726557313,
    "samples": 4,
    "wins": 3,
    "green": 23,
    "grossProfit": 0.14563755027868663,
    "grossLoss": 0.0009044030131134832,
    "pf": 161.03169512595625,
    "drawdown": 0.030696447039333524
   }
  },
  {
   "name": "AAVE-USDT break tp1.40_sl1.25 fixed",
   "symbol": "AAVE-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.22701172347398518,
    "openPnl": 8.326672684688674e-17,
    "equity": 0.22701172347398527,
    "samples": 4,
    "wins": 4,
    "green": 21,
    "grossProfit": 0.22701172347398518,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.05555622719171752
   },
   "replay": {
    "net": -0.004800002652445116,
    "openPnl": -1.0408340855860843e-17,
    "equity": -0.004800002652445127,
    "samples": 5,
    "wins": 3,
    "green": 12,
    "grossProfit": 0.15029527750129335,
    "grossLoss": 0.15509528015373847,
    "pf": 0.9690512654692837,
    "drawdown": 0.09386935754019493
   }
  },
  {
   "name": "UNI-USDT break tp1.20_sl1.50 fixed",
   "symbol": "UNI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.17155652977215208,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.17155652977215205,
    "samples": 6,
    "wins": 5,
    "green": 21,
    "grossProfit": 0.26755652977215194,
    "grossLoss": 0.09599999999999989,
    "pf": 2.787047185126586,
    "drawdown": 0.17303401114945618
   },
   "replay": {
    "net": 0.1530668693361868,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.15306686933618682,
    "samples": 6,
    "wins": 5,
    "green": 15,
    "grossProfit": 0.24402945142519838,
    "grossLoss": 0.0909625820890116,
    "pf": 2.682745430273768,
    "drawdown": 0.09943166426655116
   }
  },
  {
   "name": "ATOM-USDT break tp2.00_sl0.50 fixed",
   "symbol": "ATOM-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.41831389918031653,
    "openPnl": -1.1102230246251565e-16,
    "equity": 0.4183138991803164,
    "samples": 4,
    "wins": 3,
    "green": 21,
    "grossProfit": 0.5143138991803162,
    "grossLoss": 0.09599999999999972,
    "pf": 5.357436449794976,
    "drawdown": 0.15478917031441142
   },
   "replay": {
    "net": -0.08968967297624682,
    "openPnl": 5.551115123125783e-17,
    "equity": -0.08968967297624676,
    "samples": 6,
    "wins": 2,
    "green": 11,
    "grossProfit": 0.20403409708161468,
    "grossLoss": 0.2937237700578615,
    "pf": 0.694646187611651,
    "drawdown": 0.15761297387903803
   }
  },
  {
   "name": "FIL-USDT break tp2.00_sl1.25 fixed",
   "symbol": "FIL-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.06091751509897068,
    "openPnl": 0,
    "equity": 0.06091751509897068,
    "samples": 4,
    "wins": 3,
    "green": 20,
    "grossProfit": 0.15691751509897062,
    "grossLoss": 0.09599999999999993,
    "pf": 1.6345574489476118,
    "drawdown": 0.17456827103252315
   },
   "replay": {
    "net": -0.03421168424468138,
    "openPnl": 0,
    "equity": -0.03421168424468138,
    "samples": 3,
    "wins": 1,
    "green": 16,
    "grossProfit": 0.05757652853655976,
    "grossLoss": 0.09178821278124114,
    "pf": 0.6272758428555735,
    "drawdown": 0.0711399227126096
   }
  }
 ],
 "prePf": 0.6182229787749345,
 "samplesPre": 61883,
 "samplesLive": 96,
 "bookNetPre": 3.6495657194639595,
 "bookNetLive": 1.077621554812874,
 "unavailable": [],
 "coverage": [
  {
   "indication": "break",
   "range": "short",
   "configs": 2876,
   "excluded": 4,
   "withCloses": 2876,
   "reachedSamples": 2872,
   "passed": 225,
   "bestPf": 23.32640119841707,
   "selected": 0,
   "signalsPre": 140,
   "signalsReplay": 151
  },
  {
   "indication": "ema",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 1705,
   "passed": 801,
   "bestPf": 4.0691736822526785,
   "selected": 0,
   "signalsPre": 100,
   "signalsReplay": 76
  },
  {
   "indication": "break",
   "range": "wide",
   "configs": 2097,
   "excluded": 3,
   "withCloses": 2097,
   "reachedSamples": 1776,
   "passed": 577,
   "bestPf": 40.48755310145055,
   "selected": 16,
   "signalsPre": 140,
   "signalsReplay": 151
  },
  {
   "indication": "ema",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 697,
   "passed": 234,
   "bestPf": 15.146093660137431,
   "selected": 2,
   "signalsPre": 100,
   "signalsReplay": 76
  },
  {
   "indication": "rangeFade",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 720,
   "passed": 293,
   "bestPf": 6.31598954337338,
   "selected": 0,
   "signalsPre": 63,
   "signalsReplay": 74
  },
  {
   "indication": "rangeFade",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 373,
   "passed": 68,
   "bestPf": 4.165273205807075,
   "selected": 1,
   "signalsPre": 63,
   "signalsReplay": 74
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
| 2026-11-25 12:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-11-25 13:00 | 0 | 0 | 0 | 0.0000 | 0.0433 | 0.0433 | 1.000 | 0.0000 |
| 2026-11-25 14:00 | 7 | 5 | 2 | 0.0839 | -0.3428 | -0.2588 | 1.577 | 0.0839 |
| 2026-11-25 15:00 | 7 | 0 | 7 | -0.4677 | 0.2505 | -0.2172 | 0.000 | -0.3837 |
| 2026-11-25 16:00 | 0 | 0 | 0 | 0.0000 | -0.0369 | -0.0369 | 1.000 | -0.3837 |
| 2026-11-25 17:00 | 5 | 2 | 3 | -0.0035 | 0.0859 | 0.0824 | 0.984 | -0.3872 |
| 2026-11-25 18:00 | 0 | 0 | 0 | 0.0000 | 0.1653 | 0.1653 | 1.000 | -0.3872 |
| 2026-11-25 19:00 | 7 | 7 | 0 | 0.4289 | 0.0491 | 0.4780 | 4.000 | 0.0417 |
| 2026-11-25 20:00 | 1 | 1 | 0 | 0.0543 | 0.1547 | 0.2090 | 4.000 | 0.0961 |
| 2026-11-25 21:00 | 1 | 1 | 0 | 0.0461 | -0.0800 | -0.0338 | 4.000 | 0.1422 |
| 2026-11-25 22:00 | 0 | 0 | 0 | 0.0000 | -0.0527 | -0.0527 | 1.000 | 0.1422 |
| 2026-11-25 23:00 | 1 | 1 | 0 | 0.1243 | 0.0219 | 0.1462 | 4.000 | 0.2665 |
| 2026-11-26 00:00 | 11 | 10 | 1 | 0.5669 | -0.1853 | 0.3816 | 8.553 | 0.8334 |
| 2026-11-26 01:00 | 1 | 0 | 0 | 0.0000 | 0.1974 | 0.1974 | 1.000 | 0.8334 |
| 2026-11-26 02:00 | 3 | 3 | 0 | 0.2291 | -0.1772 | 0.0519 | 4.000 | 1.0626 |
| 2026-11-26 03:00 | 0 | 0 | 0 | 0.0000 | -0.0202 | -0.0202 | 1.000 | 1.0626 |
| 2026-11-26 04:00 | 1 | 0 | 1 | -0.0514 | 0.0313 | -0.0201 | 0.000 | 1.0112 |
| 2026-11-26 05:00 | 0 | 0 | 0 | 0.0000 | 0.0024 | 0.0024 | 1.000 | 1.0112 |
| 2026-11-26 06:00 | 0 | 0 | 0 | 0.0000 | -0.1982 | -0.1982 | 1.000 | 1.0112 |
| 2026-11-26 07:00 | 0 | 0 | 0 | 0.0000 | 0.0684 | 0.0684 | 1.000 | 1.0112 |
| 2026-11-26 08:00 | 1 | 1 | 0 | 0.0941 | -0.0401 | 0.0540 | 4.000 | 1.1053 |
| 2026-11-26 09:00 | 1 | 0 | 1 | -0.0766 | -0.0170 | -0.0936 | 0.000 | 1.0287 |
| 2026-11-26 10:00 | 0 | 0 | 0 | 0.0000 | -0.0831 | -0.0831 | 1.000 | 1.0287 |
| 2026-11-26 11:00 | 0 | 0 | 0 | 0.0000 | 0.0781 | 0.0781 | 1.000 | 1.0287 |
| 2026-11-26 12:00 | 0 | 0 | 0 | 0.0000 | -0.0156 | -0.0156 | 1.000 | 1.0287 |
| 2026-11-26 13:00 | 0 | 0 | 0 | 0.0000 | -0.0076 | -0.0076 | 1.000 | 1.0287 |
| 2026-11-26 14:00 | 0 | 0 | 0 | 0.0000 | 0.0120 | 0.0120 | 1.000 | 1.0287 |
| 2026-11-26 15:00 | 9 | 5 | 4 | -0.0598 | 0.1184 | 0.0586 | 0.831 | 0.9689 |
| 2026-11-26 16:00 | 1 | 0 | 1 | -0.0088 | -0.0197 | -0.0285 | 0.000 | 0.9601 |
| 2026-11-26 17:00 | 0 | 0 | 0 | 0.0000 | 0.0020 | 0.0020 | 1.000 | 0.9601 |
| 2026-11-26 18:00 | 1 | 0 | 1 | -0.0731 | 0.0549 | -0.0182 | 0.000 | 0.8870 |
| 2026-11-26 19:00 | 1 | 1 | 0 | 0.0769 | -0.0817 | -0.0048 | 4.000 | 0.9638 |
| 2026-11-26 20:00 | 2 | 1 | 1 | -0.0482 | -0.0257 | -0.0739 | 0.442 | 0.9156 |
| 2026-11-26 21:00 | 2 | 0 | 2 | -0.1765 | 0.1248 | -0.0517 | 0.000 | 0.7391 |
| 2026-11-26 22:00 | 1 | 0 | 0 | 0.0000 | -0.3062 | -0.3062 | 1.000 | 0.7391 |
| 2026-11-26 23:00 | 3 | 0 | 3 | -0.2305 | 0.1305 | -0.0999 | 0.000 | 0.5086 |
| 2026-11-27 00:00 | 2 | 1 | 1 | -0.0319 | 0.0536 | 0.0217 | 0.220 | 0.4767 |
| 2026-11-27 01:00 | 0 | 0 | 0 | 0.0000 | -0.0089 | -0.0089 | 1.000 | 0.4767 |
| 2026-11-27 02:00 | 4 | 3 | 1 | 0.0961 | 0.0772 | 0.1733 | 2.248 | 0.5728 |
| 2026-11-27 03:00 | 0 | 0 | 0 | 0.0000 | 0.1054 | 0.1054 | 1.000 | 0.5728 |
| 2026-11-27 04:00 | 3 | 2 | 1 | 0.1465 | -0.0037 | 0.1428 | 7.310 | 0.7193 |
| 2026-11-27 05:00 | 4 | 4 | 0 | 0.1929 | 0.0696 | 0.2625 | 4.000 | 0.9122 |
| 2026-11-27 06:00 | 0 | 0 | 0 | 0.0000 | -0.2759 | -0.2759 | 1.000 | 0.9122 |
| 2026-11-27 07:00 | 2 | 2 | 0 | 0.0837 | 0.0168 | 0.1006 | 4.000 | 0.9959 |
| 2026-11-27 08:00 | 1 | 1 | 0 | 0.0690 | -0.0248 | 0.0442 | 4.000 | 1.0649 |
| 2026-11-27 09:00 | 2 | 2 | 0 | 0.1033 | -0.0441 | 0.0592 | 4.000 | 1.1683 |
| 2026-11-27 10:00 | 1 | 1 | 0 | 0.0638 | 0.1001 | 0.1639 | 4.000 | 1.2321 |
| 2026-11-27 11:00 | 10 | 4 | 6 | -0.1545 | 0.0337 | -0.1208 | 0.226 | 1.0776 |
