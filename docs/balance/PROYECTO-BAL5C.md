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

## Verified sensitivity results and provisional decision
Corrected run 47215818297 succeeded: 456 runs, 2270 waves, zero technical errors. Summary archived in bal5c-sensitivity-summary.json. Four full profiles (96 runs each): reference 77 wins/18 losses/1 timeout, mean end Souls 86.71, pre-last-fight 76.38; overflow1 77/18/1, 69.08/58.75; flexSpend 83/12/1, 45.05/34.64; combined 83/12/1, 32.53/22.04. Combined is 62.5% lower end Souls and six more wins on this sample. Timeouts are non-wins, not engine errors. Each profile has six paired seeds per hero/policy/difficulty; no broad win-rate inference.
Casual Warlord: baseline 1/12 wins; merge only 12/12; combat only 12/12; both 12/12. Mean Warlord falls per run baseline 4.83 in both difficulties; merge only 4.83/4.67, combat only .33/1.17, both 0/0. Summoner plain baseline 5/12; merge only 12/12; combat only 6/12; both 12/12. Strong evidence to prioritize fusion UX and tactical feedback rather than a global Warlord damage increase; not proof of balance across all regions.
Candidate frozen in tools/balance/economy-candidate-bal5c.json: combined, overflow 1, Journey2 max 2 visits/3 offers/1 purchase, existing prices, J combat, existing merge thresholds. Flex spending is a simulation policy only, not auto-spending gameplay. Keep reference overflow3 for comparative checks; reduced compensation may punish novice mistakes. No production edits. Actual artifact prices not calibrated yet. Remaining limitations include real merchant/scroll purchase and permanent rewards, variable relics, accurate hold>2 policy, browser save/UI parity, reserve-to-field stacking bug reproduction, and timeout investigation.
## Marginal artifact follow-up
tools/balance/economy-bal5c-artifacts.cjs runs matched controls without relic purchases vs one forced paid artifact at prep wave 2 or 5, four seeds per hero and Veteran/Nightmare, safe route, overflow1. 16 controls + 192 treatment paths = 208 planned, 1040 maximum waves. All six artifact definitions and prices are loaded and price drift checked. Track actual acquisitions, wall fraction, cleared waves, gold, rank3, extra spins, falls, and elapsed combat time only among pairs both winning. Forced purchase bypasses merchant schedule strictly for causal acquisition timing; no alternative spending modeled, so not a price-optimum test. Separate branch-only CI, no runtime deploy.