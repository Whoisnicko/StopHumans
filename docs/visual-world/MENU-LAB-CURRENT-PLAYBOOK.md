# Menu Lab Current playbook
GitHub https://github.com/Whoisnicko/StopHumans/tree/dev/menu-lab-current
Cloudflare target (pending verification) https://menu-lab-current.stophumans.pages.dev/
Existing lab and production remain unchanged.
Run node tools/world-ui/build-menu-lab.cjs then node tools/world-ui/pack-menu-lab.cjs; serve menu-lab-dist via HTTP. Browser tests: node tools/world-ui/test-menu-lab.cjs with Playwright installed.
Use lower-right selector to navigate. All nonvisual actions simulated; no game state. Do not merge lab router into production. Fetch/compare/merge/test/push only separately approved production UI changes.
