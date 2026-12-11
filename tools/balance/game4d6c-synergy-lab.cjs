'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game4d6c-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
const scenarios=[{id:'forest-4',region:'forest',wave:4,difficulty:'nightmare',army:[['W',2],['A',2],['M',1],['N',1]]},{id:'cathedral-5',region:'cathedral',wave:5,difficulty:'nightmare',army:[['W',2],['A',2],['M',2],['B',1]]}];
const policies=['direct','adaptive','mixed'],seeds=[104729,209759,314159,419431],ids=['fire','lightning','frost','grasp','harvest','barrier'];const builds=[];for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)for(let c=b+1;c<6;c++)for(let d=c+1;d<6;d++)builds.push([ids[a],ids[b],ids[c],ids[d]]);
const focus=[builds[0],builds[10],builds[11],builds[3],builds[14]];
const variants=[{id:'base'},{id:'boneguard',army:['W','W','A','M']},{id:'choir',army:['W','A','A','B']},{id:'ash-ritual',army:['W','M','M','N']},{id:'volcano',relic:'Volcano Heart'},{id:'altar',relic:'Ancestral Altar'},{id:'attack-cards',cards:['huesos','murcielagos','rugido']},{id:'support-cards',cards:['festin','niebla','ofrenda']},{id:'economy-card',cards:['cosecha']},{id:'infusions',infusions:true},{id:'bastion-package',army:['W','W','A','M'],relic:'Ancestral Altar',cards:['festin','niebla','ofrenda'],infusions:true}];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{
const page=await browser.newPage({viewport:{width:1440,height:900}});const errors=[];page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.goto('http://127.0.0.1:'+server.address().port+'/?testMode=on',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
await page.evaluate(()=>{
 closeFront();sessionRunId=uid();runName='Combat lab';newGame(false,'sorcerer',null,5,'valley','normal');hideOv();closeFront();
 // The engine is executed synchronously in an isolated browser context. No profile writes or post-wave revival.
 const original={damage,spellExecute,cataclysmTrigger,spellDamageAlly,spellHarvestDeath,cataclysmWallContact,endWave,endRun,masteryTier,masteryCredit,persist,burst,sfx,magicRender};
 let meter=null,source='other';
 persist=()=>true;masteryCredit=()=>false;masteryTier=()=>2;burst=()=>{};sfx=()=>{};magicRender=()=>{};
 endWave=()=>{S.phase='lab-win';};endRun=()=>{};
 damage=function(e,d,o){const before=Math.max(0,e.hp),v=original.damage(e,d,o);if(meter){const hit=Math.max(0,before-Math.max(0,e.hp));meter.totalDamage+=hit;if(source==='fusion')meter.fusionDamage+=hit;else if(source==='card')meter.cardDamage+=hit;else if(source==='spell'||o?.directAbility)meter.spellDamage+=hit;}return v;};
 spellExecute=function(id,target){const prev=source;source='spell';try{return original.spellExecute(id,target);}finally{source=prev;}};
 cataclysmTrigger=function(...args){const prev=source;source='fusion';try{return original.cataclysmTrigger(...args);}finally{source=prev;}};
 spellDamageAlly=function(u,n){const before=u.arcaneShieldTime>0?u.arcaneShield||0:0;const v=original.spellDamageAlly(u,n);if(meter)meter.absorbed+=Math.max(0,before-(u.arcaneShield||0));return v;};
 spellHarvestDeath=function(e){const v=original.spellHarvestDeath(e);if(meter)meter.harvest+=v;return v;};
 cataclysmWallContact=function(e){const v=original.cataclysmWallContact(e);if(meter&&v)meter.wallContacts++;return v;};
 const rng=seed=>{let x=seed>>>0;return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296;};};
 window.runCombatLab=({scenario,slots,policy,seed,variant})=>{
  const oldRandom=Math.random;Math.random=rng(seed);meter=null;
  try{
   closeFront();sessionRunId='lab-'+seed;newGame(false,'sorcerer',null,5,scenario.region,scenario.difficulty);hideOv();closeFront();
   S.progression=progressionNeutral();S.hero=heroNew('sorcerer',null,1,S.progression);S.wave=scenario.wave;S.spellLoadout=slots.slice();S.phase='prep';S.spinsLeft=0;S.gold=0;S.relic=null;S.invasionVersion=0;
   S.gold=18;const relic=variant.relic&&RELICS.find(r=>r.n===variant.relic);if(variant.relic&&!relic)throw Error('missing relic');if(relic){S.relic=relic;relic.a();}genTerrain();S.units=[];const band=walkableBand(biomeId(S),35,WORLD_H-35),mid=(band[0]+band[1])/2,spread=Math.min(70,(band[1]-band[0])/3),front=Math.min(zoneMax()-25,WALL_X+190);
   scenario.army.forEach(([baseType,lvl],i)=>{const type=variant.army?.[i]||baseType;const u=makeUnit(type,lvl);u.x=type==='W'?front:front-70-(i%2)*42;u.y=fieldY(mid+((i%3)-1)*spread,25,WORLD_H-25);if(i===1&&type==='W')u.y=fieldY(mid+spread,25,WORLD_H-25);u.cd=0;const free=findFree(u,u.x,u.y);if(free)Object.assign(u,free);else throw Error('invalid army layout');S.units.push(u);});
   let infusionCost=0;if(variant.infusions){for(const [type,id] of [['W','bone'],['M','fury'],['A','fury']]){const u=S.units.find(a=>a.type===type&&!a.infusion);if(!u||!infusionCompatible(u,id)||S.gold<infusionPrice(id))continue;const cost=infusionPrice(id);u.infusion=id;S.gold-=cost;infusionCost+=cost;}}
   const hand=variant.cards||[];S.deck=hand.slice();S.hand=hand.map((id,di)=>({id,di,used:false,fresh:true}));
   const originalUnits=S.units.slice(),initialHP=originalUnits.reduce((n,u)=>n+u.maxHp,0);
   Math.random=rng(seed^0x76543210);S.nextQueue=balQueue(rollWave(S.wave,biomeId(S),campaignDifficulty(S),0),S);const roster=S.nextQueue.map(e=>({kind:e.kind,hp:e.hp,dmg:e.dmg,sp:e.sp,boss:!!e.boss}));const queueSize=roster.length;
   Math.random=rng(seed^0x13579bdf);startFight();if(S.phase!=='fight'||!labPlan||!dualEnabled(S)||!resonanceEnabled(S))throw Error('H3 battle not ready');
   const m=magicData();if(m.infinite||m.noCooldown)throw Error('unlimited resources');const width=worldW();
   const randomSpawn=rng(seed^0x12345678),randomSkill=rng(seed^0x22334455);let nextSpawn=0,real=0,nextAction=0,pending=null;
   meter={totalDamage:0,spellDamage:0,fusionDamage:0,absorbed:0,harvest:0,wallContacts:0,controlSeconds:0,slowEquivalent:0,pullSeconds:0,grossMP:0,casts:0,direct:0,reactive:0,rituals:0,failed:0,baseDamageCasts:0,cardUses:0,cardSouls:0,cardDamage:0,synergySeconds:0,boneguardSeconds:0,choirSeconds:0,ashSeconds:0,graveSeconds:0,infusionCost};
   const recipes=CataclysmRules.combos.filter(c=>slots.includes(c.mark)&&slots.includes(c.attack));
   const style=id=>policy==='ritual'||policy==='mixed'&&recipes.some(c=>c.mark===id)?'ritual':'quick';
   function aimSpell(id,preferCombo=false){
    const enemies=S.enemies.filter(e=>e.hp>0),allies=S.units.filter(u=>u.hp>0&&!u.down);if(!enemies.length)return null;
    const points=id==='barrier'?allies:id==='lightning'?enemies:enemies.flatMap(e=>[{x:e.x,y:e.y},{x:e.x-15,y:e.y}]);let best=null;
    for(const p of points){const plan=magicPlan(id,p,true);if(!plan?.target)continue;const react=magicPotentialReaction(id,plan),hits=plan.hits||[],near=hits.filter(e=>e.x<WALL_X+150).length;
      let score=hits.length+near*.5+(react&&preferCombo?25:0);
      if(id==='barrier'){if(!plan.shields.length)continue;const danger=enemies.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<130).length;if(!danger&&!react)continue;score=danger+plan.shields.length+(1-p.hp/p.maxHp)*2+(react&&preferCombo?25:0);}
      if(id==='harvest')score+=hits.filter(e=>e.hp<e.maxHp*.55).length;
      if(!best||score>best.score)best={point:{x:p.x,y:p.y},score,react,hits:hits.length,plan};
    }return best;
   }
   function choose(){
    if(policy==='none'||!S.enemies.some(e=>e.hp>0))return null;
    const candidates=slots.flatMap(id=>{const mode=style(id);if(!magicAvailable(id,mode))return [];const a=aimSpell(id,policy!=='quick');return a&&a.score>0?[{id,mode,...a}]:[];});
    const open=S.resonance.procs<CataclysmRules.max&&S.fightT>=S.resonance.lockUntil;
    if(['direct','adaptive'].includes(policy)&&open){const f=recipes.filter(c=>!fusionReason(c)).flatMap(c=>{const d=CataclysmRules.defs[c.id];return S.enemies.filter(e=>e.hp>0).map(e=>{let p={x:e.x,y:e.y};if(c.id==='citadel')p.x=Math.max(WALL_X+45,e.x-35);const plan=fusionPlan(c,p);const hits=c.id==='citadel'?S.enemies.filter(o=>o.hp>0&&o.x>=plan.target.x&&o.x-plan.target.x<160&&Math.abs(o.y-plan.target.y)<d.halfHeight+o.r).length:plan.hits.length;return {fusion:c,mode:'quick',point:p,score:hits*2+(c.id==='frozen'?1:0)};});}).sort((a,b)=>b.score-a.score);if(policy==='direct'&&f[0]?.score>0)return f[0];if(policy==='adaptive'){const ranked=f.map(a=>{const p=fusionPlan(a.fusion,a.point),d=p.d,cost=ArcaneFusion.cost(a.fusion,SPELL_DATA)-(d.mana||0),hits=p.hits,raw=CataclysmRules.damage(a.fusion.id,hits,labPlan.normalVitality,labPlan.soldierHP).reduce((n,v)=>n+v,0),threat=hits.filter(e=>e.x<WALL_X+180).length;let utility=raw/Math.max(1,labPlan.soldierHP)*3+threat*.45;if(a.fusion.id==='citadel')utility=a.score*.65;if(a.fusion.id==='frozen')utility+=hits.length*.55;if(d.pull)utility+=hits.filter(e=>!e.boss).length*.35;return {...a,value:utility/Math.sqrt(cost/20)};}).sort((a,b)=>b.value-a.value);const single=candidates.map(a=>{const d=masterySpell(a.id),hits=a.plan.hits||[],hp=labPlan.soldierHP||100;let utility=a.react?2:0;if(a.id==='fire')utility+=hits.reduce((n,e)=>n+Math.min(e.hp,masteryFireDamage(d,S.wave)),0)/hp*3;else if(a.id==='lightning')utility+=hits.reduce((n,e,i)=>n+Math.min(e.hp,masteryLightningDamage(d,S.wave)[i]||0),0)/hp*3;else if(a.id==='barrier')utility+=a.score*.5;else if(a.id==='harvest')utility+=hits.filter(e=>e.hp<e.maxHp*.55).length*.9;else utility+=hits.filter(e=>!spellEnemyRooted(e)).length*.65;return {...a,value:utility/Math.sqrt(SPELL_DATA[a.id].mana/20)};}).sort((a,b)=>b.value-a.value);if(ranked[0]&&ranked[0].value>0&&ranked[0].value>=(single[0]?.value||0)*1.15)return ranked[0];if(single[0])return single[0];}}
    if(['reactive','mixed','ritual'].includes(policy)&&open){const follow=candidates.filter(x=>x.react).sort((a,b)=>b.score-a.score);if(follow.length)return follow[0];const prep=candidates.filter(x=>recipes.some(c=>c.mark===x.id&&m.cooldowns[c.attack]<=8&&(style(c.attack)==='ritual'||m.mana-(x.mode==='quick'?SPELL_DATA[x.id].mana:0)>=SPELL_DATA[c.attack].mana))).sort((a,b)=>b.score-a.score);if(prep.length)return prep[0];}
    if(policy==='direct'&&open){const unused=candidates.filter(x=>!recipes.some(c=>c.mark===x.id||c.attack===x.id));return unused.sort((a,b)=>b.score-a.score)[0]||null;}
    return candidates.sort((a,b)=>b.score-a.score)[0]||null;
   }
   function chooseCard(){if(!variant.cards||!S.enemies.some(e=>e.hp>0))return null;const es=S.enemies.filter(e=>e.hp>0),us=S.units.filter(u=>!u.temp),alive=us.filter(u=>!u.down&&u.hp>0);for(let i=0;i<S.hand.length;i++){const h=S.hand[i];if(h.used)continue;const id=h.id,C=CARDS[id];if(id==='festin'&&us.some(u=>u.down||u.hp<u.maxHp*.4)||id==='ofrenda'&&S.wallHp<=S.wallMax-2||id==='niebla'&&es.length>=3&&es.some(e=>e.x<WALL_X+200)||id==='rugido'&&alive.some(u=>es.some(e=>dist(u,e)<stats(u.type,u.lvl,u).range+e.r))&&es.length>=3||id==='cosecha'&&es.length>=5)return {card:i,mode:'card',point:null};if(C.aim){const targets=es.map(p=>({p,n:es.filter(e=>dist(e,p)<=C.aim+e.r).length})).sort((a,b)=>b.n-a.n);if(targets[0]?.n>=3)return {card:i,mode:'card',point:{x:targets[0].p.x,y:targets[0].p.y}};}}return null;}
   function cast(a){
    if(a.mode==='card'){const before=S.gold,prev=source;source='card';try{useCard(a.card);if(CARDS[S.hand[a.card].id].aim&&S.aim===a.card)castAim(a.point);if(S.hand[a.card].used){meter.cardUses++;meter.cardSouls+=S.gold-before;return true;}return false;}finally{source=prev;}}
    const before=S.resonance.procs,now=performance.now();magicSync();magicReadyAt=0;
    let p=a.point;if(!a.fusion){const fresh=aimSpell(a.id,policy!=='quick');if(!fresh)return false;p=fresh.point;if(!magicAvailable(a.id,a.mode))return false;}
    else if(fusionReason(a.fusion))return false;
    magicMode='aim';magicCastStyle=a.mode;magicRune=a.fusion?a.fusion.mark:a.id;magicFusion=a.fusion||null;magicDeadline=now+4000;
    const ok=magicConfirm(p,now,true);if(!ok){magicCancel('lab cancel',true);return false;}
    meter.casts++;meter.grossMP+=a.fusion?ArcaneFusion.cost(a.fusion,SPELL_DATA):a.mode==='quick'?SPELL_DATA[a.id].mana:0;if(a.fusion)meter.direct++;else{meter.reactive+=S.resonance.procs-before;if(['fire','lightning'].includes(a.id))meter.baseDamageCasts++;}
    return true;
   }
   while(S.phase==='fight'&&S.fightT<120&&real<240){
    // Matched roster and spawn lanes, independent of VFX and combat RNG.
    if(S.queue.length&&S.fightT+1e-6>=nextSpawn){const q=S.queue.shift(),b=walkableBand(biomeId(S),30,WORLD_H-28);S.enemies.push({...q,maxHp:q.hp,x:invasionX(width),y:b[0]+randomSpawn()*(b[1]-b[0]),cd:0,flash:0,root:0,ph:0});nextSpawn=S.fightT+(q.kind==='jin'?.45:.7);}
    S.spawnT=999999;
    if(pending&&real+1e-6>=pending.until){const a=pending.a;pending=null;let success=true;if(a.mode==='ritual'){meter.rituals++;success=randomSkill()<.9;if(!success)meter.failed++;}if(success)cast(a);nextAction=real+(a.mode==='ritual'?3:.5);}
    if(!pending&&real+1e-6>=nextAction){const a=chooseCard()||choose();if(a)pending={a,until:real+(a.mode==='ritual'?2.4:a.fusion?.65:.35)};}
    const dt=pending?.a.mode==='ritual'?.015:pending?.a.mode==='card'&&pending.a.point?.x!=null?.01:.05;
    for(const u of S.units){for(const rule of synergyActive(u)){meter.synergySeconds+=dt;if(rule.id==='boneguard')meter.boneguardSeconds+=dt;if(rule.id==='spectralchoir')meter.choirSeconds+=dt;if(rule.id==='ashritual')meter.ashSeconds+=dt;if(rule.id==='graveescort')meter.graveSeconds+=dt;}}
    for(const e of S.enemies){if(e.hp<=0)continue;const root=spellEnemyRooted(e)||!!cataclysmWall(e),factor=root?0:spellEnemySpeedFactor(e);if(factor<.999){meter.controlSeconds+=dt;meter.slowEquivalent+=(1-factor)*dt;}if(cataclysmZones().some(z=>CataclysmRules.defs[z.id].pull&&!e.boss&&CataclysmRules.targets(z.id,z,[e]).length))meter.pullSeconds+=dt;}
    update(dt);real+=.05;S.fx=[];S.floats=[];S.parts=[];
   }
   if(!Number.isFinite(meter.totalDamage)||!Number.isFinite(S.wallHp)||!Number.isFinite(S.gold)||S.resonance.procs>4||m.mana<-.0001||m.mana>100.0001)throw Error('combat invariant');
   return {variant:variant.id,scenario:scenario.id,slots:slots.join('+'),policy,seed,roster:JSON.stringify(roster),width,queueSize,outcome:S.phase==='lab-win'?'win':S.phase==='over'?'loss':'timeout',simSeconds:S.fightT,realSeconds:real,altar:Math.max(0,S.wallHp),altarMax:S.wallMax,kills:S.kills,souls:S.gold-18,soulsEarned:S.gold-18+infusionCost,altarFraction:Math.max(0,S.wallHp)/S.wallMax,survivors:originalUnits.filter(u=>u.hp>0&&!u.down).length,armySize:originalUnits.length,armyHP:originalUnits.reduce((n,u)=>n+Math.max(0,u.hp),0)/initialHP,manaEnd:m.mana,procs:S.resonance.procs,refund:S.resonance.manaRefunded||0,...meter};
  }finally{meter=null;Math.random=oldRandom;}
 };
});
const rows=[];for(const scenario of scenarios)for(const seed of seeds){for(const variant of variants){const pairs=variant.id==='base'?[[builds[0],'none'],...builds.flatMap(b=>policies.map(p=>[b,p]))]:[[builds[0],'none'],...focus.flatMap(b=>['adaptive','mixed'].map(p=>[b,p]))];for(const [slots,policy] of pairs){const row=await page.evaluate(x=>runCombatLab(x),{scenario,seed,slots,policy,variant});rows.push(row);if(rows.length%40===0)console.log('PROGRESS '+rows.length);}}}
const expected=scenarios.length*seeds.length*(1+builds.length*policies.length+(variants.length-1)*(1+focus.length*2));assert.equal(rows.length,expected);
for(const scenario of scenarios)for(const seed of seeds){const group=rows.filter(x=>x.scenario===scenario.id&&x.seed===seed);assert.equal(new Set(group.map(x=>x.roster)).size,1,'identical roster');assert.equal(new Set(group.map(x=>x.width)).size,1,'identical field');}
assert.equal(errors.length,0,errors.join('\n'));
const compact=rows.map(({roster,...r})=>r);const metrics=['simSeconds','realSeconds','altar','altarFraction','kills','souls','soulsEarned','survivors','armyHP','manaEnd','procs','grossMP','refund','totalDamage','spellDamage','fusionDamage','absorbed','harvest','controlSeconds','slowEquivalent','pullSeconds','casts','direct','reactive','rituals','failed','cardUses','cardSouls','cardDamage','synergySeconds','boneguardSeconds','choirSeconds','ashSeconds','graveSeconds','infusionCost'];function aggregate(group){return {n:group.length,wins:group.filter(x=>x.outcome==='win').length,losses:group.filter(x=>x.outcome==='loss').length,timeouts:group.filter(x=>x.outcome==='timeout').length,...Object.fromEntries(metrics.map(k=>[k,+(group.reduce((n,x)=>n+x[k],0)/group.length).toFixed(3)]))};}
const baseline=rows.filter(r=>r.variant==='base'),isFocus=r=>focus.some(b=>b.join('+')===r.slots);
const byPolicy=Object.fromEntries(['none',...policies].map(p=>[p,aggregate(baseline.filter(x=>x.policy===p))]));const byBuild=builds.map(b=>({slots:b.join('+'),...Object.fromEntries(policies.map(p=>[p,aggregate(baseline.filter(x=>x.slots===b.join('+')&&x.policy===p))]))}));
const byVariant=variants.map(v=>({id:v.id,...Object.fromEntries(['none','adaptive','mixed'].map(p=>[p,aggregate(rows.filter(x=>x.variant===v.id&&x.policy===p&&(p==='none'||isFocus(x))))]))}));const bySpecialization=variants.map(v=>({id:v.id,builds:focus.map(b=>({slots:b.join('+'),...Object.fromEntries(['adaptive','mixed'].map(p=>[p,aggregate(rows.filter(x=>x.variant===v.id&&x.policy===p&&x.slots===b.join('+')))]))}))}));const result={source:'583c115e75d6d55278c5ceb067dfcb0067aabfe8',config:{scenarios,seeds,policies,variants,focus,tier:2,initialSouls:18,dt:.05,ritualDraw:2,ritualAim:.4,recognition:.9},runs:rows.length,byPolicy,byBuild,byVariant,bySpecialization,rows:compact};fs.writeFileSync(dir+'/results.json',JSON.stringify(result,null,2));
const brief=a=>({n:a.n,w:a.wins,altar:a.altar,hp:a.armyHP,magic:a.spellDamage+a.fusionDamage,control:a.slowEquivalent,souls:a.souls,harvest:a.harvest,cardSouls:a.cardSouls,cardUses:a.cardUses,cost:a.infusionCost,procs:a.procs,direct:a.direct,absorbed:a.absorbed,synergy:a.synergySeconds,bone:a.boneguardSeconds,choir:a.choirSeconds,ash:a.ashSeconds,grave:a.graveSeconds,real:a.realSeconds});
console.log('LAB_POLICY '+JSON.stringify(Object.fromEntries(Object.entries(byPolicy).map(([p,a])=>[p,brief(a)]))));console.log('LAB_BUILDS '+JSON.stringify(byBuild.map(b=>({slots:b.slots,...Object.fromEntries(policies.map(p=>[p,brief(b[p])]))}))));console.log('LAB_VARIANTS '+JSON.stringify(byVariant.map(v=>({id:v.id,...Object.fromEntries(['none','adaptive','mixed'].map(p=>[p,brief(v[p])]))}))));console.log('LAB_SPECIALIZATIONS '+JSON.stringify(bySpecialization.map(v=>({id:v.id,builds:v.builds.map(b=>({slots:b.slots,adaptive:{w:b.adaptive.wins,a:b.adaptive.altar,h:b.adaptive.armyHP},mixed:{w:b.mixed.wins,a:b.mixed.altar,h:b.mixed.armyHP}}))}))));console.log('LAB_COMPLETE '+rows.length);
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
