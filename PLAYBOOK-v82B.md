# Stop Humans! — V7.82B HUD Art Polish
Base: approved V7.82A (186d3e4c403182aa50f81a6d688d8fdb4fb2b54a).
- Integrates the approved high-resolution generated sheet as four cropped WebP assets (1575×248 toolbar, 1057×242 reserve plaque, 1505×255 wave plaque, 128×115 reserve socket). Total ~263 KB.
- New seven-slot click regions measured from artwork; live speed multiplier over the gilded double-chevron icon, existing menu/audio/guide handlers retained. The artwork contains no baked gameplay text.
- Reserve plaque blanked behind the three actual live slots; individual transparent-center bronze frames are painted over the original live canvas interiors. Training stars, slot coordinates and pointer forwarding retained.
- Hanging invasion plaque with sword icon, live wave count/types/progress/details. Reduced gaps. Existing region background and layout unchanged.
- Each asset has the previous art as fallback. ?hudart=classic compares with the V7.82A art. No simulation, world, save or balance changes.
- Source syntax and asset hashes verified; visual playtest and Cloudflare deployment not independently verified.

Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=782b
Compare: https://preview-infernal-engine.stophumans.pages.dev/?v=782b&hudart=classic
Production: https://stophumans.pages.dev/
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine

## Playtest
- Confirm V7.82B; compare old and new artwork on both monitors. Check crisp edges, chains, icon alignment, dynamic speed label.
- Click all seven commands, cycle ×1→×2→×3→×4→×1, check audio toggle and portal.
- Reserve: three slots, move units both directions, swap/merge, stars, training, undo, save/load; verify actual pointer alignment and live art.
- Enemy details: live counts, enemy types, progress, popup in prep and battle. Test dense waves, other regions and narrow desktop widths.
- Confirm gacha, map, bottom deck, hero, artifact controls and mobile/compact layouts unaffected. Block images to check fallback. No promotion until approval.
