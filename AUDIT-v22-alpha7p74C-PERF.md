# Performance & HUD audit — base v22-alpha.7.74C (branch perf-hud-audit)
2026-11-30. Scope: load size, render-loop overhead and objective HUD defects only. No gameplay, balance, save, art direction or HUD position/dimension changes (approved HUD remains frozen).

## Changes
- Duplicate downloads removed: 10 images were requested twice (JS preloader used `?v=` while CSS/HTML used the bare URL, or the reverse). URLs unified so each image downloads once.
- Lossless WebP: `gothic-buttons-original-v58`, `mastery-medals-original-v58` and `baked-v22/frames-0..5` converted from PNG. Decoded pixels verified byte-identical (RGBA) before replacing; sprite-sheet dimension checks unchanged.
- HUD writes: `renderChips` and `heroRender` (run every 150 ms in combat) now only touch the DOM when text/values change, matching the existing `tacticalWave` pattern.
- Compact layouts (<1100px wide or <650px tall): the fixed build stamp overlapped the autosave line in battle and the footer on Home. It is now hidden there, as it already was on desktop; the version stays visible in the Home footer.
- Cache-busting `?v=` bumped to `22a7p74c-perf1` for every modified script/stylesheet.

## Measurements (local, Chrome, 1920x1080, no cache)
- Home: 135 requests / 8.92 MB -> 131 / 6.76 MB. Home + campaign + battle: 150 / 12.48 MB -> 142 / 9.07 MB.
- Forest dense sandbox wave, CPU throttled 4x, median of 3 alternating runs: layouts 192 -> 132, style+layout time 1.51 s -> 1.17 s per 10 s, `renderChips` 4.42 -> 2.89 ms. Frame time median unchanged (13.9 ms); the gain is headroom on slower devices, not a visible FPS jump on desktop GPUs.

## Verification
- Home (10 viewports) and campaign map pixel-identical before/after, except the removed stamp on compact sizes.
- Battle screens checked visually at 10 viewports (animated, so not pixel-comparable); chips, altar warning state and warrior HP HUD update correctly.
- Node suites: 33 pass / 12 fail both before and after (the 12 failures pre-exist on main: VM harnesses missing newer globals such as `sbStressActive`, `catAttackRate`, `sandboxTakeSetup`).
- Cloudflare preview/production deployment not verified from here.

## Noted, not changed (needs approval: HUD frozen)
- Card titles truncate at 1920x1080 ("Bone Rain · n…").
- At 1024x768 the battlefield is height-fitted with wide empty side margins.

## HUD Quality I (v7.76 candidate) — on top of V7.75E.2 preview
Branch merged with `preview-guardians-v72` (V7.75E.2, tactical HUD V7.75E.1C) before this pass. Desktop battle layout only (>=1100x650); mobile/tablet unchanged. New isolated stylesheet `ui-hud-quality-v76.css` under `html.hudq`; `?hud=classic` disables it for side-by-side comparison.
- Cards: AIM/PREPARATION tag moved to the bottom-right corner of the art (was a 7px tag over the title, truncating names like "Earth Han", "Bone Rai"); long rules (Howl) no longer push the title/art out of small cards — clipped with a fade; full rules now in the card tooltip; small-card titles stay on one line.
- Status chips (Wave, Altar, Monsters, Reserve): larger numbers; on >=1600x850 they grow into the free top-bar space.
- Footer controls: 12.5-13px, 28px targets; speed button labelled "Speed ×N" with accent.
- Secondary text floor raised (hand header, wave heading, autosave; tip and "humans incoming" only on >=900px tall screens where they fit).
- Warlord skill state no longer breaks mid-word ("Unavailabl/e") on >=1200px widths.
Verified at 390x844, 844x390, 768x1024, 1024x768, 1100x650, 1200x700, 1280x800, 1366x768, 1440x900, 1600x900, 1920x1080, 2560x1440: canvas size, logical world width and top-bar height identical to `?hud=classic`; no page scroll; no page errors. Node suites 49/63, identical to the V7.75E.2 preview branch.

## HUD Quality II (v7.76 candidate) — desktop battle layout reorganisation
Module `engine/hud-quality-v76.js` (loaded after game.js, only when `html.hudq`) plus a section in `ui-hud-quality-v76.css`. Desktop (>=1100x650, not `.hud-small`) only; nodes return to their original place on compact layouts or with `?hud=classic`.
- Battle speed moved from the footer to a framed "Battle speed ×N" control under the wave status in the intel column (×1/×2/×4 cycle unchanged; delegated `data-act` kept).
- "How to summon & merge" and "Your army" moved from the crowded Altar column to the intel column, styled like Field inspection.
- Command bar grouped: Guide · Examples | Grimoire | Music · Sound | Menu; Menu is now a readable text button instead of a tiny art plate; hover/focus states.
- Unaffordable Altar actions stay legible (they show prices); the reserve outline is de-emphasised during combat (`.wrap[data-phase=fight]`).
Verified: 10 viewports with canvas size, world width, page scroll and errors identical to `?hud=classic`; nodes restore when resizing 1920 -> 390 -> 1024 -> 1366; mouse drag of a guardian into the reserve works in both modes at 1920 and 1366; speed button cycles from its new place; tutorial spotlight unaffected. Node suites 49/63, identical to the V7.75E.2 preview branch.
