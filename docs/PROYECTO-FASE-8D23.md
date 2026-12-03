# STOP HUMANS V8D.2.3 — Warlord HUD Fit
V8D.2.2 player validation 5/5 with one issue: skills require scrolling. Compact campaign Warlord grid merges HP/Rage/Deploy into one row, retains level and XP, single icon row (4/5 skills) with existing art and keyboard controls. Text fallback remains two columns. Height-aware fit observes actual panel and content, limits local scale reduction to 72% of approved scale, never hides overflow until measured fit succeeds. Extremely small layouts retain scroll as accessibility fallback. No field, economy, saves, Summoner, Sandbox or Academy changes. Real browser validation pending.
## QA
Phase 8B: 35 checks passed
Ember Exchange: 26 checks passed
Ember economy 25 checks + 4 integration assertions
Guardian Forge: 35 checks + 4 integration assertions passed
Armory: 46 checks + 4 integration assertions passed
Skill Mastery: 44 checks + 6 integration assertions passed
XP rebalance: 42 checks + 4 integration assertions passed
XP HUD: 16 checks + 5 integration assertions passed
HUD fit: 6 checks + 8 integration assertions passed
Actual JS with simulated DOM/storage; no full game browser test.
Production: https://stophumans.pages.dev/?v=8d23
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=8d23
GitHub: https://github.com/Whoisnicko/StopHumans
