/* GAME.2B.3 — data-driven cataclysm reactions, separate damage envelope. */
const CataclysmRules=(()=>{
 const defs=Object.freeze({
 frozen:{name:'Glacial Cataclysm',color:'#81ddff',duration:5,scope:'map',freeze:1.6,bossFreeze:.45,slow:.32,bossSlow:.8,flat:.05,pct:.10,bossPct:.025,cap:.18,bossCap:.04,budget:.08},
 prison:{name:'Infernal Maelstrom',color:'#ff9b4a',duration:4,radius:155,pull:78,orbit:100,flat:.07,pct:.16,bossPct:.04,cap:.25,bossCap:.065,budget:.12},
 horizon:{name:'Event Horizon',color:'#b49bff',duration:4,radius:190,pull:155,orbit:14,flat:.06,pct:.13,bossPct:.035,cap:.23,bossCap:.055,budget:.10},
 soul:{name:'Soul Nova',color:'#83ffc1',duration:1.1,radius:125,mana:16,flat:.10,pct:.20,bossPct:.045,cap:.30,bossCap:.07,budget:.11},
 citadel:{name:'Frozen Citadel',color:'#c5f3ff',duration:9,halfHeight:105,wallHP:3.5}
 });
 const combos=Object.freeze([{id:'frozen',attack:'lightning',mark:'frost'},{id:'prison',attack:'fire',mark:'grasp'},{id:'citadel',attack:'barrier',mark:'frost'},{id:'soul',attack:'fire',mark:'harvest'},{id:'horizon',attack:'lightning',mark:'harvest'}].map(Object.freeze));
 const max=4,lock=8;
 function match(attack,targets,now){for(const c of combos){if(c.attack!==attack)continue;const matched=targets.filter(t=>t.damage>0&&t.marks?.[c.mark]>now&&t.used?.[c.mark]!==t.marks[c.mark]);if(matched.length)return {combo:c.id,mark:c.mark,targets:matched};}return null;}
 function damage(id,targets,normalVitality,soldierHP){const d=defs[id];if(!d?.budget)return targets.map(()=>0);const amounts=targets.map(e=>{if(!(e.hp>0&&e.maxHp>0))return 0;return Math.min(e.hp,e.maxHp*(e.boss?d.bossCap:d.cap),soldierHP*d.flat+e.hp*(e.boss?d.bossPct:d.pct));});const sum=amounts.reduce((a,b)=>a+b,0),factor=sum?Math.min(1,Math.max(0,normalVitality)*d.budget/sum):0;return amounts.map(a=>a*factor);}
 function targets(id,p,enemies){const d=defs[id];if(!d||!p)return [];return enemies.filter(e=>e.hp>0&&!e.gone&&!e.down&&(d.scope==='map'||d.radius&&Math.hypot(e.x-p.x,e.y-p.y)<=d.radius+Math.max(0,Number.isFinite(e.r)?e.r:0)));}
 function vector(id,dx,dy,dt,boss=false,bodyRadius=0){const d=defs[id],dist=Math.hypot(dx,dy);if(!d?.pull||dist<1||dist>d.radius+Math.max(0,Number.isFinite(bodyRadius)?bodyRadius:0)||boss)return {x:0,y:0};const step=Math.min(dist*.7,d.pull*dt),orbit=d.orbit*dt*Math.min(1,dist/45);return {x:dx/dist*step-dy/dist*orbit,y:dy/dist*step+dx/dist*orbit};}
 return Object.freeze({defs,combos,max,lock,match,damage,targets,vector});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CataclysmRules;
