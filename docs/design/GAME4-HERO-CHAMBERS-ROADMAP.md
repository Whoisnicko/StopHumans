# GAME.4 — Hero Chambers & Grimoire 2.0
2026-12-09 — User feedback recorded during GAME.3F.3. Planning only; no visual mockup or spell changes yet.
## Requirements
- Main-menu hero progression hub, two separate chambers: Summoner left, Warlord right. Each dedicated to its hero, easy access; keep existing progress, talent trees, mastery and unlocked spells.
- Embers visible in hub and contextual tooltip on hover, focus, touch; explain earned by completing waves/campaigns and spent on permanent upgrades. Distinguish run-only souls, permanent Embers, XP/Valor, Rage, mana.
- Grimoire: scannable spell list grouped by role (offense, control, protection, support); collapsible detail, spell effects, mana and cooldown, targeting, combos and costs, actual rune path for ritual and Quickspell shortcut/slot, known/equipped/locked status; explicit unlock requirements.
- Four equipped spells maximum instead of five. Both quick and ritual require equipped spell. Migration of saved five-spell builds must be explicit and preserve unlocks; respect sandbox/lab comparisons. New campaign choose up to four learned spells, no fifth hidden bind.
- Add protective and support spells: shielding / healing or temporary max HP, attack damage and attack speed; preserve existing Fire, Barrier, Lightning, Grasp, Frost, Harvest. Design new IDs/data/unique rune patterns; exact costs/names provisional.
- Combos such as vortex/control are strong: add transparent mana burden and combo-specific cooldown/control limits, not hidden penalties. Existing ritual zero-MP path must be audited so it cannot bypass combo cost; do not eliminate ritual identity without review.
- Show which spells can be unlocked with Embers. Existing unlocks include wave rewards and soul scrolls; never silently revoke acquired spell knowledge or double-charge existing owners. Decide new Ember unlock path and permanent upgrades.
- Contextual tooltips for unexplained mechanics, accessible keyboard/focus and touch, not hover-only.
## Phases
GAME.4A audit current navigation, unlock economy, dual cast, resonance, rune/loadout, responsive UX. Build actual chamber/list prototype, no combat change.
GAME.4B four-slot loadout + migration + controls and actual rune diagrams.
GAME.4C new support spells and data-driven buffs, stacking caps, timers, save and cooldown.
GAME.4D resonance/combo cost and anti-chain control, visible feedback, mana budget simulation.
GAME.4E permanent Ember progression, locks and compatibility, contextual guidance.
GAME.4F comparative hero/loadout simulations and playtest, release after approval.
## Dependencies
GAME.3F.4/5 full campaign validation with new Perfect Defense. Coordinate with Visual Dev; no modification to Warlord animation. Current production 1bee5da at planning start.
Production: https://stophumans.pages.dev/
Repository: https://github.com/Whoisnicko/StopHumans
