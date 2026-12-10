# Staged lanes: stable reference (v1.0.0)

**Priority: high.** This document defines the correct behaviour of the staged lane engine
(`src/lib/desk/stages.ts`). Use it as the reference for later issues, reviews and ports to other CTS projects.
The reference tests in `src/lib/desk/stages.reference.test.ts` enforce every rule below. A change that breaks one
of them is a regression unless this document is updated in the same change.

## Rules

1. **Base sets.** Every position configuration (indication x bracket x direction) is its own lane. Long and short
   are separate lanes. A Base lane evaluates every entry its signal gives, continuously, on closed candles.
2. **Evaluation uses closed positions only.** After each close the lane re-evaluates its last N closed results.
   Open positions never count.
3. **Enough samples.** A lane with fewer closed results than the stage's minimum sample count is not evaluated and
   is invalid.
4. **Validation.** A lane is valid when its last-N results have positive net, PF at or above the stage minimum,
   lifetime PF at or above the minimum, drawdown within the cap, a non-losing recent run and (when set) a
   significance level (`minZ`). **Every stage's minimum PF is above 1.**
5. **Only validated lanes continue.** An entry is *active* when the lane is valid at the moment it opens. Only
   active entries go to the next stage.
6. **New sets per lane.** The first time a lane is valid it creates its own complete new set for the next stage:
   one lane per variant. The set is created once and kept.
7. **Fresh sets.** A new set starts from new, with no prior evaluations. It takes the lane's open positions that
   were opened while the lane was valid (fast-forwarded to the current candle), then every later active entry of
   the lane. It evaluates its own closed results and, when valid, creates its own next set the same way, at any
   depth. (`seed: "evals"` is an opt-in alternative that starts a set from the lane's last-N evaluations.)
8. **Stage ranges.** Base and Real evaluate the last 50 results. Main evaluates the short range of the last 10.
9. **Pauses** apply after a win or a loss, independently for long and short.
10. **No lookahead.** A close depends only on candles up to that close. Entries fill at the next open after the
    signal candle. When the stop and target are both touched in one candle, the stop fills.

## What "PF stays high" means

PF stays high through the stages **when Base has a persistent edge**. The reference test R1 plants a persistent
edge in synthetic candles: realized PF stays above 1.25 at Base, Main, Real and in the book, with hundreds of
orders. R2 shows that without an edge nothing reaches the book.

On real BingX data (December 2026, 40 perps, 30 days, 15m, 0.14% round trip), Base lanes validated at PF of about
2.7 realized about 0.7 on their next trades. That is a property of the indications, not of the stages. Check new
indications with the same tests before you expect a high realized PF.

## Tests

| Test | Rule |
|---|---|
| R1 | A real edge keeps PF above 1.25 at every stage with many orders |
| R2 | No edge, no book orders |
| R3 | Next-stage lanes = variants x lanes that ever validated |
| R4 | Fresh sets get exactly their lane's active-valid entries and start with no evaluations |
| R5 | Validity follows closed results only; too few samples is invalid |
| R6 | Minimum PF above 1 at every stage |
| C1 | No lookahead |
| C2 | Percent brackets time-exit at their minute hold |
| L1-L3 | Symbol independence, determinism, internal consistency, performance |
| G1 | Regression snapshot of a fixed dataset |

Run them with `node --experimental-strip-types --test src/lib/desk/stages*.test.ts`.
