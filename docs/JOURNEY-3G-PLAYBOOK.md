# JOURNEY.3G playbook

Repository: https://github.com/Whoisnicko/StopHumans/tree/dev/journey-3g-integration

Preview candidate (not verified): https://dev-journey-3g-integration.stophumans.pages.dev/

Production: https://stophumans.pages.dev/

Run: node tests/journey3g-browser.cjs with Playwright installed. CI: JOURNEY.3G Real Campaign Presentation Gate. Do not merge or deploy main. Review handoff and CI evidence before playtest.

## Current validation
Code commit ae676d2158511eb6bdcdb88a5fe2020c997a94a4. Browser and model gate passed. Preview failed because Cloudflare credentials were unavailable to CI; candidate URL is not playable/verified. CI: https://github.com/Whoisnicko/StopHumans/actions/runs/48916277984. Evidence: https://github.com/Whoisnicko/StopHumans/actions/runs/48916277984/artifacts/16590734735. Do not deploy production; configure secret access or Git-connected preview, then rerun branch gate.
