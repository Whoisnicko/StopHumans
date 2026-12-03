# Stop Humans — BAL.5C PLAYBOOK
GitHub https://github.com/Whoisnicko/StopHumans/tree/dev/bal5-economy
Production https://stophumans.pages.dev/ (unchanged)
Existing preview https://preview-infernal-engine.stophumans.pages.dev/?v=8d3a1 (does not contain BAL5C)
No verified BAL5C playable Cloudflare URL.
CI https://github.com/Whoisnicko/StopHumans/actions/runs/47215641220
Node 22, no dependencies:
```
node --check tools/balance/economy-bal5c.cjs
node tools/balance/economy-bal5c.cjs --smoke
node tools/balance/economy-bal5c.cjs
```
Output bal5c-sensitivity.json (rows and failures). Expected 456 paths if all fixtures valid. Nonzero exit on errors. No production merge.