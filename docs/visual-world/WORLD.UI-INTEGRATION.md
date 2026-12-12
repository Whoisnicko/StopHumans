# WORLD UI — Production integration handoff
Date: 2026-12-11 ART
Status: BLOCKED; no production push. User authorizes promotion only if every gate passes.
Main verified 2655fae2198b7a2a7b0e919b95c65ab57ce31c58; lab 206c85c81c682bb404a3c4dec9f182985b4c176e. Integration branch integration-world-ui-codex-20261211, initial gate head e9c3c9582f5b5281988c5f95a1bf36e928a362d1. Prior compare 66 ahead/80 behind. PR #12 reverse reconciliation remains open; do not merge directly.
CI 48917917293 job 150449488274: isolated merge succeeded, seven unit suites passed, real boss/spell browser test passed. test-game4d5a.cjs:26 timed out clicking hidden native Summoner Back (world2-native-back); remaining browser and lab checks skipped. Candidate was not pushed by CI. Evidence artifact 16591419029. This is a proven selector mismatch, not proof of correct replacement navigation.
Correction planned: update browser test to click visible #worldSharedBack and explicitly assert heroChambersView visible; preserve all existing mechanics checks; change integration allowlist only to permit that test file. Run combined gate again; no production promotion unless full CI passes and main is re-fetched unchanged. Preserve original assets, parallel branches, and current production. Full visual redesigns remain lab-only until separate functional integration; no claim that they are active in index.html.
Next: verify revised workflow run and logs; compare actual tested merged candidate against current main, backup main, non-force fast-forward, verify Cloudflare bytes. If main moves, reconcile and re-test. No backup or deployment done for failed gate.
Lab: https://menu-lab.stophumans.pages.dev/menu-lab?v=codex2c
Production target: https://stophumans.pages.dev
GitHub: https://github.com/Whoisnicko/StopHumans/tree/integration-world-ui-codex-20261211
CI: https://github.com/Whoisnicko/StopHumans/actions/runs/48917917293

## Release gate — 2026-12-11 ART
Corrected selector gate CI 48918304046, source a724720ba72f494f2a57fef7e65c9ee26d10d9c3. Prior attempt 48918256285 failed workflow syntax, fixed before current run. Production browser regression, Codex data, responsive navigation and bounded motion passed at last observation; remaining checks not yet confirmed. Current main 2655fae2198b7a2a7b0e919b95c65ab57ce31c58. Rechecked QA.FINAL.4D, HUMAN.B52O, Journey.3G and Fire R5 branches; no unapproved parallel merge. Release branch release-world-ui-codex-20261211 records conditional release and outcome. Publish only after CI 48918304046 succeeds, exact candidate merge parents and branch heads match, backup succeeds and main is unchanged. Verify Cloudflare exact bytes after push. Laboratory redesigns remain demo-only; only WORLD.UI.2A hooks activate in live index. No production push yet.
CI: https://github.com/Whoisnicko/StopHumans/actions/runs/48918304046
Release: https://github.com/Whoisnicko/StopHumans/tree/release-world-ui-codex-20261211

## Recorded release outcome
- Gate: success
- Compare and backup: success
- Main push: success
- Cloudflare exact bytes: success
- Tested candidate: 184cee668813f1da45fbf6360ca1c6dbaf2bafa4
- Observed main: 184cee668813f1da45fbf6360ca1c6dbaf2bafa4
- Workflow: https://github.com/Whoisnicko/StopHumans/actions/runs/48918785759
- If all release controls passed: next WORLD.CODEX.2C.2, continuous motion/performance acceptance. Otherwise resolve only remaining gate failure. Do not claim full live UI redesign activation.
