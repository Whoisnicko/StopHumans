# Stop Humans — BAL.6A PLAYBOOK
GitHub https://github.com/Whoisnicko/StopHumans/tree/dev/bal5-economy
Production https://stophumans.pages.dev/ (untouched)
Existing preview https://preview-infernal-engine.stophumans.pages.dev/?v=8d3a1 (not BAL6)
BAL6A offline only; no new playable URL.
CI https://github.com/Whoisnicko/StopHumans/actions/runs/47219032270
Node 22:
```sh
node --check tools/balance/campaign-bal6a.cjs
node tools/balance/test-journey-bal5a.cjs
node tools/balance/campaign-bal6a.cjs valley --smoke
for region in valley forest frozen ashen cathedral; do node tools/balance/campaign-bal6a.cjs "$region"; done
```
Exports bal6a-REGION.json with rows, failures, summary and timeout replays. CI uploads each independently. Nonzero exit if any scenario fails validation. No production merge/deploy.
