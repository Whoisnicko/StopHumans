# STOP HUMANS V8D.3A.1 — Mouse Movement & Five-Slot Combat
Date: 2026-12-03
Stable production: V8D.2.3 (e1cc34f). Previous preview: V8D.3A (bca2a09). Candidate code: 99a6816.
## Controls
New Warlord campaigns use right-click movement toward a valid battlefield point. S stops movement; ordinary attacks remain automatic when stationary. Movement takes priority over basic attacks. Q opens deployment targeting while on throne; after landing Q is the first equipped skill. Left click retains army interaction and deployment confirmation. Right click cannot confirm an army card while targeting. Esc cancels deployment targeting. Movement respects existing biome speed and ice movement, and clears on stopping, blur, death, and loss of control. Destination is intentionally not restored on reload.
## Shared loadout
Exactly five slots Q/W/E/R/Space, active, mobility or passive; no duplicates or entrance skills. Deployment is independent and limited by existing rules. Learned skills are not automatically active. Pending abilities remain unavailable. Juggernaut II Retaliation and III doctrine Iron Skin must occupy slots; they cost no additional skill points, require the relevant selected doctrine, and are filtered out for other doctrines. Existing War Cry-to-taunt conversion consumes its own slot. Legacy campaign snapshots v1–v5 retain old controls and effects; new Warlord snapshots v6 capture five slots, selected passives and entrance. Sandbox and Summoner unchanged. Permanent tree adds combatSlots; old four-slot selections migrate E/R/F/Space to Q/W/E/Space, R empty. Older purchases, XP, equipment and unlocks preserved. Respec refunds new tree purchases as before; historical unlocks retained. New snapshots isolated in existing skills ranking bucket.
## QA
Baseline V8D.3A: 365 automated checks passed. Candidate: all 365 prior checks plus 56 mouse/loadout checks and 4 integration assertions = 425. Actual JS sources executed with simulated DOM/storage and event handlers. No full browser or deployed Cloudflare runtime validation; visual layout, real pointer interactions, and all biome cases still require playtest. No new combat abilities added.
## Links
Stable: https://stophumans.pages.dev/?v=8d23
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=8d3a1
GitHub: https://github.com/Whoisnicko/StopHumans
