# VIS.UI.1D.D — Locomotion upgrade
R3.1 attack and VFX C approved. New generated 12-pose walk atlas normalized from 12 connected sprites: 1536×768, cells 384×256, baseline y224, head aligned near x208, same global scale as guard; minor art inconsistencies possible. Default 960 ms cycle, adjustable 720–1440 ms. A/B isolated lab: current procedural oscillation versus new walk, left/right, zoom, slow motion, frame step and stop/attack transition. No gameplay, damage, VFX or production changes. 21 simulated frame/state checks passed. Browser acceptance and deployment not verified. New atlas must be imported locally once because connector does not directly publish local PNG; cached separately from attack atlas.

## User acceptance — 2026-12-03
7/7 playtest checks passed: natural walking, weight, approved sword stance, cape movement, consistent scale, transition to attack, and artistic identity. Variant B approved at 960 ms per cycle. Visual Lab acceptance only; game integration and production deployment are not approved by this record. Preserve approved R3.1 attack and C trail at 85% with particles enabled.
```json
{
  "project": "Stop Humans!",
  "phase": "VIS.UI.1D.D",
  "revision": "R3.1-walk",
  "variant": "b",
  "decision": "approved",
  "notes": "",
  "cycleMs": 960,
  "frames": 12,
  "mode": "walk",
  "walkSource": "PNG importado",
  "guardSource": "guardado en el navegador"
}
```
Next proposed phase: VIS.UI.1D.E — distinct special ability animation and VFX in isolated Visual Lab, then final integrated regression in VIS.UI.1D.F.
