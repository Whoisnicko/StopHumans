# Stop Humans — GAME.1 PLAYBOOK
GitHub https://github.com/Whoisnicko/StopHumans/tree/preview-game1-hybrid
Production https://stophumans.pages.dev/ (unchanged by GAME1)
Expected experimental Cloudflare alias https://preview-game1-hybrid.stophumans.pages.dev/ (not verified, do not represent as deployed).
Calibration https://github.com/Whoisnicko/StopHumans/actions/runs/48275156106
Browser and playable package https://github.com/Whoisnicko/StopHumans/actions/runs/48275682330
Model tools/balance/hybrid-game1.cjs; test node tools/balance/test-hybrid-game1.cjs; runner node tools/balance/run-hybrid-game1.cjs valley with BAL_BASE set to archived BAL4 source. Build-game1.cjs applies once to original BAL6B browser sources; not idempotent by design, fail closed on anchor drift. Browser Playwright suite tools/balance/test-game1-browser.cjs.
If ZIP available, extract inner game archive, run py -m http.server 8000 from index.html folder, visit http://localhost:8000/?hybrid=H2. Use new regional run. H1 and J comparison query params, new runs only. Existing campaign keeps its variant after reload.
Playtest: Warlord early and high level, Summoner mastery 1 and 3, finish low HP enemies, compare high-HP and boss damage, storm/burn not repeated percentage, guardian relevance, damage numbers, reload, music/visuals, economy.
