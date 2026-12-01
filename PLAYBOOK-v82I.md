# Stop Humans! V7.82I — Responsive Arcane Plasma
Base: V7.82H (7d22c882307ba282c765e0770401a59db09ec67e).
- Organic plasma rendered natively at 1280×1792 per side, standard 640×896 variants downsampled from masters. Stronger cores, extra irregular branches, wider bloom and brighter cyan/violet. Existing game assets untouched.
- Select 2x images at device pixel ratio ≥1.5, viewport height ≥1350 CSS px or width ≥3000 CSS px; otherwise 1x. Backgrounds preserve native aspect ratio and scale within actual panel bounds. No new animation or pointer layers. CSS gradient fallback.
- 1x pair 267648 bytes; 2x pair 490740 bytes, selected by CSS media queries.
- Isolated Chromium test with exact CSS and inline image bytes: 1366×768, 1920×1080 at DPR 1 and 2, 2560×1440, 3440×1440, 3840×2160; computed image selection and sample button click passed. Not a full game or Cloudflare verification.
- Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=782i
- Compare: https://preview-infernal-engine.stophumans.pages.dev/?v=782i&hudfx=classic
- Production: https://stophumans.pages.dev/
- GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine

## Playtest
- Confirm build V7.82I and compare both monitors at normal browser zoom. Check stronger neon corners and readable central content.
- Verify artifact slots, cards, hero buttons, cabinet and top HUD remain functional, with no overlap.
- Resize while playing; check all five regions and compact layout. Block the new textures to check gradient fallback.
- Verify FPS on real hardware and Cloudflare deployment; do not promote before approval.
- Rollback: restore V7.82H stylesheet reference in a new commit if needed.
