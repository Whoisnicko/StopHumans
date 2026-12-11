# VIS.T3.1 Playbook

- Production (unchanged): https://stophumans.pages.dev/
- GitHub: https://github.com/Whoisnicko/StopHumans/tree/dev/summoner-tier3-atlases
- Expected branch preview (verify Cloudflare before declaring live): https://dev-summoner-tier3-atlases.stophumans.pages.dev/
- Expected lab: https://dev-summoner-tier3-atlases.stophumans.pages.dev/summoner-tier3-lab.html
- Drive: https://drive.google.com/drive/folders/1TxAeu0S7SySTQlCC9HuMsQhhYv6gJW0f

Test `node tests/summoner-tier3.test.cjs`; in sandbox select Tier III and cast all six (four slots, rotate loadout), compare tiers I/II, soft/off and missing files, verify lightning target endpoints, barrier position and FPS. Before production fetch/compare current main, merge isolated changes, re-run tests and verify deployed bytes. No automatic production promotion.
