# Stop Humans! V7.82D — Beta HUD quality pass
Base: V7.82C (dba48755efc849a9e347c0b7d8d9aa0b04c935e7), approved arcane/crimson direction.
- Preserve existing artwork and live controls; crop residual screenshot pixels from red invasion and reserve plaques at their native dimensions, lossless WebP. No artificial raster upscale.
- Maintain native aspect ratios, center the three top controls, distribute gaps symmetrically, use actual battlefield width for regular/compact desktop layout. Larger logo without nested scale.
- Vector arcane halo and corners replace low-resolution decorative crops; previous art remains fallback. HiDPI reserve and lower ornament canvases capped at 3× and 0.4/3.5 MP respectively; source images do not gain invented detail.
- Improve wave/reserve typography, enemy icon strip, focus, speed label, hero and hand headers. Keep readable enemy details, nonplayable margin styled as trim; no world geometry, game balance, save, or logic change.
- Previous presentation: ?hudbeta=classic; previous art and classic layout flags retained.
- Static source checks and image inspection only. Live browser/Cloudflare and full beta QA not yet verified.
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=782d
Comparison: https://preview-infernal-engine.stophumans.pages.dev/?v=782d&hudbeta=classic
Production: https://stophumans.pages.dev/
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine
