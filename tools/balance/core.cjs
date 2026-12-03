'use strict';
/* BAL.1 offline candidate. No browser globals, storage, RNG, or gameplay side effects. */
const VERSION='bal1.0.0';
const finite=(n,label='number',min=0,max=Infinity)=>{if(typeof n!=='number'||!Number.isFinite(n)||n<min||n>max)throw new RangeError(label);return n;};
const integer=(n,label,min,max)=>{finite(n,label,min,max);if(!Number.isInteger(n))throw new RangeError(label);return n;};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const sum=a=>a.reduce((s,n)=>s+n,0);
const own=(o,k)=>Object.hasOwn(o,k);
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};
const copy=o=>JSON.parse(JSON.stringify(o));
const key=(mode,region,difficulty,wave)=>[mode,region,difficulty,wave].join('/');
function parseCSV(s){
 if(typeof s!=='string')throw new TypeError('CSV string required');
 const lines=s.trim().split(/\r?\n/),head=lines.shift().split(',');
 return lines.map(l=>{const cells=l.match(/"(?:[^"]|"")*"|[^,]+|(?<=,)(?=,)/g)||[];if(cells.length!==head.length)throw Error('Invalid audit CSV row');return Object.fromEntries(head.map((h,i)=>{const v=cells[i].replace(/^"|"$/g,'').replace(/""/g,'"');return [h,v!==''&&Number.isFinite(Number(v))?Number(v):v];}));});
}
function combineReduction(values,cap=.8){finite(cap,'cap',0,1);return Math.min(cap,1-values.reduce((m,v)=>m*(1-finite(v,'reduction',0,1)),1));}
function effectiveHP(hp,reduction){finite(hp,'HP');finite(reduction,'reduction',0,1-Number.EPSILON);return hp/(1-reduction);}
function timeToDie(hp,dps,reduction=0){finite(dps,'DPS');const ehp=effectiveHP(hp,reduction);return dps===0?null:ehp/dps;}
function targetHP(dps,seconds,reduction=0){return finite(dps,'DPS')*finite(seconds,'seconds')*(1-finite(reduction,'reduction',0,1));}
function levelThreshold(level){const n=integer(level,'level',1,20)-1;return n*100+25*n*(n-1);}
function levelFromXP(xp){finite(xp,'XP');let level=1;while(level<20&&xp>=levelThreshold(level+1))level++;return level;}
function splitDamage({budget,targets,caps,reference=Infinity}){
 finite(budget,'cast budget');if(reference!==Infinity)finite(reference,'reference');
 if(!Array.isArray(targets)||!caps)throw Error('Targets/caps required');
 const ids=new Set();const candidates=targets.map(t=>{
  if(typeof t.id!=='string'||!t.id||ids.has(t.id))throw Error('Duplicate or invalid target id');ids.add(t.id);
  const max=finite(t.maxHP,'maxHP',Number.EPSILON),hp=finite(t.hp,'HP',0,max),p=finite(t.boss?caps.boss:caps.common,'target cap',0,1);
  const already=finite(t.castDamage??0,'prior cast damage'),weight=finite(t.weight??1,'weight',0,1),mitigation=finite(t.mitigation??0,'mitigation',0,1);
  // Apply the cap before mitigation and never reallocate armor losses. HP is a bound, not an extra multiplier.
  return {id:t.id,wanted:Math.min(hp,Math.max(0,max*p-already),reference*weight||0),mitigation};
 });
 const demand=sum(candidates.map(t=>t.wanted)),scale=demand>budget?budget/demand:1;
 const hits=candidates.map(t=>({id:t.id,raw:t.wanted*scale,damage:t.wanted*scale*(1-t.mitigation)}));
 const spent=sum(hits.map(t=>t.raw));return {hits,spent,remaining:Math.max(0,budget-spent),effective:sum(hits.map(t=>t.damage))};
}
function newCast(id,budget){if(typeof id!=='string'||!id)throw Error('cast id');return freeze({id,budget:finite(budget,'budget'),remaining:budget,targets:[]});}
function castStep(cast,targets,caps,reference=Infinity){
 const previous=new Map(cast.targets.map(x=>[x.id,x.raw]));
 // Prior raw allocation, not post-armor damage, counts against per-target ceiling.
 const result=splitDamage({budget:cast.remaining,targets:targets.map(t=>({...t,castDamage:previous.get(t.id)||0})),caps,reference});
 for(const h of result.hits)previous.set(h.id,(previous.get(h.id)||0)+h.raw);
 return {...result,cast:freeze({id:cast.id,budget:cast.budget,remaining:result.remaining,targets:[...previous].map(([id,raw])=>({id,raw}))})};
}
function wilson(wins,n,z=1.96){integer(n,'n',1,1e9);integer(wins,'wins',0,n);finite(z,'z',0);const p=wins/n,d=1+z*z/n,m=(p+z*z/(2*n))/d,r=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return [wins===0?0:clamp(m-r,0,1),wins===n?1:clamp(m+r,0,1)];}
function pairedEffect(base,treatment){
 if(!Array.isArray(base)||!Array.isArray(treatment)||!base.length||base.length!==treatment.length)throw Error('Paired samples required');
 const right=new Map();for(const t of treatment){if(right.has(t.seed))throw Error('Duplicate treatment seed');right.set(t.seed,finite(t.value,'value',-Number.MAX_VALUE));}
 const seen=new Set(),delta=base.map(b=>{if(seen.has(b.seed)||!right.has(b.seed))throw Error('Seed mismatch');seen.add(b.seed);return right.get(b.seed)-finite(b.value,'value',-Number.MAX_VALUE);});
 const mean=sum(delta)/delta.length,sd=delta.length>1?Math.sqrt(sum(delta.map(d=>(d-mean)**2))/(delta.length-1)):null;
 return {n:delta.length,mean,sd,standardError:sd===null?null:sd/Math.sqrt(delta.length)};
}
function discounted(values,rate=.9){finite(rate,'discount',0,1);return sum(values.map((n,i)=>finite(n,'cashflow',-Number.MAX_VALUE)*rate**i));}
function priceFromMarginal(effect,benchmark,{min=1,max=1000}={}){
 finite(effect,'effect',-Number.MAX_VALUE);finite(min,'min');finite(max,'max',min);
 if(benchmark===null||benchmark===undefined)return null;
 finite(benchmark,'effect per currency',Number.EPSILON);return effect<=0?0:clamp(Math.ceil(effect/benchmark),min,max);
}
function routeExpected(outcomes,rate=.9){
 if(!Array.isArray(outcomes)||!outcomes.length)throw Error('outcomes required');
 let p=0,mean=0,second=0;for(const o of outcomes){const w=finite(o.probability,'probability',0,1),v=discounted(o.cashflows,rate);p+=w;mean+=w*v;second+=w*v*v;}if(Math.abs(p-1)>1e-9)throw Error('probabilities must sum to 1');
 return {mean,sd:Math.sqrt(Math.max(0,second-mean*mean))};
}
function createCore(input){
 const c=freeze(copy(input.config)),catalog=freeze(copy(input.catalog)),rows=freeze(copy(input.rows)),guardians=freeze(copy(input.guardians)),baseline=freeze(copy(input.baseline));
 if(c.version!==VERSION||c.schema!==1||c.status!=='hypothesis-not-active')throw Error('Unsupported balance config');
 const byKey=new Map(),byGuardian=new Map();
 for(const r of rows){const k=key(r.mode,r.region,r.difficulty,r.wave);if(byKey.has(k)||!own(catalog.biomes,r.region)||!own(c.targets.winRate,r.difficulty)||!['regional','classic'].includes(r.mode)||r.mode==='classic'&&(r.region!=='valley'||r.difficulty!=='normal'))throw Error('Invalid scenario');integer(r.wave,'wave',1,r.mode==='classic'?10:5);finite(r.vitality_expected,'vitality',1);finite(r.basic_threat_expected,'threat',0);byKey.set(k,r);}
 if(rows.length!==85)throw Error('Incomplete BAL.0 wave matrix');
 for(const region of Object.keys(catalog.biomes))for(const difficulty of Object.keys(c.targets.winRate))for(let w=1;w<=5;w++)if(!byKey.has(key('regional',region,difficulty,w)))throw Error('Missing regional scenario');
 for(let w=1;w<=10;w++)if(!byKey.has(key('classic','valley','normal',w)))throw Error('Missing classic scenario');
 for(const g of guardians){const k=[g.id,g.level,g.wave].join('/');if(byGuardian.has(k)||!own(catalog.guardian,g.id))throw Error('Duplicate guardian');integer(g.level,'level',1,3);integer(g.wave,'wave',1,10);finite(g.hp,'guardian HP',1);finite(g.damage,'guardian damage');finite(g.cd,'guardian cd',Number.EPSILON);byGuardian.set(k,g);}
 if(guardians.length!==210)throw Error('Incomplete guardian matrix');
 for(const id of Object.keys(catalog.guardian))for(let level=1;level<=3;level++)for(let w=1;w<=10;w++)if(!byGuardian.has([id,level,w].join('/')))throw Error('Missing guardian row');
 for(const h of [c.hero.warlord,c.hero.sorcerer]){finite(h.baseShare,'share',0,1);finite(h.levelShare,'level share',0,1);finite(h.investmentShare,'investment share',0,1);if(h.baseShare+h.levelShare+h.investmentShare>1||Math.abs(sum(Object.values(h.channels))-1)>1e-9)throw Error('Hero budget');}
 if(Math.abs(c.army.shareOfRemaining+c.army.cardShareOfRemaining+c.army.altarShareOfRemaining-1)>1e-9)throw Error('Army budget');
 for(const cap of Object.values(c.damage)){finite(cap.common,'common cap',0,1);finite(cap.boss,'boss cap',0,cap.common);}
 for(const r of [...Object.values(c.skills),...Object.values(c.spells)])if(r.kind==='damage'){finite(r.weight,'weight',Number.EPSILON);finite(r.interval,'interval',Number.EPSILON);finite(r.resource,'cost');}
 function scenario({mode='regional',region='valley',difficulty='normal',wave=1}={}){const r=byKey.get(key(mode,region,difficulty,wave));if(!r)throw Error('Unsupported scenario');const ref=byKey.get(key(mode,region,'normal',wave));return {id:key(mode,region,difficulty,wave),actual:r,normal:ref,seconds:r.boss||r.boss_hp>0?c.encounter.bossSeconds:c.encounter.seconds+c.encounter.secondsPerWave*(wave-1),utility:{clericHealPerEligibleAlly:r.cleric_heal_dps_per_eligible_ally,bossSpecialRaw:r.boss_special_raw_per_target,bossSpecialCooldown:r.boss_special_cooldown,terrain:catalog.biomes[region].modifier}};}
 function power(spec,{hero='warlord',level=1,investment=0,build='balanced',loadout=hero==='warlord'?['cleave']:['fire']}={}){
  const s=scenario(spec),h=c.hero[hero];if(!h)throw Error('Unknown hero');integer(level,'level',1,c.hero.maxLevel);finite(investment,'investment',0,1);
  if(!own(c.survival,build)||build==='mitigationCap'||build==='guardian')throw Error('Unknown build');
  const registry=hero==='warlord'?c.skills:c.spells;
  if(!Array.isArray(loadout)||loadout.length>(hero==='warlord'?5:6)||new Set(loadout).size!==loadout.length||loadout.some(x=>!own(registry,x)))throw Error('Invalid loadout');
  const share=h.baseShare+h.levelShare*(level-1)/(c.hero.maxLevel-1)+h.investmentShare*investment,total=s.normal.vitality_expected,heroBudget=total*share,remaining=total-heroBudget;
  const channels=Object.fromEntries(Object.entries(h.channels).map(([id,p])=>[id,heroBudget*p]));
  const actions=loadout.filter(id=>registry[id].kind==='damage').map(id=>({id,...registry[id],expectedCasts:Math.max(1,Math.floor(s.seconds/registry[id].interval))}));
  const skillBudget=channels.skill??channels.spell,weights=sum(actions.map(a=>a.weight));
  const manaEnvelope=hero==='sorcerer'?h.manaMax+h.manaRegen*s.seconds:null,utilityMana=hero==='sorcerer'?sum(loadout.filter(id=>registry[id].kind!=='damage').map(id=>registry[id].resource)):0,damageMana=manaEnvelope===null?null:Math.max(0,manaEnvelope-utilityMana),rawMana=sum(actions.map(a=>a.expectedCasts*a.resource)),resourceScale=manaEnvelope===null||rawMana===0?1:Math.min(1,damageMana/rawMana);
  const abilities=actions.filter(()=>resourceScale>0).map(a=>({...a,expectedCasts:a.expectedCasts*resourceScale,totalBudget:skillBudget*a.weight/weights,castBudget:skillBudget*a.weight/weights/(a.expectedCasts*resourceScale),caps:c.damage[a.id]}));
  const attacks=hero==='warlord'?Math.max(1,s.seconds*c.encounter.heroAttackUptime/h.attackInterval):0;
  const contact=s.normal.basic_threat_expected*c.encounter.heroContactFraction;
  return freeze({version:VERSION,scenario:s.id,hero,level,investment,share,actualShare:heroBudget/s.actual.vitality_expected,normalVitality:total,actualVitality:s.actual.vitality_expected,seconds:s.seconds,budgets:{hero:heroBudget,guardian:remaining*c.army.shareOfRemaining,card:remaining*c.army.cardShareOfRemaining,altar:remaining*c.army.altarShareOfRemaining},channels,abilities,basic:attacks?{expectedAttacks:attacks,perAttack:channels.basic/attacks,caps:c.damage.basic}:null,deployment:hero==='warlord'?{budget:channels.descent,caps:c.damage.descent}:null,unallocated:abilities.length?0:skillBudget,survival:hero==='warlord'?{normalContactDPS:contact,actualContactDPS:s.actual.basic_threat_expected*c.encounter.heroContactFraction,targetSeconds:c.survival[build],baseHP:targetHP(contact,c.survival[build])}:null,utility:s.utility,resource:hero==='sorcerer'?{manaAvailable:h.manaMax+h.manaRegen*s.seconds,plannedDamageMana:sum(abilities.map(a=>a.expectedCasts*a.resource)),reservedUtilityMana:Math.min(manaEnvelope,utilityMana),note:'opportunity envelope only; cooldown/resource scheduling in BAL.2'}:{note:'rage gain is event-driven; cast count provisional, measured in BAL.2'}});
 }
 function guardianBaseline(id,level,wave,{pile=1,training=0,damageBonus=0,hpBonus=0,rateBonus=0,reductions=[]}={}){
  const g=byGuardian.get([id,level,wave].join('/'));if(!g)throw Error('Invalid guardian');integer(pile,'pile',1,3);finite(training,'training',0,c.army.trainedMax);if((id==='L'||id==='K')&&(pile!==1||training!==0))throw Error('Temporary/map guardian training');const train=1+training*c.army.trainingPerWave;
  const hp=g.hp*pile*train*(1+finite(hpBonus,'HP bonus')),damage=g.damage*pile*train*(1+finite(damageBonus,'damage bonus')),cd=g.cd/(1+finite(rateBonus,'rate bonus')),mitigation=combineReduction(reductions,c.survival.mitigationCap);
  return {hp,damage,cd,dps:damage/cd,mitigation,ehp:effectiveHP(hp,mitigation),support:!!catalog.guardian[id].support,copyCost:id==='K'?null:Math.pow(id==='L'?2:c.army.mergeBaseCopies,level-1)*pile,note:'analytical estimate from rounded audit base; no positions, ascension or support effects'};
 }
 function armyPlan(spec,roster,options={}){
  if(!Array.isArray(roster)||roster.length>100)throw Error('roster');
  const p=power(spec,options),wave=scenario(spec).actual.wave,entries=roster.map(r=>{if(!own(c.army.damageBudgetWeight,r.id))throw Error('guardian family');const g=guardianBaseline(r.id,r.level??1,wave,r);return {id:r.id,...g,weight:c.army.damageBudgetWeight[r.id]*g.dps*finite(r.presence??1,'presence',0,1)};});
  const totalWeight=sum(entries.map(r=>r.weight));return entries.map(r=>({...r,referenceDamageBudget:totalWeight?p.budgets.guardian*r.weight/totalWeight:0,expectedUptime:c.encounter.guardianAttackUptime}));
 }
 function economy(spec,{kills=null,spins=c.economy.freeSpins,paidSpins=0,paidCards=0,slots=0,priorSlots=0,otherIncome=0,otherSpend=0,startingSouls=c.economy.startingSouls}={}){
  const s=scenario(spec),e=c.economy;const k=kills===null?s.actual.full_clear_souls:integer(kills,'kills',0,s.actual.full_clear_souls);integer(spins,'spins',0,100);integer(paidSpins,'paid spins',0,spins);integer(paidCards,'paid cards',0,100);integer(slots,'slots',0,100);integer(priorSlots,'prior slots',0,100);const ladder=(n,a,b)=>n*a+b*n*(n-1)/2;
  const expectedSpinSouls=spins*baseline.gacha.sampleSouls,expectedGuardians=spins*baseline.gacha.unitsExpected;
  const income=k*e.killSoul+expectedSpinSouls+finite(otherIncome,'other income'),spend=ladder(paidSpins,e.spinStart,e.spinStep)+ladder(paidCards,e.cardStart,e.cardStep)+ladder(slots,e.slotStart+priorSlots*e.slotStep,e.slotStep)+finite(otherSpend,'other spend');
  return {income,spend,expectedNet:income-spend,expectedClosingSouls:finite(startingSouls,'starting souls')+income-spend,expectedGuardians,expectedSpinSouls,note:'unheld, no overflow, no hold policy, no cash timing guarantee'};
 }
 function permanentReward({mode='regional',difficulty='normal',cleared,won=false,first=false,challenge=false}){
  const max=mode==='classic'?10:5;if(!['regional','classic'].includes(mode)||!own(c.economy.difficultyReward,difficulty)||mode==='classic'&&difficulty!=='normal')throw Error('mode/difficulty');integer(cleared,'cleared',0,max);if(won&&cleared!==max)throw Error('win before completion');const e=c.economy;
  return {embers:cleared*e.emberWave+(cleared>=5?e.emberBoss+(first?e.emberFirst:0):0)+(won&&mode==='regional'?e.difficultyReward[difficulty]+(challenge?e.emberChallenge:0):0),xp:sum(catalog.xp[mode].slice(0,cleared).map(x=>Math.round(x*catalog.xp.difficulty[difficulty])))};
 }
 function artifactForecast(id,{remainingPreparations,armyDPS=0,armyHP=0,discount=0}={}){
  if(!own(catalog.artifacts,id))throw Error('Unknown artifact');integer(remainingPreparations,'preparations',0,10);finite(armyDPS,'army DPS');finite(armyHP,'army HP');finite(discount,'discount');const cost=Math.max(1,catalog.artifacts[id].price-discount),n=remainingPreparations;
  const effects={bloodfang:{extraDPS:.2*armyDPS},hourglass:{extraDPS:.2*armyDPS},boneplate:{extraHP:.25*armyHP},lens:{rangeMultiplier:1.15},altarstone:{altarSegments:2},spincharm:{extraSpins:n,expectedGuardians:n*baseline.gacha.unitsExpected,expectedSpinSouls:n*baseline.gacha.sampleSouls}};
  return {id,cost,remainingPreparations:n,effect:effects[id],valuation:null,note:'isolated baseline effect, not additive combat value; use pairedEffect and priceFromMarginal after BAL.2'};
 }
 function effectCatalog(){return {guardians:Object.keys(catalog.guardian),enemies:Object.keys(catalog.enemy),bosses:Object.keys(catalog.boss),cards:Object.keys(catalog.cards),artifacts:Object.keys(catalog.artifacts),infusions:Object.keys(catalog.infusions),permanent:Object.keys(catalog.progression),skills:Object.keys(c.skills),spells:Object.keys(c.spells),relics:catalog.regionalRelics.map(r=>r.id),synergies:catalog.synergies.map(r=>r.id),routes:Object.keys(c.journey.events)};}
 function labRequest({spec,hero='warlord',level=1,investment=0,build='balanced',loadout,seed,policy='reference',army=true,heroEnabled=true,variant='baseline'}){
  integer(seed,'seed',0,4294967295);if(!c.targets.policies.includes(policy)||typeof army!=='boolean'||typeof heroEnabled!=='boolean'||typeof variant!=='string'||!variant)throw Error('Invalid experiment');
  const p=power(spec,{hero,level,investment,build,...(loadout?{loadout}:{})});return freeze({schema:1,coreVersion:VERSION,baselineCommit:c.baselineCommit,scenario:p.scenario,seed,policy,army,heroEnabled,variant,hero,level,investment,build,loadout:loadout??(hero==='warlord'?['cleave']:['fire']),fixedStep:c.targets.fixedStep,reference:p});
 }
 return freeze({version:VERSION,config:c,catalog,scenario,power,guardianBaseline,armyPlan,economy,permanentReward,artifactForecast,effectCatalog,labRequest});
}
function metricsReducer(events,sourceNames=['warlord','sorcerer','guardian','card','altar','environment','unknown']){
 const bySource=Object.fromEntries(sourceNames.map(s=>[s,{damage:0,healing:0,absorbed:0,controlSeconds:0,souls:0}]));let last=0;
 for(const e of events){const t=finite(e.time,'time');if(t<last)throw Error('Nonmonotonic events');last=t;const s=bySource[own(bySource,e.source)?e.source:'unknown'];if(!s)throw Error('Unknown source bucket');
  if(e.type==='damage'){const before=finite(e.beforeHP,'before HP'),after=finite(e.afterHP,'after HP',0,before);s.damage+=before-after;}
  else if(['healing','absorbed','controlSeconds'].includes(e.type))s[e.type]+=finite(e.amount,'effective amount');
  else if(e.type==='souls')s.souls+=finite(e.amount,'soul delta',-Number.MAX_VALUE);
  else throw Error('Unsupported metric event');
 }
 const damage=sum(Object.values(bySource).map(x=>x.damage));return {bySource,damage,heroDamageShare:damage?( (bySource.warlord?.damage||0)+(bySource.sorcerer?.damage||0))/damage:null,elapsed:last};
}
module.exports={VERSION,parseCSV,createCore,combineReduction,effectiveHP,timeToDie,targetHP,levelThreshold,levelFromXP,splitDamage,newCast,castStep,wilson,pairedEffect,discounted,priceFromMarginal,routeExpected,metricsReducer};
