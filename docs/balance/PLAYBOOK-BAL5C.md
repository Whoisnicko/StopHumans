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
## Corrected CI run
Initial run 47215641220 failed before sensitivity results with ReferenceError: require is not defined in isolated module. Fixed by injecting Node require (0e731179eaa4f8d992768084ea6decaeb69004fb). Rerun https://github.com/Whoisnicko/StopHumans/actions/runs/47215818297 passed syntax check; full sensitivity still running at last inspection. No results claimed.
