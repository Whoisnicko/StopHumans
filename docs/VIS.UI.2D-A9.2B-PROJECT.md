# VIS.UI.2D A9.2B — Official Spell Art Integration
Status: experimental implementation; visual approval and Cloudflare preview pending.
Base main: ced06fc7d36e9bf8ad930d85d90cd73460d9875d (VIS-T3.3).
Previous lab: lab-a92-fire-tiers (3 ahead / 8 behind at audit).
Parallel branches reviewed: dev/summoner-tier3-atlases, dev/summoner-visual, dev/visuals, dev/world-ui-chambers. No changes to these or main.

## Art
Official board: six spell families, 18 tier references. Lab displays six 40px icon crops taken from the provided board, compressed for preview; full-size source should be retained.
- Infernal Fire: Ember Flame / Blazing Surge / Infernal Serpent.
- Frost Nova: Ice Shards / Crystal Burst / Glacial Cathedral.
- Storm Call: Spark Strike / Thunder Pillar / Storm Overlord.
- Arcane Barrier: Rune Shield / Energy Dome / Arcane Fortress.
- Grasp of the Dead: Rising Hands / Necrotic Burst / The Grave Awakening.
- Spirit Vortex: Soul Whispers / Spiral Souls / Soul Maelstrom.
Other five families only have icon previews; no new tier animation implemented.

## Implementation
New continuous procedural fire ribbons with distinct length, height, filaments and smoke for tiers I and II. A5 impact and R3 smoke, embers, ground fire retained. T3 render block from prior lab unchanged, original atlas files inherited from main. Shared hero 150px and animated fire icon over book. No combat, damage, persistence, production or other branches modified.
Visual timings: 1.45 / 2.65 / 4.00 seconds; radii 39 / 86 / 138.46px. No balance change.

## QA
JavaScript compiled. Mock DOM/canvas: 2,476 timeline/atlas renders, assets present and missing, six maps (including neutral), two target locations, all tiers and atlas inspection views. Finite geometry and balanced canvas state. R3 render block comparison passed. This is not a real browser visual or FPS test. Actual Cloudflare deployment not confirmed. No claim of exact visual parity with the static board.

## R2 — Infernal Fire AoE & layered atlas composition (2026-12-11)
User confirmed the Cloudflare lab URL; rejected prior visuals and explosion radius. Main read at 399da2ce1a042bfe02ed39c1f5ee447bcfe182f9; branch was 4 ahead / 10 behind before R2. No production merge.
- Source: engine/magic.js fire.r=72; engine/spell-mastery.js tier 2 radius round(72*1.2)=86, inherited by tier 3; engine/game.js WORLD_H=260. Lab scale 500/260. Radii 138.46 / 165.38 / 165.38 canvas px. No gameplay change.
- All impact layers clipped to the authoritative circle; optional exact AoE outline; target constrained to keep full circle visible. Tier III serpent trajectory and original atlases retained, impact composition deliberately revised for radius. Tiers I/II use existing animated A5/R3 sprites, not new hand-drawn spritesheets. Tier III has greater intensity and longer visual persistence, not additional range. The lab timeline is artistic, not damage timing or 4s burn simulation.
- QA: JS compiled, 6,588 mock-canvas renders with 3 tiers, six views, three target locations and asset present/absent; 1,314 clipping operations, 26,554 drawImage calls, finite arguments and balanced canvas state. No visual/FPS or deployment verification; aesthetic approval pending. Commit b37b4d626d8c913746c3572b51366d12dd3623df.

## R3 — Motion continuity & proposed AoE (2026-12-11)
User proposed 60/70/85 logical radius and requested better aesthetic detail and smoother animation. Experimental values only; production remains 72/86/86. Uniform scale 500/260 gives 115.38/134.62/163.46 canvas px. All impact layers remain clipped to their proposed circular footprint. Original R3 master atlas files unchanged.
- Interpolate consecutive atlas frames by alpha blending for normal playback; frame inspection remains discrete. Original Tier III serpent overlaps impact for 180 ms; lesser trails fade over 200 ms; wake particles survive contact with independent lifetimes. Tier I/II master-impact crops scaled to their tier with original A5/R3 layers. No newly painted spritesheets. Existing cast durations retained for comparison.
- QA: JS compilation and 6,678 mock render passes (all tiers, six views, three target locations, assets present/missing, explicit samples around arrival); 58,666 drawImage operations, 1,776 clipping operations, finite geometry, balanced canvas save/restore and verified proposed radii. No real-browser rendering, FPS, or deployment confirmation; interpolation increases drawing operations and may require profiling. Commit b82e44dc369ca5accaf6687583eee90b380ab81b.

## R4 — Living Infernal Serpent (2026-12-11)
User requested a living, serpentine tier III movement and 50px cast symbol with high detail. Original master atlas retained. Head follows a smooth curved path with exact origin and target endpoints; heading follows tangent. Original atlas body bends via continuous traveling-wave shear of 12px strips, with zero offset at the head pivot, stronger toward tail, 2.1Hz wave. Existing smoke and embers follow the curved path. Overlap and timing retained from R3. AoE remains 60/70/85 experimental only. Cast symbol fixed to 50 canvas px; high-quality resampling enabled and source crop dimensions derived from naturalHeight for future higher-res icon strip. Existing source remains 40px, so no claim of restored native detail. Original high-resolution icon board not located in available Drive search; dedicated high-res source required for real improvement.
QA: 6,588 mock renders, 55,393 draw calls, 3,762 strip transforms, 1,596 clips; balanced canvas state, finite arguments, radii, 50px code contract, exact curved path endpoints, measured maximum lateral deviation 28.30px. No visual/real FPS verification. Increased draw complexity may require profiling. Commit e070cd9a85ab6729be9536e68ad50d56140e58b3. Production not touched.

## R5 — Subtle serpent flow (2026-12-11)
User rejected R4 because the serpent appeared to break apart in flight; Tier II is the motion reference. Removed all strip deformation and draw a single intact original atlas frame for serpent playback. Added a restrained overlapping residual-flame wake using Tier II's continuous phase; capped heading deviation at 0.035 rad, head path amplitude at 9px (sampled max 6.512px). Original atlas, exact target endpoint, R3 impact, 50px symbol and proposed 60/70/85 AoEs retained. Icon source still 40px; no native detail upgrade. QA: 6,588 mock renders, 52,735 draws, 603 serpent draws including inspection, zero partial serpent source rectangles and zero shear transforms, finite geometry and balanced canvas state. Commit bf277e9b90aceaa4a9d7862753cb98eea73fdc49. Browser visuals/FPS and preview deployment not verified; production untouched.

## Production candidate
R5 port atop 75604f50385a9d835a79af50898f9d2543e5eab2. Actual radius 60/70/85; instant damage, 4s burn unchanged, shortened decorative flight overlaps immediate impact (not lab-length flight). Other spell VFX untouched. 50px fire icon in lab design scale; original 40px source. Mock renderer tests: 3240 passes, 30 intact serpent draws, 0 invalid source rectangles, asset fallback. Browser FPS and deployment not verified.
