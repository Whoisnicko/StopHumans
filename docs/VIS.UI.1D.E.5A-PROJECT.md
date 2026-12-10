# VIS.UI.1D.E.5A — Reconciliation
2026-12-09. Pinned main 2e3cab2435a3a7a83823da536d2fe9d2f677d2ed. Branch dev/warlord-integration. Eight branches compared, source code and human acceptance documents reviewed. All visual branch diffs were additions. Current main directories checked. Existing five production assets unchanged. Stage 14 new WebP assets, 11 runtime candidates and three lab-only alternatives. Preserve original labs and approval docs in their branches; manifest pins exact source blob IDs. GitHub rejected a cross-branch JS blob during attempted full tree import, even after identical blob creation; do not duplicate lab scripts in this asset staging commit. No runtime or production edits. 4K.3 7/7 approval recorded in conversation and guardian document; original 4K.3 doc still says pending. 4L B accepted 8/8 including provisional rise. A/C are comparison only.

## Audit
- 4E dev/warlord-warcry: +2/-145; 7/7 human checks.
- 4F.2 dev/warlord-ironskin: +3/-145; 6/6 human checks.
- 4G dev/warlord-soulrend: +2/-132; 8/8 human checks.
- 4H dev/warlord-dreadpulse: +2/-122; 8/8 human checks.
- 4I dev/warlord-deathchallenge: +2/-112; 8/8 human checks.
- 4J.2 dev/warlord-retaliation: +3/-112; 6/6 human checks.
- 4K.3 dev/warlord-descent: +4/-35; 7/7 human checks.
- 4L dev/warlord-guardian: +6/-35; 8/8 human checks.

## Integration contracts
- Runtime assumes 384x256; cry/pulse 320px cells require verified foot pivots. Use data-driven loader and per-hero visual state, preserve existing storm/charge and precision/HeavyBlade, define priority for gestures/passive counter without changing mechanics. Respect legacy and reduced-motion fallbacks.
- Existing pulse event 450ms, counter 400ms, landing 620ms. Approved pulse effect ends 740ms, counter 485ms, landing residue 1200ms. Separate cosmetic lifetimes and authoritative hit times; no delayed damage, duplicate effects, or replayed audio. Actual talents/rules govern.
- martialDraw runs after bodies. Rear/front orbit shields and blood require body-layer hooks. Read skinLeft and taunt expiry from actual state. Keep ice and black lightning, no afterimages. Preserve facing, depth, clipping, effects preferences.
- Descent origin currently differs from some biome crystal anchors. Align throne, standby and launch with a valid common visual anchor. Keep 650ms flight, Q confirmation/cancel, no compulsory rise delay. One hero only; separate prop persists; verify wave/reset/fallen lifecycle. No collision or save changes.
- Audio bank explicitly selects heroCleave revA and heroLand realistic. Soul Rend shares heroCleave; Dread Pulse shares heroCounter. Inventory remaining sounds in E.5D; preserve volume/mute.
- New runtime candidate decoded RGBA surfaces theoretical 49.6 MiB, excluding existing assets and browser overhead. Lazy load, validate asset failures, measure actual frame time in E.5E. No actual game/browser/Cloudflare verification in this audit.
- E.5B body/loader/state; E.5C layered effects and throne; E.5D audio; E.5E regressions/performance; E.5F playable candidate; F production only after explicit approval and fresh main reconciliation. Manifest inert data. No indiscriminate old-branch merge.
