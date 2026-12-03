# VIS.UI.1C.3 — Combat Ready Stance
User confirmed R3 works and requested a raised two-handed attack-ready sword stance. Inspected exact approved atlas: idle/walk (0–3) and recovery (7) have lowered sword; frame 4 is raised high guard/windup, frame 5 has baked ice arc, frame 6 is follow-through. Use frame 4 for idle/preview/movement and return to it after attack; do not loop strike as idle. Small procedural vertical movement on walk; dedicated raised-sword walk cycle and exact hand placement require new artwork. Original atlas unchanged. Actual gameplay, mechanics, stats, timing and production untouched. 19 simulated frame selection and render assertions passed. Browser acceptance pending.
## Playbook
- Experimental: https://dev-winter-regent.stophumans.pages.dev/?fix=1c3
- Previous R3 stance: https://dev-winter-regent.stophumans.pages.dev/?stance=original
- Legacy: https://dev-winter-regent.stophumans.pages.dev/?warlord=legacy
- GitHub: https://github.com/Whoisnicko/StopHumans/tree/dev/winter-regent
- Test Q descent, idle guard, movement, automatic strike/return, storm, reduced motion, no freeze. Verify build indicator 1C.3. Do not promote without acceptance.
