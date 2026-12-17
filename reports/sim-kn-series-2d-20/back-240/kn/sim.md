# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-11-28T11:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 44 (wins 27)
- Net (closed, after cost): -0.0509 USDT
- Audit: 44 legs, pnl sum -0.0509 USDT vs net -0.0509 USDT, match
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 1.2625 / 1.3133
- PF: 0.961
- Equity at end (net + open marks): -0.0509 USDT, open marks 0.0000
- Drawdown: 0.7137 USDT
- Hourly green share: 26 of the active hours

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
    "net": -0.0686948098995962,
    "openPnl": 0,
    "equity": -0.0686948098995962,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.0686948098995962,
    "pf": 0,
    "drawdown": 0.0686948098995962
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
    "net": -0.013542299645051,
    "openPnl": 0,
    "equity": -0.013542299645051,
    "samples": 4,
    "wins": 3,
    "green": 4,
    "grossProfit": 0.059285286561845556,
    "grossLoss": 0.07282758620689656,
    "pf": 0.8140498628283717,
    "drawdown": 0.07282758620689656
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
    "net": 0.0587312627678931,
    "openPnl": 0,
    "equity": 0.0587312627678931,
    "samples": 3,
    "wins": 2,
    "green": 3,
    "grossProfit": 0.1209250674526893,
    "grossLoss": 0.0621938046847962,
    "pf": 1.9443265782749333,
    "drawdown": 0.0621938046847962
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
    "net": 0.00015164865049127618,
    "openPnl": 0,
    "equity": 0.00015164865049127618,
    "samples": 3,
    "wins": 2,
    "green": 2,
    "grossProfit": 0.08416658586296785,
    "grossLoss": 0.08401493721247658,
    "pf": 1.0018050201014583,
    "drawdown": 0.08401493721247658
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
    "net": -0.07282758620689656,
    "openPnl": 0,
    "equity": -0.07282758620689656,
    "samples": 1,
    "wins": 0,
    "green": 0,
    "grossProfit": 0,
    "grossLoss": 0.07282758620689656,
    "pf": 0,
    "drawdown": 0.07282758620689656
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
    "net": -0.058424561502343965,
    "openPnl": 0,
    "equity": -0.058424561502343965,
    "samples": 2,
    "wins": 1,
    "green": 2,
    "grossProfit": 0.02077837036140045,
    "grossLoss": 0.07920293186374441,
    "pf": 0.26234344957262706,
    "drawdown": 0.07920293186374441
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
    "net": 0.2830146368275225,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.28301463682752254,
    "samples": 5,
    "wins": 5,
    "green": 22,
    "grossProfit": 0.2830146368275225,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.06541458274083048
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
    "net": 0.03793775545423406,
    "openPnl": 4.163336342344337e-17,
    "equity": 0.0379377554542341,
    "samples": 4,
    "wins": 3,
    "green": 11,
    "grossProfit": 0.1334032737911521,
    "grossLoss": 0.09546551833691805,
    "pf": 1.3973974699466218,
    "drawdown": 0.11229574646253888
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
    "net": -0.010162962612591461,
    "openPnl": 0,
    "equity": -0.010162962612591461,
    "samples": 2,
    "wins": 1,
    "green": 3,
    "grossProfit": 0.07137386608758828,
    "grossLoss": 0.08153682870017974,
    "pf": 0.87535739647219,
    "drawdown": 0.08153682870017974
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
    "net": 0.016653557960457463,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.016653557960457477,
    "samples": 3,
    "wins": 2,
    "green": 6,
    "grossProfit": 0.0984328716780126,
    "grossLoss": 0.08177931371755513,
    "pf": 1.2036402264021755,
    "drawdown": 0.08177931371755513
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
    "net": -0.02133714593175444,
    "openPnl": 0,
    "equity": -0.02133714593175444,
    "samples": 3,
    "wins": 2,
    "green": 3,
    "grossProfit": 0.051490440275142116,
    "grossLoss": 0.07282758620689656,
    "pf": 0.7070183560507203,
    "drawdown": 0.07282758620689656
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
    "net": -0.07911905828543768,
    "openPnl": 0,
    "equity": -0.07911905828543768,
    "samples": 1,
    "wins": 0,
    "green": 1,
    "grossProfit": 0,
    "grossLoss": 0.07911905828543768,
    "pf": 0,
    "drawdown": 0.09472837432520562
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
    "net": 0.014686149235193652,
    "openPnl": 0,
    "equity": 0.014686149235193652,
    "samples": 3,
    "wins": 2,
    "green": 4,
    "grossProfit": 0.09865653135588362,
    "grossLoss": 0.08397038212068997,
    "pf": 1.174896777462384,
    "drawdown": 0.08397038212068997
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
    "net": -0.07917339871221062,
    "openPnl": 0,
    "equity": -0.07917339871221062,
    "samples": 1,
    "wins": 0,
    "green": 5,
    "grossProfit": 0,
    "grossLoss": 0.07917339871221062,
    "pf": 0,
    "drawdown": 0.112391164382568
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
    "net": -0.05191679595462335,
    "openPnl": 6.938893903907228e-18,
    "equity": -0.05191679595462334,
    "samples": 2,
    "wins": 1,
    "green": 2,
    "grossProfit": 0.030896141122385874,
    "grossLoss": 0.08281293707700922,
    "pf": 0.37308350860270784,
    "drawdown": 0.0838769253447344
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
    "net": -0.032153453796132374,
    "openPnl": 6.938893903907228e-18,
    "equity": -0.03215345379613237,
    "samples": 2,
    "wins": 1,
    "green": 2,
    "grossProfit": 0.045690523838262546,
    "grossLoss": 0.07784397763439492,
    "pf": 0.5869500149755252,
    "drawdown": 0.08438734470047074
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
    "net": 0.09152352739805625,
    "openPnl": 0,
    "equity": 0.09152352739805625,
    "samples": 3,
    "wins": 2,
    "green": 5,
    "grossProfit": 0.1643511136049528,
    "grossLoss": 0.07282758620689656,
    "pf": 2.2567151015831586,
    "drawdown": 0.07282758620689656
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
  }
 ],
 "prePf": 1.1960554850950453,
 "samplesPre": 52472,
 "samplesLive": 88,
 "bookNetPre": 5.807382808710712,
 "bookNetLive": -0.050860430804513475,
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
| 2026-11-26 13:00 | 0 | 0 | 0 | 0.0000 | 0.0088 | 0.0088 | 1.000 | 0.0000 |
| 2026-11-26 14:00 | 0 | 0 | 0 | 0.0000 | 0.0347 | 0.0347 | 1.000 | 0.0000 |
| 2026-11-26 15:00 | 5 | 5 | 0 | 0.2099 | -0.0434 | 0.1665 | 4.000 | 0.2099 |
| 2026-11-26 16:00 | 0 | 0 | 0 | 0.0000 | 0.0076 | 0.0076 | 1.000 | 0.2099 |
| 2026-11-26 17:00 | 0 | 0 | 0 | 0.0000 | -0.0022 | -0.0022 | 1.000 | 0.2099 |
| 2026-11-26 18:00 | 0 | 0 | 0 | 0.0000 | -0.1024 | -0.1024 | 1.000 | 0.2099 |
| 2026-11-26 19:00 | 2 | 1 | 1 | -0.0571 | 0.0494 | -0.0077 | 0.311 | 0.1528 |
| 2026-11-26 20:00 | 1 | 0 | 1 | -0.0778 | 0.0823 | 0.0045 | 0.000 | 0.0749 |
| 2026-11-26 21:00 | 1 | 1 | 0 | 0.0208 | -0.0427 | -0.0219 | 4.000 | 0.0957 |
| 2026-11-26 22:00 | 3 | 0 | 3 | -0.2206 | -0.2093 | -0.4300 | 0.000 | -0.1249 |
| 2026-11-26 23:00 | 2 | 0 | 2 | -0.1607 | 0.0604 | -0.1004 | 0.000 | -0.2857 |
| 2026-11-27 00:00 | 0 | 0 | 0 | 0.0000 | 0.0943 | 0.0943 | 1.000 | -0.2857 |
| 2026-11-27 01:00 | 0 | 0 | 0 | 0.0000 | -0.0034 | -0.0034 | 1.000 | -0.2857 |
| 2026-11-27 02:00 | 5 | 5 | 0 | 0.3160 | 0.0660 | 0.3820 | 4.000 | 0.0303 |
| 2026-11-27 03:00 | 3 | 3 | 0 | 0.1223 | 0.0376 | 0.1599 | 4.000 | 0.1526 |
| 2026-11-27 04:00 | 2 | 2 | 0 | 0.1372 | -0.0017 | 0.1355 | 4.000 | 0.2898 |
| 2026-11-27 05:00 | 3 | 3 | 0 | 0.1318 | -0.0013 | 0.1305 | 4.000 | 0.4216 |
| 2026-11-27 06:00 | 1 | 1 | 0 | 0.0512 | -0.1699 | -0.1187 | 4.000 | 0.4728 |
| 2026-11-27 07:00 | 3 | 1 | 2 | -0.1482 | 0.0591 | -0.0891 | 0.118 | 0.3246 |
| 2026-11-27 08:00 | 3 | 3 | 0 | 0.1055 | 0.0690 | 0.1744 | 4.000 | 0.4301 |
| 2026-11-27 09:00 | 0 | 0 | 0 | 0.0000 | 0.0356 | 0.0356 | 1.000 | 0.4301 |
| 2026-11-27 10:00 | 0 | 0 | 0 | 0.0000 | 0.0217 | 0.0217 | 1.000 | 0.4301 |
| 2026-11-27 11:00 | 0 | 0 | 0 | 0.0000 | -0.0347 | -0.0347 | 1.000 | 0.4301 |
| 2026-11-27 12:00 | 1 | 0 | 1 | -0.0622 | -0.0124 | -0.0746 | 0.000 | 0.3679 |
| 2026-11-27 13:00 | 0 | 0 | 0 | 0.0000 | -0.0438 | -0.0438 | 1.000 | 0.3679 |
| 2026-11-27 14:00 | 2 | 0 | 2 | -0.1746 | 0.0408 | -0.1338 | 0.000 | 0.1933 |
| 2026-11-27 15:00 | 4 | 0 | 4 | -0.2847 | -0.0899 | -0.3746 | 0.000 | -0.0914 |
| 2026-11-27 16:00 | 0 | 0 | 0 | 0.0000 | 0.0172 | 0.0172 | 1.000 | -0.0914 |
| 2026-11-27 17:00 | 0 | 0 | 0 | 0.0000 | -0.0684 | -0.0684 | 1.000 | -0.0914 |
| 2026-11-27 18:00 | 0 | 0 | 0 | 0.0000 | 0.0216 | 0.0216 | 1.000 | -0.0914 |
| 2026-11-27 19:00 | 1 | 0 | 1 | -0.0818 | 0.0629 | -0.0189 | 0.000 | -0.1732 |
| 2026-11-27 20:00 | 0 | 0 | 0 | 0.0000 | 0.0107 | 0.0107 | 1.000 | -0.1732 |
| 2026-11-27 21:00 | 0 | 0 | 0 | 0.0000 | 0.0075 | 0.0075 | 1.000 | -0.1732 |
| 2026-11-27 22:00 | 0 | 0 | 0 | 0.0000 | 0.0025 | 0.0025 | 1.000 | -0.1732 |
| 2026-11-27 23:00 | 0 | 0 | 0 | 0.0000 | -0.0245 | -0.0245 | 1.000 | -0.1732 |
| 2026-11-28 00:00 | 0 | 0 | 0 | 0.0000 | 0.0194 | 0.0194 | 1.000 | -0.1732 |
| 2026-11-28 01:00 | 0 | 0 | 0 | 0.0000 | 0.0079 | 0.0079 | 1.000 | -0.1732 |
| 2026-11-28 02:00 | 0 | 0 | 0 | 0.0000 | 0.0631 | 0.0631 | 1.000 | -0.1732 |
| 2026-11-28 03:00 | 1 | 1 | 0 | 0.0714 | -0.0384 | 0.0330 | 4.000 | -0.1018 |
| 2026-11-28 04:00 | 0 | 0 | 0 | 0.0000 | 0.0254 | 0.0254 | 1.000 | -0.1018 |
| 2026-11-28 05:00 | 0 | 0 | 0 | 0.0000 | 0.0378 | 0.0378 | 1.000 | -0.1018 |
| 2026-11-28 06:00 | 0 | 0 | 0 | 0.0000 | -0.0443 | -0.0443 | 1.000 | -0.1018 |
| 2026-11-28 07:00 | 0 | 0 | 0 | 0.0000 | -0.0013 | -0.0013 | 1.000 | -0.1018 |
| 2026-11-28 08:00 | 0 | 0 | 0 | 0.0000 | -0.0033 | -0.0033 | 1.000 | -0.1018 |
| 2026-11-28 09:00 | 0 | 0 | 0 | 0.0000 | 0.0244 | 0.0244 | 1.000 | -0.1018 |
| 2026-11-28 10:00 | 1 | 1 | 0 | 0.0510 | -0.0304 | 0.0206 | 4.000 | -0.0509 |
