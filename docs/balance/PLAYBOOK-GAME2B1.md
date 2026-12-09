# GAME.2B.1 — Playbook
Production https://stophumans.pages.dev/ (prior GAME.2B until hotfix promoted).
Repository https://github.com/Whoisnicko/StopHumans/tree/preview-game2b1-feedback
Expected Cloudflare preview https://preview-game2b1-feedback.stophumans.pages.dev/ (unverified).
CI and downloadable artifacts https://github.com/Whoisnicko/StopHumans/actions/runs/48293865948
Lab: Home > Resonance Lab > Wave 3 > Start. Click Grasp rune, aim at enemy, wait 3 real seconds, click Fire rune and aim at same marked enemy. Observe COMBO PREPARED / FIRE and then INFERNAL PRISON. Repeat Frost → Lightning and Harvest → Fire/Lightning; compare OFF in preparation. In regular campaign draw the runes using Q; unlock the relevant spells first. HUD lists remaining battle-time window, 5s reaction lock, count up to 4. A mark is not extended damage or immobilization. Existing saves without resonance flag require new H3 campaign. Keep production until approved; Drive copy pending.

## Verified result
CI 48293865948 succeeded: 49 Summoner + 28 Warlord browser assertions, zero page errors; 45,598 existing pure checks passed. New test waited real recovery (not a simulated timestamp jump), confirmed expired Grasp/native root, still-live independent mark, real Fire cast with damage and late slow, visible banner dimensions, mark consumption. Runtime c3dc843. Actual screenshot archive https://github.com/Whoisnicko/StopHumans/actions/runs/48293865948/artifacts/16276943767 ; playable ZIP https://github.com/Whoisnicko/StopHumans/actions/runs/48293865948/artifacts/16277183596 . Main unchanged at 6986a3cfc7833b91d953379c80b433f877523069. Screenshots not manually visually reviewed; human rune drawing timing, full campaign balance, Cloudflare preview, and Drive synchronization pending.
