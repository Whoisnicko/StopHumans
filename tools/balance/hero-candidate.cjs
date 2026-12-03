'use strict';
// BAL.3 offline-only candidate adapter. Existing engine sources remain unchanged.
const core=require('./core.cjs');
const MODELS=Object.freeze({
 A:{basic:.12,skill:.16,descent:.12,spell:.16,hp:.85,growth:.85},
 B:{basic:.20,skill:.25,descent:.18,spell:.25,hp:1.05,growth:.95},
 C:{basic:.10,skill:.13,descent:.10,spell:.12,hp:.95,growth:1.15},
 D:{basic:.095,skill:.125,descent:.10,spell:.16,hp:1.15,growth:.95,refined:true},
 E:{basic:.08,skill:.10,descent:.08,spell:.145,hp:1.40,growth:1.05,refined:true}
});
function instrument(path,s){
 const r=(a,b)=>{if(!s.includes(a)||s.indexOf(a)!==s.lastIndexOf(a))throw Error('BAL3 anchor '+path+': '+a);s=s.replace(a,b);};
 if(path==='engine/heroes.js'){
 r("for(const e of targets){hitEnemy(e,d.descentDamage,'steel',{kb:0,directAbility:true});heroImpactPush(e,h,d.descentKnockback);}","if(labPlan){labBatch('descent',targets.map(e=>({e,d:d.descentDamage,c:'steel',o:{kb:0,directAbility:true}})));for(const e of targets)heroImpactPush(e,h,d.descentKnockback);}else for(const e of targets){hitEnemy(e,d.descentDamage,'steel',{kb:0,directAbility:true});heroImpactPush(e,h,d.descentKnockback);}");
 r("hitEnemy(target,d.damage,'steel',{kb:0});","if(labPlan)labBatch('basic',[{e:target,d:d.damage,c:'steel',o:{kb:0}}]);else hitEnemy(target,d.damage,'steel',{kb:0});");
 }
 if(path==='engine/martial-skills.js'){
 r("for(const e of martialNearby(h,d.radius))hitEnemy(e,classDamage(d.damage,h.wave),'steel',{kb:0,directAbility:true});","if(labPlan)labBatch('retaliation',martialNearby(h,d.radius).map(e=>({e,d:classDamage(d.damage,h.wave),c:'steel',o:{kb:0,directAbility:true}})));else for(const e of martialNearby(h,d.radius))hitEnemy(e,classDamage(d.damage,h.wave),'steel',{kb:0,directAbility:true});");
 r("for(const e of martialNearby(h,d.radius))hitEnemy(e,d.damage,'steel',{kb:0,directAbility:true});","if(labPlan)labBatch('storm',martialNearby(h,d.radius).map(e=>({e,d:d.damage,c:'steel',o:{kb:0,directAbility:true}})),h.martial.storm);else for(const e of martialNearby(h,d.radius))hitEnemy(e,d.damage,'steel',{kb:0,directAbility:true});");
 r("for(const e of martialCleaveTargets(h,dir)){hitEnemy(e,d.damage,'steel',{kb:0,directAbility:true});heroImpactPush(e,h,35);}","if(labPlan){const targets=martialCleaveTargets(h,dir);labBatch('cleave',targets.map(e=>({e,d:d.damage,c:'steel',o:{kb:0,directAbility:true}})));for(const e of targets)heroImpactPush(e,h,35);}else for(const e of martialCleaveTargets(h,dir)){hitEnemy(e,d.damage,'steel',{kb:0,directAbility:true});heroImpactPush(e,h,35);}");
 r("hitEnemy(rendTarget,Math.round(d.damage*(rendTarget.boss?d.bossMultiplier:1)),'steel',{kb:0,directAbility:true});","if(labPlan)labBatch('rend',[{e:rendTarget,d:Math.round(d.damage*(rendTarget.boss?d.bossMultiplier:1)),c:'steel',o:{kb:0,directAbility:true}}]);else hitEnemy(rendTarget,Math.round(d.damage*(rendTarget.boss?d.bossMultiplier:1)),'steel',{kb:0,directAbility:true});");
 r("for(const e of pulseTargets){hitEnemy(e,d.damage,'steel',{kb:0,directAbility:true});heroImpactPush(e,h,d.knockback);}","if(labPlan){labBatch('pulse',pulseTargets.map(e=>({e,d:d.damage,c:'steel',o:{kb:0,directAbility:true}})));for(const e of pulseTargets)heroImpactPush(e,h,d.knockback);}else for(const e of pulseTargets){hitEnemy(e,d.damage,'steel',{kb:0,directAbility:true});heroImpactPush(e,h,d.knockback);}");
 }
 if(path==='engine/spell-effects.js'){
 r("targets.forEach(e=>hitEnemy(e,dmg,'m',{pierce:true,kb:30,directAbility:true}));","if(labPlan)labBatch('fire',targets.map(e=>({e,d:dmg,c:'m',o:{pierce:true,kb:30,directAbility:true}})),'fire:'+token);else targets.forEach(e=>hitEnemy(e,dmg,'m',{pierce:true,kb:30,directAbility:true}));");
 r("chain.forEach((e,i)=>{hitEnemy(e,power[i],'soul',{pierce:true,kb:0,directAbility:true});burst(e.x,e.y,'soul',8,80);});","if(labPlan){labBatch('lightning',chain.map((e,i)=>({e,d:power[i],c:'soul',o:{pierce:true,kb:0,directAbility:true}})));for(const e of chain)burst(e.x,e.y,'soul',8,80);}else chain.forEach((e,i)=>{hitEnemy(e,power[i],'soul',{pierce:true,kb:0,directAbility:true});burst(e.x,e.y,'soul',8,80);});");
 r("for(const foe of S.enemies){if(foe.hp<=0)continue;const active=burns.filter","const grouped=new Map();for(const foe of S.enemies){if(foe.hp<=0)continue;const active=burns.filter");
 r("damage(foe,amount,{quiet:true,pierce:true});masteryCredit('fire',b.token);","if(labPlan){const a=grouped.get(b.token)||[];a.push({e:foe,d:amount,quiet:true,o:{quiet:true,pierce:true}});grouped.set(b.token,a);}else damage(foe,amount,{quiet:true,pierce:true});masteryCredit('fire',b.token);");
 r("for(const b of burns)b.left-=dt;","if(labPlan)for(const [token,entries] of grouped)labBatch('fire',entries,'fire:'+token);for(const b of burns)b.left-=dt;");
 }
 return s;
}
function createBalance(read){
 const rows=core.parseCSV(read('docs/balance/wave-matrix.csv')),config=JSON.parse(read('tools/balance/config-v1.json'));
 function plan(id,{mode,region,difficulty='normal',wave,hero,level=1,build}){
  const c=MODELS[id];if(!c||!Number.isInteger(level)||level<1||level>20)throw Error('Invalid candidate or level');
  const r=rows.find(x=>x.mode===mode&&x.region===region&&x.difficulty==='normal'&&x.wave===wave);if(!r)throw Error('Normal reference missing');
  const mid=Math.min(1,(wave-1)/2),late=Math.min(1,Math.max(0,(wave-3)/2));
  const tune=c.refined?{basic:c.basic+(.20-c.basic)*mid,skill:c.skill+(.25-c.skill)*mid,descent:c.descent+(.18-c.descent)*mid,spell:c.spell+(.24-c.spell)*mid+(id==='D'?.19:.25)*late}:c;
  const growth=(r.soldier_hp/20)**c.growth/(1+Math.max(0,wave-3)*.18),levelFactor=1+.15*(level-1)/19;
  const prior=rows.filter(x=>x.mode===mode&&x.region===region&&x.difficulty==='normal'&&x.wave<=wave);
  // Keep HP curve monotonic across boss waves; retain equipment/doctrine multipliers in the real engine.
  const hp=Math.max(240,...prior.map(x=>core.targetHP(x.basic_threat_expected*.45,9)*c.hp))*(1+.15*(level-1)/19);
  return {id,hero,level,hp,normalCapFactor:c.refined?({normal:1,veteran:1.2,nightmare:1.4}[difficulty]):1,normalVitality:r.vitality_expected,soldierHP:r.soldier_hp,scales:{basic:tune.basic*growth*levelFactor,descent:tune.descent*growth*levelFactor,cleave:tune.skill*growth*levelFactor,storm:tune.skill*growth*levelFactor,rend:tune.skill*growth*levelFactor,pulse:tune.skill*growth*levelFactor,retaliation:tune.skill*growth*levelFactor,fire:tune.spell*growth*levelFactor,lightning:tune.spell*growth*levelFactor},levelFactor};
 }
 const castFractions={basic:.025,descent:.055,cleave:.075,storm:.10,rend:.065,pulse:.055,retaliation:.055,fire:.085,lightning:.085};
 function newCast(id,p){if(!Object.hasOwn(castFractions,id))throw Error('Unknown action');return core.newCast(id,p.normalVitality*castFractions[id]*p.levelFactor/Math.sqrt(Math.max(1,p.soldierHP/20)));}
 function allocate(p,id,cast,entries){
  const max=Math.max(0,...entries.map(a=>a.d*p.scales[id]));
  const targets=entries.map(a=>({id:a.id,hp:Math.min(a.e.maxHp/p.normalCapFactor,Math.max(0,a.e.hp)),maxHP:a.e.maxHp/p.normalCapFactor,boss:!!a.e.boss,weight:max?a.d*p.scales[id]/max:0}));
  const result=core.castStep(cast,targets,config.damage[id],max);
  const violation=Math.max(0, -result.cast.remaining,result.cast.targets.reduce((n,t)=>n+t.raw,0)-result.cast.budget, ...result.cast.targets.map(t=>{const a=targets.find(x=>x.id===t.id);return a?t.raw-a.maxHP*(a.boss?config.damage[id].boss:config.damage[id].common):0;}));
  return {...result,limited:entries.reduce((n,a)=>n+a.d*p.scales[id],0)-result.spent,violation};
 }
 return {instrument,plan,newCast,allocate};
}
module.exports={MODELS,createBalance,instrument};
