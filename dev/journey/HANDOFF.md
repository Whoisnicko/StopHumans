# JOURNEY.3F.1 — Verified QA / JOURNEY.3G design gate
Date: 2026-12-11 ART. Experimental only. Do not promote.
Branch: dev/journey-3f-art. Last tested code commit: d34326e30966921c830fb8788ec94cdba1e23dc4.
Production observed: 2655fae2198b7a2a7b0e919b95c65ab57ce31c58 (main).
Repository: https://github.com/Whoisnicko/StopHumans
Production (README): https://stophumans.pages.dev/
Lab source: https://github.com/Whoisnicko/StopHumans/blob/dev/journey-3f-art/dev/journey/journey3f.html
Cloudflare preview: unverified. Candidate alias https://dev-journey-3f-art.stophumans.pages.dev/dev/journey/journey3f.html was not accessible via web retrieval; this is not proof of a failed deployment. Deployment API endpoint unavailable in connector. Never treat production /dev/journey as this branch.

## Verified QA
CI 48915258920 (push, completed success), job 150440544515, artifact 16590990130 (6 files, 5,608,292 bytes, not expired).
https://github.com/Whoisnicko/StopHumans/actions/runs/48915258920
https://github.com/Whoisnicko/StopHumans/actions/runs/48915258920/artifacts/16590990130
Read actual job log and test source. Five cartographies decoded at 1600x832; five original banners 1100x500; guard/walk 1536x768; Summoner 544x136. All 10 Warlord/Summoner × region travels arrived at expected position. Mean frame interval 16.665–17.055 ms (~58.6–60.0 FPS in Chromium CI), p95 16.7–16.8 ms. Zero page errors. Test assertions passed for atlas/scene switch, invalid/valid map import, weather toggle, live reduced-motion enable/disable and initial reduced-motion load, and 390px mobile document width. Artifact upload verified; individual screenshots not visually reviewed. No live combat performance claim.
Prior reduced-motion failure CI 48912865871 resolved by tested mitigation; exact root cause not independently proven. Preserve art, travel pacing, rewards and mechanics.

## Fresh compare
Experimental vs main +7/-26; vs journey-development +4/-0 (ee2e70139ccb2ab6c28185636c82c8675bb85a67).
Reverse comparisons: main +26, human-army-animation +66, audio-development +20, dev/world-ui-chambers +9, dev/summoner-visual +1, dev/visual-world +0; no changed paths in dev/journey or journey3f workflow on these heads since respective merge bases in returned file lists. Runtime changes in main, human-army-animation and world UI mean production parity not established. Other branches not exhaustively checked. No merge, no production push.

## JOURNEY.3G — proposed design, implementation pending
Reviewed main engine/journey.js, campaign-map.js, campaign-save.js, regional-rewards.js, tests/test_journey.py and ROADMAP-CAMPAIGN.md at main SHA above.
- Keep production Journey.generate/options as authority for seeded rows; preserve route IDs wN-l/r, campaignLimit(), routeEconomy version (including BAL6 five-wave special rules), region unlocks, and existing save schema. Do not import lab route/reward simulation as runtime state.
- Presentation adapter: build view model from journeyDone(), journeyOptions(), journeySelected() and actual campaign state; render only existing legal options over the five original cartographies, with high-contrast under-stroked routes and distinct available/selected/completed/locked patterns. Preserve atlas and missing-image fallback, accessible button labels, keyboard/touch, reduced-motion mode; avoid relying solely on color. Focus current choice on narrow screens without clipping.
- Lifecycle: real wave result -> existing reward phase when applicable -> journeyEnter -> journeyChoose (persist before travel) -> animation -> journeyContinue (existing routeApply/persist rollback) -> prep -> existing next combat. No new economy, bosses, or wave counts. Don't invent wave schedules from the lab. On restore, selected node remains selected; animation is visual, never grants rewards; no additional gameplay mutation.
- Acceptance: compare actual legacy and BAL6 routes across seeds, both heroes, all five regions and supported campaign lengths/difficulties; verify boss boundaries, sandbox exclusion, invalid/duplicate choice, storage failure, reload before/after travel and reward, visual fallback, reduced motion, keyboard/touch/390px, zero errors, no changed reward totals or wave counts, screenshot inspection; benchmark travel against 3F.1 and independently verify Cloudflare branch deployment. Production integration requires latest main + parallel branches comparison and candidate merge/tests before explicit release approval.
- Scope decision: close local-browser CI recovery and document design only; implementation and live preview blocked on independent deployment verification / design gate. No new gameplay or art files modified. No new tests run in this documentation-only step; retrieved existing CI logs.
Next: verify actual Cloudflare preview and approve/implement JOURNEY.3G adapter on isolated branch, then run integration QA. No manual user test required for technical gate.
