# GAME.3F.5 — Integrated Balance closure
Production remains 77acd6ff0b535c41f19ff7acb592ff92689585fa. Matrix run 48458751314 success (16 jobs), 720 campaigns, 3047 attempted waves, 280 wins, 440 defeats, 0 timeouts. Full report artifact 16360117153. All eight policies tested across five regions and three difficulties, two heroes, three seeds per cell. Identical scripted purchase and cast policy, fresh profiles, Perfect Defense on. Each factor evaluated across 360 matched comparisons; correlated contrasts share runs and do not represent independent player samples.
## Results
- none: 0/90 wins, 2.511 waves cleared, 21.111 fall events/run, 0.356 bonus souls/run.
- H: 0/90 wins, 3.033 waves cleared, 26.411 fall events/run, 0.556 bonus souls/run.
- M: 55/90 wins, 4.111 waves cleared, 10.878 fall events/run, 0.667 bonus souls/run.
- F: 0/90 wins, 2.456 waves cleared, 20.933 fall events/run, 0.178 bonus souls/run.
- HM: 86/90 wins, 4.922 waves cleared, 9.122 fall events/run, 1.489 bonus souls/run.
- HF: 0/90 wins, 2.989 waves cleared, 26.022 fall events/run, 0.333 bonus souls/run.
- MF: 57/90 wins, 4.089 waves cleared, 11.511 fall events/run, 0.778 bonus souls/run.
- HMF: 82/90 wins, 4.856 waves cleared, 8.233 fall events/run, 2.244 bonus souls/run.
- H: 63 improved, 7 worsened; 15.6 percentage-point win difference, 0.658 cleared-wave difference, 1.339 fall-event difference.
- M: 280 improved, 0 worsened; 77.8 percentage-point win difference, 1.747 cleared-wave difference, -13.683 fall-event difference.
- F: 8 improved, 10 worsened; -0.6 percentage-point win difference, -0.047 cleared-wave difference, -0.206 fall-event difference.
M is merging/stacking plus reserve redeployment (not fusion stat multiplier alone). H has strong complementarity with M; F is one adaptive Balanced preset, not all formation strategies. F shows no consistent win improvement, but HMF reduces mean falls and earns more Perfect Defense than HM; not universally superior. Difficulty gradient now visible in M/HM/HMF. At Normal HM and HMF 30/30, Nightmare 27/30 and 24/30. Both heroes HM 43/45; no direct hero-wide nerf or buff supported. No population win-rate inference. Earlier 360 trial compared different policies; don't compare raw percentages across studies. Actual human play and unlocked late profiles remain untested.
## Decisions
Keep 0.5 souls, +2 Perfect Defense, prices, current Snipe, longer invasions and all guardian stats. M is a core progression mechanic; data do not isolate whether its multiplier itself is too high, so do not blindly nerf. Fix verified discoverability issue: hidden roster indicator now optional Merge Guidance button beside Formation, existing confirmation, no autonomous edits; cancel and Undo preserved. Candidate validated at f2fa51b7689689bce9426aa4702a6f063777fd26, CI 48459060693 success, includes actual merge and combat regressions; screenshot artifact 16361015855. Candidate not yet promoted; Cloudflare preview URL not verified. This is an accessibility/interface fix, not evidence of increased human win rate. No mandatory fusion. No blanket numerical rebalance justified by tests. Freeze baseline pending user playtest; GAME.4A Hero Chambers & Grimoire UX next upon acceptance. Reopen balance after four-slot loadout and protection spells; preserve baseline for regression.
