# Living Crystal playbook
Production (unchanged): https://stophumans.pages.dev/
Repository: https://github.com/Whoisnicko/StopHumans/tree/dev/journey-living-crystal
CI: https://github.com/Whoisnicko/StopHumans/actions/runs/48938091815
Desktop browser playtest after approved release: start full campaign, choose Warlord/Summoner, finish battle, select heal/supply route, watch crystal move to next waypoint; open Journey map from prep, verify position; repeat into next region and reload to resume. Current branch is not published to Cloudflare. Local QA: install playwright and Chromium, node tests/living-crystal-browser.cjs, node tests/army7-browser-smoke.cjs, node tests/journey3h-browser.cjs. CI artifacts journey3g-evidence/living-crystal. If all pass inspect real screenshots, verify fresh compare and request user approval before production. PC-first, no mobile-specific polish requirement.
