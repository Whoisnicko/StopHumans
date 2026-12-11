# QA.FINAL — Playbook
GitHub https://github.com/Whoisnicko/StopHumans/tree/integration-army7
Production https://stophumans.pages.dev/ (not changed by QA.FINAL)
Candidate expected preview (unverified) https://integration-army7.stophumans.pages.dev/army1-lab.html
Initial successful CI https://github.com/Whoisnicko/StopHumans/actions/runs/48730836589
Expanded failed CI https://github.com/Whoisnicko/StopHumans/actions/runs/48732053670
Latest diagnostic CI https://github.com/Whoisnicko/StopHumans/actions/runs/48732453556
Candidate: New Game → Full Campaign Preview → difficulty, starting army, relic → Start or Resume. Classic route remains available. This is an isolated candidate, not production. 
Next: retrieve latest logs; fix verified issues, not disable tests; baseline-compare Test Mode failure against current main if needed; reconcile actual four-slot hero/loadout/skills and profile progression; exercise real boss and guardian combat, all spells, audio, responsive UI, performance on target hardware, campaign economy and save migration; verify preview. Fetch compare merge test push only if all release gates pass and main unchanged. Maintain backup and post-deploy exact-byte verification.