/* ARMY.5A: regional compositions, independent of engine implementation. */
window.ARMY5_RULES=Object.freeze({
 roster:{
 forest:{easy:['falcon','root','blight'],normal:['pathfinder','squad','captain'],hard:['bramble','purifier']},
 frozen:{easy:['frost','revenant','siege'],normal:['icearcher','banner','conduit'],hard:['binder']},
 ashen:{easy:['phoenix','ashbreaker','dragon'],normal:['priest','alchemist','drummer'],hard:['artillery','vanguard']},
 cathedral:{easy:['saint','bell','inquisitor'],normal:['exorcist','relic','standard'],hard:['archbishop']}
 },
 recipes:{
 forest:[['falcon','blight'],['root','pathfinder'],['bramble','purifier','falcon'],['squad','captain','blight'],['root','pathfinder','captain','falcon']],
 frozen:[['revenant','frost'],['siege','frost'],['icearcher','conduit','revenant'],['binder','banner','frost'],['siege','frost','conduit','revenant']],
 ashen:[['ashbreaker','dragon'],['phoenix','priest'],['vanguard','alchemist','dragon'],['artillery','drummer','ashbreaker'],['phoenix','dragon','alchemist','priest']],
 cathedral:[['inquisitor','saint'],['bell','inquisitor'],['exorcist','standard','saint'],['relic','archbishop','inquisitor'],['bell','saint','exorcist','standard']]
 },
 pairs:{forest:[['falcon','blight'],['falcon','pathfinder'],['squad','captain']],frozen:[['siege','frost'],['binder','banner'],['icearcher','conduit']],ashen:[['phoenix','dragon'],['ashbreaker','drummer'],['vanguard','alchemist']],cathedral:[['saint','exorcist'],['archbishop','inquisitor'],['relic','standard']]},
 notes:{
 phoenix:'Interrupt the five-second ritual. Released phoenix is immune and costs three nexus HP.',
 frost:'Shields up to four nearby allies; fire shatters the shield.',
 dragon:'Prioritizes dragons. Destroy its anchor or hunter to release the target.',
 exorcist:'Targets Banshees and Necromancers. Interrupt the conditional execution ritual.',
 blight:'Area spores slow clustered guardians and reduce attack rate.',
 captain:'War cry increases nearby human movement and basic attack.',
 falcon:'Attackable hawk targets the rear; its siege variant can damage the nexus.',
 root:'Destroy the seed before roots mature; two nexus HP at risk.',
 squad:'Shield leader covers two rangers. Flank or destroy the leader.',
 bramble:'Immune to ordinary guardian projectiles; use melee or direct spells.',
 pathfinder:'Marks a vulnerable guardian and increases human targeting priority.',
 purifier:'Entangling arrow temporarily prevents guardian movement.',
 revenant:'Finite ice armor absorbs physical damage; fire exposes a faster, fragile form.',
 siege:'Interrupt the mage or destroy its crystal before impact; two nexus HP.',
 icearcher:'Prioritizes mobile guardians and slows movement and attacks.',
 binder:'Destroy the ice prison with attacks or fire to release the guardian.',
 conduit:'Glacial curse propagates through nearby guardians, up to five.',
 banner:'Nearby humans take 20% less damage while the banner is active.',
 ashbreaker:'Explodes on death or near nexus; damages nearby guardians and humans.',
 artillery:'Interrupt or destroy the artillery projectile; two nexus HP.',
 priest:'Marks powerful guardians, preferring dragons, for increased incoming damage.',
 vanguard:'Breaks part of an existing arcane shield and marks a defender.',
 alchemist:'Area corrosion increases incoming damage to grouped guardians.',
 drummer:'War drum temporarily boosts nearby human basic damage.',
 saint:'Interrupt the ritual to prevent up to three fallen ordinary humans returning.',
 bell:'First two tolls warn; third deals two nexus HP. Interrupt before completion.',
 relic:'Stop the bearer before its three-second nexus ritual completes.',
 inquisitor:'Holy verdict prioritizes rear guardians and deals extra damage to spectral units.',
 archbishop:'Area silence disables special abilities but not basic attacks.',
 standard:'Nearby allies gain attack and defense; root or defeat the bearer.'
 },
 labels:['Discovery','Escalation','Special Forces','Full Assault','Final Siege'],
 budgets:{easy:[2,3,4,5,5],normal:[3,4,5,6,7],hard:[4,5,6,8,9]},
 limits:{easy:1,normal:2,hard:3},
 critical:{phoenix:3,root:2,siege:2,ashbreaker:1,artillery:2,bell:2,relic:2,falcon:1},
 cost:{squad:3,phoenix:3,bell:3,root:2,siege:2,artillery:2,relic:2,ashbreaker:2,exorcist:2,binder:2,archbishop:2,saint:2},
 bossDelay:2.5,criticalGap:1.2
});