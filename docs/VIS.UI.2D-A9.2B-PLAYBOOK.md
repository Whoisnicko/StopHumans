# A9.2B — Playbook
- GitHub branch: https://github.com/Whoisnicko/StopHumans/tree/lab-a92b-official-spell-art
- Lab source: https://github.com/Whoisnicko/StopHumans/blob/lab-a92b-official-spell-art/summoner-fire-tiers-lab.html
- Expected Cloudflare preview (not verified): https://lab-a92b-official-spell-art.stophumans.pages.dev/summoner-fire-tiers-lab.html
- Production (unchanged): https://stophumans.pages.dev/

## Playtest
1. Verify preview deployment is successful and the page actually shows A9.2B.
2. Cast I, II and III on two targets; use slow motion, pause, step and timeline.
3. Check power progression, continuity, icon decoding, cast icon placement, and 150px hero.
4. Compare on all five maps; record FPS and browser console. Check fallbacks and reduced motion.
5. Approve artwork or request revisions. Do not merge until approved.
6. Before production fetch / compare / selectively merge / test / push; protect all parallel work.
Next proposed phase: A9.3 Frost Nova, after A9.2B visual approval.

## R2 acceptance gate
- Same approved URL: https://lab-a92b-official-spell-art.stophumans.pages.dev/summoner-fire-tiers-lab
- Check header A9.2B R2 after reload. Test all tiers with AoE on/off, several target locations, pause/step, slow motion and maps. Tiers II and III must share radius; compare flame detail, motion and intensity. Actual browser FPS and visual approval pending.
- Do not start Frost Nova until Infernal Fire R2 or subsequent revision is visually approved. No production integration. Prior preview verification applies to A9.2B, not this new commit.

## R3 acceptance gate (supersedes R2 radius criteria)
Same Cloudflare URL: https://lab-a92b-official-spell-art.stophumans.pages.dev/summoner-fire-tiers-lab
Refresh and verify A9.2B R3. Check proposed radii 60/70/85, visually distinct tiers, transition through contact at 0.25x and 1x, continuity of sparks and smoke, optional AoE outline, and real FPS. Compare on maps. Production balance unchanged; no Frost Nova until approval. If art still falls short, create dedicated source frames for tiers I/II instead of further procedural layering.

## R4 acceptance gate
Same lab URL; verify header A9.2B R4. Test Tier III at 1x and 0.25x: head follows curved path, body visibly flexes, trail particles follow, head hits selected target. Check atlas continuity/seams and FPS. Symbol fixed at 50 canvas px with high-quality resampling; true high-resolution source still pending. All three experimental AoEs remain 60/70/85. No Frost Nova before approval. No production push.

## R5 acceptance gate
Same lab URL; verify A9.2B R5. Compare Tier II and III at 1x and slow motion; serpent silhouette must remain intact, wake must flow naturally and impact must reach selected target. Confirm 50px icon and AoE 60/70/85. No other spell or production change before approval.

## Production candidate
Production: https://stophumans.pages.dev/ · GitHub: https://github.com/Whoisnicko/StopHumans/tree/main
Verify all fire mastery tiers in sandbox, exact AoE, instant damage, burn, 50px emblem, reduced effects and other heroes. Do not overwrite parallel branches.
