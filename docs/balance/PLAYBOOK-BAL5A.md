# Stop Humans! — BAL.5A PLAYBOOK
Repository https://github.com/Whoisnicko/StopHumans
Experimental source https://github.com/Whoisnicko/StopHumans/tree/dev/bal5-economy
Production https://stophumans.pages.dev/ (untouched)
Existing gameplay preview https://preview-infernal-engine.stophumans.pages.dev/?v=8d3a1 (does NOT contain BAL.5)
BAL.5 Cloudflare playable URL: not deployed or verified; offline only.
## Reproduction
Checkout dev/bal5-economy. Node modern, no dependencies.
```
node tools/balance/economy-bal5a.cjs
node tools/balance/test-journey-bal5a.cjs
```
Expected main summary 5000 simulated economy paths, 20003 checks, 18000 spin comparisons. Journey test expected 30000 checks, 1000 seeds. Code executed via JS isolate; CLI reproduction remains to be independently verified.
## Handoff
Read docs/balance/PROYECTO-BAL5A.md and bal5a-economy.json. Next BAL.5B real economy adapter and unified schedule, marginal valuation. No merge into main, no storage changes, no claim of balance acceptance. Preserve visual/audio branch work.
