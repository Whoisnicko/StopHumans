# STOP HUMANS — BAL.6 integration acceptance checklist
Status: proposed handoff; no implementation or deployment claimed. Base: dev/bal5-economy candidate bal5c.2; candidate J combat; existing production remains untouched.
## BAL.6A — full regional campaign simulation
- All 5 regions: valley, forest, frozen, ashen, cathedral; Normal/Veteran/Nightmare; both heroes; paired seeds; report wins, losses, timeouts independently.
- Include novice, intermediate, optimized; separate hero decision quality from merge, hold and purchase strategy. Include constrained armies and damaged altar so artifact defense and Nightmare pressure are observable.
- Compare reference overflow 3 vs candidate 1. Verify actual legal merchant offers, card append/removal/copy caps, scroll debit/unlock, infusion effects, purchase timing; avoid automatically spending player resources.
- Measure progression with real XP and Ember receipt validators; distinguish repeat, first clear and challenge awards, and actual upgrade eligibility. No persistent player saves in lab.
- Audit previous timeouts and reserve-to-field stacking cap; reproduce in isolated runtime before fixing.
- Acceptance: zero invalid transactions, no duplicate receipts, no capacity breach, exact replay determinism; no timeout silently classified as win. Report distributions and sample sizes, not just means. Balance targets to be agreed after observed distributions.
## BAL.6B — playable isolated integration
- Create separate integration branch from verified current preview base after reconciling concurrent visual/audio changes; avoid overwriting unrelated work.
- Integrate only accepted combat/economic rules with explicit configuration, real Journey transactions and Hades access; keep existing cards/scroll access and semantics; safe migration for old runs. No profile writes in offline tests.
- Browser tests: new and old save, refresh mid-prep, repeated purchase/route click, defeat, boss death, region unlock, responsive HUD, audio/visual regressions. Verify actual Cloudflare preview URL before providing it.
- User playtest with checklist, comparison against current version, explicit approval before production release. Production https://stophumans.pages.dev/; existing preview https://preview-infernal-engine.stophumans.pages.dev/?v=8d3a1 (not BAL6); no new deployment yet.
GitHub https://github.com/Whoisnicko/StopHumans/tree/dev/bal5-economy
