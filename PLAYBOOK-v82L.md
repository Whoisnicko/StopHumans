# Stop Humans! V7.82L — Final HUD refinement
Base: V7.82K (b11b6744a4ccec74edefd44468cf45603f09a458), user playtest 10/10.
- Replace only the low-resolution decorative logo flames with scalable SVG flame ribbons, retaining the official wordmark and bronze frame. Original plaque remains the fallback if the SVG fails. The flame shape is a new vector interpretation, not recovered raster detail.
- Widen reserve allocation from 350 to 390 logical layout units; expand the live mirror to 61% of plaque height and keep 192:73 ratio. Original reserve rendering and pointer forwarding unchanged.
- Equal typography for wave numerator, slash and denominator. Align reserve copy, wave labels, artifact/hand captions and hero/monster headings within their existing panels.
- Preserve V7.82K continuous battlefield and V7.82J arcane effects, all existing assets and gameplay. `?hudfinish=classic` restores K finishing layout.
- Isolated Chromium fixture: six viewport/DPR cases; 25.9% larger reserve mirror width, matching aspect ratio, no plaque intersections, matching wave font properties, continuous crown seam and clickable enemy details. Uses actual plaque artwork but synthetic logo/map and representative DOM; full-game visual alignment, reserve drag/drop and Cloudflare deployment unverified.
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=782l
Comparison: https://preview-infernal-engine.stophumans.pages.dev/?v=782l&hudfinish=classic
Production: https://stophumans.pages.dev/
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine

## Live playtest
- Confirm V7.82L and compare flame sharpness, official logo size and bronze frame against K.
- Reserve slots: empty, occupied, multi-star, drag/drop both directions, training and undo. Inspect no clipped text or stars on both monitors.
- Check next wave 1/5, last wave, combat, longer campaigns and enemy details. Verify numerals share font/weight/color and remain readable.
- Check artifact, hand, hero and monster labels clear their frame corners. Inspect all five maps; no regression to seam, arcane effects, or controls.
- Resize and test high DPI; check FPS and fallback. No production promotion until approved. Next separate phase: Warlord Frozen Identity.
