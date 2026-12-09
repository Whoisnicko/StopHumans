# GAME.2C.2K — Playbook
Production (J unless K promoted): https://stophumans.pages.dev/
Repository: https://github.com/Whoisnicko/StopHumans/tree/preview-game2c2k-hud-clarity
Expected preview alias (not verified): https://preview-game2c2k-hud-clarity.stophumans.pages.dev/
CI: https://github.com/Whoisnicko/StopHumans/actions/runs/48367787004
Test Warlord and Summoner in prep and battle. Confirm Artifacts, Your Hand and card names are readable, full artwork is proportionate, category label visible, draw card button usable, no horizontal hand scrolling and skill HUD remains visible. Try 1920x1080, 1584x820, 1366x768, 1024x768 and 844x390. Draw up to six cards. Inspect card details, then cast a card. Original bronze command-deck art and frost panel backgrounds preserved; individual card frames simplified deliberately. No gameplay changes. Use actual CI screenshots and playable artifact when available. Cloudflare and Drive copy need independent verification.

## Validation iterations
Initial CI 48367787004 passed 119,606 mathematical assertions but detected fallback artwork larger than its art row at 1584x820. Fixed absolute art bounds and contain sizing. CI 48368043869 found compact hand inherited an inappropriate narrow width when six cards were present at 1024x768; restored full-width compact hand. CI 48368414278 then exposed insufficient card height at 844x390, so ultra-short landscape uses horizontal card composition and a larger reserved card row. Final candidate runtime and tests at 3a4bd13fd8e814da2ad56cedcae6277ca77b7c32; retest https://github.com/Whoisnicko/StopHumans/actions/runs/48368739961 status at documentation time: in_progress / not yet concluded. No gameplay or art asset changes. Production not promoted until verified. Cloudflare and Drive sync pending.
