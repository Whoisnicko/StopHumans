# V7.80B — Compact Utility Row & Bone Shield
Base 382b3fd091548e1e37b75fbd1bc2895feceb515a. V7.80A user playtest 6/6 and visual 9/10. Screenshot shows two full rows for undo/spins, a square frame around shield, and cyan active speed fill still too prominent.
- Extract original high-resolution bone shield silhouette (128×152 transparent WebP) without square tile. Optional image load gate retains prior icon on failure.
- One shared responsive row before purchases: actual Undo button and live spin counter. Keep original history, disabled state, delegated action, keyboard shortcut and IDs. Last action, count and Ctrl+Z are in the title and accessible label. In combat, when Undo is hidden, spin counter occupies full row. Move only freshly rendered counter and remove previous instance. No duplicates.
- Speed buttons share dark bronze fill and frame. Active selection uses illuminated side accents and lower diamond, not a different full fill. Existing speed handler untouched.
- Original game.js, prep-undo.js, machine, Hades, reward VFX/SFX, sanctuary and battlefield geometry untouched. Classic query preserves original layout. No production promotion. Browser/deploy QA pending.
