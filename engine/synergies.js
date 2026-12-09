/* Spatial, derived synergies. No new save fields or persistent modifiers. */
const TACTICAL_SYNERGY_PREVIEW=typeof location==='undefined'||new URLSearchParams(location.search).get('guardianSynergies')!=='off';
const tacticalSynergiesEnabled=()=>TACTICAL_SYNERGY_PREVIEW&&!(typeof academyActive==='function'&&academyActive());
const SYNERGIES=Object.freeze([
 Object.freeze({id:'boneguard',name:'Boneguard',source:'W',targets:Object.freeze(['A','M']),radius:100,effect:'damageTaken',factor:.85,description:'Wraiths and Dragons within 100 px of a living Zombie take 15% less incoming damage.'}),
 Object.freeze({id:'spectralchoir',name:'Spectral Choir',source:'B',targets:Object.freeze(['A']),radius:'aura',effect:'attackRate',factor:1.15,description:'Wraiths within a living Banshee’s aura attack 15% faster, in addition to the normal aura.'}),
 Object.freeze({id:'ashritual',name:'Ash Ritual',source:'M',targets:Object.freeze(['N']),radius:110,effect:'raiseCooldown',factor:.75,description:'Necromancers within 110 px of a living Dragon have a 25% shorter cooldown after raising a skeleton. The normal summon cap and death-radius requirement remain.'}),
 Object.freeze({id:'crossfire',name:'Crossfire',source:'M',targets:Object.freeze(['A']),radius:105,effect:'targetChoice',alternativeMargin:40,impactWindow:.45,description:'A Wraith near a living, unfrozen Dragon may choose another enemy already in its attack range when its nearest target is inside that Dragon’s imminent fireball blast. No extra damage or reach. Experimental.'}),
 Object.freeze({id:'graveescort',name:'Grave Escort',source:'W',targets:Object.freeze(['N']),radius:95,effect:'summonAnchor',corpseRadius:90,anchorOffset:28,description:'Skeletons raised near a living, unfrozen Zombie receive a patrol home just behind it, provided the corpse is nearby. They still spawn on the corpse, walk normally and count toward the existing summon cap. Experimental.'})
]);
function synergyEligible(u,state){return !!u&&!!state&&['prep','fight'].includes(state.phase)&&!u.temp&&!u.down&&u.hp>0&&Number.isFinite(u.x)&&u.y>=0&&u.y<WORLD_H&&state.units.includes(u)&&state.drag?.u!==u;}
function synergyActive(u,state=S){
 if(!synergyEligible(u,state))return [];
 return SYNERGIES.filter(r=>r.targets.includes(u.type)&&synergySources(u,r,state).length>0);
}
function synergySources(u,r,state=S){
 const tactical=!Number.isFinite(r.factor);if(tactical&&(!tacticalSynergiesEnabled()||frostFrozen(u,state)))return [];
 if(!synergyEligible(u,state))return [];
 return state.units.filter(a=>a!==u&&a.type===r.source&&synergyEligible(a,state)&&(!tactical||!frostFrozen(a,state))&&dist(a,u)<=(r.radius==='aura'?stats('B',a.lvl,a,state).range:r.radius));
}
function synergyFactor(u,effect,state=S){return synergyActive(u,state).filter(r=>r.effect===effect&&Number.isFinite(r.factor)).reduce((n,r)=>n*r.factor,1);}
function synergyRulesFor(type){return SYNERGIES.filter(r=>(Number.isFinite(r.factor)||tacticalSynergiesEnabled())&&(r.source===type||r.targets.includes(type)));}
/* Only reassign an existing legal basic target; no damage, cooldown or range changes. */
function synergyCrossfire(u,nearest,range,state=S){
 if(u?.type!=='A'||state.phase!=='fight'||!nearest||nearest.hp<=0)return nearest;
 const rule=SYNERGIES.find(r=>r.id==='crossfire'),sources=synergySources(u,rule,state);if(!sources.length)return nearest;
 const imminent=state.shots.filter(q=>q.k==='fire'&&!q.done&&sources.includes(q.source)&&q.tgt?.hp>0&&Number.isFinite(q.sp)&&q.sp>0&&q.splash>0&&Math.hypot(q.x-q.tgt.x,q.y-q.tgt.y)/q.sp<=rule.impactWindow);
 const covered=e=>imminent.some(q=>dist(e,q.tgt)<=q.splash);
 if(!covered(nearest))return nearest;
 const gap=e=>dist(e,u)-e.r-radius(u),limit=Math.min(range,gap(nearest)+rule.alternativeMargin);
 return state.enemies.filter(e=>e!==nearest&&e.hp>0&&gap(e)<=limit&&!covered(e)).sort((a,b)=>gap(a)-gap(b))[0]||nearest;
}
/* Spawn remains at the original corpse; use existing saved hx/hy patrol coordinates. */
function synergyGraveEscort(n,corpse,state=S){
 if(n?.type!=='N'||state.phase!=='fight'||!corpse)return null;
 const rule=SYNERGIES.find(r=>r.id==='graveescort');
 const guard=synergySources(n,rule,state).filter(a=>dist(a,corpse)<=rule.corpseRadius).sort((a,b)=>dist(a,corpse)-dist(b,corpse))[0];
 if(!guard)return null;
 const x=clamp(guard.x-rule.anchorOffset,WALL_X+20,worldW()-20),y=fieldY(guard.y,20,WORLD_H-20,biomeId(state));
 return {x,y};
}
function synergyDraw(u,s){
 if(!synergyActive(u).length)return;
 // Small noninteractive gold marker; no HUD geometry or sprite alterations.
 ctx.save();ctx.globalAlpha=.95;
 const x=u.x+s*.5+5,y=u.y+s*.35;
 // Two linked gold rings: synergy, not an empty status tile.
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const [color,width] of [['#1b2428',3.2],['#f4cf81',1.6]]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(x-2,y,2.8,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(x+2,y,2.8,0,Math.PI*2);ctx.stroke();}
 ctx.restore();
}
