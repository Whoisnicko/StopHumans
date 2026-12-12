# WORLD.UI.LIVE.1 playbook
Production https://stophumans.pages.dev (old four presentations still active).
Reference https://menu-lab.stophumans.pages.dev/menu-lab?v=codex2c
Branch https://github.com/Whoisnicko/StopHumans/tree/integration-live-world-ui-20261211
Handoff https://github.com/Whoisnicko/StopHumans/blob/integration-live-world-ui-20261211/docs/visual-world/WORLD.UI.LIVE.1.md
Open actual index.html (not menu-lab.html). Home: check frame, mask, wallet, fullscreen and routes. Warlord: verify real stats and skill/gear progression. Summoner: verify actual four slots, learned spells and saved changes. Codex: eight chapters, live mechanical data, bounded animations and navigation. All four must be visibly upgraded before release. Preserve saves and compare branches before any push. No preview or production parity claim until evidence.

## Reconciled release
Branch https://github.com/Whoisnicko/StopHumans/tree/integration-live-world-ui-reconciled-20261211
R2 evidence https://github.com/Whoisnicko/StopHumans/actions/runs/48923069519/artifacts/16593788020
Main advanced to 8b6892f; merge and test exact current main first. Verify native Codex regional records, real Summoner drag/save and Warlord armory/mastery routes, five viewports, no mock labels, profile persistence, campaign smoke and gameplay regression. Use actual index, not lab. No production promotion until successful combined acceptance and live verification.


## Final Production Gate — 2026-12-12
CI 48923715619: reconciled source, assets, five native viewports and actual drag replacement/swap with save in temporary TEST_MODE PASS; native boss/combat/menu PASS. Old test-chambers failed expecting classic map directly; current QA.FINAL.4D.4 launcher must open first, then Classic. Updated test to exercise launcher/cancel/classic. Added ordinary browser profile fixture (TEST_MODE off) checking locked spell, drag, draft isolation, durable save and reload in test-native-world-ui.cjs. R3 CI 48924319361 source and unit PASS, browser install failed because ubuntu-latest is Ubuntu 26.04 and Playwright 1.51.1 does not support it. R4 uses ubuntu-24.04 as existing QA.FINAL.4D.4. Main at 8b6892f before promotion; no native release yet. Guarded R3 release 48924430373 cannot pass failed prerequisite. Final promotion must use exact successful R4 merge, fresh main comparison, backup and Cloudflare browser evidence.
