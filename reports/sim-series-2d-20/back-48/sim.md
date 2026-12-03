# Two-day trade sim, 20 markets, 1h candles

Window: 48 hours ending 2026-12-01T12:00:00.000Z, with 48 hours of prehistory for selection.
Profile: coordinated (Axis, Block, DCA, Relate). Slippage 1 bps. Markets with data: 20.

## Summary

- Closes: 91 (wins 36)
- Net (closed, after cost): -1.1810 USDT
- Prehistory: 48 hours, trade sim: 48 hours, 20 markets
- Gross profit / gross loss: 1.7599 / 2.9410
- PF: 0.598
- Equity at end (net + open marks): -1.1810 USDT, open marks 0.0000
- Drawdown: 1.9199 USDT
- Hourly green share: 17 of the active hours

## Selection diagnostics

```json
{
 "ready": true,
 "symbols": 20,
 "evaluatedConfigs": 14933,
 "disabledConfigs": 7,
 "rejectedPf": 13778,
 "selected": [
  {
   "name": "BTC-USDT rangeFade tp1.80_sl0.50 fixed",
   "symbol": "BTC-USDT",
   "indication": "rangeFade",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.06963920884907465,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.06963920884907467,
    "samples": 4,
    "wins": 2,
    "green": 13,
    "grossProfit": 0.25011050411785923,
    "grossLoss": 0.18047129526878458,
    "pf": 1.385874156581841,
    "drawdown": 0.133552268381043
   },
   "replay": {
    "net": -0.21736160948665853,
    "openPnl": -2.7755575615628914e-17,
    "equity": -0.21736160948665856,
    "samples": 5,
    "wins": 1,
    "green": 5,
    "grossProfit": 0.0814246985008887,
    "grossLoss": 0.29878630798754724,
    "pf": 0.27251817209871043,
    "drawdown": 0.2621189391537598
   }
  },
  {
   "name": "ETH-USDT rangeFade tp0.60_sl0.75 fixed",
   "symbol": "ETH-USDT",
   "indication": "rangeFade",
   "range": "short",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.06978647965946733,
    "openPnl": 0,
    "equity": 0.06978647965946733,
    "samples": 4,
    "wins": 3,
    "green": 5,
    "grossProfit": 0.1255218991496368,
    "grossLoss": 0.05573541949016947,
    "pf": 2.2521028871376156,
    "drawdown": 0.09576359114217092
   },
   "replay": {
    "net": -0.1684064924036759,
    "openPnl": 0,
    "equity": -0.1684064924036759,
    "samples": 7,
    "wins": 2,
    "green": 3,
    "grossProfit": 0.07423651688409359,
    "grossLoss": 0.24264300928776947,
    "pf": 0.30594953920988777,
    "drawdown": 0.18823674761111897
   }
  },
  {
   "name": "SOL-USDT break tp1.20_sl1.50 fixed",
   "symbol": "SOL-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.05896252637501818,
    "openPnl": 2.7755575615628914e-17,
    "equity": 0.058962526375018205,
    "samples": 4,
    "wins": 3,
    "green": 17,
    "grossProfit": 0.15496252637501845,
    "grossLoss": 0.09600000000000027,
    "pf": 1.6141929830731043,
    "drawdown": 0.1221584945525919
   },
   "replay": {
    "net": 0.040807193522144444,
    "openPnl": 0,
    "equity": 0.040807193522144444,
    "samples": 5,
    "wins": 3,
    "green": 13,
    "grossProfit": 0.1234550081221898,
    "grossLoss": 0.08264781460004537,
    "pf": 1.4937480043437474,
    "drawdown": 0.10482398256419358
   }
  },
  {
   "name": "AVAX-USDT break tp1.40_sl1.50 fixed",
   "symbol": "AVAX-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.10572201098765431,
    "openPnl": -2.7755575615628914e-17,
    "equity": 0.10572201098765428,
    "samples": 4,
    "wins": 3,
    "green": 26,
    "grossProfit": 0.1606285714725382,
    "grossLoss": 0.05490656048488389,
    "pf": 2.925489596398234,
    "drawdown": 0.08198623171863983
   },
   "replay": {
    "net": -0.19514068529972672,
    "openPnl": 0,
    "equity": -0.19514068529972672,
    "samples": 5,
    "wins": 1,
    "green": 10,
    "grossProfit": 0.029200709659569193,
    "grossLoss": 0.22434139495929592,
    "pf": 0.1301619331771888,
    "drawdown": 0.21086934173759722
   }
  },
  {
   "name": "LINK-USDT break tp1.20_sl0.50 fixed",
   "symbol": "LINK-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.10556378882975437,
    "openPnl": 0,
    "equity": 0.10556378882975437,
    "samples": 6,
    "wins": 3,
    "green": 15,
    "grossProfit": 0.33632910460947674,
    "grossLoss": 0.23076531577972242,
    "pf": 1.4574508455617328,
    "drawdown": 0.09599999999999996
   },
   "replay": {
    "net": -0.1429343161844747,
    "openPnl": 2.7755575615628914e-17,
    "equity": -0.14293431618447466,
    "samples": 5,
    "wins": 1,
    "green": 3,
    "grossProfit": 0.09496542585172807,
    "grossLoss": 0.23789974203620276,
    "pf": 0.3991825507623987,
    "drawdown": 0.23789974203620273
   }
  },
  {
   "name": "BNB-USDT rangeFade tp0.60_sl0.75 fixed",
   "symbol": "BNB-USDT",
   "indication": "rangeFade",
   "range": "short",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.044372066930411895,
    "openPnl": 0,
    "equity": 0.044372066930411895,
    "samples": 4,
    "wins": 3,
    "green": 4,
    "grossProfit": 0.08287309381847043,
    "grossLoss": 0.03850102688805854,
    "pf": 2.152490479264965,
    "drawdown": 0.0396485307713217
   },
   "replay": {
    "net": -0.10050963956484271,
    "openPnl": 2.7755575615628914e-17,
    "equity": -0.10050963956484268,
    "samples": 6,
    "wins": 2,
    "green": 4,
    "grossProfit": 0.05124082086553233,
    "grossLoss": 0.15175046043037504,
    "pf": 0.3376650108356162,
    "drawdown": 0.11693345592975245
   }
  },
  {
   "name": "ARB-USDT break tp1.80_sl0.50 breakeven",
   "symbol": "ARB-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.22556438422749048,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.22556438422749053,
    "samples": 4,
    "wins": 2,
    "green": 16,
    "grossProfit": 0.32156438422749034,
    "grossLoss": 0.09599999999999985,
    "pf": 3.349629002369696,
    "drawdown": 0.1053331497815119
   },
   "replay": {
    "net": -0.04076289554227701,
    "openPnl": -1.3877787807814457e-17,
    "equity": -0.04076289554227702,
    "samples": 7,
    "wins": 2,
    "green": 8,
    "grossProfit": 0.218630936520459,
    "grossLoss": 0.25939383206273603,
    "pf": 0.8428532582362318,
    "drawdown": 0.27866325201784803
   }
  },
  {
   "name": "SUI-USDT break tp1.20_sl1.00 fixed",
   "symbol": "SUI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.1338249466631779,
    "openPnl": 0,
    "equity": 0.1338249466631779,
    "samples": 4,
    "wins": 3,
    "green": 14,
    "grossProfit": 0.2298249466631781,
    "grossLoss": 0.0960000000000002,
    "pf": 2.394009861074767,
    "drawdown": 0.1699646722271138
   },
   "replay": {
    "net": 0.25348712737733975,
    "openPnl": 0,
    "equity": 0.25348712737733975,
    "samples": 5,
    "wins": 5,
    "green": 13,
    "grossProfit": 0.25348712737733975,
    "grossLoss": 0,
    "pf": 4,
    "drawdown": 0.06647393021947012
   }
  },
  {
   "name": "BCH-USDT break tp2.00_sl1.25 dynamic",
   "symbol": "BCH-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.06597519931563744,
    "openPnl": 0,
    "equity": 0.06597519931563744,
    "samples": 5,
    "wins": 4,
    "green": 17,
    "grossProfit": 0.09375876879580405,
    "grossLoss": 0.027783569480166623,
    "pf": 3.374612065693503,
    "drawdown": 0.08751063476651566
   },
   "replay": {
    "net": -0.06926576097845717,
    "openPnl": 1.3877787807814457e-17,
    "equity": -0.06926576097845716,
    "samples": 5,
    "wins": 3,
    "green": 11,
    "grossProfit": 0.08941212041783715,
    "grossLoss": 0.15867788139629432,
    "pf": 0.563481939833394,
    "drawdown": 0.16289046226189974
   }
  },
  {
   "name": "LTC-USDT break tp2.00_sl0.75 fixed",
   "symbol": "LTC-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.171755295699924,
    "openPnl": 0,
    "equity": 0.171755295699924,
    "samples": 4,
    "wins": 3,
    "green": 15,
    "grossProfit": 0.26775529569992446,
    "grossLoss": 0.09600000000000045,
    "pf": 2.7891176635408668,
    "drawdown": 0.09600000000000045
   },
   "replay": {
    "net": -0.16204053923281556,
    "openPnl": -2.7755575615628914e-17,
    "equity": -0.16204053923281558,
    "samples": 3,
    "wins": 0,
    "green": 12,
    "grossProfit": 0,
    "grossLoss": 0.16204053923281556,
    "pf": 0,
    "drawdown": 0.21343964203904497
   }
  },
  {
   "name": "ADA-USDT break tp1.80_sl1.50 fixed",
   "symbol": "ADA-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.07283142225573071,
    "openPnl": 0,
    "equity": 0.07283142225573071,
    "samples": 4,
    "wins": 3,
    "green": 22,
    "grossProfit": 0.12228126252186845,
    "grossLoss": 0.049449840266137746,
    "pf": 2.472834327952404,
    "drawdown": 0.07165173267340749
   },
   "replay": {
    "net": -0.03624595394773077,
    "openPnl": 2.7755575615628914e-17,
    "equity": -0.036245953947730745,
    "samples": 3,
    "wins": 1,
    "green": 11,
    "grossProfit": 0.0464077929337195,
    "grossLoss": 0.08265374688145027,
    "pf": 0.5614723431749791,
    "drawdown": 0.09026775906849047
   }
  },
  {
   "name": "HBAR-USDT break tp1.60_sl0.75 fixed",
   "symbol": "HBAR-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.28002897092734524,
    "openPnl": 0,
    "equity": 0.28002897092734524,
    "samples": 4,
    "wins": 3,
    "green": 26,
    "grossProfit": 0.31866263357688096,
    "grossLoss": 0.0386336626495357,
    "pf": 8.248315373761505,
    "drawdown": 0.07679011671663777
   },
   "replay": {
    "net": -0.14948965168493214,
    "openPnl": -2.7755575615628914e-17,
    "equity": -0.14948965168493217,
    "samples": 7,
    "wins": 2,
    "green": 12,
    "grossProfit": 0.13250725720724388,
    "grossLoss": 0.281996908892176,
    "pf": 0.46988904143594423,
    "drawdown": 0.26421060114703454
   }
  },
  {
   "name": "DOT-USDT break tp1.80_sl1.25 fixed",
   "symbol": "DOT-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.18554124837598662,
    "openPnl": 0,
    "equity": 0.18554124837598662,
    "samples": 4,
    "wins": 3,
    "green": 23,
    "grossProfit": 0.19930963085288883,
    "grossLoss": 0.013768382476902215,
    "pf": 14.475892951641189,
    "drawdown": 0.08126061104451929
   },
   "replay": {
    "net": 0.1801083681359798,
    "openPnl": 5.551115123125783e-17,
    "equity": 0.18010836813597986,
    "samples": 4,
    "wins": 3,
    "green": 18,
    "grossProfit": 0.1809917334870927,
    "grossLoss": 0.0008833653511128746,
    "pf": 204.88887554744713,
    "drawdown": 0.046675549919857034
   }
  },
  {
   "name": "NEAR-USDT break tp1.60_sl1.50 fixed",
   "symbol": "NEAR-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.045961374350730465,
    "openPnl": 0,
    "equity": 0.045961374350730465,
    "samples": 4,
    "wins": 2,
    "green": 27,
    "grossProfit": 0.11432523817116859,
    "grossLoss": 0.06836386382043812,
    "pf": 1.6723051007100893,
    "drawdown": 0.07528449471169064
   },
   "replay": {
    "net": -0.18359189492257816,
    "openPnl": -2.7755575615628914e-17,
    "equity": -0.18359189492257819,
    "samples": 5,
    "wins": 2,
    "green": 11,
    "grossProfit": 0.033794345768715664,
    "grossLoss": 0.2173862406912938,
    "pf": 0.15545761158226382,
    "drawdown": 0.24768786730578327
   }
  },
  {
   "name": "AAVE-USDT break tp1.80_sl1.50 fixed",
   "symbol": "AAVE-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.06160345999930762,
    "openPnl": 6.938893903907228e-18,
    "equity": 0.06160345999930763,
    "samples": 4,
    "wins": 2,
    "green": 20,
    "grossProfit": 0.1115817691596774,
    "grossLoss": 0.04997830916036977,
    "pf": 2.2326039242671296,
    "drawdown": 0.0827206781951972
   },
   "replay": {
    "net": -0.0495896098341935,
    "openPnl": -6.938893903907228e-18,
    "equity": -0.049589609834193506,
    "samples": 5,
    "wins": 3,
    "green": 13,
    "grossProfit": 0.09611075601041795,
    "grossLoss": 0.14570036584461143,
    "pf": 0.6596466347443458,
    "drawdown": 0.14570036584461143
   }
  },
  {
   "name": "UNI-USDT break tp2.00_sl0.75 dynamic",
   "symbol": "UNI-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.15,
   "pre": {
    "net": 0.03229883978707991,
    "openPnl": 0,
    "equity": 0.03229883978707991,
    "samples": 4,
    "wins": 2,
    "green": 18,
    "grossProfit": 0.1659571795669012,
    "grossLoss": 0.13365833977982128,
    "pf": 1.2416522593374018,
    "drawdown": 0.09599999999999972
   },
   "replay": {
    "net": 0.15302532960028678,
    "openPnl": 0,
    "equity": 0.15302532960028678,
    "samples": 5,
    "wins": 3,
    "green": 12,
    "grossProfit": 0.23097152551701053,
    "grossLoss": 0.07794619591672375,
    "pf": 2.9632174194078202,
    "drawdown": 0.06648051331269639
   }
  },
  {
   "name": "ATOM-USDT break tp2.00_sl1.50 fixed",
   "symbol": "ATOM-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.1341640786499874,
   "pre": {
    "net": 0.09412000158552371,
    "openPnl": 1.3877787807814457e-17,
    "equity": 0.09412000158552372,
    "samples": 5,
    "wins": 4,
    "green": 22,
    "grossProfit": 0.19012000158552378,
    "grossLoss": 0.09600000000000009,
    "pf": 1.9804166831825376,
    "drawdown": 0.09600000000000009
   },
   "replay": {
    "net": -0.11262888755118072,
    "openPnl": 2.7755575615628914e-17,
    "equity": -0.1126288875511807,
    "samples": 3,
    "wins": 0,
    "green": 17,
    "grossProfit": 0,
    "grossLoss": 0.11262888755118072,
    "pf": 0,
    "drawdown": 0.1572945006009179
   }
  },
  {
   "name": "FIL-USDT break tp1.80_sl0.75 dynamic",
   "symbol": "FIL-USDT",
   "indication": "break",
   "range": "wide",
   "requiredPf": 1.122474487139159,
   "pre": {
    "net": 0.04981940661763251,
    "openPnl": 0,
    "equity": 0.04981940661763251,
    "samples": 6,
    "wins": 4,
    "green": 17,
    "grossProfit": 0.24181940661763168,
    "grossLoss": 0.19199999999999917,
    "pf": 1.2594760761335038,
    "drawdown": 0.11806777401492752
   },
   "replay": {
    "net": -0.18050183352759214,
    "openPnl": -2.7755575615628914e-17,
    "equity": -0.18050183352759216,
    "samples": 6,
    "wins": 2,
    "green": 10,
    "grossProfit": 0.023104292685512694,
    "grossLoss": 0.20360612621310484,
    "pf": 0.11347542981752194,
    "drawdown": 0.21975999396143658
   }
  }
 ],
 "prePf": 0.48247921412377265,
 "samplesPre": 57504,
 "samplesLive": 91,
 "bookNetPre": 1.8733706314369472,
 "bookNetLive": -1.1810417515253855,
 "unavailable": [],
 "coverage": [
  {
   "indication": "break",
   "range": "short",
   "configs": 2876,
   "excluded": 4,
   "withCloses": 2876,
   "reachedSamples": 2732,
   "passed": 337,
   "bestPf": 1093.1277631184096,
   "selected": 0,
   "signalsPre": 138,
   "signalsReplay": 147
  },
  {
   "indication": "ema",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 838,
   "passed": 148,
   "bestPf": 123.73823595755537,
   "selected": 0,
   "signalsPre": 72,
   "signalsReplay": 166
  },
  {
   "indication": "break",
   "range": "wide",
   "configs": 2097,
   "excluded": 3,
   "withCloses": 2097,
   "reachedSamples": 1750,
   "passed": 492,
   "bestPf": 33.6881362307656,
   "selected": 15,
   "signalsPre": 138,
   "signalsReplay": 147
  },
  {
   "indication": "ema",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 353,
   "passed": 24,
   "bestPf": 4,
   "selected": 0,
   "signalsPre": 72,
   "signalsReplay": 166
  },
  {
   "indication": "rangeFade",
   "range": "short",
   "configs": 2880,
   "excluded": 0,
   "withCloses": 2880,
   "reachedSamples": 1201,
   "passed": 123,
   "bestPf": 2.782477911650554,
   "selected": 2,
   "signalsPre": 66,
   "signalsReplay": 88
  },
  {
   "indication": "rangeFade",
   "range": "wide",
   "configs": 2100,
   "excluded": 0,
   "withCloses": 2100,
   "reachedSamples": 487,
   "passed": 31,
   "bestPf": 2.1732377149084496,
   "selected": 1,
   "signalsPre": 66,
   "signalsReplay": 88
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
| 2026-11-29 12:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-11-29 13:00 | 0 | 0 | 0 | 0.0000 | 0.0000 | 0.0000 | 1.000 | 0.0000 |
| 2026-11-29 14:00 | 0 | 0 | 0 | 0.0000 | 0.0426 | 0.0426 | 1.000 | 0.0000 |
| 2026-11-29 15:00 | 0 | 0 | 0 | 0.0000 | -0.0005 | -0.0005 | 1.000 | 0.0000 |
| 2026-11-29 16:00 | 0 | 0 | 0 | 0.0000 | 0.0286 | 0.0286 | 1.000 | 0.0000 |
| 2026-11-29 17:00 | 1 | 1 | 0 | 0.0586 | -0.0964 | -0.0378 | 4.000 | 0.0586 |
| 2026-11-29 18:00 | 2 | 2 | 0 | 0.0825 | 0.1744 | 0.2569 | 4.000 | 0.1411 |
| 2026-11-29 19:00 | 3 | 2 | 1 | -0.0095 | -0.1953 | -0.2049 | 0.889 | 0.1316 |
| 2026-11-29 20:00 | 0 | 0 | 0 | 0.0000 | -0.0907 | -0.0907 | 1.000 | 0.1316 |
| 2026-11-29 21:00 | 6 | 0 | 6 | -0.4442 | 0.0123 | -0.4320 | 0.000 | -0.3126 |
| 2026-11-29 22:00 | 3 | 1 | 2 | -0.0722 | 0.1230 | 0.0509 | 0.568 | -0.3848 |
| 2026-11-29 23:00 | 5 | 1 | 4 | -0.2347 | -0.1971 | -0.4318 | 0.180 | -0.6195 |
| 2026-11-30 00:00 | 1 | 0 | 1 | -0.0470 | 0.0855 | 0.0385 | 0.000 | -0.6665 |
| 2026-11-30 01:00 | 3 | 0 | 3 | -0.1717 | 0.0291 | -0.1425 | 0.000 | -0.8381 |
| 2026-11-30 02:00 | 1 | 0 | 1 | -0.0766 | 0.0831 | 0.0065 | 0.000 | -0.9147 |
| 2026-11-30 03:00 | 1 | 0 | 1 | -0.0771 | 0.0549 | -0.0223 | 0.000 | -0.9918 |
| 2026-11-30 04:00 | 0 | 0 | 0 | 0.0000 | -0.0045 | -0.0045 | 1.000 | -0.9918 |
| 2026-11-30 05:00 | 0 | 0 | 0 | 0.0000 | -0.0330 | -0.0330 | 1.000 | -0.9918 |
| 2026-11-30 06:00 | 0 | 0 | 0 | 0.0000 | -0.0166 | -0.0166 | 1.000 | -0.9918 |
| 2026-11-30 07:00 | 2 | 1 | 1 | -0.0347 | 0.0062 | -0.0285 | 0.548 | -1.0265 |
| 2026-11-30 08:00 | 0 | 0 | 0 | 0.0000 | 0.0004 | 0.0004 | 1.000 | -1.0265 |
| 2026-11-30 09:00 | 0 | 0 | 0 | 0.0000 | -0.0865 | -0.0865 | 1.000 | -1.0265 |
| 2026-11-30 10:00 | 3 | 0 | 3 | -0.1529 | 0.1097 | -0.0432 | 0.000 | -1.1794 |
| 2026-11-30 11:00 | 1 | 0 | 1 | -0.0472 | -0.1086 | -0.1558 | 0.000 | -1.2266 |
| 2026-11-30 12:00 | 1 | 0 | 1 | -0.0846 | -0.0007 | -0.0853 | 0.000 | -1.3112 |
| 2026-11-30 13:00 | 4 | 0 | 4 | -0.2047 | 0.1429 | -0.0618 | 0.000 | -1.5159 |
| 2026-11-30 14:00 | 0 | 0 | 0 | 0.0000 | -0.0236 | -0.0236 | 1.000 | -1.5159 |
| 2026-11-30 15:00 | 4 | 2 | 2 | 0.0329 | 0.0096 | 0.0424 | 1.488 | -1.4830 |
| 2026-11-30 16:00 | 1 | 1 | 0 | 0.0105 | -0.0749 | -0.0644 | 4.000 | -1.4726 |
| 2026-11-30 17:00 | 1 | 0 | 1 | -0.0499 | -0.0212 | -0.0711 | 0.000 | -1.5225 |
| 2026-11-30 18:00 | 1 | 0 | 1 | -0.0223 | 0.0520 | 0.0297 | 0.000 | -1.5448 |
| 2026-11-30 19:00 | 1 | 1 | 0 | 0.0537 | 0.0304 | 0.0841 | 4.000 | -1.4911 |
| 2026-11-30 20:00 | 0 | 0 | 0 | 0.0000 | -0.1363 | -0.1363 | 1.000 | -1.4911 |
| 2026-11-30 21:00 | 3 | 2 | 1 | -0.0238 | -0.0137 | -0.0375 | 0.687 | -1.5149 |
| 2026-11-30 22:00 | 9 | 4 | 5 | -0.0415 | 0.1562 | 0.1147 | 0.879 | -1.5564 |
| 2026-11-30 23:00 | 2 | 2 | 0 | 0.1228 | 0.1370 | 0.2598 | 4.000 | -1.4336 |
| 2026-12-01 00:00 | 1 | 1 | 0 | 0.0126 | -0.1871 | -0.1745 | 4.000 | -1.4210 |
| 2026-12-01 01:00 | 1 | 0 | 1 | -0.0535 | -0.0041 | -0.0576 | 0.000 | -1.4745 |
| 2026-12-01 02:00 | 10 | 9 | 1 | 0.4344 | 0.0828 | 0.5171 | 6.298 | -1.0402 |
| 2026-12-01 03:00 | 1 | 1 | 0 | 0.1139 | 0.2325 | 0.3463 | 4.000 | -0.9263 |
| 2026-12-01 04:00 | 0 | 0 | 0 | 0.0000 | -0.2456 | -0.2456 | 1.000 | -0.9263 |
| 2026-12-01 05:00 | 1 | 0 | 1 | -0.0030 | -0.2362 | -0.2392 | 0.000 | -0.9293 |
| 2026-12-01 06:00 | 1 | 1 | 0 | 0.0311 | -0.1492 | -0.1181 | 4.000 | -0.8982 |
| 2026-12-01 07:00 | 0 | 0 | 0 | 0.0000 | 0.1066 | 0.1066 | 1.000 | -0.8982 |
| 2026-12-01 08:00 | 1 | 0 | 1 | -0.0875 | -0.0978 | -0.1853 | 0.000 | -0.9857 |
| 2026-12-01 09:00 | 1 | 0 | 1 | -0.0539 | 0.1452 | 0.0913 | 0.000 | -1.0396 |
| 2026-12-01 10:00 | 1 | 0 | 1 | -0.0410 | 0.1769 | 0.1358 | 0.000 | -1.0807 |
| 2026-12-01 11:00 | 14 | 4 | 10 | -0.1004 | -0.0019 | -0.1023 | 0.275 | -1.1810 |
