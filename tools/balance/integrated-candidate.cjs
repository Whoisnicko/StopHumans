'use strict';
const C=require('./core.cjs'),H=require('./hero-candidate.cjs');
const MODELS={I:{guardianHP:1.12,guardianDamage:1.08,enemyDamage:.88,bossHP:.85,altar:.65,incomingHero:.8,siegeSeconds:3.5,spellBoss:1.6,skillBudget:.65,retaliation:.45},J:{guardianHP:1.22,guardianDamage:1.18,enemyDamage:.82,bossHP:.75,altar:.8,incomingHero:.75,siegeSeconds:4.5,spellBoss:2,skillBudget:.72,retaliation:.35},K:{guardianHP:1.22,guardianDamage:1.18,enemyDamage:.82,bossHP:.75,altar:.8,incomingHero:.75,siegeSeconds:4.5,spellBoss:2,skillBudget:.72,retaliation:.35}};
function createIntegrated(read){
 const base=H.createBalance(read),config=JSON.parse(read('tools/balance/config-v1.json'));
 function instrument(path,s){s=base.instrument(path,s);if(path!=='engine/game.js')return s;
 const r=(a,b)=>{if(!s.includes(a)||s.indexOf(a)!==s.lastIndexOf(a))throw Error('BAL4 anchor '+a);s=s.replace(a,b);};
 r("S.enemies.forEach(e => { if (dist(e, p) <= 60 + e.r) damage(e, bonesDmg(), { pierce:true }); });","if(labPlan?.integrated)labCardBatch('bones',S.enemies.filter(e=>e.hp>0&&dist(e,p)<=60+e.r).map(e=>({e,d:bonesDmg(),quiet:true,o:{pierce:true}})));else S.enemies.forEach(e => { if (dist(e, p) <= 60 + e.r) damage(e, bonesDmg(), { pierce:true }); });");
 r("S.enemies.forEach(e => damage(e, quakeDmg(), { pierce:true }));","if(labPlan?.integrated)labCardBatch('quake',S.enemies.filter(e=>e.hp>0).map(e=>({e,d:quakeDmg(),quiet:true,o:{pierce:true}})));else S.enemies.forEach(e => damage(e, quakeDmg(), { pierce:true }));");
 r("S.enemies.forEach(e => damage(e, Math.ceil(e.hp * .3), { pierce:true }));","if(labPlan?.integrated)labCardBatch('eclipse',S.enemies.filter(e=>e.hp>0).map(e=>({e,d:Math.ceil(e.hp*.3),quiet:true,o:{pierce:true}})));else S.enemies.forEach(e => damage(e, Math.ceil(e.hp * .3), { pierce:true }));");
 return s;
 }
 function plan(id,o){if(!MODELS[id])return base.plan(id,o);const p=base.plan('E',o),m=MODELS[id],wave=o.wave,level=o.level||1;
 const skills=o.skills||['cleave'],offensive=skills.filter(x=>['cleave','storm','rend','pulse','retaliation'].includes(x)).length;
 const f=1/(1+(1-m.skillBudget)*Math.max(0,offensive-1)),gear=Object.values(o.equipment||{}).filter(Boolean).length,advanced=1/(1+.09*gear);
 const scales={...p.scales};for(const k of ['cleave','storm','rend','pulse','retaliation'])scales[k]*=f*advanced;scales.retaliation*=m.retaliation;scales.basic*=advanced;scales.descent*=advanced;
 return {...p,id,integrated:true,...m,scales,offensiveFactor:f*advanced,gearCount:gear,wave,hp:p.hp*(id==='K'&&wave<=2?1.12:1),incomingHero:id==='K'&&wave<=2?.60:m.incomingHero,hpBonusSoft:id==='K'?.70:null,cardScale:.7+Math.min(1,(wave-1)/4)*.3};
 }
 function enemy(p,e){return {...e,hp:e.hp*(e.boss?p.bossHP:1),dmg:e.dmg*p.enemyDamage};}
 function guardian(p,type,lvl,d,u){const rank=[1,.96,.84][lvl-1]||1,training=1+.5*(u?.train||0),trainSoft=(1+.35*(u?.train||0))/training;return {...d,hp:Math.max(1,Math.round(d.hp*p.guardianHP*rank*trainSoft)),dmg:Math.max(0,Math.round(d.dmg*p.guardianDamage*rank*trainSoft))};}
 const cardFractions={bones:.08,quake:.09,eclipse:.11,bats:.12};
 function newCast(id,p){if(!p.integrated)return base.newCast(id,p);if(Object.hasOwn(cardFractions,id))return C.newCast(id,p.normalVitality*cardFractions[id]);const b=base.newCast(id,p);const f=['cleave','storm','rend','pulse','retaliation'].includes(id)?p.offensiveFactor:1;return C.newCast(id,b.budget*f*(['fire','lightning'].includes(id)&&p.wave>=5?1.25:1));}
 function allocate(p,id,cast,entries){if(!p.integrated)return base.allocate(p,id,cast,entries);
 const card=Object.hasOwn(cardFractions,id),spell=['fire','lightning'].includes(id),caps={...config.damage[id]};if(spell&&p.wave>=5)caps.boss*=1.45;
 const nominal=a=>a.d*(card?p.cardScale:p.scales[id])*(spell&&a.e.boss&&p.wave>=5?p.spellBoss:1);
 const max=Math.max(0,...entries.map(nominal)),targets=entries.map(a=>({id:a.id,hp:Math.min(a.e.maxHp/p.normalCapFactor,Math.max(0,a.e.hp)),maxHP:a.e.maxHp/p.normalCapFactor,boss:!!a.e.boss,weight:max?nominal(a)/max:0}));
 const result=C.castStep(cast,targets,caps,max),violation=Math.max(0,result.cast.targets.reduce((n,t)=>n+t.raw,0)-result.cast.budget,...result.cast.targets.map(t=>{const a=targets.find(x=>x.id===t.id);return a?t.raw-a.maxHP*(a.boss?caps.boss:caps.common):0;}));return {...result,limited:entries.reduce((n,a)=>n+nominal(a),0)-result.spent,violation};
 }
 return {instrument,plan,enemy,guardian,newCast,allocate};
}
module.exports={MODELS,createIntegrated};
