# JOURNEY.3F — Handoff / QA recovery
Date: 2026-12-11 ART. Status: experimental, QA pending. Do not promote.
Branch: dev/journey-3f-art. Previous verified head: 0655a3263c8e3555b13688ad407f37f9ab28d852.
Production observed: 2655fae2198b7a2a7b0e919b95c65ab57ce31c58 (main).
Repository: https://github.com/Whoisnicko/StopHumans
Production (README): https://stophumans.pages.dev/
Lab source: https://github.com/Whoisnicko/StopHumans/blob/dev/journey-3f-art/dev/journey/journey3f.html
Cloudflare branch preview URL/deployment not verified; do not treat production /dev/journey as this branch.

## Scope and decisions
Preserve original five embedded 1600x832 cartographies, existing 3E illustrations, routes, rewards, narrative, hero sprites, Canvas/SVG renderer and gameplay. 3E parent ee2e70139ccb2ab6c28185636c82c8675bb85a67 CI 48735739482 succeeded. 3F CI 48912865871 failed at test line 5:3703 (30s wait for premiumAtmos.hidden after changing prefers-reduced-motion). Artifact 16589901124 contains five evidence files, no final pass report; no visual review claimed.
Fix: atmospheric animation loop now hides and clears its canvas when reduced motion, disabled weather or document visibility stops it; explicit legacy MediaQueryList listener fallback. No timing or gameplay change. Test now verifies live reduce, motion restoration, initial reduced-motion load, and writes state diagnostics on failed transition. Root cause of missed event is not independently proven; mitigation must pass CI.
## Compare / parallel work
At baseline main diverged: experimental +6/-26; journey-development +3/-26 and experimental +3/-0 vs journey-development. Main changes touch runtime, including index and engine. Comparisons against dev/visual-world, dev/summoner-visual, human-army-animation, audio-development, dev/world-ui-chambers returned no changed paths under dev/journey or journey3f workflow; other branches not exhaustively checked. No merge to main or other branches. Keep branch-only validation; production integration requires fresh fetch, comparison, merge in integration candidate, full campaign tests and explicit release gate.
## Files
- dev/journey/journey3f.html
- dev/journey/journey3f-assets.test.cjs
- dev/journey/HANDOFF.md (this file)
## Test gate / next
Trigger existing branch push workflow. Retrieve CI result and artifact; verify all 10 hero-region travels, art decoding, import/fallback, reduced motion both directions, mobile width, zero JS errors. Verify deployed preview independently. If fail, diagnose from logs and reduced-motion-failure.json. If pass, next proposed phase: JOURNEY.3G route readability and real campaign/wave integration design, subject to sign-off; do not merge production. No user manual test required for this technical gate.
