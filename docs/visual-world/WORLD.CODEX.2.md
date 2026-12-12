# WORLD.CODEX.2 — Visual Identity

CODEX.1 CI 48739402077 passed: 105 entries, 47 pinned fragments, four viewports and Cloudflare. All five workflows green. Production pinned at 2655fae2198b7a2a7b0e919b95c65ab57ce31c58.

Use original atlas crop mappings from engine/assets.js and guardian-art-v72.js: 12 regional enemies, 5 regional bosses, guardian ranks, regional relics, official battlefields, R31 Warlord guard, embedded R8 Summoner and original spell atlases. Base portraits remain as fallback. Reuse exact production summoner-a9-fx renderer as an isolated copy; replay on demand with durations from spell-effects.js and reference radius, no combat simulation. Fire uses tier-specific timing, other spells currently share T3 art. No autonomous loops, stop on navigation, reduced-motion static frame. No changes to production or existing chamber code. Art preview does not include the complete battle renderer or newer unmerged spell experiments.
