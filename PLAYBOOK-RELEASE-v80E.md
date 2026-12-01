# Stop Humans! — V7.80E production release

Approved V7.80D playtest: 9/9, quality 10/10. V7.80E removes only the ambient DEFEND glow as requested. Includes all approved sanctuary, tower, utility row, speed selector, Hades combustion, lever and extra-spin effects since V7.79B.

Production: https://stophumans.pages.dev/
Preview: https://preview-infernal-engine.stophumans.pages.dev/
Repository: https://github.com/Whoisnicko/StopHumans/tree/main
Approved preview commit: f3e147a4f495a63b304e526f7789c0273d3e4182
Previous production commit (rollback reference): 260768a95caf167e236d62f241e5926df6f3a1a2
Compared branches before release: preview 13 commits ahead, zero behind; no production-only commits to overwrite.
Cloudflare deployment requires independent verification.
Next phase: V7.81 Battlefield HUD concept and assets; not included in this release.

## Smoke test
- Check version V7.80E at production URL.
- Check sanctuary, all controls, Hades flames, lever available cue, extra-spin cue, no ambient DEFEND glow.
- Check speed, undo, combat, card inspector, save/load and responsive behavior.
- If regression occurs, restore previous production tree through a new reviewed commit; do not force-push.
