# V7.76 production release — 2026-11-30
User explicitly requested production promotion of branch perf-hud-audit after preview review. Prior production 57c6cc8 (v22-alpha.7.74C); main was an ancestor (fast-forward, no conflicts).

Included (all previously published to https://perf-hud-audit.stophumans.pages.dev/):
- Everything from preview-guardians-v72 up to V7.75E.2A (V7.74D/V7.75 guardian 50% balance, wolf family, owned deck, Soul Merchant, Ember ledger and exchange, tactical HUD V7.75E.1C, skull Summoning Lever V7.75E.2A).
- Performance audit: duplicate image downloads removed, lossless WebP for heavy PNGs (−27% session download), quieter HUD writes.
- HUD Quality I/II and HUD III desktop battle layout (top battle state, Altar column, player zone; reserve mirrored to the top bar; speed ×1–×4 under DEFEND!; command buttons under the logo). `?hud=classic` keeps the previous desktop presentation; compact/mobile layout unchanged.
- Altar segments: 10 segments; each human reaching the Altar is destroyed and breaks 1 (arsonist 2, boss 3); heals rescaled; 80 HP saves convert on load.

Validation: see AUDIT-v22-alpha7p74C-PERF.md. Local and preview checks only; the Altar values and HUD III still need the user's full playtest. Node suites 50/64 (14 pre-existing failures carried from the preview branch).
