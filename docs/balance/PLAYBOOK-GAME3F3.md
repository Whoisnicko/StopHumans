# GAME.3F.3 Playbook
Production unchanged: https://stophumans.pages.dev/
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-game3f3-economy-audit
Conditional test: node tools/balance/economy-game3f3-conditional.cjs
Results: docs/balance/GAME3F3-conditional-results.json
No playable Cloudflare change for audit; use production link. Compare early affordability and preboss army, distinguish conditional from actual survival. No change to production.
Run linked campaign: node tools/balance/economy-game3f3-progression.cjs (Playwright/Chromium installed). Workflow .github/workflows/game3f3-economy.yml. Inspect summary.json and trials.json, compare matched seeds, hero, policy; inspect attrition, actual income, purchases, W2 and preboss resources, failed campaigns. +2 grant implemented in test harness only. No new playable changes.