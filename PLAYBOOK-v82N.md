# Stop Humans! V7.82N — Responsive Merge Confirmation
Base: V7.82M.1 (03434c0d992c1e50de31c35ca1a62353ee3f6fd6), production visually approved by user.
Reported issue: first stack/merge confirmation grows excessively. Source shows #ov2 panels inherit global --ui-scale on large screens. Actual browser cause not directly reproduced.
- Scope: only stack/merge confirmation; dedicated class, dialog semantics and internal scrolling body; fixed header/footer; bounded width and height, unzoomed CSS pixels, responsive sprite size.
- Existing fusion/stack logic, infusion choice, checkbox preference, cancellation, keyboard handling and saves unchanged. Other #ov2 panels remain untouched.
- CSS embedded in HTML alongside approved HUD CSS, original CSS source retained.
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=782n
Production (unchanged): https://stophumans.pages.dev/?v=782m1
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine
QA: JS syntax and source diff; live full-game validation required. Test first stack and actual merge, infusion conflict, both buttons, Escape, do-not-ask preference, resize and browser zoom. Never promote until approved.

To re-enable the confirmation: Settings > Confirm stacking and merging. Test cancel before consuming units. Check the page stays unchanged and actions are reachable even on a short screen.
