# Playbook — VIS.UI.2C R8 production

Producción: https://stophumans.pages.dev/
Visual Lab R8: https://stophumans.pages.dev/summoner-dual-rune-lab.html
GitHub: https://github.com/Whoisnicko/StopHumans
Release: https://github.com/Whoisnicko/StopHumans/commit/f1ade4fa7d96bc435d6e99e0e8447fb6bd2d21f3

1. Open game, confirm build GAME.4D.2 · VIS.2C R8.
2. Select Summoner, Test Mode if desired, New Game; verify prep and combat, 84 px reference scale, anchor under crystal, runes and calm storm.
3. Cast all equipped spells and check cooldowns and mana; no changes expected.
4. Select Warlord; verify no Summoner and unchanged combat.
5. Verify effects off and reduced motion, all maps, narrow and wide viewport; inspect console and actual FPS.
6. Check workflow results for release commit; Cloudflare not yet independently verified.
Rollback: remove engine/summoner-r8.js script tag and renderer hook with a new commit; do not revert unrelated game changes. R8 lab preserved.
