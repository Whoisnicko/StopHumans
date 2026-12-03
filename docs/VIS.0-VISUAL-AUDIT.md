# STOP HUMANS! — VIS.0 Visual Audit
Date: 2026-12-03 | Baseline: V8D.1 / d5e07ea4d6b41f3d0f242cfd5cd1b7bb408fc7bd
Status: static audit complete; browser visual baseline pending. No runtime changes.
## Verified
- index.html 186836 bytes in repository listing, 72 CSS link references and 72 script src references; 90 root CSS files. This indicates historical layering, not measured rendering cost.
- Canvas renderer (engine/renderer.js), shared game state and classic script loading; cached terrain backgrounds and pixel smoothing disabled for sprites. DOM/CSS UI.
- Assets: illustrated battlefields for Valley, Forest, Frozen, Ashen and Cathedral; regional enemy/boss atlases; guardian sheets; 117 files in assets/ui; 15 audio assets.
- engine/combat-fx.js isolates presentation, caps events at 96, respects reduced motion and effects settings, avoids gameplay RNG; engine/regional-vfx.js has region-specific particle budgets and small indexed boss effect masks.
- engine/characters.js creates procedural pixel-style character frames on 64x64 canvas; this is not equivalent to individually authored attack sprite frames. Existing regional and guardian assets must be retained.
- Historical backlog: BACKLOG-MAIN-MENU-CAMPAIGN-ART.md (7.67 playtest 14/14, art 7/10, final polish deferred), BACKLOG-ART-CARDS.md and ART-AND-HUD-v79B.md (12-cell card illustration atlas already present; portraits and richer icons deferred). These are historical observations, not a new visual score.
## Risks and priorities
P0: establish real browser screenshots and performance baseline at 1280x720, 1366x768, 1920x1080; check mobile only if supported. Capture menu, campaign, Sanctum/Warlord Armory, combat in each region, spell and boss attacks, results.
P1: preserve approved menu logo, Dark Gate, campaign composition, regional art and card atlas; build isolated style tokens and new art with fallback. Verify character attack silhouettes, anticipation/contact/recovery, effect readability; no attack timing changes.
P2: map active CSS precedence and global dependencies before consolidating; avoid bulk removal or new global overrides. Existing game.js and shared index.html require coordination. 
P2: Warlord armory original equipment icons/portraits; align art with confirmed item IDs, no balance changes. Cards and class emblems audit against actual art before replacement.
## Architecture
New visual-only work lives in dedicated assets and visual modules with explicit inputs (events, actor render state) and no mutations of gameplay, save, RNG or combat. Existing renderer remains the integration boundary. Single game loop; reuse image caching and effect budgets. Data-driven asset manifest and fallback per asset; isolated lab uses actual art and rendering code. Do not create duplicate scenes or override core without a coordinated integration review.
## Revised sequence
VIS.0 baseline (static complete; runtime pending) > VIS.1 visual bible and real-render lab > VIS.2 combat character animation + VFX vertical slice > VIS.3 armory/items/cards > VIS.4 HUD/menu/campaign targeted polish > VIS.5 regions/bosses > VIS.6 performance/integration. One phase at a time, user approval before integrating. 
## Acceptance
Actual before/after renders, no fake mockup, unchanged rules/IDs/saves, no missing images, fallback tests, responsive layout, reduced motion, no new errors; measure frame times under identical conditions, target 60 FPS on stated desktop not a guarantee. Existing tests must run before integration. No production deployments from visual branch.
