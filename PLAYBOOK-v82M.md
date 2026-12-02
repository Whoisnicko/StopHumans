# Stop Humans! V7.82M — Optical Typography Pass
Base: V7.82L (e51d17d952b62112810c3514ab7d1e2855d7de1f), user playtest 9/10, all functional checks OK. Requested better X/Y centering and distance from art edges.
- Use measured safe areas of the existing 160×160 compact card atlas: title 9–19.5% vertically, category 84.5–93%. Center both axes; title and category sizes use card container width rather than global viewport scaling, with CSS fallback. Inset AIM/PREPARATION badge; center Draw card and cost independently.
- Refine reserve, wave details, artifacts, hand header, hero and mana text, monster count and gacha/shop captions. Left-aligned information groups keep shared edges; buttons and card titles center. No assets or gameplay changed, no animation loop. Scope is the expanded desktop HUD; ?hudtype=classic restores L.
- Isolated Chromium fixture: actual new CSS with representative flex/card DOM, all 12 current card names, six viewport/DPR configurations, card sizes 88–292 CSS px. Centering, clipping and unchanged card dimensions checks passed. Atlas was visually inspected separately. Not a full-game render or a verified Cloudflare deployment; other headings need live QA.
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=782m
Comparison: https://preview-infernal-engine.stophumans.pages.dev/?v=782m&hudtype=classic
Production: https://stophumans.pages.dev/
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine

## Playtest
- Confirm V7.82M. Compare L with M on both monitors; inspect card titles, categories, AIM/PREPARATION, Draw card and cost. Include Expanded Crypt and Dragon Roar, small and full hands, long names, hover/selection/drag.
- Verify text margins and vertical centering in reserve, incoming invasion, artifacts, hand, monster and hero/mana panels, Soul Gacha and Hades Room. Inspect both classes and all regions.
- Resize and check no changes to art, controls, card dimensions or gameplay. Confirm previous continuous map and plasma layers remain intact. No production promotion until approved.
- Next separate phase after approval: Warlord Frozen Identity, no changes to approved Summoner effects.
