# JOURNEY.3H.1 playbook — isolated
Production: https://stophumans.pages.dev/ (current production not certified for JOURNEY in this checkpoint)
Release candidate: https://github.com/Whoisnicko/StopHumans/tree/dev/journey-3g-release-reconciled
Release CI: https://github.com/Whoisnicko/StopHumans/actions/runs/48928399950
3H branch: https://github.com/Whoisnicko/StopHumans/tree/dev/journey-3h-living-expedition
3H preview candidate, NOT verified: https://dev-journey-3h-living-expedition.stophumans.pages.dev/
3H latest code test: https://github.com/Whoisnicko/StopHumans/actions/runs/48929015047
Original lab: https://github.com/Whoisnicko/StopHumans/blob/dev/journey-3f-art/dev/journey/journey3f.html
Run locally with Playwright and Chromium installed: node tests/journey3h-browser.cjs; node tests/army7-browser-smoke.cjs. Review journey3g-evidence/3h-motion.json, captures and separately recorded video. Classic select region/hero, finish wave, choose route, observe movement, prepare next wave. Native 25-wave choose route: shared map displayed, arrival animation pending. Check reduced motion and mobile. Do not promote 3H. See JOURNEY-3H-HANDOFF.md for decisions and gates.

## Verified update
3G.1 now on main commit 2bdd172c57ba15b6febeba656dbfa2acc64a5fe7; 34 simulated classic runs, six native victories/150 real waves. Production live-byte confirmation pending. 3H timing correction passed run 48929015047, evidence https://github.com/Whoisnicko/StopHumans/actions/runs/48929015047/artifacts/16597635587. 3H preview remains unverified; use the CI video rather than claiming a live playable build. Next 3H.2, not a production release.

## Final publication status
Production https://stophumans.pages.dev/ — selected live bytes verified on CI 48929470469 (job 150487900692). Experimental alias returned HTTP 500 (job 150487900405); not playable/verified. CI https://github.com/Whoisnicko/StopHumans/actions/runs/48929470469. Use actual 3H video artifact until preview resolved. Drive mirror folder https://drive.google.com/drive/folders/1TxAeu0S7SySTQlCC9HuMsQhhYv6gJW0f. GitHub authoritative.

## 3H.2A recovery attempt
Preview recovery workflow: https://github.com/Whoisnicko/StopHumans/blob/dev/journey-3h-living-expedition/.github/workflows/journey3h-preview-recovery.yml . Candidate remains https://dev-journey-3h-living-expedition.stophumans.pages.dev/ (NOT verified). Inspect push checks for f284ed5a9b3c7e7b2fec93d9a95dd69dd08e9046; require VERIFIED_PREVIEW and successful byte checks before playtest. Production untouched. If secrets are absent or API check fails, correct Cloudflare access/configuration without bypassing production guard.

3H.2A result: run https://github.com/Whoisnicko/StopHumans/actions/runs/48930110777 job 150490024215 FAILED. Packaging passed; live request returned HTTP 404; at least one required Cloudflare Actions secret absent/empty. No Wrangler invocation, no deploy. Main confirmed unchanged at 2bdd172c. Enable this branch in Cloudflare Pages Git preview controls or configure both repository Actions secrets CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID, then rerun failed job. Do not bypass guard. Motion regression run 48930110739 was still running at last check. 3H.2A blocked; next 3H.2B after preview acceptance.

## User-approved production promotion (JOURNEY.3H.1, 2026-12-12)
User explicitly waived preview recovery and approved main integration, requiring fetch/compare/merge before push. Fresh main 2bdd172c; experimental +11/-0. Compared 12 relevant parallel branches; overlaps in army-vis1c-integration (engine/army1-runtime.js,index.html), campaign-ux1b, campaign-ux1, human-army-animation and human-b61-integration (index.html). Unapproved parallel work remains on its own branches, not imported or overwritten; comparison not exhaustive of historical branches. CI 48930110739 success, runtime identical to d62676a (CI 48929015047 success); f284ed5 differs only by docs and preview/verification workflows. Created explicit two-parent merge 727c4e2f35f26de7fc1aa6efe38138f69e6fe48d with exact tested tree b85d53cc6ca0d9aebc2464176ee58e680a2da5a8; tested-tree comparison zero changed files. Seven paths relative to main, no asset changes. Backup backup-main-before-journey3h-20261212 at 2bdd172c. Fresh compare +4/-0, non-force ref update with expected old SHA succeeded; main verified identical to 727c4e2f. Preview recovery workflow excluded. Live Cloudflare bytes not yet verified for this release. Next 3H.2B native travel; native arrival animation and cinematic framing still pending. Drive mirror pending.
