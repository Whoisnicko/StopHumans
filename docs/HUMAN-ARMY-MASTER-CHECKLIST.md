# Stop Humans! — Human Army Animation Master Checklist
Date: 2026-12-10
Status: direction/perspective approved by user; no completed character animation sets yet.
Sources: engine/game.js KIND; engine/biomes-bosses.js REGIONAL_ENEMIES and BOSS_DATA. 18 normal units, five unique bosses, one ascended form and one generic boss fallback: 25 art entries total.

## HUMAN.1B — Basic army
- [ ] Soldier | sol | soldado
- [ ] Knight | cab | caballero
- [ ] Crossbowman | bal | ballestero
- [ ] Rider | jin | jinete
- [ ] Cleric | cle | clerigo
- [ ] Arsonist | ant | incendiario

## HUMAN.3A — Cursed Forest
- [ ] Pathfinder | pathfinder | forestPathfinder
- [ ] Forest Ranger | ranger | forestRanger
- [ ] Forest Purifier | purifier | forestPurifier

## HUMAN.3B — Frozen Wasteland
- [ ] Frost Sentinel | frostSentinel | frozenSentinel
- [ ] Ice Marksman | iceMarksman | frozenMarksman
- [ ] Frost Herald | frostHerald | frozenHerald

## HUMAN.3C — Ashen Kingdom
- [ ] Ashen Vanguard | ashenVanguard | ashenVanguardArt
- [ ] Ember Marksman | emberMarksman | emberMarksmanArt
- [ ] Cinder Priest | cinderPriest | cinderPriestArt

## HUMAN.3D — The Fallen Cathedral
- [ ] Sanctified Templar | sanctifiedTemplar | catTemplar
- [ ] Holy Inquisitor | holyInquisitor | catInquisitor
- [ ] Divine Hierophant | divineHierophant | catHierophant

## HUMAN.4A — Bosses — last
- [ ] The Crusader | crusader | bossCrusader
- [ ] The Grand Huntsman | huntsman | bossHuntsman
- [ ] The Frost Inquisitor | inquisitor | bossInquisitor
- [ ] The Iron Paladin | paladin | bossPaladin
- [ ] The High Exorcist | exorcist | bossExorcist
- [ ] High Exorcist Ascended | exorcist | bossExorcistAscended (additional form)
- [ ] Commander | com | comandante (generic fallback)

## Gate for every character
- [ ] Compare approved original artwork in lab; preserve gear, palette, silhouette, relative height, identity.
- [ ] Twelve meaningful walking frames per authored direction, five views minimum; mirror only when asymmetry allows (otherwise author all eight).
- [ ] Direction based on actual velocity; target direction for stationary attacks; stable direction during knockback; no changes to aggro or movement mechanics.
- [ ] Natural footfalls, planted feet, consistent body pivot and smooth loop; frame-step, slow motion and combat-size comparisons.
- [ ] Idle, attack, hit/recovery and death after walk approval; class-specific actions (rider gallop, cleric cast, ranged reload).
- [ ] Asset fallback, reduced motion, 1/10/50/100-unit test, user visual approval before next unit.

Start: Soldier only, HUMAN.1B R2, directional master. Previous generated lateral sheet is a candidate, not a completed or deployed game asset. HUMAN.2 shared hit reaction system after Soldier walk acceptance; extend to all normal units; bosses last, final integration afterward (HUMAN.4B). Production unchanged.
