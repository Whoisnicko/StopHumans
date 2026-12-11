# QA.FINAL.4 — Playbook
GitHub https://github.com/Whoisnicko/StopHumans/tree/integration-army7
Production https://stophumans.pages.dev/ (unchanged)
Expected preview, not verified: https://integration-army7.stophumans.pages.dev/army1-lab.html
Recovered CI https://github.com/Whoisnicko/StopHumans/actions/runs/48736256230
Current CI https://github.com/Whoisnicko/StopHumans/actions/runs/48737730723
Tests: tests/army5a-director.cjs, tests/qa-final3-native-campaign.cjs, tests/qa-final3-renderer.cjs plus full integration workflow. Native report includes attempt outcomes and remaining combat state on timeout. Review new 120-frame pixel comparison and whole-scene timing. Re-fetch main and compare exact candidate; reconcile new changes if any. No production merge if a gate fails or is pending. No mandatory manual user playtest.