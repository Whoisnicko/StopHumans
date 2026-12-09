# Stop Humans — GAME.2A Combat Momentum
2026-12-09 · Experimental playable lab, production unchanged at 067a8c4713783ffe6d304ab8bf69312e0129a33e.
## Mechanic
Three damaging basic hits (or descent + basic hits) within a rolling 4-second window build 3 Momentum. A completed Shadow Charge with >=40 logical px actual displacement primes the next damaging basic hit within 3 seconds for 2 points. A successful offensive skill (cleave, storm, rend, pulse) consumes 3 points and refunds up to 8 Rage. 5-second lockout, 6 rewards per wave (max 48 actual Rage), no reward for misses or repeated storm pulses. No damage or cooldown multiplier. H3 and all existing hero skill/resource rules stay active. New H3 Warlord regional campaigns only; existing H3 saves, H1/H2/H4/J, Classic and regular Sandbox unaffected. Use ?momentum=off before starting a new campaign to compare. Momentum state persisted and normalized on restore; reset on wave transition. Storm cast token retained during restore. 
## Real arena
Home > Momentum Lab, real game sandbox with parked campaign, no rewards or ranked progress. Wave 3 and Valley boss presets, Momentum ON/OFF in preparation, real Rage and cooldowns, God mode initially OFF. Same H3 damage plan in both test modes; arena uses sandbox roster and normal regional H3 level-1 plan, not an exact campaign replica. Q to deploy, mouse/keyboard as existing hero control scheme; sandbox uses legacy skill shortcuts. No invented screenshots. 
## Evidence
GitHub Actions https://github.com/Whoisnicko/StopHumans/actions/runs/48285577006 passed 10,020 pure rules assertions and 28 real browser assertions, zero page errors. Real three-hit combo and Cleave refund, cooldown unchanged, dash primes, storm one refund, arena A/B and boss/group queue, actual campaign restore and parked campaign preservation. Browser screenshots at 1440×900 and 1024×768 archived (not manually visually reviewed). Runtime commit bb8682a. No full-wave/campaign balance study, no subjective human playtest, no guarantee of visual fit on all screens. Max reward cap limits but does not eliminate damage increase from more available Rage. 
## Delivery
Repository https://github.com/Whoisnicko/StopHumans/tree/preview-game2a-momentum
ZIP https://github.com/Whoisnicko/StopHumans/actions/runs/48285577006/artifacts/16273996850
Evidence https://github.com/Whoisnicko/StopHumans/actions/runs/48285577006/artifacts/16274257271
Cloudflare expected branch alias https://preview-game2a-momentum.stophumans.pages.dev/ not independently verified; no public deployment claimed.
