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

## Verified sensitivity and candidate
Run 47215818297 completed successfully: 456 runs / 2270 waves / zero technical errors. Read docs/balance/bal5c-sensitivity-summary.json and tools/balance/economy-candidate-bal5c.json (provisional, not runtime). Full outcome analysis in PROYECTO-BAL5C.md.
## Marginal artifact lab
CI https://github.com/Whoisnicko/StopHumans/actions/runs/47217652351 .
```sh
node --check tools/balance/economy-bal5c-artifacts.cjs
node tools/balance/economy-bal5c-artifacts.cjs --smoke
node tools/balance/economy-bal5c-artifacts.cjs
```
Output bal5c-artifacts.json. 208 planned paths. First inspection: running, no results yet. No deployment or permanent profile writes.