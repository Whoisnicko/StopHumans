'use strict';
// BAL.2A. Real update(dt) and combat modules, isolated single-wave fixtures.
// Source transformations are explicit and fail closed if upstream anchors drift.
const SOURCES=['engine/warlord-talents.js','engine/martial-skills.js','engine/heroes.js','engine/spell-knowledge.js','engine/magic.js','engine/spell-mastery.js','engine/spell-effects.js','engine/infusions.js','engine/campaign-save.js','engine/synergies.js','engine/biomes-bosses.js','engine/regional-rewards.js','engine/guardian-ascension.js','engine/guardian-forge-v8c.js','engine/warlord-armory-v8d.js','engine/shop.js','engine/game.js'];
function buildRunner(read,balance=null){
 const texts=SOURCES.map(p=>balance?balance.instrument(p,read(p)):read(p));let g=texts.pop();
 const boundary=g.indexOf('/* ================= Puntero ================= */');if(boundary<0)throw Error('game source boundary missing');g=g.slice(0,boundary);
 const replace=(a,b)=>{if(!g.includes(a)||g.indexOf(a)!==g.lastIndexOf(a))throw Error('Instrumentation anchor missing/ambiguous: '+a);g=g.replace(a,b);};
 // Cosmetic random draws still use a deterministic combat stream; queue and spawn lanes are separate.
 replace('let y = rnd(entryTop,entryBottom);','let y = entryTop+(entryBottom-entryTop)*labSpawnRandom();');
 replace('const before=o.hp;o.hp = Math.min(o.maxHp, o.hp + heal);','const before=o.hp;o.hp = Math.min(o.maxHp, o.hp + heal);labEnemyHealing(o.hp-before);');
 replace('S.enemies.push({ ...q, maxHp:q.hp, x:invasionX(Wd), y, cd:0, flash:0, root:0, ph:Math.random() * 6 });','S.enemies.push({ ...q, maxHp:q.hp, x:invasionX(Wd), y, cd:0, flash:0, root:0, ph:Math.random() * 6 });labSpawn();');
 replace('damage(e, z.dps * dt, { quiet:true, pierce:true });','labZoneDamage(e, z.dps * dt, { quiet:true, pierce:true });');
 replace('S.enemies.forEach(e => { if (dist(e, z) <= z.r + e.r) labZoneDamage(e, z.dps * dt, { quiet:true, pierce:true }); });','if(labPlan?.integrated)labZoneBatch(z,dt);else S.enemies.forEach(e => { if (dist(e, z) <= z.r + e.r) labZoneDamage(e, z.dps * dt, { quiet:true, pierce:true }); });');
 // Keep real combat end condition, but stop before campaign awards/revival/UI.
 const prefix=`
const Math=Object.create(globalThis.Math);
function labRng(seed){let n=seed>>>0;return ()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
let random=labRng(0),labSpawnRandom=labRng(0);Math.random=()=>random();
const noop=()=>{},node={hidden:true,open:false,style:{},dataset:{},classList:{contains:()=>false,add:noop,remove:noop,toggle:noop},addEventListener:noop,appendChild:noop,remove:noop};
const document={hidden:false,querySelector:()=>node,getElementById:()=>node,querySelectorAll:()=>[],addEventListener:noop,createElement:()=>({...node})};
class URLSearchParams{constructor(){}get(){return null;}} const window={addEventListener:noop},location={search:''},matchMedia=()=>({matches:false,addEventListener:noop}),performance={now:()=>0};
const localStorage={getItem:()=>null,setItem:()=>{throw Error('Storage write prohibited in lab');},removeItem:()=>{throw Error('Storage write prohibited in lab');}};
const setTimeout=noop,clearTimeout=noop,setInterval=noop,clearInterval=noop,requestAnimationFrame=noop;
const cv={style:{},clientWidth:800};let menuOpen=false,sessionRunId='lab',loadedSave=null,storageOK=true;
const SANDBOX_MAX_ENTITIES=120,SANDBOX_MAX_UNITS=24,SAVE_KEY='lab-never-write';
function sandboxActive(){return false;}function sandboxGod(){return false;}function academyActive(){return false;}
function worldW(){return 800;}function setResult(a,b){S.result=a;S.resultSub=b;}function persist(){return true;}function renderUI(){}function renderHand(){}function renderPrepUndo(){}function showOv(){}function hideOv(){}
function prepUndoClear(){}function prepUndoRecord(){}function tutorialSignal(){}function feelNumber(){}function feelImpact(){}function feelSoul(){}function tacticalClearEnemy(){}function tacticalHide(){}function floatText(){}
function deckRunSnapshot(){return START_DECK.slice();}
let labBatch,labPlan=null,labCardBatch,labZoneBatch;let labEnemyHealing=()=>{},labSpawn=()=>{},labZoneDamage=(...a)=>damage(...a);
`;
 const runner=`
function labRun(options){
 const {seed=1,wave=1,region='valley',difficulty='normal',mode='regional',hero='warlord',army=true,heroEnabled=true,policy='reference',maxSeconds=120,width=800,roster=null,build=null,equipment={},ranks={},skills=null,spells=null,artifacts=[],cards=[],candidate=null,level=1,spellTier=1,training=0,pile=1,cleanup=false}=options;
 if(!Number.isInteger(seed)||seed<0||seed>4294967295||!Number.isInteger(wave)||wave<1||wave>(mode==='classic'?10:5)||!Object.hasOwn(BIOME_DATA,region)||!Object.hasOwn(DIFFICULTIES,difficulty)||mode==='classic'&&(region!=='valley'||difficulty!=='normal')||!['regional','classic'].includes(mode)||!['warlord','sorcerer'].includes(hero)||!['novice','reference','optimized'].includes(policy))throw Error('Invalid fixture');
 if(typeof army!=='boolean'||typeof heroEnabled!=='boolean'||!Array.isArray(cards)||cards.length>3||cards.some(id=>!Object.hasOwn(CARDS,id)||CARDS[id].prep)||!Array.isArray(artifacts)||new Set(artifacts).size!==artifacts.length||artifacts.some(id=>!Object.hasOwn(SHOP_ARTIFACTS,id)))throw Error('Invalid fixture items');
 if(!Number.isFinite(maxSeconds)||maxSeconds<=0||maxSeconds>300||!Number.isFinite(width)||width<420||width>1600)throw Error('Invalid time/width');
 const plan=candidate?(balance?balance.plan(candidate,{mode,region,difficulty,wave,hero,level,build,skills,equipment}):(()=>{throw Error('Candidate adapter required');})()):null;
 if(!Number.isInteger(spellTier)||spellTier<1||spellTier>3)throw Error('Spell tier');
 const streams={queue:labRng(seed^0xA341316C),setup:labRng(seed^0xC8013EA4),spawn:labRng(seed^0xAD90777D),combat:labRng(seed^0x7E95761E)};
 random=streams.queue;labSpawnRandom=streams.spawn;
 const originalQueue=rollWave(wave,region,difficulty),q=plan?.integrated?originalQueue.map(e=>balance.enemy(plan,e)):originalQueue,vitality=q.reduce((a,e)=>a+e.hp,0);
 random=streams.setup;
 const chosenSkills=skills||['cleave',null,null,null,null],chosenSpells=spells||['fire'];
 const snap=progressionSnapshotNormalize(hero==='warlord'?{version:6,ranks,equipment,skills:chosenSkills,passives:combatPassives(chosenSkills),entrance:'standard'}:{version:3,ranks,equipment:{},skills:null},hero);
 // Isolated, explicit scenario fixture, not a simulated campaign economy or a user profile.
 S={guardianBalance:65,sandbox:false,sandboxGod:false,biomeId:region,wave,hero:heroNew(hero,build,wave,snap),progression:snap,runId:'lab',campaign:{id:'lab',maxWaves:mode==='classic'?10:5,difficulty,challenge:{version:1,failed:false}},
 wallHp:10,wallMax:10,altarSegments:1,gold:0,spinsPer:3,spinsLeft:0,bought:0,cardBuys:0,holdsMax:2,handSize:3,startZombiee:1,relic:null,
 grid:[],held:new Set(),wins:new Set(),units:[],enemies:[],fx:[],floats:[],zones:[],shots:[],parts:[],shake:0,queue:[],nextQueue:q,spawnT:0,phase:'prep',speed:1,kills:0,spunOnce:false,confirmFight:false,drag:null,
 deck:cards.length?cards.slice():START_DECK.slice(),exhaustedHowl:[],artifacts:artifacts.slice(),hand:cards.map((id,di)=>({id,di,used:false})),aim:null,aimP:null,buff:{haste:0,slow:0},ter:new Map(),bench:[null,null,null],sel:null,seenKinds:new Set(),maxUnits:8,slotBuys:0,
 mods:{archSpd:1,warHp:1,mageDmg:1,splash:1,coin:1,coinBonus:0,mergeN:3,wallRegen:0},offer:[],endOffer:[],result:'',resultSub:''};
 menuOpen=false;worldW=()=>width;heroRender=noop;magicRender=noop;tip=noop;bigMsg=noop;floatText=noop;knowledgeLoaded=true;
 spellKnowledge=knowledgeNormalize({version:KNOWLEDGE_VERSION,learned:chosenSpells,mastery:Object.fromEntries(chosenSpells.map(id=>[id,{xp:spellTier===3?20:spellTier===2?8:0,tier:spellTier}]))});
 // Freeze permanent rewards in this isolated fixture. No profile write and no persistent XP credit.
 masteryCredit=()=>false;
 if(plan?.integrated){const oldStats=stats;stats=(type,lvl,u,state=S)=>balance.guardian(plan,type,lvl,oldStats(type,lvl,u,state),u);}
 if(!Number.isInteger(training)||training<0||training>3||!Number.isInteger(pile)||pile<1||pile>2)throw Error('Invalid training/pile');
 const fixed=roster|| (wave===1?[['W',1],['A',1],['M',1],['W',1]]:wave<=3?[['W',2],['A',1],['M',1],['B',1],['N',1],['W',1]]:wave<=5?[['W',2],['W',2],['A',2],['M',2],['B',1],['N',1]]:[['W',3],['W',2],['A',3],['M',3],['B',2],['N',2]]);
 const rosterIds=new Map();if(army)for(const [type,lvl] of fixed){if(!Object.hasOwn(BASE,type)||!Number.isInteger(lvl)||lvl<1||lvl>3)throw Error('Invalid roster');const u=makeUnit(type,lvl);if(training||pile!==1){if(!['K','L'].includes(type)){u.train=training;u.pile=pile;refreshHp(u);}}if(!placeNew(u))throw Error('Fixture placement failed');rosterIds.set(u,rosterIds.size+1);}
 const initialArmy=S.units.map(u=>({type:u.type,lvl:u.lvl,hp:u.hp,x:u.x,y:u.y}));
 const initialArmyHP=S.units.reduce((n,u)=>n+u.hp,0);let terminal=null;
 const m={damage:{warlord:0,sorcerer:0,guardian:0,card:0,altar:0,environment:0,unknown:0},hits:{},heroTaken:0,armyTaken:0,shieldAbsorbed:0,enemyShieldAbsorbed:0,allyHealing:0,enemyHealing:0,revivedHP:0,breachedHP:0,breaches:0,heroActiveTime:0,heroDeathTime:null,casts:{},guardianDown:0,summons:0,spawned:0,altarDamage:0,peakEnemies:0,heroBasicHits:0,heroSkillHits:0,heroDescentHits:0,bossKills:0,bossBreaches:0,controlEnemySeconds:0,steps:0};
 let siegeHits=0,source='unknown',activity='',tempIds=new WeakSet(),downIds=new WeakSet();
 const withSource=(s,fn,a='')=>{const old=source,oldA=activity;source=s;activity=a;try{return fn();}finally{source=old;activity=oldA;}};
 labEnemyHealing=n=>{m.enemyHealing+=n;};labSpawn=()=>{m.spawned++;};labZoneDamage=(...a)=>withSource('card',()=>damage(...a));
 labPlan=plan;
 const candidateStats={casts:0,raw:0,limited:0,maxViolation:0};
 const ledger=new Map(),ids=new WeakMap();let serial=0,enemySerial=0;
 labBatch=function(id,entries,token=null){
  if(!plan){for(const a of entries){if(a.quiet)damage(a.e,a.d,a.o);else hitEnemy(a.e,a.d,a.c,a.o);}return;}
  const key=token===null?'single:'+ ++serial:token;let cast=ledger.get(key);if(!cast){cast=balance.newCast(id,plan);ledger.set(key,cast);candidateStats.casts++;}
  const targets=entries.filter(a=>a.e.hp>0).map(a=>{if(!ids.has(a.e))ids.set(a.e,String(++enemySerial));return {...a,id:ids.get(a.e)};});
  const result=balance.allocate(plan,id,cast,targets);ledger.set(key,result.cast);candidateStats.raw+=result.spent;candidateStats.limited+=result.limited;candidateStats.maxViolation=Math.max(candidateStats.maxViolation,result.violation);
  for(let i=0;i<targets.length;i++){const a=targets[i],raw=result.hits[i].raw;if(raw<=0||(!a.o?.pierce&&a.e.armor&&raw<1))continue;if(a.quiet)damage(a.e,raw,a.o);else hitEnemy(a.e,raw,a.c,a.o);}
  if(token===null)ledger.delete(key);
 }
 labCardBatch=(id,entries)=>withSource('card',()=>labBatch(id,entries));labZoneBatch=(z,dt)=>withSource('card',()=>labBatch('bats',S.enemies.filter(e=>e.hp>0&&dist(e,z)<=z.r+e.r).map(e=>({e,d:z.dps*dt,quiet:true,o:{quiet:true,pierce:true}})),z));
 const stats0=talentHeroStats;talentHeroStats=h=>{const d=stats0(h);if(plan&&hero==='warlord'){const ratio=d.maxHp/(300*classHealthFactor(wave));d.maxHp=Math.round(plan.hp*(plan.hpBonusSoft?1+(ratio-1)*plan.hpBonusSoft:ratio));}return d;};
 const d0=damage;damage=function(e,d,o={}){const before=Math.max(0,e.hp),shield=e.catShield||0,r=d0(e,d,o),lost=Math.max(0,before-Math.max(0,e.hp));const src=o.source?.type?'guardian':source;m.damage[src]+=lost;m.enemyShieldAbsorbed+=Math.max(0,shield-(e.catShield||0));if(before>0&&e.hp<=0&&e.boss)m.bossKills++;if(lost){m.hits[src]=(m.hits[src]||0)+1;if(src==='warlord'){if(activity==='descent')m.heroDescentHits++;else if(activity==='basic')m.heroBasicHits++;else m.heroSkillHits++;}}return r;};
 const hero0=heroAdvance;heroAdvance=dt=>withSource('warlord',()=>hero0(dt),'basic');
 const land0=heroLand;heroLand=()=>withSource('warlord',()=>land0(),'descent');
 const storm0=martialStormPulse;martialStormPulse=h=>withSource('warlord',()=>storm0(h),'skill');
 const retaliate0=martialRetaliate;martialRetaliate=(...a)=>withSource('warlord',()=>retaliate0(...a),'skill');
 const cast0=martialCast;martialCast=id=>withSource('warlord',()=>cast0(id),'skill');
 const magic0=magicAdvance;magicAdvance=dt=>withSource('sorcerer',()=>magic0(dt));
 const ash0=ashAdvance;ashAdvance=(...a)=>withSource('environment',()=>ash0(...a));
 const zap0=zap;zap=(e,d,from)=>withSource('altar',()=>zap0(e,plan?.integrated?d*plan.altar*(e.boss?.65:1):d,from));
 const hit0=heroDamageTarget;heroDamageTarget=(u,n)=>{const before=u.hp,shield=u.arcaneShield||0,isHero=heroIsTarget(u),r=hit0(u,plan?.integrated&&isHero?n*plan.incomingHero:n);m[isHero?'heroTaken':'armyTaken']+=Math.max(0,before-u.hp);m.shieldAbsorbed+=Math.max(0,shield-(u.arcaneShield||0));return r;};
 const breach0=altarBreach;altarBreach=e=>{if(plan?.integrated&&e.boss&&e.hp>0){e.x=WALL_X+e.r+2;if((e.labSiegeNext||0)<=S.fightT){e.labSiegeNext=S.fightT+plan.siegeSeconds;siegeHits++;hitAltar(1);}return;}if(e.hp>0&&!e.breached){m.breaches++;if(e.boss)m.bossBreaches++;m.breachedHP+=e.hp;}return breach0(e);};
 const altar0=hitAltar;hitAltar=d=>{const before=S.wallHp,r=altar0(d);m.altarDamage+=Math.max(0,before-Math.max(0,S.wallHp));return r;};
 const revive0=catRevive;catRevive=e=>{const n=S.enemies.length,r=revive0(e);for(const a of S.enemies.slice(n)){m.revivedHP+=a.hp;m.spawned++;}return r;};
 endWave=()=>{terminal=plan?.integrated&&q.some(e=>e.boss)&&m.bossKills===0?'loss':'win';S.phase='lab-complete';};endRun=won=>{terminal=won?'win':'loss';};
 startFight();
 if(!heroEnabled&&hero==='sorcerer'){magicAdvance=noop;}
 const dt=1/60,decisionEvery=policy==='novice'?60:policy==='optimized'?9:18;
 let nextSpell=0,nextCard=0;
 function targetEnemy(){return S.enemies.filter(e=>e.hp>0).sort((a,b)=>a.x-b.x||a.y-b.y)[0];}
 function act(){
  const e=targetEnemy();if(!e)return;
  if(cards.length&&S.fightT>=nextCard){const i=S.hand.findIndex(c=>!c.used&&((c.id==='festin')?S.units.some(u=>u.down||u.hp<u.maxHp*.5):c.id==='ofrenda'?S.wallHp<=8:S.enemies.filter(a=>a.hp>0).length>=2));if(i>=0){const c=S.hand[i],before=new Map(S.units.map(u=>[u,u.hp]));withSource('card',()=>{useCard(i);if(S.aim===i)castAim({x:e.x,y:e.y});});if(c.used){m.casts['card:'+c.id]=(m.casts['card:'+c.id]||0)+1;for(const u of S.units)if(before.has(u))m.allyHealing+=Math.max(0,u.hp-before.get(u));nextCard=S.fightT+2;}}}
  if(heroEnabled&&hero==='warlord'){
   const h=S.hero;
   if(h.status==='throne'){const line=Math.max(WALL_X+65,...S.units.filter(u=>!u.down&&u.hp>0&&u.type==='W').map(u=>u.x));if(policy==='optimized'&&army&&e.x>line+115)return;const p=heroClampLanding({x:e.x-18,y:e.y});if(heroDeploy()&&heroConfirmDescent(p))m.casts.deployment=(m.casts.deployment||0)+1;return;}
   if(!heroActive())return;
   const gap=Math.hypot(e.x-h.x,e.y-h.y)-e.r-HERO_CLASSES.warlord.radius;
   if(gap>HERO_CLASSES.warlord.range-3){heroMoveOrder(heroClampLanding({x:e.x-10,y:e.y}));}
   else{heroStopMove(h);h.martial.direction=martialDirection(e.x-h.x,e.y-h.y,h.facing);}
   if(policy==='optimized'&&army){const front=Math.max(WALL_X+65,...S.units.filter(u=>!u.down&&u.hp>0&&u.type==='W').map(u=>u.x));if(h.hp/h.maxHp<.30&&h.x>front-40){heroMoveOrder(heroClampLanding({x:front-60,y:h.y}));return;}if(e.x>front+105&&!(cleanup&&!S.queue.length&&S.enemies.filter(o=>o.hp>0).length===1&&!e.boss)){heroMoveOrder(heroClampLanding({x:front+45,y:e.y}));return;}}
   if(gap<45){for(const id of ['skin','cry','rend','storm','pulse','cleave'])if(skillEquipped(h,id)&&martialAvailability(id)==='Ready'){if(id==='skin'&&h.hp/h.maxHp>.7)continue;if(id==='cleave'&&!martialCleaveTargets(h,h.martial.direction).length)continue;if(martialCast(id)){m.casts[id]=(m.casts[id]||0)+1;break;}}}
  }else if(heroEnabled&&hero==='sorcerer'&&S.fightT>=nextSpell){
   // Skip rune drawing, not resource/target validation. Simulated 3s recovery.
   for(const id of chosenSpells){if(!magicAvailable(id))continue;const d=SPELL_DATA[id];let target={x:e.x,y:e.y,entity:e};
    if(id==='barrier'){const u=S.units.filter(u=>!u.down&&u.hp>0).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];if(!u||u.hp/u.maxHp>.8||!spellBarrierPlan(u,masterySpell(id)).length)continue;target={x:u.x,y:u.y,entity:u};}
    if(id==='fire'&&policy==='optimized'){const es=S.enemies.filter(a=>a.hp>0);target=es.slice().sort((a,b)=>es.filter(x=>dist(x,b)<=d.r).length-es.filter(x=>dist(x,a)<=d.r).length)[0]||e;}
    const md=magicData();md.mana-=d.mana;md.cooldowns[id]=d.cd;withSource('sorcerer',()=>spellExecute(id,target));m.casts[id]=(m.casts[id]||0)+1;nextSpell=S.fightT+3;break;}
  }
 }
 random=streams.combat;
 for(let step=0;step<Math.ceil(maxSeconds/dt)&&!terminal;step++){
  if(step%decisionEvery===0)act();
  if(heroActive())m.heroActiveTime+=dt;
  for(const e of S.enemies)if(e.hp>0&&(spellEnemyRooted(e)||ascensionControlled(e)))m.controlEnemySeconds+=dt;
  update(dt);m.steps++;
  for(const u of S.units){if(u.temp&&!tempIds.has(u)){tempIds.add(u);m.summons++;}if(!u.temp&&u.down&&!downIds.has(u)){downIds.add(u);m.guardianDown++;}}
  if(hero==='warlord'&&S.hero.status==='fallen'&&m.heroDeathTime===null)m.heroDeathTime=S.fightT;
  m.peakEnemies=Math.max(m.peakEnemies,S.enemies.length);
  S.fx.length=0;S.parts.length=0;S.floats.length=0;
 }
 const round=v=>typeof v==='number'?Math.round(v*1e6)/1e6:v;
 const totalDamage=Object.values(m.damage).reduce((n,v)=>n+v,0),remainingHP=S.enemies.reduce((n,e)=>n+Math.max(0,e.hp),0)+S.queue.reduce((n,e)=>n+e.hp,0);
 const residual=vitality+m.enemyHealing+m.revivedHP-totalDamage-m.breachedHP-remainingHP;
 return {...(plan?.integrated?{remainingEnemies:S.enemies.filter(e=>e.hp>0).map(e=>({kind:e.kind,boss:!!e.boss,hp:round(e.hp),x:round(e.x),y:round(e.y)})),cleanup,heroPosition:hero==='warlord'?{x:round(S.hero.x),y:round(S.hero.y),status:S.hero.status}:null,originalQueue:originalQueue.map(e=>[e.kind,round(e.hp),round(e.sp)]),siegeHits,training,pile}:{}),...(plan?{candidate,level,spellTier,plan,candidateStats}:spellTier!==1?{spellTier}:{}),seed,mode,region,difficulty,wave,hero,army,heroEnabled,policy,width,build,skills:hero==='warlord'?chosenSkills:null,spells:hero==='sorcerer'?chosenSpells:null,artifacts:artifacts.slice(),cards:cards.slice(),terminal:terminal||'timeout',seconds:round(S.fightT),initialVitality:round(vitality),queue:q.map(e=>[e.kind,round(e.hp),round(e.sp)]),initialArmy,initialArmyHP,wallHP:S.wallHp,kills:S.kills,souls:S.gold,heroHP:hero==='warlord'?round(S.hero.hp):null,heroMaxHP:hero==='warlord'?S.hero.maxHp:null,remainingHP:round(remainingHP),damage:Object.fromEntries(Object.entries(m.damage).map(([k,v])=>[k,round(v)])),heroShare:totalDamage?round((m.damage.warlord+m.damage.sorcerer)/totalDamage):null,heroInitialVitalityShare:round((m.damage.warlord+m.damage.sorcerer)/vitality),cleanWin:terminal==='win'&&m.breaches===0,conservationResidual:round(residual),...Object.fromEntries(Object.entries(m).filter(([k])=>k!=='damage').map(([k,v])=>[k,round(v)]))};
}
return labRun;
`;
 const factory=new Function('balance',prefix+texts.join('\n')+'\n'+g+'\n'+runner);
 // Each experiment creates a fresh lexical universe; no cross-run mutable state.
 return options=>factory(balance)(options);
}
module.exports={SOURCES,buildRunner};
