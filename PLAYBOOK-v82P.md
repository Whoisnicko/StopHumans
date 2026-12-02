# Stop Humans! V7.82P — Artifact Sanctuary Integration
Base: V7.82O (76eed01282d517867702f62e378c1b6199b46968), user approved Soul Fusion dialog 10/10.
- Original sanctuary-frame-v79d.webp is a 280x227 board with an opaque baked dark background. A one-time canvas alpha extraction preserves bronze, cyan and the six socket wells plus relic center; low-contrast dark gaps become transparent, letting existing arcane panel art show through. Source image bytes unchanged.
- No changes to board aspect ratio, seven live positions, fitting algorithm, artifact/relic data, tooltips, card/hero panels or gameplay. Added soft local radial lighting and dark socket wells. Original board remains fallback if source, canvas or generated image fails. ?artifactblend=classic disables extraction.
- Static JS syntax and six synthetic pixel checks passed. Real source visually inspected, but the processed board has not been rendered in the full game here. Potential visual risk: very dark decorative detail can be softened by the color key. Validate on actual game before promotion.
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=782p
Comparison: https://preview-infernal-engine.stophumans.pages.dev/?v=782p&artifactblend=classic
Production: https://stophumans.pages.dev/?v=782m1
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-infernal-engine

## Playtest
- Check no rectangular dark block, plasma visible through spaces, original bronze and cyan details remain recognizable.
- Verify all six slots and central relic, empty and occupied states, counter, tooltip mouse/keyboard/touch, save and load.
- Compare both monitors and classic URL. Confirm no page overflow and unchanged cards, hero, and stack/merge popup.
- Do not promote until approved.
