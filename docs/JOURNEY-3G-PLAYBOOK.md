# JOURNEY.3G playbook

Repository: https://github.com/Whoisnicko/StopHumans/tree/dev/journey-3g-integration

Preview candidate (not verified): https://dev-journey-3g-integration.stophumans.pages.dev/

Production: https://stophumans.pages.dev/

Run: node tests/journey3g-browser.cjs with Playwright installed. CI: JOURNEY.3G Real Campaign Presentation Gate. Do not merge or deploy main. Review handoff and CI evidence before playtest.

## Current validation
Code commit ae676d2158511eb6bdcdb88a5fe2020c997a94a4. Browser and model gate passed. Preview failed because Cloudflare credentials were unavailable to CI; candidate URL is not playable/verified. CI: https://github.com/Whoisnicko/StopHumans/actions/runs/48916277984. Evidence: https://github.com/Whoisnicko/StopHumans/actions/runs/48916277984/artifacts/16590734735. Do not deploy production; configure secret access or Git-connected preview, then rerun branch gate.

## JOURNEY.3G.1 checkpoint
Candidate QA/CI commit: 99efa7e6eff880520e4ae4bec204d6c7a65a7bdf. Run: https://github.com/Whoisnicko/StopHumans/actions/runs/48917024269 (in progress when observed). 34 lifecycle cases / 190 simulated waves targeted; not accepted. Run the same browser script as above; inspect campaign-validation.json and screenshots in CI evidence. Original art remains unchanged. The preview alias remains unverified; CI now exits explicitly if credentials are absent and verifies both hero files before accepting deployment. Configure secrets in https://github.com/Whoisnicko/StopHumans/settings/secrets/actions or enable branch-only Git-connected Pages preview. No production deployment. See JOURNEY-3G-HANDOFF.md for the exact checkpoint.
