# JOURNEY.3H.2B playbook
Production (3H.1 main, 3H.2B not yet published): https://stophumans.pages.dev/
Development: https://github.com/Whoisnicko/StopHumans/tree/dev/journey-3h2b-native-travel
CI: https://github.com/Whoisnicko/StopHumans/actions/runs/48932545520
Preview recovery waived by user; do not advertise a preview URL. Run locally from branch root with Playwright Chromium installed: node tests/army7-browser-smoke.cjs and node tests/journey3h-browser.cjs. Test actual native campaign: complete a wave, select upper/lower route, observe travelling heading and convoy motion, ensure combat blocked until arrival, reward exactly once; reload and resume checkpoint, verify route persists; test regional hero selection and reduced motion. Classic campaign still independent. CI uses controlled transitions, not a new full combat playthrough. Check evidence before production promotion.
