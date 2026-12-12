# WORLD.UI.5A playbook
Repository: https://github.com/Whoisnicko/StopHumans/tree/dev/world-ui-5a-settings
Cloudflare target (not verified): https://world-ui-5a-settings.stophumans.pages.dev/
Production unchanged: https://stophumans.pages.dev/
Run node tools/world-ui/build-menu-lab.cjs; node tools/world-ui/pack-menu-lab.cjs; install Playwright Chromium; node tools/world-ui/test-settings-5a.cjs.
Check controls, focus, back, narrow viewport, reduced motion, and native persistence separately. Lab export/import are simulated only. For any later release: fetch, compare, merge, test, backup, push and verify actual deployment after approval.
