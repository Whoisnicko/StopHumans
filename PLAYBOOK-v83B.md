# Stop Humans! V7.83B — Bloodfrost Top HUD (Lot 1)
Base: V7.83A (54d2e14fd897afe47ad4844ee34a891b03a72f32). User requested closer integration with selected third mockup.
- Four composed WebP artworks with original toolbar icon positions, reserve and invasion plaque dimensions; frost and red accents baked into each plate rather than repeated overlay. Toolbar decorative cyan flames recolored/covered; functional icons retain their colors. Original chains, crossed swords, skull, and official logo preserved.
- Class-scoped activation after four images pass intrinsic dimensions checks; previous V7.83A theme remains fallback. Existing Warlord top overlays suppressed only on successful load. Reserve width weights 390 to 435; same common height budget. No changes to battlefield painting, cards, Soul Gacha, lower HUD, fusion, gameplay or saves. Summoner styles unchanged.
- Actual raster assets visually reviewed. Six isolated Chromium viewport checks (1366x768, 1920x1080 at 1x and 2x, 2560x1440, 3440x1440, 3840x2160) passed: all four assets selected, old trims hidden, no plaque/slot overlap or page overflow, 11.5% reserve width gain, 0 height delta in fixture, class deactivation restores previous artwork. Fixture uses real four plates and simplified logo, region and slot content. Full game, actual input interactions and Cloudflare live deployment not verified.
- Integrated revision using existing generated ornaments, not exact copy of mockup; frost restrained around upper plates for text and icon readability. Lower panels intentionally deferred.
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=783b
Compare V7.83A top: https://preview-infernal-engine.stophumans.pages.dev/?v=783b&warlordtop=classic
Production unchanged: https://stophumans.pages.dev/?v=782p
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine
Assets: https://drive.google.com/drive/folders/1GUUxyXAtTom0-t5ty5ZuIm3Zf8fngEEa

## Playtest
- Open existing Warlord save; verify logo, toolbar, reserve and invasion plaque frost placement, no thin duplicated strip, no clipped labels. Click all seven toolbar icons, drag units to and from reserve, open/close enemy details.
- Resize both monitors; verify continuous battlefield and stable lower HUD. Switch to Summoner and verify original plasma appearance. Compare opt-out URL. Do not promote before user approval. Next lot: left column and Soul Gacha.
