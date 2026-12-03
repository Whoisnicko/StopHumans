# V8D.3A.1 — Acceptance Playbook
Stable: https://stophumans.pages.dev/?v=8d23
Preview: https://preview-infernal-engine.stophumans.pages.dev/?v=8d3a1
GitHub: https://github.com/Whoisnicko/StopHumans
## Before testing
Export profile and active campaign. Preview and production have separate browser storage. Start a NEW Warlord campaign to use the new controls; existing campaigns intentionally retain legacy controls.
## Playtest
1. Version V8D.3A.1; new profile starts with Cleave on Q, four empty slots.
2. Q while on throne opens aim; left-click confirms landing; Esc/right-click cancels.
3. Right-click a battlefield destination; hero follows it, no browser context menu. Right-click another point redirects; invalid points do not move hero.
4. S stops immediately; automatic attacks resume when enemies are in range. Walking past enemies does not stop movement to attack.
5. Q/W/E/R/Space activate the equipped abilities, including via HUD clicks. Empty slots and passive keys do not cast or consume Rage.
6. Equip Retaliation with Juggernaut II or Iron Skin with III. They occupy slots; unequipped effects and G shortcut unavailable in new campaign. Existing doctrine perks unchanged.
7. Confirm left-click army selection, deployment, card targeting, dragging in preparation, keyboard 1–6, Esc. Right-click while a card is aimed must not cast it.
8. Test XP, respec, old profile migration, old campaign resume, reload (movement order clears), Armory, Forge and HUD at 1366x768 / 1920x1080. Test frozen biome and slow zones. Summoner and Sandbox unchanged.
9. Run node tests/test_warlord_mouse_combat_8d3a1.cjs plus previous regression suites.
Preview only until accepted; production unchanged.
