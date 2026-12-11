# HUMAN.BATCH — Accelerated army animation pipeline
2026-12-11. User reports R7 works very well and requests fewer manual approvals; technical QA delegated. R7 visual feedback accepted without numeric score. No production integration authorized by this feedback.
## Delivery batches
B0: Soldier finish (hit/recovery, death, runtime adapter, actual combat test in experimental game). Preserve approved R5/R6/R7 assets.
B1: Knight, Crossbowman, Rider (melee, ranged/reload, mounted motion).
B2: Cleric, Arsonist (cast/heal, throw/attack as defined in original game).
B3: Cursed Forest and Frozen Wasteland (6 units).
B4: Ashen Kingdom and Fallen Cathedral (6 units).
B5: Normal army integration/stress/real gameplay acceptance.
B6: Five bosses plus ascended form and generic Commander fallback, last; split if complexity requires.
## Shared production process
- Fetch actual original art and current game mechanics. Reuse common animation state engine, manifest and timing tools, not one soldier recolored; regional variants may inherit rig/motion if compatible while retaining original artwork.
- Generate complete per-unit clips: walk, idle/guard, class-specific attack/cast/reload where appropriate, hit/recovery, death; run/gallop if gameplay requires. Eight directions via authored views and mirrors only if equipment asymmetry permits. Prioritize meaningful poses over a fixed frame count.
- Machine validation: manifest completeness, atlas geometry, alpha/empty/clipped cells, duplicates, pivots, render mappings, state transitions, interruptions, fallback, unchanged approved assets, frame timing, deterministic damage event alignment and unchanged gameplay stats. Compare reference crops and inspect real screenshots/animations where available. Flag subjective artistic defects and untested paths instead of treating technical pass as art approval.
- Run actual game regression and browser combat scenarios, 1/10/50/100 units, report measured frame-time/FPS and platform; never claim 60 FPS without measurements. Preserve reduced motion. Tests must use actual runtime, not only isolated demo.
- User receives one batch report with pass/fail, issues, preview and one Continue button. Technical failures block inclusion of affected unit; fix or explicitly keep original fallback. Minor cosmetic feedback can be deferred to real-game playtest. No per-clip manual approval unless material artistic/mechanical risk. Do not claim work between messages; execute each batch in current task and report partial completion if necessary.
- Production only after explicit approval: latest fetch, two-way compare, merge into integration branch, regression, re-fetch, guarded merge to main, verify automatic deployment. Do not alter concurrent main work. Keep bosses last.
