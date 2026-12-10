# VIS.UI.1D.E.5B — Body Animation Integration
2026-12-09. Authorized by Nicko after E.5A. Base f078673a34c7963623fc415cbf1a1a9d6fbca669; target dev/warlord-integration, never main.
- Activated seven approved body atlases: cry, skin, rend, pulse, taunt, counter, descent. 320px cells use pivot 288; 256px use 224, from original lab draw functions.
- Read actual skill note and Juggernaut talent to distinguish War Cry and Death Challenge. Existing active storm/charge and precision pose take priority; no gameplay locks or modifications.
- Descent follows actual descentProgress; landing recovery reads actual landing FX age, never extends damage/flight. No forced 360ms lab aim delay. Throne/rise frames 0–3, layered FX and replacement of old FX deliberately reserved for E.5C.
- New images loaded on first Warlord draw/note; checked dimensions; per-asset fallback to previous R3.1 pose on failure. Reduced motion, legacy and prior renderer preserved. `?wr31body=off` disables only new body layer.
- Added deterministic test harness; browser appearance, deployed build and full game regressions still require verification. See playbook.
- No damage, movement, skills, cooldown, sound, input, save or balance edits. E.5C not started.
