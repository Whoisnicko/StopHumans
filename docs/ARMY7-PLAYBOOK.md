# ARMY.7 — Playbook
GitHub https://github.com/Whoisnicko/StopHumans/tree/integration-army7
Integration PRs https://github.com/Whoisnicko/StopHumans/pull/7 and https://github.com/Whoisnicko/StopHumans/pull/8
Expected integration preview (not verified) https://integration-army7.stophumans.pages.dev/army1-lab.html
Production unchanged by ARMY.7 https://stophumans.pages.dev/
CI https://github.com/Whoisnicko/StopHumans/actions/runs/48730668584 (last observed in progress).
Candidate route: current approved menu → Developer Tools → Combat Sandbox → Free Sandbox → hero/relic → ARMY.6 panel → Full campaign. This is isolated candidate, not ordinary New Game. Normal index untouched. To test actual resume, use regular preview URL rather than testMode=on (memory-only storage). Run all eight regression suites and node tests/army7-browser-smoke.cjs after installing playwright@1.51.1 and Chromium. Browser test runs locally served repository. Verify latest CI logs and head, perform real browser/visual/audio and save checks, then repeat Fetch→Compare→Merge→Test→Push on latest main. No merge into production until validation passes; no claim of deployed preview. QA.FINAL must finish pre-release gates first; no blind merge.

## CI gate update
Run 48730668584: isolated regression step passed; Chromium was skipped because Playwright 1.51.1 cannot install its dependencies on Ubuntu 26.04. Workflow corrected to ubuntu-24.04 at 6aaf736ea3fb1a219f83bcf6b8aed15c1577930d. Replacement run https://github.com/Whoisnicko/StopHumans/actions/runs/48730836589 was queued at last check. Release remains blocked; no main push. Verify latest exact candidate head and run result before authorizing production.