# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-11-30T11:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 37 (wins 20)
- Net (closed, after cost): -0.2021 USDT
- Audit: 37 legs, pnl sum -0.2021 USDT vs net -0.2021 USDT, match
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 0.6152 / 0.8174
- PF: 0.753
- Equity at end (net + open marks): -0.2021 USDT, open marks -0.0000
- Drawdown: 0.3096 USDT
- Hourly green share: 18 of the active hours

## Selection diagnostics

```json
{
 "ready": true,
 "symbols": 20,
 "evaluatedConfigs": 14933,
 "disabledConfigs": 7,
 "rejectedPf": 14645,
 "selected": [
  {
   "name": "LINK-USDT break tp0.80_sl0.50 fixed",
   "symbol": "LINK-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.10805001209878709,
    "openPnl": 0,
    "equity": 0.10805001209878709,
    "samples": 7,
    "wins": 4,
    "green": 6,
    "grossProfit": 0.3039566104316832,
    "grossLoss": 0.1959065983328961,
    "pf": 1.5515384015559401,
    "drawdown": 0.13476878079083188
   },
   "replay": {
    "net": -0.028671334702851964,
    "openPnl": 0,
    "equity": -0.028671334702851964,
    "samples": 7,
    "wins": 3,
    "green": 3,
    "grossProfit": 0.13839905821937548,
    "grossLoss": 0.16707039292222742,
    "pf": 0.8283876981351288,
    "drawdown": 0.09264298969383508
   }
  },
  {
   "name": "ARB-USDT break tp1.40_sl1.25 breakeven",
   "symbol": "ARB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.27090555725419607,
    "openPnl": 0,
    "equity": 0.27090555725419607,
    "samples": 6,
    "wins": 4,
    "green": 19,
    "grossProfit": 0.27090555725419607,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.08006788373939144
   },
   "replay": {
    "net": -0.11343025732715933,
    "openPnl": 0,
    "equity": -0.11343025732715933,
    "samples": 5,
    "wins": 0,
    "green": 7,
    "grossProfit": 0,
    "grossLoss": 0.11343025732715933,
    "pf": 0,
    "drawdown": 0.14640588537964
   }
  },
  {
   "name": "BCH-USDT break tp0.52_sl2.00 fixed",
   "symbol": "BCH-USDT",
   "indication": "break",
   "range": "short",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.22882957096257012,
    "openPnl": 0,
    "equity": 0.22882957096257012,
    "samples": 7,
    "wins": 7,
    "green": 11,
    "grossProfit": 0.22882957096257012,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.06723311820218728
   },
   "replay": {
    "net": -0.011265270343554637,
    "openPnl": 0,
    "equity": -0.011265270343554637,
    "samples": 12,
    "wins": 9,
    "green": 11,
    "grossProfit": 0.22276128079854346,
    "grossLoss": 0.23402655114209805,
    "pf": 0.9518632809457827,
    "drawdown": 0.08156937649060321
   }
  },
  {
   "name": "NEAR-USDT rangeFade tp0.80_sl0.75 fixed",
   "symbol": "NEAR-USDT",
   "indication": "rangeFade",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.421486112768573,
    "openPnl": -5.551115123125783e-17,
    "equity": 0.42148611276857295,
    "samples": 6,
    "wins": 5,
    "green": 13,
    "grossProfit": 0.5174861127685731,
    "grossLoss": 0.09600000000000022,
    "pf": 5.390480341339291,
    "drawdown": 0.125266149833536
   },
   "replay": {
    "net": -0.06857142857142856,
    "openPnl": 0,
    "equity": -0.06857142857142856,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.06857142857142856,
    "pf": 0,
    "drawdown": 0.06857142857142856
   }
  },
  {
   "name": "AAVE-USDT ema tp1.00_sl0.50 fixed",
   "symbol": "AAVE-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.4351802280332189,
    "openPnl": -1.1102230246251565e-16,
    "equity": 0.43518022803321876,
    "samples": 7,
    "wins": 5,
    "green": 11,
    "grossProfit": 0.609962493059988,
    "grossLoss": 0.1747822650267691,
    "pf": 3.4898420212518015,
    "drawdown": 0.19641892190596422
   },
   "replay": {
    "net": -0.11350839721389404,
    "openPnl": 0,
    "equity": -0.11350839721389404,
    "samples": 4,
    "wins": 1,
    "green": 2,
    "grossProfit": 0.0665892704416405,
    "grossLoss": 0.18009766765553453,
    "pf": 0.3697397712501368,
    "drawdown": 0.11745096743714764
   }
  },
  {
   "name": "UNI-USDT ema tp0.60_sl2.00 fixed",
   "symbol": "UNI-USDT",
   "indication": "ema",
   "range": "short",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.26422430334133473,
    "openPnl": 0,
    "equity": 0.26422430334133473,
    "samples": 7,
    "wins": 7,
    "green": 12,
    "grossProfit": 0.26422430334133473,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.029245887500471524
   },
   "replay": {
    "net": 0.1179906877954729,
    "openPnl": 0,
    "equity": 0.1179906877954729,
    "samples": 4,
    "wins": 4,
    "green": 5,
    "grossProfit": 0.1179906877954729,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0
   }
  },
  {
   "name": "ATOM-USDT ema tp0.58_sl2.50 fixed",
   "symbol": "ATOM-USDT",
   "indication": "ema",
   "range": "short",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.08512862001639887,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.08512862001639888,
    "samples": 7,
    "wins": 6,
    "green": 10,
    "grossProfit": 0.18112862001639854,
    "grossLoss": 0.09599999999999967,
    "pf": 1.8867564585041579,
    "drawdown": 0.09599999999999967
   },
   "replay": {
    "net": 0.015308128534488652,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.015308128534488666,
    "samples": 4,
    "wins": 3,
    "green": 3,
    "grossProfit": 0.06950056187776193,
    "grossLoss": 0.05419243334327328,
    "pf": 1.2824772314157176,
    "drawdown": 0.05419243334327328
   }
  }
 ],
 "prePf": 0.659579715040469,
 "samplesPre": 59395,
 "samplesLive": 37,
 "bookNetPre": 1.8138044044750785,
 "bookNetLive": -0.20214787182892693,
 "unavailable": [],
 "coverage": [
  {
   "indication": "break",
   "range": "short",
   "configs": 2876,
   "excluded": 4,
   "withCloses": 2876,
   "reachedSamples": 2444,
   "passed": 140,
   "bestPf": 6.417517940050721,
   "selected": 1,
   "signalsPre": 117,
   "signalsReplay": 138
  },
  {
   "indication": "ema",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 1458,
   "passed": 73,
   "bestPf": 11.412503497240317,
   "selected": 2,
   "signalsPre": 88,
   "signalsReplay": 124
  },
  {
   "indication": "break",
   "range": "wide",
   "configs": 2097,
   "excluded": 3,
   "withCloses": 2097,
   "reachedSamples": 1476,
   "passed": 19,
   "bestPf": 8.911204321111988,
   "selected": 2,
   "signalsPre": 117,
   "signalsReplay": 138
  },
  {
   "indication": "ema",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 750,
   "passed": 24,
   "bestPf": 413.8080216097058,
   "selected": 1,
   "signalsPre": 88,
   "signalsReplay": 124
  },
  {
   "indication": "rangeFade",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 1728,
   "passed": 31,
   "bestPf": 11731.056154661885,
   "selected": 0,
   "signalsPre": 74,
   "signalsReplay": 69
  },
  {
   "indication": "rangeFade",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 882,
   "passed": 1,
   "bestPf": 10.751600789258777,
   "selected": 1,
   "signalsPre": 74,
   "signalsReplay": 69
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
| 2026-11-28 11:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-11-28 12:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-11-28 13:00 | 1 | 1 | 0 | 0.0243 | 0.0000 | 0.0243 | 4.000 | 0.0243 |
| 2026-11-28 14:00 | 0 | 0 | 0 | 0.0000 | -0.0702 | -0.0702 | 1.000 | 0.0243 |
| 2026-11-28 15:00 | 1 | 0 | 1 | -0.0790 | 0.0702 | -0.0089 | 0.000 | -0.0547 |
| 2026-11-28 16:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0547 |
| 2026-11-28 17:00 | 0 | 0 | 0 | 0.0000 | 0.0074 | 0.0074 | 1.000 | -0.0547 |
| 2026-11-28 18:00 | 0 | 0 | 0 | 0.0000 | -0.0066 | -0.0066 | 1.000 | -0.0547 |
| 2026-11-28 19:00 | 2 | 2 | 0 | 0.0663 | -0.0021 | 0.0642 | 4.000 | 0.0116 |
| 2026-11-28 20:00 | 1 | 0 | 1 | -0.0392 | 0.0144 | -0.0248 | 0.000 | -0.0276 |
| 2026-11-28 21:00 | 0 | 0 | 0 | 0.0000 | 0.0032 | 0.0032 | 1.000 | -0.0276 |
| 2026-11-28 22:00 | 1 | 0 | 0 | 0.0000 | -0.0162 | -0.0162 | 1.000 | -0.0276 |
| 2026-11-28 23:00 | 0 | 0 | 0 | 0.0000 | -0.0061 | -0.0061 | 1.000 | -0.0276 |
| 2026-11-29 00:00 | 0 | 0 | 0 | 0.0000 | 0.0072 | 0.0072 | 1.000 | -0.0276 |
| 2026-11-29 01:00 | 1 | 1 | 0 | 0.0245 | -0.0010 | 0.0234 | 4.000 | -0.0031 |
| 2026-11-29 02:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0031 |
| 2026-11-29 03:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0031 |
| 2026-11-29 04:00 | 0 | 0 | 0 | 0.0000 | -0.0047 | -0.0047 | 1.000 | -0.0031 |
| 2026-11-29 05:00 | 1 | 1 | 0 | 0.0350 | 0.0047 | 0.0397 | 4.000 | 0.0319 |
| 2026-11-29 06:00 | 1 | 0 | 1 | -0.0352 | 0.0000 | -0.0352 | 0.000 | -0.0033 |
| 2026-11-29 07:00 | 0 | 0 | 0 | 0.0000 | 0.0185 | 0.0185 | 1.000 | -0.0033 |
| 2026-11-29 08:00 | 1 | 1 | 0 | 0.0255 | -0.0185 | 0.0069 | 4.000 | 0.0222 |
| 2026-11-29 09:00 | 1 | 1 | 0 | 0.0260 | -0.0001 | 0.0259 | 4.000 | 0.0482 |
| 2026-11-29 10:00 | 1 | 1 | 0 | 0.0262 | 0.0330 | 0.0593 | 4.000 | 0.0744 |
| 2026-11-29 11:00 | 1 | 0 | 0 | 0.0000 | -0.0996 | -0.0996 | 1.000 | 0.0744 |
| 2026-11-29 12:00 | 1 | 0 | 1 | -0.0796 | 0.0666 | -0.0130 | 0.000 | -0.0052 |
| 2026-11-29 13:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0052 |
| 2026-11-29 14:00 | 2 | 1 | 1 | -0.0299 | 0.0121 | -0.0177 | 0.489 | -0.0350 |
| 2026-11-29 15:00 | 0 | 0 | 0 | 0.0000 | -0.0108 | -0.0108 | 1.000 | -0.0350 |
| 2026-11-29 16:00 | 1 | 1 | 0 | 0.0238 | -0.0058 | 0.0180 | 4.000 | -0.0113 |
| 2026-11-29 17:00 | 0 | 0 | 0 | 0.0000 | -0.0523 | -0.0523 | 1.000 | -0.0113 |
| 2026-11-29 18:00 | 2 | 2 | 0 | 0.0463 | 0.0441 | 0.0904 | 4.000 | 0.0351 |
| 2026-11-29 19:00 | 1 | 1 | 0 | 0.0261 | -0.0244 | 0.0017 | 4.000 | 0.0611 |
| 2026-11-29 20:00 | 1 | 0 | 1 | -0.0848 | 0.0202 | -0.0646 | 0.000 | -0.0237 |
| 2026-11-29 21:00 | 2 | 1 | 1 | -0.0525 | 0.0167 | -0.0357 | 0.304 | -0.0762 |
| 2026-11-29 22:00 | 2 | 2 | 0 | 0.0890 | 0.0602 | 0.1492 | 4.000 | 0.0129 |
| 2026-11-29 23:00 | 3 | 0 | 3 | -0.1068 | -0.0602 | -0.1670 | 0.000 | -0.0939 |
| 2026-11-30 00:00 | 1 | 0 | 1 | -0.0686 | 0.0000 | -0.0686 | 0.000 | -0.1625 |
| 2026-11-30 01:00 | 1 | 1 | 0 | 0.0238 | 0.0000 | 0.0238 | 4.000 | -0.1387 |
| 2026-11-30 02:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.1387 |
| 2026-11-30 03:00 | 2 | 2 | 0 | 0.0970 | 0.0000 | 0.0970 | 4.000 | -0.0417 |
| 2026-11-30 04:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0417 |
| 2026-11-30 05:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0417 |
| 2026-11-30 06:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0417 |
| 2026-11-30 07:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0417 |
| 2026-11-30 08:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0417 |
| 2026-11-30 09:00 | 0 | 0 | 0 | 0.0000 | 0.0232 | 0.0232 | 1.000 | -0.0417 |
| 2026-11-30 10:00 | 5 | 1 | 4 | -0.1605 | -0.0232 | -0.1837 | 0.157 | -0.2021 |
