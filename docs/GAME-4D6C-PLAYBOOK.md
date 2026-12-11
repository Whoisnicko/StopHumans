# GAME.4D.6C — Synergy Testing / Playbook
Production (unchanged): https://stophumans.pages.dev/?v=game4d5a
Test mode (unchanged): https://stophumans.pages.dev/?testMode=on&v=game4d5a
Experimental branch: https://github.com/Whoisnicko/StopHumans/tree/lab-game4d6c-synergy
CI: https://github.com/Whoisnicko/StopHumans/actions/runs/48708057311
No experimental Cloudflare deployment. The lab runs the real browser engine in a local HTTP server.
Reproduce: checkout lab-game4d6c-synergy; npm install --prefix /tmp/game4d6c playwright; /tmp/game4d6c/node_modules/.bin/playwright install chromium; NODE_PATH=/tmp/game4d6c/node_modules node tools/balance/game4d6c-synergy-lab.cjs
Evidence: game4d6c-evidence/results.json, uploaded as CI artifact. Check 1,248 rows, identical enemy rosters and field widths across matched scenario/seed; no browser errors; finite damage and resources; cap four cataclysms.
Protocol: Forest 4 / Cathedral 5 Nightmare, four seeds, tier 2, 18 starting souls, fixed wave and levels. Baseline 15 builds x three spell policies, 10 additional variants x five focus builds x adaptive/mixed, plus no-magic control for each. Single-wave comparisons; no campaign purchase/merge costs or reinvestment simulated. Costs of infusions charged. Card hand fixed, card use through actual engine, no additional purchases. Card damage metric excludes delayed zone damage attribution. Synergy exposure counts active guardian-rule seconds, not causal effect. Ancestral Altar changes max segments, compare percentage and absolute separately. Army composition changes are packages, not isolated synergies.
Do not promote this branch or change production balance without approval.