# Stop Humans! — V7.81D / Proportional HUD
Base: V7.81C (11a1dba07d2445809f631e928d86d48c79fd403c); user confirmed single reserve and improved layout, requested larger proportional controls and a unified gold speed-button appearance.
- One bounded responsive scale (1–2.5) derived from CSS viewport width/height, no nested top HUD zoom. Reference 1720×960; field scale and save geometry remain independent.
- Compact deck maximum 34% of remaining height; enlarged toolbar, card text/art limits, draw-card and sanctuary sizing. Very wide saved field ratios may still need letterboxing; no distortion or world resizing.
- Gold/bronze cyclic speed socket, preserves » ×1→×2→×3→×4.
- Local opt-in ?huddebug=1 diagnostic with CSS screen/viewport, DPR, scale and panel sizes. No telemetry; not monitor-model detection.
- Reserve clipping/mirror unchanged. V7.82 hanging panels deferred.
- Source checks only; Cloudflare and browser playtest not independently confirmed.

Production: https://stophumans.pages.dev/
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=781d
Diagnostics: https://preview-infernal-engine.stophumans.pages.dev/?v=781d&huddebug=1
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine

## Playtest
- Verify V7.81D and report diagnostics on both monitors if possible.
- Check large and small desktop, 1080p, QHD, 4K, ultrawide and compact layout. Resize without reloading.
- Compare toolbar, gacha, cards, sanctuary, hero icons and wave bar proportions; no clipped controls.
- Check speed cycles 1→2→3→4→1 with live label; all other commands work.
- Single reserve, drag both directions, merge, undo, training, save/load. Preserve battlefield aspect and targeting.
- After approval only, start V7.82 hanging reserve and wave info; no production promotion yet.
