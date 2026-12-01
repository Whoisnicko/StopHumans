# Stop Humans! V7.82E — Top HUD overlap and logo fit
Base: V7.82D (df70baa567273a8ce20fcaecd28e24c2801487e4). User reported cropped/overlapping top HUD and incorrect logo scale.
- Replace mixed zoom/grid sizing with physical CSS boxes; width budget includes fixed padding and gaps, height budget limits the entire row; native artwork aspect ratios remain intact.
- Remove zoom from the three crown children; explicitly scale their typography and reserve canvas CSS size once. Preserve pointer forwarding and original canvas geometry.
- Fit logo within the real left column with independent height cap and intrinsic 298:94 aspect ratio.
- Remove repeated terrain strip above the map; use a restrained dark rail within the battlefield frame. No asset replacements or gameplay changes.
- Maintain prior fallback modes; ?hudfit=classic restores V7.82D top layout. Existing art/fallback classes preserved.
- Static JS syntax and layout budget checks only; actual browser and Cloudflare deployment require validation.
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=782e
Comparison: https://preview-infernal-engine.stophumans.pages.dev/?v=782e&hudfit=classic
Diagnostics: https://preview-infernal-engine.stophumans.pages.dev/?v=782e&huddebug=1
Production: https://stophumans.pages.dev/
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine

## Playtest
- Confirm V7.82E: all three top panels fully visible, no clipping at right edge, no overlap with terrain. Logo centered and not distorted.
- Check reserve text and three slots; drag both directions; speed and Enemy details in preparation and battle.
- Resize large monitor and 1366×768, 1920×1080, 2560×1440, 3440×1440, 4K; test browser zoom 90/100/125%, compact/mobile and fallback art.
- Verify no regression to gacha, cards, hero, gameplay, save/load. Use diagnostic to report dimensions if needed.
- No production promotion until approved.
