# GAME.3E Playbook
Production: https://stophumans.pages.dev/
GitHub: https://github.com/Whoisnicko/StopHumans/tree/preview-game3e-composition-lab
Composition Lab is an automated browser experiment rather than a public playable screen. GitHub Actions workflow game3e-composition.yml runs it and publishes summary.csv, summary.json and trials.json. Locally install playwright and chromium then run node tools/balance/composition-game3e.cjs. Compare matched seed/region/wave, separate Snipe ON/OFF; prioritize clear rate and altar HP, then survivors/time; do not treat a timeout as a victory. Check identical queue/lane keys and same six rank-II units. Balanced vs reversed isolates positioning; composition comparison changes unit mix. No campaign save or production code changes.
## Formation presets
Experimental branch https://github.com/Whoisnicko/StopHumans/tree/preview-game3e-auto-formation
Candidate preview (unverified): https://preview-game3e-auto-formation.stophumans.pages.dev/
Enable Formation during prep, select style, click Arrange. Check no overlaps, no changed roster/HP/cards/gold/reserve, Undo restores positions, disabled in battle. No auto purchase or optimality guarantee. Production unchanged until approval.