# STOP HUMANS! — VIS.1 Art Bible
Baseline V8D.1 d5e07ea | Visual branch only | proposed standards, not an approved redesign.
## Identity
Dark fantasy pixel art, occult medieval objects, silhouettes readable at combat scale. Preserve existing original logo, Dark Gate, five regional maps and approved card art. Avoid overpainting every asset with glow.
## Palette proposal
Obsidian #17131D, iron #544238, bronze #B88A49, bone #DCC99C, blood #B84235, souls #69C8DF, embers #FF943D. Keep region-specific palette and existing currency semantics; no global replacement. Color is never the only cue.
## Sprites
Keep existing geometry/pivots and tier scaling. Inspect at actual battlefield size before zoom. Existing 12 slots = four idle, four walk, four attack. Future authored frames must preserve gameplay cadence, not just translate a still silhouette. Idle distinct from walking; attack anticipation/contact/recovery; damage flash, fall and rise remain presentation. No new frame count or timing changes in VIS.1.
## VFX
Use native combat-fx and regional-vfx budget modes; preserve reduced-motion controls and telegraph radius/timing. Bright core plus restrained accents; effects must not obscure units or warnings. Full / soft / reduced / off. Native hit, projectile, ambient and boss release previews are available in lab. No balance changes.
## Interface and backgrounds
Existing frames, logo, card atlas and backgrounds are visual anchors. Test 1280x720, 1366x768, 1920x1080; no clipping, preserve text labels and keyboard focus. For new assets record source/license/author, dimensions, frame indexes, pivot, fallback and approval.
## Lab architecture
visual-lab.html loads existing baked-art, guardian-art, biomes-bosses, assets, combat-fx, regional-vfx and renderer scripts. Isolated context provides only presentation globals; buildHybridArt loads actual assets, sprite() draws actor, feelDraw and regional/boss functions render native FX. A current vs B baked/clean/placeholder; B previous atlas is not a new candidate. The stage is an isolated composition at 1100x500, not a full gameplay render or game simulation. Guardian/ordinary/regional enemies and bosses included; hero-specific Warlord/Sorcerer and spell-effects.js integration deferred to VIS.2. No game.js, storage, damage or saves. No newly authored sprites in VIS.1.
## Acceptance
Native asset load, no unhandled errors, A/B same time and pose, tier availability, all five backgrounds, all four quality modes, manual frame step, PNG capture, JSON export, fallback check, responsive sizes. Test actual browser before marking complete. Keep production unchanged.
