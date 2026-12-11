# GAME.4D.7A — Combined Validation
## Candidate
Baseline: 583c115e75d6d55278c5ceb067dfcb0067aabfe8. Candidate workflow commit: 82e8c17b1685ff45795e7b601f261fa957ab322f. Main not modified.
Candidate changes: direct fusion cost = round(0.8 * combined original quickcast costs): Glacial 40, Maelstrom 36, Citadel 48, Soul Nova 48, Horizon 44 MP. Soul Nova retains up to 16 MP refund. Barrier duration 7s at T1/T2/T3; original cost 30, cooldown 18, absorption and mastery splash unchanged. No new damage, changes to cooldowns, cataclysm limits, ritual cost, wall HP, HUD layout, Warlord or campaign economy. Grimoire distinguishes direct and reactive costs.
## Verification as of this report
CI: https://github.com/Whoisnicko/StopHumans/actions/runs/48710190100
Regression job 149731240229: success; five unit suites and Playwright browser regression. Playable job 149731240758: success, ZIP artifact ID 16484777828. Candidate link: https://github.com/Whoisnicko/StopHumans/actions/runs/48710190100/artifacts/16484777828.
Three simulation jobs (T1 149731240872, T2 149731240581, T3 149731240562) have completed successfully; see final results below. 7560 planned combats, 3780 matched comparisons; five maps, three difficulties, 15 builds, three policies. Exact baseline files served through separate browser context, candidate serves committed files. Eight matched seeds for Forest and Cathedral, four for Valley, Frozen and Ashen. Fixed armies and neutral progression. Simulated policies are heuristics; no campaign reinvestment or real player validation. Difficulty and map are confounded by design; compare paired treatment/control within each scenario, not causal comparisons between maps.
## Acceptance gate
Review per-tier and per-scenario paired outcome flips, altar/army HP, spell count, net mana, shield absorption, no unexpected reactive/direct damage changes; no large deterioration in a tier; manual player playtest of all costs, Barrier, free ritual, reactivity, cancellation and Warlord. Assess combined data rather than assume additive benefit. If validation fails, isolate adjustment. No promotion without explicit approval. No Cloudflare candidate preview confirmed; local playable artifact available.
## Links
Production https://stophumans.pages.dev/?v=game4d5a
Candidate branch https://github.com/Whoisnicko/StopHumans/tree/candidate-game4d7a-combined
Playbook docs/GAME-4D7A-PLAYBOOK.md
## Final results — verified all three tiers

CI 48710190100: all five jobs passed. 7,560 combats / 3,780 matched comparisons. Baseline 3,079 wins; candidate 3,150 (+71 net, +1.88 percentage points). 134 loss-to-win and 63 win-to-loss pairs.

| Policy | Baseline wins /1260 | Candidate wins /1260 | Net wins | Mean shield absorption baseline → candidate |
|---|---:|---:|---:|---:|
| direct | 831 | 850 | 19 | 49.80 → 75.20 |
| adaptive | 1016 | 1070 | 54 | 38.02 → 44.10 |
| mixed | 1232 | 1230 | -2 | 81.81 → 102.72 |

Adaptive wins: T1 311→342; T2 334→344; T3 371→384. Direct T1 274→270 is a small regression, including Cathedral 11→5/120. Hybrid T3 Forest 120→118/120. Adaptive Cathedral improves 157→215/360 across tiers. No timeouts. These results support keeping the combined candidate for manual playtest, not immediate deployment. Experimental conditions are paired scripted policies and fixed armies, not a human player or full campaign. Production remains at baseline 583c115. Full results: docs/balance/GAME-4D7A-combined-summary.json.
