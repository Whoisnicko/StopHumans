# A9.3 R1 — Frost Nova playbook
- Cloudflare preview: https://lab-a92b-official-spell-art.stophumans.pages.dev/summoner-fire-tiers-lab (new deployment unverified)
- GitHub: https://github.com/Whoisnicko/StopHumans/tree/lab-a92b-official-spell-art
- Production: https://stophumans.pages.dev/ (unchanged in this phase)
## Acceptance
Refresh, verify A9.3 header, select Frost Nova. Compare I/II/III on same target; check circular 80u AoE, progressive silhouette, smooth crystalline growth, impact and dissipation, 50px icon. Check five maps, fallback, slow motion and real FPS. Switch back to Infernal Fire R5 and verify no visual regression. Do not push Frost to production before approval and Fetch-Compare-Merge-Test-Push; global CI failures must be investigated separately.

## R2 Glacial Barrage acceptance
Same preview URL; confirm header Frost Nova R2, select Frost Nova. Verify overhead shard creation, 3/5/10 individual shots, larger silhouettes and rapid tier III barrage, impacts inside 60/80/110u, frozen area visible and fades after 4/5/5s from final impact; slow labels 15/25/40%. Confirm R5 fire unaffected. 60u tier I and removal of hard freeze provisional, pending user approval; gameplay not changed. Browser visual/FPS and deployment not verified. Before production: Fetch → Compare → Merge → Test → Push and update Drive playbook; never merge stale lab branch wholesale.

## R3 acceptance — Glacial Perspective
Open same Cloudflare preview and confirm R3; select Frost Nova. Compare three tiers on Valley and Frozen, then Ashen/Cathedral/Forest: original blue crystal silhouettes, visibly escalating shard sizes, rapid tier III barrage, ground ellipse aligned with floor, upright crystals not flattened, subtle natural ground texture and fade. Compare Fire R5 unchanged. 60/80/110u and 15/25/40% retained as lab proposals; actual gameplay hit geometry still unchanged. Before release validate projected hit area against real engine, real browser visual/FPS, and Cloudflare deploy. Fetch → Compare → Merge → Test → Push only after approval. Drive mirror pending.
