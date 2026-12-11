# VIS.T3.1 — Summoner Tier III

Six original user PNG atlases, 1536×1024 RGBA, preserved byte-for-byte. Explicit irregular source rectangles, timed transitions and existing spell event lifetime; snapshots `masterySpell(id).tier` into transient FX. The new renderer activates only for tier 3; tiers 1/2 and missing images retain the existing A9/legacy renderer. No damage, status, range, cooldown, mastery or slots changes. No new tiers 1/2 artwork. Full art is best inspected in the lab; visual QA and performance on real maps remain required.

Base: 84a867432a557a1c315e3ba87a0671f4ab5fef32. Branch: dev/summoner-tier3-atlases. Assets: `assets/visual-lab/summoner-tier3/`. Original sheets also stored in Drive Stop Humans.

QA: first CI run passed the six-atlas suite and syntax checks; legacy `tests/spell-mastery.cjs` currently fails at parse time because its mock redeclares `magicDef` already present in current main. The preview gate uses the maintained GAME.4D.5A mechanics and GAME.4D.4A contact suites instead; no changes to the old test or mastery logic. Atlas crop QA removed neighbouring fragments and kept relative frame sizes during buildup.
