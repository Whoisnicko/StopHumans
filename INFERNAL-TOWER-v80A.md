# V7.80A — Infernal Tower Final Polish
Base 41448c5f59d34c060f30f901569281ac4f6fb032. V7.80 user playtest: 12/12 passed, 9/10 audiovisual quality. User screenshot 276×602 shows the muted old currency art in disabled Get Extra Spin, light gold active speed state and Hades portal as a framed square within the button.
- Extracted the actual cyan flame from the approved original Soul Gacha art, transparent 66×82 WebP; keep icon visible even if purchase unavailable, preserve muted text and actual disabled state.
- Retain bronze speed frames, replace selected gold fill with dark blue/bronze and cyan inner indicator. Existing aria-pressed and speed actions unchanged.
- Reuse approved Hades gate illustration; separate silhouette from outer tile and export transparent 127×128 WebP. Integrate as a larger image inside button with subtle warm glow. Preserve text and shop action.
- Both new assets load independently with old icon fallback. No game, sound, probability, sanctuary or machine geometry changes. No production promotion. Browser QA and Cloudflare deployment pending.
