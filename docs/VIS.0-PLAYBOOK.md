# STOP HUMANS! — VIS.0 Playbook
Date: 2026-12-03
Repository: https://github.com/Whoisnicko/StopHumans
Visual branch: https://github.com/Whoisnicko/StopHumans/tree/dev/visuals
Baseline: d5e07ea4d6b41f3d0f242cfd5cd1b7bb408fc7bd (V8D.1)
Existing documented production: https://stophumans.pages.dev/?v=8d1
Existing documented shared preview: https://preview-infernal-engine.stophumans.pages.dev/?v=8d1
Dedicated visual Cloudflare preview: NOT provisioned or verified. Do not overwrite shared preview. URLs from V8D.1 Drive playbook, live deployment unverified.
## Steps
1. Export profile and campaign before testing. Verify version on home screen.
2. Capture baseline at 1280x720, 1366x768, 1920x1080; record actual FPS/frame time under identical scene and settings.
3. Check main menu, campaign map, Sanctum/Armory, cards/HUD, Warlord and Sorcerer combat, all five regions, boss windups, spell impact, reduced motion, and fallbacks.
4. Run existing tests including node tests/test_warlord_armory_8d.cjs and prior Ember/Forge tests before any merge. Tests not executed in this static audit.
5. Work only on dev/visuals, keep runtime changes isolated, synchronize latest main before any PR; request approval, inspect overlapping changes, run playtest, then merge only when authorized.
6. Next: VIS.1 art bible and native-render comparison lab, not production.
