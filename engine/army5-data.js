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
 labels:['Discovery','Escalation','Special Forces','Full Assault','Final Siege'],
 budgets:{easy:[2,3,4,5,5],normal:[3,4,5,6,7],hard:[4,5,6,8,9]},
 limits:{easy:1,normal:2,hard:3},
 critical:{phoenix:3,root:2,siege:2,ashbreaker:1,artillery:2,bell:2,relic:2,falcon:1},
 cost:{squad:3,phoenix:3,bell:3,root:2,siege:2,artillery:2,relic:2,ashbreaker:2,exorcist:2,binder:2,archbishop:2,saint:2},
 bossDelay:2.5,criticalGap:1.2
});