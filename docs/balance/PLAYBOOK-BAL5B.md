# STOP HUMANS — BAL.5B Playbook
GitHub https://github.com/Whoisnicko/StopHumans/tree/dev/bal5-economy
Production https://stophumans.pages.dev/ (untouched)
Existing preview https://preview-infernal-engine.stophumans.pages.dev/?v=8d3a1 (not BAL5B)
BAL5B has no verified playable Cloudflare URL.
Run https://github.com/Whoisnicko/StopHumans/actions/runs/47214211137
## Reproduce
Checkout dev/bal5-economy, Node 22:
```
node tools/balance/test-journey-bal5a.cjs
node --check tools/balance/economy-bal5b.cjs
node tools/balance/economy-bal5b.cjs --smoke
node tools/balance/economy-bal5b.cjs
```
Output bal5b-screening.json in repository working directory. Read failures array; nonzero exit on failed fixture. Successful syntax does not validate behavior. No main merge, no Cloudflare deploy, no migration.

## Rerun
First run failed 46/80 cases on field capacity; 34 completed, 170 waves. Fix 7741dfebc742af092171037248c42deb5a1417b5. Second run: https://github.com/Whoisnicko/StopHumans/actions/runs/47214464750 . See report for distinction between lab policy and suspected runtime bug.
