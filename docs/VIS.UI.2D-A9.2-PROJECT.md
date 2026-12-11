# VIS.UI.2D A9.2 — Infernal Fire Three Tiers

Base: a841ea4baa4af4eece1b47171525fc8ba6ff7c08 (includes VIS-T3.2 parallel integration). Experimental only. No changes to index, engine, production, saves or other branches.

| Tier | Name | Charge | Arrival | End | Visual radius |
|---|---|---:|---:|---:|---:|
| I | Infernal Flame | 0.20 s | 0.56 s | 1.45 s | 39 px |
| II | Infernal Surge | 0.27 s | 0.93 s | 2.65 s | 86 px |
| III | Infernal Serpent | 0.30 s | 1.30 s | 4.00 s | 138 px |

I and II are new canvas compositions with existing A5 fire art and R3 embers/residual/smoke, not newly drawn sprite sheets. III render block is byte-identical to original R3. Five maps, neutral background, speed, loop, pause, scrub, frame step, click targeting, pivot guide and atlas inspector. Reduced motion pauses by default. All timing/radii are artistic only.

QA: syntax compiled; simulated DOM/canvas 390 timeline frames with images and 390 with missing images, five maps + neutral and all five asset views, balanced save/restore and finite geometry. Real browser visual quality/FPS and deployment remain unverified.

A9 regression sample: runs 48716705228, 48716705131, 48716705150, 48716705190 time out because test control is hidden; 48716705238 fails `Approved increased attack reach` after other checks pass. Root causes and current main status require cross-team QA; no menu/attack fixes in this visual branch.
