# Stop Humans! V7.82A — Expanded Battlefield / Hanging Command Crown
Base: approved V7.81D (5e9fad8fa27e0bf5fe02f133117f87c626ad9b0c).
- Remove full-width top status track: the official logo stays in its own small top-left box; the battlefield spans the upper-right grid space.
- Move the actual seven-button toolbar, reserve mirror and live wave details into a single protected, region-matched crown inside the battlefield frame. Reserve and wave panels use the existing bronze frame with transparent chain ornament and cyan jewel.
- Toolbar, reserve and wave share the crown; placement is one horizontal row to minimize occlusion. Crown uses the actual measured field width and the approved V7.81D HUD scale. Existing world aspect ratio, logical dimensions, reserve state, drag forwarding, save data and combat are unchanged. Reclaimed area is presentation space, not new logical combat tiles; width-limited maps may retain a margin.
- Compact/mobile and ?battlefield=classic retain the previous layout; ?hud=classic remains available. Missing decorative assets fall back to dark panels.
- V7.81D HUD scaling, bottom deck and gacha remain unchanged. Static validation only; browser playtest and Cloudflare deployment not independently verified.

Production: https://stophumans.pages.dev/
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=782a
Comparison: https://preview-infernal-engine.stophumans.pages.dev/?v=782a&battlefield=classic
Diagnostics: https://preview-infernal-engine.stophumans.pages.dev/?v=782a&huddebug=1
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine

## Playtest
- Verify V7.82A. Logo is only in top-left box; no empty full-width top status strip.
- Verify three panels inside battlefield frame, chain ornaments, one reserve and one wave summary. Open Enemy details in prep and fight.
- Drag guardian from reserve to field and back; merge, train, undo, save/load. Check combat and card targeting along top edge.
- Check seven commands, cyclic speed, audio, menu, gacha, hero, artifacts and deck.
- Check Valley, Forest, Frozen, Ashen and Cathedral crown backdrop; Sandbox tools remain accessible.
- Resize 1366×768, 1920×1080, 2560×1440, 3440×1440, 3840×2160; compact/mobile; check ?battlefield=classic and ?hud=classic. No duplicated reserve or clipped wave popup.
- Review before promotion; no production changes.
