# Stop Humans! V7.82K — Seamless Crown & Original HD Logo
Base: approved V7.82J (e8f15b2647fa74713a9e2fc9d2013e94a5cfc065; user playtest 10/10).

- Use the repository's existing official 1000×563 transparent wordmark, not an upscaled 298×94 baked plaque. Preserve the original cyan flame edges and bronze styling with a slightly taller 2.7:1 frame; logo itself uses object-fit:contain. The previous plaque remains the fallback.
- Remove the independent repeated map from the expanded top crown. Use the current region's actual loaded art and partition the upper 20% of its source into a shared continuous band across the crown and upper field. The upper decorative portion is redistributed vertically; the lower 80% keeps its original world coordinates. Render biome zone overlays at their unchanged coordinates. No artwork is duplicated across the seam, no new playable area or changes to saved world coordinates. The crown remains a protected non-playable rail; no pointer interception.
- Works from one module for Valley, Forest, Frozen, Ashen and Cathedral; cache the static composition on resize/region/source change. Fallback is the original field with a dark rail if art or layout is unavailable. No changes to original assets, V7.82J arcane effects, toolbar hit regions, simulation, balance or save format. Compact/classic modes retain prior presentation. Opt out with `?hudcrown=classic`.
- Isolated Chromium test uses actual new JS and CSS, representative F layout, five synthetic 1100×500 images with distinct pixel gradients and a 1000×563 test logo. 6 viewport/DPR configurations × 5 regions passed alignment, seam sample, lower field preservation, zone overlay position, fallback and logo fit checks. Actual game/Cloudflare and artistic result on real maps not verified; the top decorative strip is vertically redistributed, so check scenery/altar appearance visually. No new high-resolution raster artwork was fabricated.

Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=782k
Comparison: https://preview-infernal-engine.stophumans.pages.dev/?v=782k&hudcrown=classic
Production: https://stophumans.pages.dev/
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine

## Live playtest
- Confirm V7.82K; inspect official logo at both monitor sizes, native aspect ratio, frame and readable wordmark. Compare classic crown mode.
- In Valley, Forest, Frozen, Ashen and Cathedral, inspect the top seam and top scenery; check for repeated art, stretching that harms readability, and exact alignment when the map is narrower than its frame. Test transitions and saved-run reload.
- Verify all top commands, reserve drag both directions, Enemy details, battlefield targeting, terrain labels/altar and gameplay. Check approved V7.82J bottom/cabinet effects remain intact.
- Resize both monitors, including high DPR; use huddebug=1 to inspect continuous crown and logo status. Verify missing images retain usable original controls and field.
- Check gameplay FPS and loading. Production unchanged until approved.
