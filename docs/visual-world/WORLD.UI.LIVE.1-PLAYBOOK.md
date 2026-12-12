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
- R3 CI: failure (48924319361)
- Fetch/Compare/Merge: skipped
- Fresh native smoke: skipped
- Backup and push: skipped
- Exact Cloudflare files and actual index browser: skipped
- Candidate: 
- Observed main: 8b6892ff884e23f9d73470aa949a5189f98bed3f
- Release run: https://github.com/Whoisnicko/StopHumans/actions/runs/48924430373
- Live site: https://stophumans.pages.dev/index.html
- Next: only if all controls passed, visual playtest optional; otherwise resolve only failing gate. QA.FINAL.4D.4 must remain intact.

## Final Production Gate — 2026-12-12
- R4 CI: success (48924493028)
- Fetch/Compare/Merge: success
- Fresh native smoke: success
- Backup and push: success
- Exact Cloudflare files and actual index browser: success
- Candidate: d67be4890739d44b86de719949e5fb5671ffcb9c
- Observed main: d67be4890739d44b86de719949e5fb5671ffcb9c
- Release run: https://github.com/Whoisnicko/StopHumans/actions/runs/48924529683
- Live site: https://stophumans.pages.dev/index.html
- Next: only if all controls passed, visual playtest optional; otherwise resolve only failing gate. QA.FINAL.4D.4 must remain intact.
