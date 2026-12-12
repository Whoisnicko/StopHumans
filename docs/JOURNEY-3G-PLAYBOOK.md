# JOURNEY.3G / 3G.1 playbook — experimental

Repository: https://github.com/Whoisnicko/StopHumans/tree/dev/journey-3g-integration

Verified preview: https://dev-journey-3g-integration.stophumans.pages.dev/

Production (DO NOT DEPLOY): https://stophumans.pages.dev/

## Current verified status (2026-12-11 ART)
Candidate code 99efa7e6eff880520e4ae4bec204d6c7a65a7bdf. Run https://github.com/Whoisnicko/StopHumans/actions/runs/48917024269: validation and preview passed. Artifact https://github.com/Whoisnicko/StopHumans/actions/runs/48917024269/artifacts/16591432506: downloaded and SHA256 verified; 34 campaigns / 190 simulated victories / 156 route transactions, 76 intermediate rewards, 2 injected rollback cases, six reviewed static captures. Docs-only successor run https://github.com/Whoisnicko/StopHumans/actions/runs/48917134947 also passed both jobs. The live preview matched the candidate byte checks; no independent browser playtest or new deploy claimed. Prior credential failure no longer blocks this candidate; do not assume credentials are configured for future deploys.

## Run and review
Open preview, select a hero and region, check route choice, arrival, preparation, save and continue. For isolated tests run node tests/journey3g-browser.cjs with Playwright installed. CI: JOURNEY.3G Real Campaign Presentation Gate. Review campaign-validation.json, report.json, and actual captures in the CI artifact. See JOURNEY-3G-HANDOFF.md for remaining visual and functional gates. No production merge/deploy. Next proposed stage JOURNEY.3H after approval.
