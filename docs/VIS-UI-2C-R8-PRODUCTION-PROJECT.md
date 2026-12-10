# VIS.UI.2C R8 — Production integration

2026-12-10. User explicitly approved all 5 R8 playtest criteria and requested production. Added engine/summoner-r8.js, hooked renderer.js and index.html. Sorcerer only in prep/fight; no gameplay state writes. Approved art, 26 runes and central glyph, dual ink, Calm Storm and settings 100/77/2/1.25/160 preserved. Reference dimensions 1100×500 map to live world height 260 (84 px reference = 43.68 logical units); anchor normalized by width and height. Offscreen canvas isolates graphics state. Reduced motion freezes body and suppresses moving FX; effects off retains body. Test: parsed both JS scripts, 602 mocked frames, balanced save/restore, 15 position cases across 5 maps and widths 420/572/900. No browser/FPS validation. Cloudflare asset fetch failed; release workflows queued/in progress at initial check. Next proposed phase VIS.UI.2D — spellcasting visual response, after live smoke test.

Producción: https://stophumans.pages.dev/
Visual Lab R8: https://stophumans.pages.dev/summoner-dual-rune-lab.html
GitHub: https://github.com/Whoisnicko/StopHumans
Release: https://github.com/Whoisnicko/StopHumans/commit/f1ade4fa7d96bc435d6e99e0e8447fb6bd2d21f3
