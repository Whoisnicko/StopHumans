# STOP HUMANS V8D.2.1 — XP Rebalance
## Scope
Warlord permanent training only. Regional Normal rewards 25/35/45/55/150 XP; Veteran ×1.25, Nightmare ×1.5, each reward rounded nearest integer. Totals 310/388/467. Classic Normal 10 waves: 25/35/45/55/150/65/75/85/95/200 = 830 XP. Boss wave rewards inclusive, no extra bonus. First level-up 100 XP, +50 each subsequent step. Threshold level L = 25(L−1)(L+2). Max configurable level 20 at 10,450 XP; 19 level-earned points maximum. Lifetime XP continues beyond cap without further points.
## Migration
Historical unprefixed XP receipts retain original formula and value. New receipts prefixed x2:. Deduplicate by run/wave; when old and new receipts conflict with same difficulty/length, preserve historical value; reject conflicting metadata. Current campaigns keep their equipment and skills, only newly credited waves use new table. Old v3 campaigns remain non-XP. Existing skills and slot assignments survive even if recalculated level is lower. Protected legacy unlocks are validated against historical budget; no negative spendable points, future points first cover already spent points. Previously unspent points are recalculated, not grandfathered. No Ember, Armory, Forge, doctrine, Summoner or combat changes.
## QA
Phase 8B: 35 checks passed
Ember Exchange: 26 checks passed
Ember economy 25 checks + 4 integration assertions
Guardian Forge: 35 checks + 4 integration assertions passed
Armory: 46 checks + 4 integration assertions passed
Skill Mastery: 44 checks + 6 integration assertions passed
XP rebalance: 42 checks + 4 integration assertions passed
Executed actual source in JS with mocked browser/storage; no real browser test. GitHub production promotion only after passing tests. Cloudflare runtime requires verification.