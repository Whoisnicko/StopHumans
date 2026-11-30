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
