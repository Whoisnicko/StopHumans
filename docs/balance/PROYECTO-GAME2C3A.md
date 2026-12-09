# GAME.2C.3A — Warlord Onboarding & Loadout UX
2026-12-09. User approved GAME.2C.3 functional; CI 48376179030 success. Follow-up experimental branch only. Fix live hand atlas fallback visibility and square tile without changing approved geometry. Campaign Warlord selection → movement practice with actual approved walk atlas and field asset, independent preview simulation, real preference buttons → existing doctrine → existing skill mastery. Sandbox direct selection retained. WASD/arrow highlights red; mouse right-click target and S stop. Reduced motion disables autoplay. UI reorganizes existing skill slots and library, no changed costs, stats, save rules or art assets. CI and human review pending.

## Human acceptance 2026-12-09
User confirmed all nine checks, UI/UX 7/10; card art perfect. Requested manual left click attack demonstration for WASD and automatic attacks in mouse example; approved promotion after adjustment. Actual movement is right click, not left; independent movement and attack preferences retained. Tutorial adds real approved slash frames, training target placeholder, manual click indicator, auto strike at range, no live combat changes. Previous CI 48378492589 passed keyboard assertion but failed right-click indicator; now handle pointerdown directly. Full CI pending.

## GAME.2C.3B — Ice Selection UX
User requested visual control icons and white-edge cyan-center selected states across precombat menus. Added scoped selection tokens, SVG control pictograms, explicit selected label, and preserved illustrated backgrounds. Gold ornament/title palette unchanged; red keypress indicators unchanged. Existing attack/movement preferences stay independent. Fixed autoplay timing using wall clock and scripted movement. No combat HUD change. CI pending; production remains on backup base until verified.

## Acceptance — GAME.2C.3B
User approved all six visual checks and explicitly authorized production. Previous run 48393417851 failed to observe a transient automatic strike. Preview uses a visible-only timer and persistent strike counters for browser verification; no combat engine changes. Release requires passing regression suite.

Root cause of 48395196313: onboarding referenced the private SlashStudy closure; export a read-only preview frame sampler via WINTER_REGENT_R31 and use it in the demo. No combat behavior changes. Keep all browser tests; add early page-error assertion and update visible build revision.
