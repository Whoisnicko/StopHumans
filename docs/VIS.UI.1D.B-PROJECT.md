# VIS.UI.1D.B — R3.1 horizontal cleave, experimental integration
12 distinct generated poses, segmented and normalized externally to 1536×768 (4×3, each 384×256, foot anchor 192,224). The eighth source pose touches right edge; exact tip may be clipped. The GitHub connector does not accept the generated local binary directly, so import normalized PNG once using in-game file picker (stored locally in IndexedDB); optional same-origin asset path supported. Fallback to approved R3, no changes to game mechanics. Attack animation 280 ms, damage remains instant (visible strike follows by ~72 ms), no actual new walk cycle. 20 simulated state/frame assertions plus JS syntax passed; real browser pending.

## User playtest acceptance — 2026-12-03
Approved 6/6: two-handed waist stance matches sketch, horizontal strike, animation fluidity, weapon weight, scale, and no freeze during the reported session. User notes (verbatim): «El efecto del tajo, tiene que ser arreglado, junto con habilidades y mas cosas, pero esta bien todo... se podrian optimizar los movimientos y los ataques especiales».
R3.1 artistic identity and basic attack animation accepted; this is not a production release or approval of the slash VFX, locomotion or special abilities. The asset still requires local import unless centrally deployed; possible frame 8 sword-tip clipping remains an art QA item.
## Follow-up sequence (proposed, not implemented)
- VIS.UI.1D.C: horizontal basic slash VFX, hand/blade alignment and impact synchronization; isolate in Visual Lab and preserve gameplay timing.
- VIS.UI.1D.D: dedicated locomotion cycle and smooth state transitions.
- VIS.UI.1D.E: distinct special ability animations and VFX (cleave, storm, charge, cry, skin, rend, pulse; verify conditional variants against engine data).
- VIS.UI.1D.F: packaged atlas, fallback, integrated regression and user acceptance before any promotion.
