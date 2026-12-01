# Stop Humans! V7.81C — Responsive HUD & single reserve

Base: V7.81B (2045fd2deb01ae64abada7fc749af1d695a8aa3c). User reported a duplicated reserve and HUD scaling issues on a large monitor.

Changes:
- Cap modern HUD scale at 1.5, independent of canvas density and saved-world geometry. Remove nested top-bar scaling; permit the wave details popup to extend below the header.
- Clip only the lower logical reserve strip (260–322 of 322 canvas units) in desktop HUD3. The full backing canvas, three real bench slots, mirror and pointer forwarding are retained. Compact/classic layouts keep their original single canvas reserve.
- Recompute the player row from available CSS pixels and the aspect-preserving battlefield; reclaim surplus height rather than exposing the reserve strip. Bounded toolbar, card and hero content sizing.
- No new art, no hanging signs, no balance, save schema or combat changes. V7.82 remains separate.
- Static verification only; actual browser behavior, device rendering and Cloudflare deployment still require playtest.

Production: https://stophumans.pages.dev/
Preview: https://preview-infernal-engine.stophumans.pages.dev/
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine
