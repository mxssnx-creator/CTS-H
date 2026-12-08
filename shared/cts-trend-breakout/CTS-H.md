# CTS-H integration

The one-minute Settings list offers three additional opt-in indications. Activity breakout uses a 20-bar channel and recent price and volume activity at 1m. Confirmed breakout uses a ten-bar 5m channel and a 15m trend confirmation. Trend efficiency uses ten bars with a 5m primary frame, 15m and 30m trend confirmation and an efficiency floor of 0.50. The adapter shares one minute feature pass across the three sources. The native settings still decide which fixed or managed strategy brackets to research.

The native 50-symbol replay over two 24-hour folds found 185 indication, bracket and direction groups with at least one settled post-Base outcome. Zero were net positive in both folds. The strongest 5+15+30m Trend Efficiency short used TP 0.60 ATR and a stop 1.75 times TP. It settled nine trades at PF 1.105 in one fold and had an empty second fold. The exact native measurements are retained in `native-h-results.json`.

```bash
node scripts/replay-post-base.ts ./candles 2026-11-10T17:01:00Z 2026-11-11T17:01:00Z
```
