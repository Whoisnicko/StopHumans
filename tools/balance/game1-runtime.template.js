/* BAL.6B browser candidate J. New regional runs only; legacy and sandbox unchanged. */
const BAL6=(()=>{
 const modules=__BAL_MODULES__,data=__BAL_DATA__,cache={};
 function load(id){if(cache[id])return cache[id].exports;const m={exports:{}};cache[id]=m;modules[id](load,m,m.exports);return m.exports;}
 const model=load('./hybrid-game1.cjs').createHybrid(p=>data[p]),journey=load('./journey-bal5a.cjs');
 const plans=new WeakMap();
 const active=s=>s?.balanceVersion==='J-6B'&&!s.sandbox&&s.campaign?.maxWaves===5;
 function plan(s){if(!active(s))return null;const wave=Math.max(1,Math.min(5,s.wave)),p=s.progression||{},variant=['H1','H2','H3','H4'].includes(s.damageVersion)?s.damageVersion:'J',hybridLevel=Number.isInteger(s.hybridLevel)?Math.max(1,Math.min(20,s.hybridLevel)):1,key=wave+'/'+s.biomeId+'/'+s.campaign.difficulty+'/'+(s.balanceLevel||1)+'/'+variant+'/'+hybridLevel;let hit=plans.get(s);if(hit?.key===key)return hit.value;const value=model.plan(variant,{hybridLevel,mode:'regional',region:s.biomeId,difficulty:s.campaign.difficulty,wave,hero:s.hero?.classId||'warlord',level:s.balanceLevel||1,skills:p.skills,equipment:p.equipment});plans.set(s,{key,value});return value;}
 function allowed(s,id){if(!active(s))return true;const w=s.wave-1;if(w<1||s.balArtifactWaves?.[w])return false;return s.campaign.route.includes('w'+w+'-r')&&journey.schedule(s.campaign.seed)[w-1]?.merchant&&journey.schedule(s.campaign.seed)[w-1].offers.includes(id);}
 function routeRows(seed,max){return journey.schedule(seed).slice(0,max-1);}
 function mergeAllowed(s,target,src){return !(s.units.includes(target)&&s.bench.includes(src)&&target.pile+src.pile<s.mods.mergeN&&fieldCount()+src.pile>s.maxUnits);}
 return {active,plan,model,journey,allowed,routeRows,mergeAllowed,overflow:s=>active(s)?1:3};
})();
let labPlan=null,balContext=null;
function balState(){return balContext||(typeof S==='undefined'?null:S);}
function balHeroStats(d,h){const p=BAL6.plan(balState());if(p&&h?.classId==='warlord'){const ratio=d.maxHp/(300*classHealthFactor(h.wave));return {...d,maxHp:Math.round(p.hp*ratio)};}return d;}
function balQueue(q,s){const p=BAL6.plan(s);return p?q.map(e=>BAL6.model.enemy(p,e)):q;}
function balGuardian(d,type,lvl,u,s){const p=BAL6.plan(s);return p?BAL6.model.guardian(p,type,lvl,d,u):d;}
function balBegin(s,restore=false){labPlan=BAL6.plan(s);if(!labPlan)return;if(!restore||!s.balLedger||s.balLedger.wave!==s.wave)s.balLedger={wave:s.wave,serial:0,enemySerial:0,casts:{}};}
function labBatch(id,entries,token=null){
 if(!labPlan){for(const a of entries){if(a.quiet)damage(a.e,a.d,a.o);else hitEnemy(a.e,a.d,a.c,a.o);}return;}
 const l=S.balLedger||(S.balLedger={wave:S.wave,serial:0,enemySerial:0,casts:{}});let key;
 if(token&&typeof token==='object')key=token.balCastKey||(token.balCastKey='object:'+ ++l.serial);else key=token===null?'single:'+ ++l.serial:'token:'+String(token);
 const castPlan=labPlan.hybrid&&S.hero.classId==='sorcerer'&&['fire','lightning'].includes(id)?{...labPlan,hybridLevel:[1,10,20][masteryTier(id)-1]||1}:labPlan;
 const cast=l.casts[key]||BAL6.model.newCast(id,castPlan);
 const targets=entries.filter(a=>a.e.hp>0).map(a=>({...a,id:a.e.balEnemyId||(a.e.balEnemyId=String(++l.enemySerial))}));
 const result=BAL6.model.allocate(castPlan,id,cast,targets);if(token!==null)l.casts[key]=result.cast;
 for(let i=0;i<targets.length;i++){const a=targets[i],raw=result.hits[i].raw;if(raw<=0||(!a.o?.pierce&&a.e.armor&&raw<1))continue;if(a.quiet)damage(a.e,raw,a.o);else hitEnemy(a.e,raw,a.c,a.o);}
}
function labCardBatch(id,entries){labBatch(id,entries);}
function labZoneBatch(z,dt){labBatch('bats',S.enemies.filter(e=>e.hp>0&&dist(e,z)<=z.r+e.r).map(e=>({e,d:z.dps*dt,quiet:true,o:{quiet:true,pierce:true}})),z);}
