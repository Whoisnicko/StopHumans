# JOURNEY.3G — Living Campaign / isolated integration
Date 2026-12-11 ART. Status: candidate browser QA passed; Cloudflare preview blocked. DO NOT PROMOTE.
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

## Final result — JOURNEY.3G
Code under test ae676d2158511eb6bdcdb88a5fe2020c997a94a4.
CI 48916277984: validation job 150443969601 SUCCESS; preview job 150444242956 FAILURE.
Actual logs: original assets decoded (5 × 1600x832, guard 1536x768, Summoner 544x136). BAL6 suite 1,000 seeds / 30,000 assertions. 600 deterministic model cases; 10/10 first-wave endWave→journeyChoose→journeyContinue flows, both heroes × five regions, safe route +3 souls, valid saves, duplicate/invalid selection rejected. Mobile width and keyboard reduced motion passed. Zero JS page errors. Simulated victory invokes actual endWave; no claim of full combat or full campaign, all reward routes, restart/rollback or new performance benchmarks. Artifact 16590734735 (6,548,317 bytes): https://github.com/Whoisnicko/StopHumans/actions/runs/48916277984/artifacts/16590734735. Captures not independently visually reviewed.
Cloudflare preview blocked: CI logs show no available CLOUDFLARE_API_TOKEN or CLOUDFLARE_ACCOUNT_ID in job environment; Wrangler reported missing API token. Candidate alias not independently accessible via web retrieval. No production deployment attempted. Never expose secret values in chat. Configure repository/environment secrets or verify existing Cloudflare Pages Git integration for preview branch only; rerun workflow. Production remains 2655fae2198b7a2a7b0e919b95c65ab57ce31c58. 
Next proposed phase JOURNEY.3G.1 — preview recovery, full native campaign/rewards/restore matrix and visual QA; then port convoy animation and atmosphere from 3F with measured pacing/performance. Keep 3F branch unchanged; no merge to main. Drive mirror pending; project folder located, Markdown/playbook authoritative in GitHub.
