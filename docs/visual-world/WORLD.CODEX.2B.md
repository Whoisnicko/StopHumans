# WORLD.CODEX.2B — Secrets of the Forbidden Archives

Status: technical validation passed; manual visual acceptance pending. Branch menu-lab only.
Base: 2cb539d438bbdd611952fa30a719a1ad1f46caa1; production observed 2655fae2198b7a2a7b0e919b95c65ab57ce31c58.
Previous Codex CI 48913479792 passed including exact published files. Global preview 48913479759 and Ice Regent 48913479768 failed their publication gates; local Ice tests passed. Codex succeeded later than both failures, suggesting propagation delay, not a proven infrastructure root cause.

Eight existing chapter themes: crypt bestiary, bronze military archive, crimson dossiers, astral grimoire, emerald cards, golden vault, glacial champions, spectral atlas. Existing chapter names and data unchanged; data blob 24997fa3c03df96a65c42aa02c591c6c8aa02249, approved cover preserved. Header uses existing official-art resolver with original fallback; detail composition differs by chapter, no new generated art, no state mutation or game logic changes. Scoped CSS and responsive layouts; no new animations in this phase.

Parallel check: dev/menu-lab, dev/world-ui-chambers and dev/visual-world are ancestors; human-army-animation, dev/journey-3f-art, dev/summoner-visual and dev/summoner-tier3-atlases have no overlapping UI paths in returned compare files. Do not merge production or parallel game branches. Branch divergence from main: 50 ahead, 80 behind before candidate.

Files: codex-lab.js/css, generated menu-lab.html and builder, three CI workflows, shared strict preview checker, report and playbook. CI retains existing checks, asserts immutable data blob, tests eight identities and 105 records on four viewports, captures actual pages. Shared checker tests clean and .html URLs on both preview hosts, retries for five minutes and requires all bytes on the same host. No false success if deployment is stale. No direct Cloudflare credential/config changes. Next: validate CI and artwork, then CODEX.2C motion.

## Validation handoff — 2026-12-11 (ART)
Verified candidate: 1de0e68cc3552c31371264f9a7c2643d88638e9f. Production observed: 2655fae2198b7a2a7b0e919b95c65ab57ce31c58. Before this documentation update, menu-lab was 51 ahead / 80 behind main. No merge or production write in this session.

GitHub Actions push runs for the candidate: Codex 48915178155, Cloudflare 48915178171, Ice Regent 48915178179, Summoner 48915178199, viewport 48915178206: all completed success. Codex job 150440266683 logs confirm DATA PASS 105, all four viewport PASS (1366x768, 1920x1080, 3440x1440, 390x844), eight identities and 105 total records enforced by assertions, and VERIFIED_PREVIEW=https://menu-lab.stophumans.pages.dev/menu-lab. Independent publishing job 150440266772 reports the same verified preview. Evidence artifact 16589748231 (codex-reference-evidence) is available at https://github.com/Whoisnicko/StopHumans/actions/runs/48915178155/artifacts/16589748231; images not independently reviewed during this session. Node 20 action deprecation warning is non-blocking for this run.

Parallel comparison against menu-lab: human-b52n-staging, integration-fire-r5-20261211, lab-a92b-official-spell-art, dev/journey-3f-art returned no changed paths in Codex/UI scope; qa-final4c1-performance-validation includes tools/world-ui/test-approved.cjs, not a 2B modified file. Preserve that independent QA work. Git CLI unavailable in this environment (DNS); comparisons verified via GitHub API. No runtime code or assets changed in this handoff-only update; test results apply to candidate SHA, not the documentation commit.

Next gate: manual visual acceptance of 2B using the published lab, then WORLD.CODEX.2C — The Living Codex (motion only; maintain eight chapter identities, 105 records, approved art, reduced-motion support and responsive geometry). Keep production isolated.
