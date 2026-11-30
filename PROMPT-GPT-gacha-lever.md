# Prompt para GPT — palanca calavera del Soul Gacha

Cómo usarlo:
1. Abre un chat nuevo de ChatGPT con generación de imágenes.
2. Adjunta dos referencias: `.mockup-assets/current-1920.png` (captura real del juego) y `.mockup-assets/sym-W.png` (un símbolo del gacha, para que copie el tamaño de pixel).
3. Pega el texto de abajo tal cual (está en inglés porque los modelos de imagen responden mejor así).
4. Cuando tengas las imágenes, pásamelas y las integro: recorto, normalizo la grilla de pixeles y armo la animación en el juego.

---

```
You are a pixel artist for "Stop Humans!", a dark-fantasy gothic tactical autobattler. The player is the keeper of the Valley of Souls; a summoning slot machine called the SOUL GACHA raises undead guardians (zombie, wraith, dragon, necromancer, banshee). I attached a screenshot of the game and one of its 96x96 gacha symbols: match that pixel density, palette and lighting exactly.

Create the SUMMONING LEVER for the Soul Gacha as game-ready pixel-art sprites.

DESIGN
- A vertical lever mounted on the right side of the gacha cabinet.
- Shaft: a long bone (femur-like), ivory #ece1cb with shading #b9a988 and outline #3a2a22, wrapped in two thin rusted-iron bands.
- Knob: a human skull, slightly oversized and charismatic, ivory with deep eye sockets #2a1d1f. Small cracks, one chipped tooth.
- Pivot housing at the bottom: a dark iron and bronze bracket (#2a1f24 body, #ac8450 / #e1bf86 bronze trim) with a round rivet pivot, a short rusted chain hanging from it (#8e8f99).
- Accent magic: when charged, the skull's eyes glow ember red #e0483c with a soft violet soul-fire haze #c98bff. When a spin wins, the glow turns soul-cyan #6fd0ff.
- Mood: gothic, slightly playful, readable at small size. Light comes from the top-left.

DELIVERABLES (separate PNG files, transparent background, no text, no frame, no drop shadow outside the sprite):
1. lever_base.png — pivot housing + chain, 64x56 px.
2. lever_arm.png — bone shaft only, 16x120 px, pivot point at the bottom center.
3. skull_idle.png — skull knob, eyes dark, 48x48 px.
4. skull_charged.png — same skull, eyes glowing red with violet haze, 48x48 px.
5. skull_win.png — same skull, eyes glowing cyan, 48x48 px.
6. lever_pull_strip.png — horizontal sprite strip of 6 frames, each 64x200 px, showing the whole lever (base + arm + skull) during a pull: rest, start, half, fully down, bounce up, settle. The skull stays the same size in every frame; only the arm rotates/compresses.

TECHNICAL RULES
- True pixel art: hard pixel edges, no anti-aliasing, no blur, no gradients except dithering.
- Limited palette, at most 24 colors, reusing the hex values above.
- 1 sprite pixel = 1 art pixel. Also provide each file upscaled 4x with nearest-neighbor.
- All skull variants must align pixel-perfectly on top of each other (same canvas, same position).
- Keep a 2-pixel transparent margin around every sprite.
```

---

Opcional, si sale bien la palanca, pedí el marco del gacha con el mismo estilo:

```
Using the same palette and style, create the SOUL GACHA REEL FRAME as a 9-slice pixel-art PNG, 96x96 px, transparent center 64x64 px: dark bronze and bone border with small skulls in the four corners, a faint violet soul glow on the inner edge. No text. Hard pixel edges, no anti-aliasing. Also deliver it upscaled 4x with nearest-neighbor.
```
