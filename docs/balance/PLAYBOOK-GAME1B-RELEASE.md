# GAME.1B production playbook
Production: https://stophumans.pages.dev/?v=game1b-h3 (public version unverified)
GitHub: https://github.com/Whoisnicko/StopHumans/tree/main
Release commit: https://github.com/Whoisnicko/StopHumans/commit/067a8c4713783ffe6d304ab8bf69312e0129a33e
Backup: https://github.com/Whoisnicko/StopHumans/tree/backup-production-before-game1b-20261209
Validation: https://github.com/Whoisnicko/StopHumans/actions/runs/48281408689
Play locally if public update unavailable: download https://github.com/Whoisnicko/StopHumans/actions/runs/48281408689/artifacts/16271846687 , extract game archive, run py -m http.server 8000 from index.html folder. Start new regional run; ?hybrid=H3 default, H4 comparison, J legacy. 
Check H3 version in game-version meta or inspect engine/game.js URL game1b-h3; reload with Ctrl+F5 if cached. Confirm real public HTML and JS match release before marking deploy green. For rollback, create a new revert/release commit with the verified backup tree, preserving main history; do not force push. Drive copy pending.
