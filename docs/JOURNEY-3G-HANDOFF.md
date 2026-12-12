# JOURNEY.3G — Living Campaign / isolated integration
Date 2026-12-11 ART. Status: implemented candidate; CI and preview pending. DO NOT PROMOTE.
Branch: dev/journey-3g-integration
Base main: 2655fae2198b7a2a7b0e919b95c65ab57ce31c58
Art source: efebca2e8f9779a9de83bd3bee1e86e6fbe65be1 (3F.1 tested d34326e30966921c830fb8788ec94cdba1e23dc4).
Repository: https://github.com/Whoisnicko/StopHumans
Candidate preview (unverified until CI byte check): https://dev-journey-3g-integration.stophumans.pages.dev/
Production: https://stophumans.pages.dev/ (untouched).
Fresh comparison main vs old lab +8/-26. Candidate intentionally starts from latest main and selectively integrates five byte-identical cartographies and original hero art rather than merging outdated experimental runtime. Main comparisons with dev/visual-world, dev/summoner-visual, human-army-animation, audio-development and dev/world-ui-chambers showed no changed journey runtime/CSS/art paths in their forward file lists. Other branches not exhaustively checked.
Scope: only journeyMap presentation, visual styles, asset files, cache version, test/workflow/docs. Existing Journey model, route IDs, economy, persistence and lifecycle preserved byte-for-byte outside rendering. Existing choice buttons remain authoritative. Map states differentiated by line patterns, labels and markers. Existing hero pose sprites and fallback crystal marker, 650ms travel duration; full Canvas caravan choreography and atmospheric particles from 3F are NOT yet ported. No claim of visual approval, full campaign combat, or new FPS measurements.
Tests: CI will verify exact asset hashes, unchanged transaction code, existing BAL6 seeded unit suite, 600 route model cases, actual endWave/choice/continue with simulated victories for both heroes and 5 regions, mobile keyboard and reduced motion. Cloudflare preview only after validation; no production deployment.
Next: recover CI, inspect actual reports/screenshots, fix failures; extend real campaign end-to-end, persistence failure/reload, boss boundaries, difficulty matrix, route reward parity and full animation parity. No release until full gates pass.

## CI handoff checkpoint
Candidate code commit: ae676d2158511eb6bdcdb88a5fe2020c997a94a4.
CI run: https://github.com/Whoisnicko/StopHumans/actions/runs/48916277984. Validation job 150443969601: completed (success). Exact source art, syntax, unchanged transaction code and existing BAL6 seeded unit suite: passed in actual job step. Browser and Cloudflare status: success; preview pending. Main head rechecked: 2655fae2198b7a2a7b0e919b95c65ab57ce31c58. No release. Web retrieval of original 3F alias and production URL was inaccessible; does not establish outage. Drive project folder located but mirror not created; GitHub remains source of truth.
