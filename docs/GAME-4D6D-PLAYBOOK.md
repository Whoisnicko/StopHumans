# GAME.4D.6D — Targeted Rebalance Playbook
Production untouched: https://stophumans.pages.dev/?v=game4d5a
Test mode: https://stophumans.pages.dev/?testMode=on&v=game4d5a
GitHub: https://github.com/Whoisnicko/StopHumans/tree/lab-game4d6d-targeted-rebalance
CI: https://github.com/Whoisnicko/StopHumans/actions/runs/48708992817
Baseline: 583c115e75d6d55278c5ceb067dfcb0067aabfe8.
Reproduce: npm install --prefix /tmp/game4d6d playwright; /tmp/game4d6d/node_modules/.bin/playwright install chromium; NODE_PATH=/tmp/game4d6d/node_modules node tools/balance/game4d6d-rebalance-lab.cjs
Only lab HTTP server patches response source; no production engine files edited. Artifact game4d6d-evidence/results.json.
Protocol: Forest 4 and Cathedral 5 Nightmare, 8 seeds each, same scenario/loadout/policy matched to baseline. Tier 2, fixed army, 18 starting souls, no cards/infusions/relics. 720 baseline runs, 480 each cost and damage, 320 barrier duration, 288 Citadel HP; 2288 total. Cost -20% direct; damage +35% normal target formula and shared budget direct (boss individual caps and base formula retained; budget may indirectly increase boss damage); Barrier +2s duration; Citadel +35% wall HP in both modes. One factor at a time. No cumulative combination tested. Track wins, paired flips, altar, army, MP, damage, wall contact time/HP consumed and shields. No experimental Cloudflare deployment. Before integration verify candidate combination, regressions, actual player experience, then request approval.