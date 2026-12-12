# WORLD.CODEX.2C — The Living Codex

Status: implementation candidate, automated validation pending; no production promotion. User explicitly approved 2B artwork on 2026-12-11. Base menu-lab 71920a10544442d319762a6da07b7e66c2dea92b; main observed 2655fae2198b7a2a7b0e919b95c65ab57ce31c58. Runtime changes committed through d7845e715e1d9afa87dbb0590a7dfe0bcb096dbd.

Design: six decorative motes per navigation, nine profiles (cover + eight chapter identities), 260 ms navigation easing, 180 ms explicit record/tier microinteraction, ambient expires within 4500 ms. No permanent ambient animation, no image movement or asset changes, no new game state or data changes. Filters do not replay the entry animation. Reduced motion, hidden tab, closing view and repeated navigation cancel owned Web Animations API effects; decorative overlays are non-interactive. Existing manual spell replay remains unchanged. CSS scoped to Codex.

Files: codex-lab.js/css, build-menu-lab.cjs, generated menu-lab.html, test-codex-motion.cjs, world-codex-test.yml, report/playbook. Existing source and 105-record/8-chapter/4-viewport regression checks retained. New motion browser regression checks profiles, bounded layers, detail/tier transitions, filter behavior, finite lifetime, reduced motion, hidden-view cleanup and art stability.

Parallel comparisons against base found no overlap in these UI files in qa-final4c1-performance-validation, human-b52n-staging, integration-fire-r5-20261211, lab-a92b-official-spell-art, dev/journey-3f-art, dev/menu-lab. Main is intentionally not merged. Git CLI DNS unavailable; GitHub API used for fetch/compare/staging. Browser results and Cloudflare exact-byte gate pending; do not claim pass until actual CI logs confirm.

Next: validate candidate CI, promote only to isolated menu-lab via fast-forward if safe; confirm exact Cloudflare preview and visual acceptance. No production deployment.
