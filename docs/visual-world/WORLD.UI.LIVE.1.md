# WORLD.UI.LIVE.1 — Native presentation integration
Date: 2026-12-11 ART.
Status: staging only; partial implementation (home). No main promotion authorized for this partial candidate.
Base main 184cee668813f1da45fbf6360ca1c6dbaf2bafa4. Release CI 48918785759 passed, including VERIFIED_PRODUCTION=https://stophumans.pages.dev. User reported that home, Warlord, Summoner and Codex still show old designs. Verified actual index.html loads world-approved, world-ui-2a, native hero-chambers and codex, but not the lab presentation modules. Prior release added files and shared navigation only; it did not activate four approved redesigns. This is an integration scope failure, not caching.
Branch: integration-live-world-ui-20261211. Scope: preserve original art, gameplay, save state, all parallel branches. Home native implementation in ui-world-approved.css and engine/world-approved.js: approved feathered mask, centered 1672:941 frame, blurred immersive margins, cinema toggle, fullscreen control and live wallet, original routes. Lab guarded by #labToolbar check. Index cache version and generated menu-lab stylesheet reference updated. Home tests pending. No claim of visual parity or successful tests until evidence.
Remaining:
- Warlord: use original Ice Regent art and responsive layout, replace hard-coded stats, ranks, gear and upgrade demo with real game data and native skill mastery/armory routes. Verify actual progression, upgrade costs, save/reload, existing game semantics.
- Summoner: preserve original reference art and six spell icons; native chamberDraft, chamberSaved, loadoutAllowed, masteryTier, emberBalance and real progression. Connect native loadout drag/drop, Save/Reset, upgrades and routes. Remove demo points, ranks, copied balances and fake reset; verify persistence and locked spells.
- Codex: preserve cover, 8 chapter layout, assets, previews and animation; replace stale pinned reference data with current native definitions or verified generated data; avoid competing native codexOpen/codexRender handlers. Ensure real spell stats and no writes. Check navigation and art fallbacks.
- Native release gate: open actual index.html, assert markers for four upgraded screens, desktop/mobile/ultrawide, actual wallet, unlocks, loadout, mastery, game/save/test profile and classic flow, no demo controls or state, compare real screenshots/video with approved lab. Run regressions, fresh Fetch Compare Merge Test Backup Push only after all four screens pass. Verify exact bytes and deployed index browser behavior, not just asset existence. No production release from this partial branch.
Lab: https://menu-lab.stophumans.pages.dev/menu-lab?v=codex2c
Production: https://stophumans.pages.dev
Repository: https://github.com/Whoisnicko/StopHumans/tree/integration-live-world-ui-20261211

## LIVE.2–4 integration and concurrent reconciliation
Home CI 48920876619 SUCCESS on 4098fbe6614788e9ac75d78afd3d09a6f3a43fe8. Inspected real desktop capture. Native implementations in engine/world-live-warlord.js, engine/world-live-summoner.js, engine/codex.js, tools/world-ui/codex-lab.js, native frame/overlay styles; index loads all four. Warlord uses profile XP, skill points, five combat slots, four real equipment categories, wave-one base-doctrine armory stats; original Ice Regent image unchanged; mock stats/gear masked. Summoner uses actual native draft/save, learned spells, mastery, wallet and real mana constants; per-slot mastery replaces nonexistent four global demo upgrades. Original image and icons unchanged. Codex keeps approved cover/layout/FX; no duplicate FX script; 47 pinned source fragments checked against current code.
CI 48922621348: source/asset/build and units PASS; first desktop all four screenshots captured; failed returning from Codex because test attempted hidden shared Back in illustrated Summoner. Evidence artifact 16594237746, inspected; baked demo label and fixed 4/4 count identified and corrected. CI 48923069519 at f13ea0705912121fdd15e609a08c5f0a28923927: source/build and all five native viewport/profile checks PASS, boss browser PASS; remaining combat regression FAILED because actual drag from Soul Harvest to slot 1 failed in shared-scroll drawer. Evidence artifact 16593788020. Fixed layout by independent library scroll and collapsed resonance section; test must explicitly open resonance detail. No claim of drag fix until regression passes.
Concurrent main advanced to 8b6892ff884e23f9d73470aa949a5189f98bed3f (223 commits QA.FINAL.4D.4). New branch integration-live-world-ui-reconciled-20261211; merge exact current main, reconstruct overlapping index/codex/test changes preserving main, regenerate lab, include regional army records directly from ARMY1_DATA and ARMY5_RULES only in native Codex. Recheck source fragments and original assets. Preserve 18 campaign/native smoke and existing combat tests. No production push until combined candidate and visual acceptance pass, then backup and fast-forward with fresh main check and deployed actual index test. 
Reference CI: https://github.com/Whoisnicko/StopHumans/actions/runs/48923069519
Reconciled candidate: https://github.com/Whoisnicko/StopHumans/tree/integration-live-world-ui-reconciled-20261211

## Final Production Gate — 2026-12-12
- R3 CI: failure (48924319361)
- Fetch/Compare/Merge: skipped
- Fresh native smoke: skipped
- Backup and push: skipped
- Exact Cloudflare files and actual index browser: skipped
- Candidate: 
- Observed main: 8b6892ff884e23f9d73470aa949a5189f98bed3f
- Release run: https://github.com/Whoisnicko/StopHumans/actions/runs/48924430373
- Live site: https://stophumans.pages.dev/index.html
- Next: only if all controls passed, visual playtest optional; otherwise resolve only failing gate. QA.FINAL.4D.4 must remain intact.

## Final Production Gate — 2026-12-12
- R4 CI: success (48924493028)
- Fetch/Compare/Merge: success
- Fresh native smoke: success
- Backup and push: success
- Exact Cloudflare files and actual index browser: success
- Candidate: d67be4890739d44b86de719949e5fb5671ffcb9c
- Observed main: d67be4890739d44b86de719949e5fb5671ffcb9c
- Release run: https://github.com/Whoisnicko/StopHumans/actions/runs/48924529683
- Live site: https://stophumans.pages.dev/index.html
- Next: only if all controls passed, visual playtest optional; otherwise resolve only failing gate. QA.FINAL.4D.4 must remain intact.
