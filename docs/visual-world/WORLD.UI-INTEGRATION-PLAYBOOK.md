# WORLD UI — integration playbook
- GitHub integration branch: https://github.com/Whoisnicko/StopHumans/tree/integration-world-ui-codex-20261211
- Handoff: https://github.com/Whoisnicko/StopHumans/blob/integration-world-ui-codex-20261211/docs/visual-world/WORLD.UI-INTEGRATION.md
- Failed CI: https://github.com/Whoisnicko/StopHumans/actions/runs/48917917293
- Lab: https://menu-lab.stophumans.pages.dev/menu-lab?v=codex2c
- Production target: https://stophumans.pages.dev (new release not verified).
- Verify browser suite uses visible shared Back and reaches hero chambers. Check all original combat, save, viewport and Codex assertions. Re-fetch main; compare to exact successful candidate; preserve existing assets and concurrent work. Back up main; fast-forward only after full green CI. Verify live bytes of index, CSS, JS and relevant published assets; report any failure. Do not activate lab-only redesigns by copying demo state into gameplay.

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
