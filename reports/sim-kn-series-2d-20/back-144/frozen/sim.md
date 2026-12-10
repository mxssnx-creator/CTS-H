# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-12-02T11:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 38 (wins 21)
- Net (closed, after cost): -0.1301 USDT
- Audit: 38 legs, pnl sum -0.1301 USDT vs net -0.1301 USDT, match
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 0.7929 / 0.9230
- PF: 0.859
- Equity at end (net + open marks): -0.1301 USDT, open marks 0.0000
- Drawdown: 0.2499 USDT
- Hourly green share: 22 of the active hours

## Selection diagnostics

```json
{
 "ready": true,
 "symbols": 20,
 "evaluatedConfigs": 14933,
 "disabledConfigs": 7,
 "rejectedPf": 14277,
 "selected": [
  {
   "name": "BTC-USDT ema tp0.60_sl1.25 fixed",
   "symbol": "BTC-USDT",
   "indication": "ema",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.14054405316399243,
    "openPnl": 0,
    "equity": 0.14054405316399243,
    "samples": 6,
    "wins": 5,
    "green": 7,
    "grossProfit": 0.19369208548050948,
    "grossLoss": 0.05314803231651706,
    "pf": 3.6443886450395433,
    "drawdown": 0.05314803231651706
   },
   "replay": {
    "net": 0.1444669483626666,
    "openPnl": 0,
    "equity": 0.1444669483626666,
    "samples": 4,
    "wins": 4,
    "green": 5,
    "grossProfit": 0.1444669483626666,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0
   }
  },
  {
   "name": "ETH-USDT ema tp0.60_sl0.75 dynamic",
   "symbol": "ETH-USDT",
   "indication": "ema",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.1460553563404104,
    "openPnl": 0,
    "equity": 0.1460553563404104,
    "samples": 6,
    "wins": 5,
    "green": 5,
    "grossProfit": 0.18940047669581672,
    "grossLoss": 0.04334512035540632,
    "pf": 4.369591666670578,
    "drawdown": 0.04334512035540632
   },
   "replay": {
    "net": -0.029735689567802603,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.029735689567802617,
    "samples": 6,
    "wins": 3,
    "green": 4,
    "grossProfit": 0.079996735049922,
    "grossLoss": 0.10973242461772462,
    "pf": 0.7290163807881491,
    "drawdown": 0.07376231324249002
   }
  },
  {
   "name": "SOL-USDT ema tp1.20_sl1.00 fixed",
   "symbol": "SOL-USDT",
   "indication": "ema",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.14988815390702312,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.14988815390702315,
    "samples": 6,
    "wins": 4,
    "green": 9,
    "grossProfit": 0.3068218273398233,
    "grossLoss": 0.15693367343280018,
    "pf": 1.9551051130604296,
    "drawdown": 0.09600000000000025
   },
   "replay": {
    "net": 0.05229804685230695,
    "openPnl": -6.938893903907228e-18,
    "equity": 0.05229804685230694,
    "samples": 4,
    "wins": 2,
    "green": 5,
    "grossProfit": 0.13643383696307043,
    "grossLoss": 0.08413579011076348,
    "pf": 1.621590963648851,
    "drawdown": 0.10047771462014349
   }
  },
  {
   "name": "XRP-USDT ema tp0.55_sl2.00 fixed",
   "symbol": "XRP-USDT",
   "indication": "ema",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.06349149831271955,
    "openPnl": 0,
    "equity": 0.06349149831271955,
    "samples": 6,
    "wins": 5,
    "green": 6,
    "grossProfit": 0.15949149831271972,
    "grossLoss": 0.09600000000000017,
    "pf": 1.6613697740908275,
    "drawdown": 0.09600000000000017
   },
   "replay": {
    "net": 0.11989636167995517,
    "openPnl": 0,
    "equity": 0.11989636167995517,
    "samples": 4,
    "wins": 4,
    "green": 4,
    "grossProfit": 0.11989636167995517,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.049187891319380846
   }
  },
  {
   "name": "LINK-USDT ema tp0.52_sl1.00 fixed",
   "symbol": "LINK-USDT",
   "indication": "ema",
   "range": "short",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.26804222203658074,
    "openPnl": 0,
    "equity": 0.26804222203658074,
    "samples": 6,
    "wins": 6,
    "green": 7,
    "grossProfit": 0.26804222203658074,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.01571068852459176
   },
   "replay": {
    "net": -0.06662375733362397,
    "openPnl": 2.7755575615628914e-17,
    "equity": -0.06662375733362394,
    "samples": 4,
    "wins": 2,
    "green": 3,
    "grossProfit": 0.055481229709205174,
    "grossLoss": 0.12210498704282913,
    "pf": 0.454373167328086,
    "drawdown": 0.12210498704282911
   }
  },
  {
   "name": "BCH-USDT break tp0.80_sl1.00 fixed",
   "symbol": "BCH-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1060660171779821,
   "pre": {
    "net": 0.23143424956340003,
    "openPnl": 0,
    "equity": 0.23143424956340003,
    "samples": 8,
    "wins": 6,
    "green": 15,
    "grossProfit": 0.4214386792826436,
    "grossLoss": 0.19000442971924364,
    "pf": 2.2180465997838805,
    "drawdown": 0.14223033271704924
   },
   "replay": {
    "net": -0.05518483079438731,
    "openPnl": 0,
    "equity": -0.05518483079438731,
    "samples": 4,
    "wins": 2,
    "green": 9,
    "grossProfit": 0.10766662741645408,
    "grossLoss": 0.1628514582108414,
    "pf": 0.661133947459406,
    "drawdown": 0.09206821123728104
   }
  },
  {
   "name": "LTC-USDT break tp1.00_sl0.50 fixed",
   "symbol": "LTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.16727088702968806,
    "openPnl": 0,
    "equity": 0.16727088702968806,
    "samples": 6,
    "wins": 4,
    "green": 6,
    "grossProfit": 0.2925931775193451,
    "grossLoss": 0.12532229048965704,
    "pf": 2.33472574093667,
    "drawdown": 0.12532229048965704
   },
   "replay": {
    "net": -0.16816282585139208,
    "openPnl": -2.7755575615628914e-17,
    "equity": -0.1681628258513921,
    "samples": 6,
    "wins": 1,
    "green": 2,
    "grossProfit": 0.07284197204034848,
    "grossLoss": 0.24100479789174056,
    "pf": 0.30224282951026193,
    "drawdown": 0.1681628258513921
   }
  },
  {
   "name": "DOT-USDT break tp1.60_sl0.75 dynamic",
   "symbol": "DOT-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.2507022717339689,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.250702271733969,
    "samples": 6,
    "wins": 6,
    "green": 7,
    "grossProfit": 0.2507022717339689,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.07468722931155758
   },
   "replay": {
    "net": 0.031906267065724664,
    "openPnl": 6.938893903907228e-18,
    "equity": 0.03190626706572467,
    "samples": 2,
    "wins": 2,
    "green": 10,
    "grossProfit": 0.031906267065724664,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.06650276462749322
   }
  },
  {
   "name": "ATOM-USDT break tp0.80_sl1.25 fixed",
   "symbol": "ATOM-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.113389341902768,
   "pre": {
    "net": 0.209836887051555,
    "openPnl": 0,
    "equity": 0.209836887051555,
    "samples": 7,
    "wins": 6,
    "green": 15,
    "grossProfit": 0.3058368870515549,
    "grossLoss": 0.09599999999999986,
    "pf": 3.1858009067870343,
    "drawdown": 0.15568317433726803
   },
   "replay": {
    "net": -0.1589857915428085,
    "openPnl": 0,
    "equity": -0.1589857915428085,
    "samples": 4,
    "wins": 1,
    "green": 4,
    "grossProfit": 0.04422820280777967,
    "grossLoss": 0.20321399435058815,
    "pf": 0.21764348931342023,
    "drawdown": 0.20321399435058818
   }
  }
 ],
 "prePf": 0.6724618270817811,
 "samplesPre": 66807,
 "samplesLive": 38,
 "bookNetPre": 1.6272655791393387,
 "bookNetLive": -0.1301252711293611,
 "unavailable": [],
 "coverage": [
  {
   "indication": "break",
   "range": "short",
   "configs": 2876,
   "excluded": 4,
   "withCloses": 2876,
   "reachedSamples": 2588,
   "passed": 159,
   "bestPf": 4,
   "selected": 0,
   "signalsPre": 138,
   "signalsReplay": 132
  },
  {
   "indication": "ema",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 2333,
   "passed": 340,
   "bestPf": 15.434658626703643,
   "selected": 4,
   "signalsPre": 120,
   "signalsReplay": 133
  },
  {
   "indication": "break",
   "range": "wide",
   "configs": 2097,
   "excluded": 3,
   "withCloses": 2097,
   "reachedSamples": 1749,
   "passed": 101,
   "bestPf": 38.87335622458703,
   "selected": 4,
   "signalsPre": 138,
   "signalsReplay": 132
  },
  {
   "indication": "ema",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 1193,
   "passed": 56,
   "bestPf": 42.36643422665442,
   "selected": 1,
   "signalsPre": 120,
   "signalsReplay": 133
  },
  {
   "indication": "rangeFade",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 1196,
   "passed": 0,
   "bestPf": 18.201451987053826,
   "selected": 0,
   "signalsPre": 71,
   "signalsReplay": 91
  },
  {
   "indication": "rangeFade",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 413,
   "passed": 0,
   "bestPf": 11.14285935504583,
   "selected": 0,
   "signalsPre": 71,
   "signalsReplay": 91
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
| 2026-11-30 11:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-11-30 12:00 | 2 | 0 | 2 | -0.1077 | -0.0851 | -0.1928 | 0.000 | -0.1077 |
| 2026-11-30 13:00 | 1 | 1 | 0 | 0.0425 | 0.1236 | 0.1660 | 4.000 | -0.0653 |
| 2026-11-30 14:00 | 2 | 1 | 1 | -0.0249 | -0.0181 | -0.0430 | 0.514 | -0.0902 |
| 2026-11-30 15:00 | 1 | 1 | 0 | 0.0802 | -0.0204 | 0.0598 | 4.000 | -0.0100 |
| 2026-11-30 16:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0100 |
| 2026-11-30 17:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | -0.0100 |
| 2026-11-30 18:00 | 1 | 0 | 1 | -0.0638 | 0.0000 | -0.0638 | 0.000 | -0.0738 |
| 2026-11-30 19:00 | 1 | 1 | 0 | 0.0442 | 0.0211 | 0.0653 | 4.000 | -0.0296 |
| 2026-11-30 20:00 | 2 | 0 | 2 | -0.1337 | -0.0508 | -0.1846 | 0.000 | -0.1633 |
| 2026-11-30 21:00 | 1 | 0 | 1 | -0.0754 | 0.0298 | -0.0457 | 0.000 | -0.2387 |
| 2026-11-30 22:00 | 4 | 4 | 0 | 0.1490 | 0.0000 | 0.1490 | 4.000 | -0.0897 |
| 2026-11-30 23:00 | 1 | 1 | 0 | 0.0411 | 0.0507 | 0.0918 | 4.000 | -0.0486 |
| 2026-12-01 00:00 | 1 | 1 | 0 | 0.0141 | -0.0315 | -0.0175 | 4.000 | -0.0345 |
| 2026-12-01 01:00 | 0 | 0 | 0 | 0.0000 | -0.0593 | -0.0593 | 1.000 | -0.0345 |
| 2026-12-01 02:00 | 2 | 2 | 0 | 0.1253 | 0.0402 | 0.1655 | 4.000 | 0.0908 |
| 2026-12-01 03:00 | 0 | 0 | 0 | 0.0000 | 0.0268 | 0.0268 | 1.000 | 0.0908 |
| 2026-12-01 04:00 | 0 | 0 | 0 | 0.0000 | -0.0689 | -0.0689 | 1.000 | 0.0908 |
| 2026-12-01 05:00 | 0 | 0 | 0 | 0.0000 | -0.0358 | -0.0358 | 1.000 | 0.0908 |
| 2026-12-01 06:00 | 1 | 0 | 1 | -0.0751 | 0.0148 | -0.0603 | 0.000 | 0.0157 |
| 2026-12-01 07:00 | 0 | 0 | 0 | 0.0000 | 0.0242 | 0.0242 | 1.000 | 0.0157 |
| 2026-12-01 08:00 | 0 | 0 | 0 | 0.0000 | -0.0442 | -0.0442 | 1.000 | 0.0157 |
| 2026-12-01 09:00 | 2 | 1 | 1 | 0.0040 | 0.0583 | 0.0623 | 1.078 | 0.0197 |
| 2026-12-01 10:00 | 0 | 0 | 0 | 0.0000 | 0.0094 | 0.0094 | 1.000 | 0.0197 |
| 2026-12-01 11:00 | 0 | 0 | 0 | 0.0000 | 0.0214 | 0.0214 | 1.000 | 0.0197 |
| 2026-12-01 12:00 | 0 | 0 | 0 | 0.0000 | 0.0060 | 0.0060 | 1.000 | 0.0197 |
| 2026-12-01 13:00 | 0 | 0 | 0 | 0.0000 | -0.0308 | -0.0308 | 1.000 | 0.0197 |
| 2026-12-01 14:00 | 2 | 1 | 1 | -0.0157 | 0.0265 | 0.0108 | 0.673 | 0.0040 |
| 2026-12-01 15:00 | 0 | 0 | 0 | 0.0000 | 0.0197 | 0.0197 | 1.000 | 0.0040 |
| 2026-12-01 16:00 | 0 | 0 | 0 | 0.0000 | -0.0197 | -0.0197 | 1.000 | 0.0040 |
| 2026-12-01 17:00 | 0 | 0 | 0 | 0.0000 | 0.0031 | 0.0031 | 1.000 | 0.0040 |
| 2026-12-01 18:00 | 1 | 0 | 0 | 0.0000 | 0.0259 | 0.0259 | 1.000 | 0.0040 |
| 2026-12-01 19:00 | 1 | 1 | 0 | 0.0178 | -0.0494 | -0.0316 | 4.000 | 0.0218 |
| 2026-12-01 20:00 | 0 | 0 | 0 | 0.0000 | -0.0156 | -0.0156 | 1.000 | 0.0218 |
| 2026-12-01 21:00 | 1 | 0 | 1 | -0.0578 | 0.0316 | -0.0262 | 0.000 | -0.0360 |
| 2026-12-01 22:00 | 1 | 1 | 0 | 0.0372 | -0.0031 | 0.0340 | 4.000 | 0.0012 |
| 2026-12-01 23:00 | 0 | 0 | 0 | 0.0000 | 0.0030 | 0.0030 | 1.000 | 0.0012 |
| 2026-12-02 00:00 | 0 | 0 | 0 | 0.0000 | -0.0268 | -0.0268 | 1.000 | 0.0012 |
| 2026-12-02 01:00 | 1 | 1 | 0 | 0.0252 | 0.0597 | 0.0850 | 4.000 | 0.0264 |
| 2026-12-02 02:00 | 0 | 0 | 0 | 0.0000 | -0.0524 | -0.0524 | 1.000 | 0.0264 |
| 2026-12-02 03:00 | 0 | 0 | 0 | 0.0000 | -0.0253 | -0.0253 | 1.000 | 0.0264 |
| 2026-12-02 04:00 | 1 | 0 | 1 | -0.0527 | 0.0089 | -0.0438 | 0.000 | -0.0263 |
| 2026-12-02 05:00 | 0 | 0 | 0 | 0.0000 | -0.0001 | -0.0001 | 1.000 | -0.0263 |
| 2026-12-02 06:00 | 0 | 0 | 0 | 0.0000 | 0.0051 | 0.0051 | 1.000 | -0.0263 |
| 2026-12-02 07:00 | 0 | 0 | 0 | 0.0000 | -0.0470 | -0.0470 | 1.000 | -0.0263 |
| 2026-12-02 08:00 | 4 | 2 | 2 | -0.0519 | 0.0206 | -0.0313 | 0.558 | -0.0782 |
| 2026-12-02 09:00 | 2 | 1 | 1 | -0.0532 | 0.0542 | 0.0010 | 0.392 | -0.1314 |
| 2026-12-02 10:00 | 2 | 1 | 1 | 0.0012 | 0.0000 | 0.0012 | 1.956 | -0.1301 |
