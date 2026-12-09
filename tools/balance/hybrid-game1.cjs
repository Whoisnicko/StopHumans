'use strict';
// GAME.1 hybrid candidates. Shared by browser and laboratory. No side effects.
const C=require('./core.cjs'),B=require('./integrated-candidate.cjs');
const RULES=Object.freeze({
 basic:[.012,.0015,.88,.25],descent:[.035,.004,.85,.40],cleave:[.04,.005,.85,.45],
 storm:[.025,.003,.90,.30],rend:[.055,.008,.87,.50],pulse:[.022,.003,.88,.35],
 retaliation:[.008,.001,.92,.20],fire:[.045,.005,.84,.45],lightning:[.04,.006,.86,.45]
});
const PROFILES=Object.freeze({H1:{flatGrowth:.35,pctScale:1,budgetGrowth:.22},H2:{flatGrowth:.65,pctScale:1.15,budgetGrowth:.38},H3:{flatGrowth:.65,pctScale:1.15,budgetGrowth:.38,highPct:'active'},H4:{flatGrowth:.65,pctScale:1.15,budgetGrowth:.38,highPct:'all'}});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const high=(p,id)=>p.hybrid?.highPct==='all'||p.hybrid?.highPct==='active'&&!['basic','retaliation'].includes(id);
function createHybrid(read){
 const base=B.createIntegrated(read),config=JSON.parse(read('tools/balance/config-v1.json'));
 function plan(id,o){const h=PROFILES[id],p=base.plan(h?'J':id,o);return h?{...p,id,hybrid:h,hybridLevel:clamp(o.hybridLevel??o.level??1,1,20)}:p;}
 function newCast(id,p){const cast=base.newCast(id,p);if(!p.hybrid||!RULES[id])return cast;const t=(p.hybridLevel-1)/19;return C.newCast(id,cast.budget*(1+p.hybrid.budgetGrowth*t)+(high(p,id)?p.normalVitality*.16:0));}
 function components(p,id,a,previous=0){
  const r=RULES[id],spell=id==='fire'||id==='lightning',nominal=Math.max(0,a.d*p.scales[id]*(spell&&a.e.boss&&p.wave>=5?p.spellBoss:1));
  const t=(p.hybridLevel-1)/19,growth=1+p.hybrid.flatGrowth*t;
  const flat=nominal*r[2]*growth;
  // DOT ticks retain scaled flat damage; no repeated current-HP bonus on a persistent cast.
  const pctRate=high(p,id)?(a.e.boss?.10:.15):r[a.e.boss?1:0]*p.hybrid.pctScale;
  const percent=previous>0||a.quiet?0:Math.min(Math.max(0,a.e.hp)*pctRate,high(p,id)?Infinity:nominal*r[3]);
  return {flat,percent,total:flat+percent,pctRate};
 }
 function allocate(p,id,cast,entries){
  if(!p.hybrid||!RULES[id])return base.allocate(p,id,cast,entries);
  const caps={...config.damage[id]};if(['fire','lightning'].includes(id)&&p.wave>=5)caps.boss*=1.45;
  if(high(p,id)){caps.common=Math.max(caps.common,.55);caps.boss=Math.max(caps.boss,.20);}
  const prev=new Map(cast.targets.map(t=>[t.id,t.raw]));
  const parts=entries.map(a=>components(p,id,a,prev.get(a.id)||0)),max=Math.max(0,...parts.map(x=>x.total));
  const factor=high(p,id)?1:p.normalCapFactor;
  const targets=entries.map((a,i)=>({id:a.id,hp:Math.min(a.e.maxHp/factor,Math.max(0,a.e.hp)),maxHP:a.e.maxHp/factor,boss:!!a.e.boss,weight:max?parts[i].total/max:0}));
  const out=C.castStep(cast,targets,caps,max);
  const violation=Math.max(0,out.cast.targets.reduce((n,t)=>n+t.raw,0)-out.cast.budget,...out.cast.targets.map(t=>{const a=targets.find(x=>x.id===t.id);return a?t.raw-a.maxHP*(a.boss?caps.boss:caps.common):0;}));
  return {...out,parts,limited:parts.reduce((n,x)=>n+x.total,0)-out.spent,violation};
 }
 return {...base,plan,newCast,allocate,components};
}
module.exports={createHybrid,RULES,PROFILES};
