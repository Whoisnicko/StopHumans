# Stop Humans — BAL.5C Economic Calibration / Sensitivity
2026-12-03. Experimental only. BAL.5B corrected run 47214464750: 80 paths, 400 waves, 0 errors. See bal5b-screening-summary.json.
## Experiment
tools/balance/economy-bal5c.cjs uses BAL5B adapter with exact anchors and independent opt-in profiles, no runtime edits:
- reference: unchanged BAL5B Journey2.
- overflow1: 3 -> 1 Soul on full guardian overflow (summon, merge leftovers and crypt recruit); not sale prices.
- flexSpend: same prices and rewards, spend excess on legal field slots, spins and cards with 8-Soul cushion; avoids paid spins if field and bench full.
- combined: overflow1 + flexSpend.
- casualMerge: plain policy but enables merge, no change to holds/combat.
- casualCombat: plain policy but optimized combat, no merge/hold change.
- casualBoth: both. 
Six paired new seeds 3201–3206; two heroes, Valley Normal/Veteran; 4 economy profiles x 4 policies plus 3 casual ablations x plain = 456 planned paths, up to 2280 waves. Report includes end gold, pre-last battle gold, wins/loss/timeouts, wall, time, rank3, hero deaths/share. Comparisons are deterministic paired sensitivity, not population win rates. Reference and treatments retain fixed Volcano Heart and simplified card/blessing policy. No prices finalized; overflow1 is a candidate only. 
CI https://github.com/Whoisnicko/StopHumans/actions/runs/47215641220 . At launch run in progress; inspect output and failures. Do not infer conclusions before results.
## Next gates
Analyze matched outcomes, surplus and marginal utility; actual scrolls and merchant eligibility; wider regions, level progression, save migration and browser parity in BAL6. Runtime/main/production untouched.
## Corrected CI run
Initial run 47215641220 failed before sensitivity results with ReferenceError: require is not defined in isolated module. Fixed by injecting Node require (0e731179eaa4f8d992768084ea6decaeb69004fb). Rerun https://github.com/Whoisnicko/StopHumans/actions/runs/47215818297 passed syntax check; full sensitivity still running at last inspection. No results claimed.
