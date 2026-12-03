# STOP HUMANS — BAL.1 Playbook
Core bal1.0.0 (offline candidate). Stable V8D.2.3: https://stophumans.pages.dev/?v=8d23
Preview V8D.3A.1: https://preview-infernal-engine.stophumans.pages.dev/?v=8d3a1
Repo: https://github.com/Whoisnicko/StopHumans
## Reproduce
Checkout preview-infernal-engine. Node modern: node tools/balance/test-core.cjs. Expected 45,504 assertions; 85 scenarios, 1,530 hero profiles, 1,000 randomized cast cases, 210 guardian rows. BAL.0 source data in docs/balance/*.csv and catalog.json; config tools/balance/config-v1.json; core tools/balance/core.cjs. Test results docs/balance/bal1-test-results.json. No engine/index/storage files modified. No browser playtest needed in this phase.
## BAL.2 handoff
- Instantiate createCore({config,rows,guardians,catalog,baseline}); parseCSV for BAL.0 files. labRequest generates versioned seed/policy/variant/fixedStep/reference request; metricsReducer consumes chronological effective damage/heal/absorb/controlSeconds/souls events. 
- Build adapter to actual update(dt), not a substitute combat simulator. Inject deterministic queue/loot/combat RNG streams; stub UI/render/audio/persistence in isolated state. Verify replay and compare with real browser fixture when possible. Record output won/time/leaks/TTD/army losses/kills/economy; timeout distinct from defeat. 
- Run same seed, region, difficulty, build and policy across hero-only/army-only/together and baseline/candidate. 100 seeds/cell, 500 near thresholds; Wilson intervals and pairedEffect on comparable metrics. Account for enemy HP restored/revived, overkill, source attribution and utility effects. Measure actual attack/cast opportunities and contact DPS before activating parameters. 
- Price items using measured marginal benefit per resource, duration and opportunity cost; do not conflate HP with Souls/Embers. Hades and mystery events remain design hypotheses. No reroll on reload in future implementation; preserve existing unlocks.
- No gameplay publication or balancing values applied until BAL.2–6 validate. Commit changes to preview only, protect expected head. Player acceptance focuses on fun, perceived difficulty, progression and meaningful choices.
## Known limitations
Candidate budgets (especially early damage), uptime/contact fractions, target victory rates, army damage proxies and mana allocation are uncalibrated. No full battle, no win-rate measurements. Math tests executed with real module sources and simulated read-only filesystem. Do not present 45,504 assertions as number of battles. 
