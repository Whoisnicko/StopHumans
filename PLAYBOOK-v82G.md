# Stop Humans! V7.82G — Expanded Arcane HUD
Base: V7.82F (040e967fac47b2bb0b7812e52ddc064cf8c00adb).
- Shared expanded desktop HUD remains region-independent. Synchronize region on the wrapper and crown, including same-layout transitions. Source biome list verified: valley, forest, frozen, ashen, cathedral.
- Restore region-matched decorative background behind top command, reserve and invasion plaques with a dark fade; preserve the V7.82F collision-safe geometry and live hit regions.
- Add static vector neon veins, violet and cyan, as background layers of the cabinet, artifacts, hand and hero panels. All existing image assets and their original bytes are preserved. No new gameplay geometry, no animation loop, no pointer overlay.
- Preserve original map, cards, gacha, logo, speed, reserve and wave logic, compact/mobile layout, previous fallback modes. ?hudfx=classic disables this visual pass.
- Source verification only. Full game browser testing, region transitions, GPU performance and Cloudflare deployment remain unverified.
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=782g
Comparison: https://preview-infernal-engine.stophumans.pages.dev/?v=782g&hudfx=classic
Diagnostic: https://preview-infernal-engine.stophumans.pages.dev/?v=782g&huddebug=1
Production: https://stophumans.pages.dev/
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine

## Playtest
- Confirm V7.82G and Arcane HUD active. Check all five regions in campaign and sandbox, including transitions and saved-run reload.
- Check expanded crown background matches each region, three plaques fully visible, logo fit and no terrain occlusion. Compare ?hudfx=classic.
- Verify visible violet/cyan veins behind the cabinet, artifacts, cards and hero. Check contrast and legibility; effects never cover content or alter assets.
- Check seven commands, reserve drag/drop, enemy details, targeting, hero abilities and save/load.
- Verify both monitors, compact/mobile and missing SVG fallback. Record actual rendering and performance before promoting.
