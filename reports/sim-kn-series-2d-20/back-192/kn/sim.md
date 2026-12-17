# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-11-30T11:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 17 (wins 10)
- Net (closed, after cost): -0.0710 USDT
- Audit: 17 legs, pnl sum -0.0710 USDT vs net -0.0710 USDT, match
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 0.2879 / 0.3589
- PF: 0.802
- Equity at end (net + open marks): -0.0710 USDT, open marks 0.0000
- Drawdown: 0.1419 USDT
- Hourly green share: 11 of the active hours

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
    "net": 0.004160715849319228,
    "openPnl": 0,
    "equity": 0.004160715849319228,
    "samples": 2,
    "wins": 1,
    "green": 1,
    "grossProfit": 0.042005839656021414,
    "grossLoss": 0.037845123806702186,
    "pf": 1.1099406061021364,
    "drawdown": 0.037845123806702186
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
    "net": 0,
    "openPnl": 0,
    "equity": 0,
    "samples": 1,
    "wins": 0,
    "green": 3,
    "grossProfit": 0,
    "grossLoss": 0,
    "pf": 1,
    "drawdown": 0.015519239067847228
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
    "net": -0.08124812240095416,
    "openPnl": 0,
    "equity": -0.08124812240095416,
    "samples": 4,
    "wins": 2,
    "green": 2,
    "grossProfit": 0.06489490372787261,
    "grossLoss": 0.1461430261288268,
    "pf": 0.444050636194347,
    "drawdown": 0.1046769433517239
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
    "net": -0.06620689655172413,
    "openPnl": 0,
    "equity": -0.06620689655172413,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.06620689655172413,
    "pf": 0,
    "drawdown": 0.06620689655172413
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
    "net": -0.05642038734576748,
    "openPnl": 0,
    "equity": -0.05642038734576748,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.05642038734576748,
    "pf": 0,
    "drawdown": 0.05642038734576748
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
    "net": 0.11392204338873246,
    "openPnl": 0,
    "equity": 0.11392204338873246,
    "samples": 4,
    "wins": 4,
    "green": 5,
    "grossProfit": 0.11392204338873246,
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
    "net": 0.0147802620332994,
    "openPnl": 0,
    "equity": 0.0147802620332994,
    "samples": 4,
    "wins": 3,
    "green": 3,
    "grossProfit": 0.06710399077852877,
    "grossLoss": 0.05232372874522937,
    "pf": 1.2824772314157178,
    "drawdown": 0.05232372874522937
   }
  }
 ],
 "prePf": 0.659579715040469,
 "samplesPre": 59395,
 "samplesLive": 37,
 "bookNetPre": 1.8138044044750785,
 "bookNetLive": -0.07101238502709467,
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
| 2026-11-28 13:00 | 1 | 1 | 0 | 0.0234 | 0.0000 | 0.0234 | 4.000 | 0.0234 |
| 2026-11-28 14:00 | 0 | 0 | 0 | 0.0000 | -0.0677 | -0.0677 | 1.000 | 0.0234 |
| 2026-11-28 15:00 | 1 | 0 | 1 | -0.0763 | 0.0677 | -0.0085 | 0.000 | -0.0529 |
| 2026-11-28 16:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0529 |
| 2026-11-28 17:00 | 0 | 0 | 0 | 0.0000 | 0.0071 | 0.0071 | 1.000 | -0.0529 |
| 2026-11-28 18:00 | 0 | 0 | 0 | 0.0000 | -0.0063 | -0.0063 | 1.000 | -0.0529 |
| 2026-11-28 19:00 | 1 | 1 | 0 | 0.0420 | -0.0020 | 0.0400 | 4.000 | -0.0108 |
| 2026-11-28 20:00 | 1 | 0 | 1 | -0.0378 | 0.0138 | -0.0241 | 0.000 | -0.0487 |
| 2026-11-28 21:00 | 0 | 0 | 0 | 0.0000 | 0.0029 | 0.0029 | 1.000 | -0.0487 |
| 2026-11-28 22:00 | 1 | 0 | 0 | 0.0000 | -0.0155 | -0.0155 | 1.000 | -0.0487 |
| 2026-11-28 23:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0487 |
| 2026-11-29 00:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0487 |
| 2026-11-29 01:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0487 |
| 2026-11-29 02:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0487 |
| 2026-11-29 03:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0487 |
| 2026-11-29 04:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0487 |
| 2026-11-29 05:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0487 |
| 2026-11-29 06:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0487 |
| 2026-11-29 07:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0487 |
| 2026-11-29 08:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0487 |
| 2026-11-29 09:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0487 |
| 2026-11-29 10:00 | 1 | 1 | 0 | 0.0415 | 0.0000 | 0.0415 | 4.000 | -0.0072 |
| 2026-11-29 11:00 | 0 | 0 | 0 | 0.0000 | -0.0584 | -0.0584 | 1.000 | -0.0072 |
| 2026-11-29 12:00 | 1 | 0 | 1 | -0.0699 | 0.0584 | -0.0114 | 0.000 | -0.0771 |
| 2026-11-29 13:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0771 |
| 2026-11-29 14:00 | 2 | 1 | 1 | -0.0288 | 0.0000 | -0.0288 | 0.489 | -0.1059 |
| 2026-11-29 15:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.1059 |
| 2026-11-29 16:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.1059 |
| 2026-11-29 17:00 | 0 | 0 | 0 | 0.0000 | -0.0125 | -0.0125 | 1.000 | -0.1059 |
| 2026-11-29 18:00 | 1 | 1 | 0 | 0.0219 | 0.0125 | 0.0344 | 4.000 | -0.0840 |
| 2026-11-29 19:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0840 |
| 2026-11-29 20:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0840 |
| 2026-11-29 21:00 | 1 | 1 | 0 | 0.0222 | 0.0000 | 0.0222 | 4.000 | -0.0618 |
| 2026-11-29 22:00 | 1 | 1 | 0 | 0.0282 | 0.0000 | 0.0282 | 4.000 | -0.0336 |
| 2026-11-29 23:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0336 |
| 2026-11-30 00:00 | 1 | 0 | 1 | -0.0662 | 0.0000 | -0.0662 | 0.000 | -0.0998 |
| 2026-11-30 01:00 | 1 | 1 | 0 | 0.0230 | 0.0000 | 0.0230 | 4.000 | -0.0768 |
| 2026-11-30 02:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0768 |
| 2026-11-30 03:00 | 1 | 1 | 0 | 0.0294 | 0.0000 | 0.0294 | 4.000 | -0.0475 |
| 2026-11-30 04:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0475 |
| 2026-11-30 05:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0475 |
| 2026-11-30 06:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0475 |
| 2026-11-30 07:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0475 |
| 2026-11-30 08:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0475 |
| 2026-11-30 09:00 | 0 | 0 | 0 | 0.0000 | 0.0224 | 0.0224 | 1.000 | -0.0475 |
| 2026-11-30 10:00 | 2 | 1 | 1 | -0.0236 | -0.0224 | -0.0459 | 0.550 | -0.0710 |
