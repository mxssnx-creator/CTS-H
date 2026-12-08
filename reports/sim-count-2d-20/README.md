# Diagnostic sims, one cached 48h / 20-market window (not judged)

Debugging output from the sim variants that compare the frozen config with the count model (`count`) on one cached
capture (`SIM_CAPTURE`). The window was looked at during development, so none of these numbers is a result. The forward
ledgers are the judge. See `docs/positive-pf-checklist.md`.

- `frozen/`: the frozen config (`SIM_VARIANT=frozen`).
- `count/`: the Block count model (`SIM_VARIANT=count`). Net −0.056, PF 0.98, 72 closes.
