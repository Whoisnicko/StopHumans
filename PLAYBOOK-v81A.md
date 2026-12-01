# Stop Humans! — V7.81A Battlefield HUD

Base: production V7.80E (1e0de8a6b266bce653d9b7a3b0de2b536fc13efd). Preview candidate, not promoted to main.

- Exact cropped user-approved Gothic Pixel HUD artwork; compact 300 px WebP versions. Speed artwork has neutral buttons: live labels and cyan active state are rendered in CSS.
- Reparent six original DOM controls and four existing speed buttons; preserve IDs, event listeners, game state, combat simulation and saved data.
- Desktop overlay top-left/right; portrait reserved band, short landscape uses the existing header to preserve battle space. Logo enlarged for desktop. Text control fallback if either WebP fails. Classic HUD remains unchanged via ?hud=classic.
- Static source and asset hash checks only; live browser playtest, visual sizing and Cloudflare deployment not independently verified.

Production: https://stophumans.pages.dev/
Preview: https://preview-infernal-engine.stophumans.pages.dev/
Repository: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine

## Playtest
- Confirm build V7.81A and both artwork panels.
- Guide, examples, grimoire, music, sound and menu all act normally; disabled and mute states visible.
- Speed x1/x2/x3/x4 changes actual battle simulation, exactly one selected.
- DEFEND, gacha, undo, cards, artifact tooltips, hero HUD and save/load unchanged.
- Check 1920x1080, 1366x768, portrait and landscape; drag guardians and cast targeted cards near HUD.
- Simulate image failure: text fallback still usable. Compare ?hud=classic.
- Review before promotion. Roll back by restoring the prior reviewed tree in a new commit, not force push.
