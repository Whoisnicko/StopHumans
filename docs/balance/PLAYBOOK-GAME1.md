# Stop Humans — GAME.1 PLAYBOOK
GitHub https://github.com/Whoisnicko/StopHumans/tree/preview-game1-hybrid
Production https://stophumans.pages.dev/ (unchanged by GAME1)
Expected experimental Cloudflare alias https://preview-game1-hybrid.stophumans.pages.dev/ (not verified, do not represent as deployed).
Calibration https://github.com/Whoisnicko/StopHumans/actions/runs/48275156106
Browser and playable package https://github.com/Whoisnicko/StopHumans/actions/runs/48275682330
Model tools/balance/hybrid-game1.cjs; test node tools/balance/test-hybrid-game1.cjs; runner node tools/balance/run-hybrid-game1.cjs valley with BAL_BASE set to archived BAL4 source. Build-game1.cjs applies once to original BAL6B browser sources; not idempotent by design, fail closed on anchor drift. Browser Playwright suite tools/balance/test-game1-browser.cjs.
If ZIP available, extract inner game archive, run py -m http.server 8000 from index.html folder, visit http://localhost:8000/?hybrid=H2. Use new regional run. H1 and J comparison query params, new runs only. Existing campaign keeps its variant after reload.
Playtest: Warlord early and high level, Summoner mastery 1 and 3, finish low HP enemies, compare high-HP and boss damage, storm/burn not repeated percentage, guardian relevance, damage numbers, reload, music/visuals, economy.

## Verified browser result
Run 48275682330 succeeded: 36 browser assertions, no page errors, H1/H2/J actual hit and saved-model decode checks; runtime commit 2fa76bd. Evidence https://github.com/Whoisnicko/StopHumans/actions/runs/48275682330/artifacts/16270130516 . Playable archive https://github.com/Whoisnicko/StopHumans/actions/runs/48275682330/artifacts/16269196930 . Main verified unchanged at 8e23f224e5f616aab91c03d6b13fc355098379b3. Cloudflare preview could not be independently verified; no deployment claimed. Browser tests are short smoke tests, not actual human playtest or full saved-fight reload. Drive synchronization pending; canonical markdown files in repository.
