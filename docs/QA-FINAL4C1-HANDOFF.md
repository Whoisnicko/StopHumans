# QA.FINAL.4C.1 handoff — NO-GO
Date: 2026-12-11 ART.
Candidate branch: qa-final4c1-performance-validation; exact code SHA b4d065eb3346ec4852a6abe6ed84d35b7a25bbbe. Documentation-only handoff branch preserves CI identity.
Baseline: 0eed40b55cf0a2f9fd8bada57c8e3e93c15a02fc, CI 48914253140.
Candidate CI: https://github.com/Whoisnicko/StopHumans/actions/runs/48915275795.
Main unchanged: 2655fae2198b7a2a7b0e919b95c65ab57ce31c58; 210 ahead, 0 behind at comparison.
## Verified
4C direct visual comparison against 4B: 39.7 -> 12.5 ms median, 0.0276/255 mean max error, 0.03818% pixels beyond threshold. Combat Summoner 57.8–58.4 FPS across all five regions, prep p95 33.3 ms fails 25 ms gate. Warlord 59.2–60.0 FPS. 18 native campaigns cleared 25 waves, 0 page exceptions; nine Summoner failures at mastery assertion because testModeSeed initialized capped XP 20/tier III.
C1 regression/browser job 150440603151 SUCCESS: 459 reward checks, 24 mastery checks, controlled browser purchase rollback, duplicate denial, paid receipt replay, regional seal tests. Direct 4B-to-C1 matched 120-frame comparison: 33.4 -> 4.9 ms median, 46.1 -> 10.8 ms p95, mean max 0.02764193/255, fraction over threshold 0.000381793; original sprites ready. Strict visual gate passed. Full scene and three native matrices still running at handoff.
## Implementation
engine/summoner-r8.js: bounded native-device-pixel dynamic shadow scratch canvas; original geometry, timing, raster resolution, live core strokes, fallback preserved.
engine/spell-knowledge.js, spell-mastery.js, shop.js: managed scroll/ritual purchase eligibility and durable debit-before-grant.
engine/army1-runtime.js, army5c-journey.js, army7-rewards.js, campaign-save.js: checkpoint receipts, replay and seal tracking; old runs do not earn retroactive seals. Actual army hunter mark/prison/resurrection event hooks.
tests/army7-browser-smoke.cjs: controlled transaction and seal tests. tests/qa-final3-native-campaign.cjs: uncapped Fire fixture XP19/Tier II, assert actual increase; preserve cap and other test unlocks. .github/workflows/army7-integration.yml: C1 branch and read-only Cloudflare gate.
## Deployment
Cloudflare production https://stophumans.pages.dev/ index.html and engine/summoner-r8.js SHA256 equal pinned main (CI 48915184869 and 48915275795). Candidate preview https://qa-final4c1-performance-validation.stophumans.pages.dev/army1-lab.html returns 404, as does renderer. No deployment performed. Candidate index.html lacks nine campaign scripts present in lab including army7-launcher.js. Actual release entrypoint integration pending, preserve classic and debug isolation.
Parallel compare: human-army-animation 66 independent commits, journey-development 3, dev/world-ui-chambers 9, lab-a92b-official-spell-art 31; human animation/chambers touch index.html. Fire R5 already ancestor. No unapproved merge.
## Next
Retrieve exact CI results, no thresholds relaxed (55 FPS floor, p95<=25ms, 60 FPS target). Verify native mastery increment, terminal rewards, seals. Resolve preview configuration with authorized Cloudflare deployment; integrate actual index after comparing parallel approved work. Test actual release SHA before main push. No manual user test required.
Project MD: https://docs.google.com/document/d/1lKxfDo2SOaUVVn5d5-nE_VbQlAi4x5FS/edit
Playbook: https://docs.google.com/document/d/1Zfd4453-SY-o_Fol_n8KZGxgyHuvQrgG/edit
