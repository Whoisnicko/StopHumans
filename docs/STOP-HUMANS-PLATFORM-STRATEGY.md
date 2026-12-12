# STOP HUMANS! — Platform strategy
Decision date: 2026-12-12. User-approved: PC-first game, intended for future Steam distribution; Android/mobile is not a development priority. Keep existing mobile behavior where practical but do not block desktop visual releases on mobile-only defects. GitHub is authoritative; Cloudflare remains browser playtest distribution: https://stophumans.pages.dev/ . Repository: https://github.com/Whoisnicko/StopHumans .

## Engineering policy
Preserve current HTML5/JavaScript engine and original assets. Prioritize desktop keyboard/mouse, 1080p/1440p, stable 60 FPS target on defined reference hardware, frame pacing, desktop usability and save integrity. 4K, ultrawide, controller and offline support are proposed future targets, not yet certified. Do not assume Steam release or desktop packaging already exists.

## Recommended future desktop track (proposal, not implementation)
1. Desktop feasibility spike: audit network dependencies, asset licenses, storage and browser-specific APIs; compare Electron (bundled Chromium) and Tauri (WebView2). Electron is initial recommendation due to consistent browser runtime and existing Chromium tests. Benchmark real Windows PC before commitment.
2. Package local game/assets into Windows x64 executable distribution; do not merely load Cloudflare URL. Isolate privileged desktop APIs, disable Node integration for renderer, use context isolation and restrictive preload bridge; keep web build independent.
3. Versioned local save paths, migration/export, fullscreen/windowed settings, offline tests, performance and crash handling.
4. Steamworks integration where useful (achievements, cloud saves, overlay), licenses audit and SteamPipe depot/launch configuration; release review and Windows install/playtest. No Steam account registration or release authorized yet.

## Immediate roadmap
JOURNEY.3H.2C.1: reconcile latest main and performance regression (Warlord ~40–42 FPS vs prior ~57–60 in headless Chromium, Summoner ~58–60). Desktop fit assertions passed CI 48935292096; artifact 16599174065. Inspect real captures, optimize, validate desktop runtime and retain existing mobile functionality without new mobile-specific polish. Fresh main comparison and explicit merge/test/backup/non-force push required; no unapproved parallel work imported. Then approved 3H.2D Battle Transition and 3H.2E QA. Start desktop feasibility spike after Journey release, in separate branch. No runtime change from this policy document.

Dual-hero acceptance: test shared features with both heroes; optimize only measured bottlenecks. Current priority Living Crystal regional travel; experimental 3H2C optimizations not promoted.
