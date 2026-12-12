# QA.FINAL.3 — Playbook
GitHub https://github.com/Whoisnicko/StopHumans/tree/integration-army7
Production unchanged https://stophumans.pages.dev/
Expected preview (not verified) https://integration-army7.stophumans.pages.dev/army1-lab.html
Prior green CI https://github.com/Whoisnicko/StopHumans/actions/runs/48734315700
Performance / pre-merge tests https://github.com/Whoisnicko/StopHumans/actions/runs/48735900279
Post-merge tests https://github.com/Whoisnicko/StopHumans/actions/runs/48736049892
Latest CI including receipt test https://github.com/Whoisnicko/StopHumans/actions/runs/48736256230
Run tests/qa-final3-rewards.cjs, tests/qa-final3-renderer.cjs (requires git history and playwright), tests/qa-final3-native-campaign.cjs; inspect QA artifact reports. Test mode storage is isolated/in memory; no user profile writes. Candidate launcher uses native profile receipts on normal origin. Compare actual campaign outcomes and performance; investigate remaining bottlenecks without degrading art. No mandatory user playtest. Re-fetch and reconcile main before any release.