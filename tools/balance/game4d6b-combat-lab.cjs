'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir=process.env.LAB_STRESS==='1'?'game4d6b-stress-evidence':'game4d6b-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
const stress=process.env.LAB_STRESS==='1';
const scenarios=stress?[{id:'valley-2-stress',region:'valley',wave:2,difficulty:'nightmare',army:[['W',1],['A',1],['M',1]]},{id:'forest-4-stress',region:'forest',wave:4,difficulty:'nightmare',army:[['W',2],['A',2],['M',1],['N',1]]},{id:'cathedral-5-stress',region:'cathedral',wave:5,difficulty:'nightmare',army:[['W',2],['A',2],['M',2],['B',1]]}]:[{id:'valley-2',region:'valley',wave:2,difficulty:'normal',army:[['W',2],['A',2],['M',1],['A',1]]},{id:'forest-4',region:'forest',wave:4,difficulty:'normal',army:[['W',3],['W',2],['A',2],['M',2],['N',1],['B',1]]},{id:'cathedral-5',region:'cathedral',wave:5,difficulty:'normal',army:[['W',3],['W',3],['A',3],['M',3],['N',2],['B',2]]}];
const policies=['quick','direct','reactive','mixed','ritual'],seeds=stress?[104729,209759,314159,419431]:[104729,209759],ids=['fire','lightning','frost','grasp','harvest','barrier'];const builds=[];for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)for(let c=b+1;c<6;c++)for(let d=c+1;d<6;d++)builds.push([ids[a],ids[b],ids[c],ids[d]]);
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{
const page=await browser.newPage({viewport:{width:1440,height:900}});const errors=[];page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.goto('http://127.0.0.1:'+server.address().port+'/?testMode=on',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
await page.evaluate(()=>{
 closeFront();sessionRunId=uid();runName='Combat lab';newGame(false,'sorcerer',null,5,'valley','normal');hideOv();closeFront();
 // The engine is executed synchronously in an isolated browser context. No profile writes or post-wave revival.
 const original={damage,spellExecute,cataclysmTrigger,spellDamageAlly,spellHarvestDeath,cataclysmWallContact,endWave,endRun,masteryTier,masteryCredit,persist,burst,sfx,magicRender};
 let meter=null,source='other';
 persist=()=>true;masteryCredit=()=>false;masteryTier=()=>2;burst=()=>{};sfx=()=>{};magicRender=()=>{};
 endWave=()=>{S.phase='lab-win';};endRun=()=>{};
 damage=function(e,d,o){const before=Math.max(0,e.hp),v=original.damage(e,d,o);if(meter){const hit=Math.max(0,before-Math.max(0,e.hp));meter.totalDamage+=hit;if(source==='fusion')meter.fusionDamage+=hit;else if(source==='spell'||o?.directAbility)meter.spellDamage+=hit;}return v;};
 spellExecute=function(id,target){const prev=source;source='spell';try{return original.spellExecute(id,target);}finally{source=prev;}};
 cataclysmTrigger=function(...args){const prev=source;source='fusion';try{return original.cataclysmTrigger(...args);}finally{source=prev;}};
 spellDamageAlly=function(u,n){const before=u.arcaneShieldTime>0?u.arcaneShield||0:0;const v=original.spellDamageAlly(u,n);if(meter)meter.absorbed+=Math.max(0,before-(u.arcaneShield||0));return v;};
 spellHarvestDeath=function(e){const v=original.spellHarvestDeath(e);if(meter)meter.harvest+=v;return v;};
 cataclysmWallContact=function(e){const v=original.cataclysmWallContact(e);if(meter&&v)meter.wallContacts++;return v;};
 const rng=seed=>{let x=seed>>>0;return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296;};};
 window.runCombatLab=({scenario,slots,policy,seed})=>{
  const oldRandom=Math.random;Math.random=rng(seed);meter=null;
  try{
   closeFront();sessionRunId='lab-'+seed;newGame(false,'sorcerer',null,5,scenario.region,scenario.difficulty);hideOv();closeFront();
   S.progression=progressionNeutral();S.hero=heroNew('sorcerer',null,1,S.progression);S.wave=scenario.wave;S.spellLoadout=slots.slice();S.phase='prep';S.spinsLeft=0;S.gold=0;S.relic=null;S.invasionVersion=0;
   genTerrain();S.units=[];const band=walkableBand(biomeId(S),35,WORLD_H-35),mid=(band[0]+band[1])/2,spread=Math.min(70,(band[1]-band[0])/3),front=Math.min(zoneMax()-25,WALL_X+190);
   scenario.army.forEach(([type,lvl],i)=>{const u=makeUnit(type,lvl);u.x=type==='W'?front:front-70-(i%2)*42;u.y=fieldY(mid+((i%3)-1)*spread,25,WORLD_H-25);if(i===1&&type==='W')u.y=fieldY(mid+spread,25,WORLD_H-25);u.cd=0;S.units.push(u);});
   const originalUnits=S.units.slice(),initialHP=originalUnits.reduce((n,u)=>n+u.maxHp,0);
   S.nextQueue=balQueue(rollWave(S.wave,biomeId(S),campaignDifficulty(S),0),S);const roster=S.nextQueue.map(e=>({kind:e.kind,hp:e.hp,dmg:e.dmg,sp:e.sp,boss:!!e.boss}));const queueSize=roster.length;
   startFight();if(S.phase!=='fight'||!labPlan||!dualEnabled(S)||!resonanceEnabled(S))throw Error('H3 battle not ready');
   const m=magicData();if(m.infinite||m.noCooldown)throw Error('unlimited resources');const width=worldW();
   const randomSpawn=rng(seed^0x12345678),randomSkill=rng(seed^0x22334455);let nextSpawn=0,real=0,nextAction=0,pending=null;
   meter={totalDamage:0,spellDamage:0,fusionDamage:0,absorbed:0,harvest:0,wallContacts:0,controlSeconds:0,slowEquivalent:0,pullSeconds:0,grossMP:0,casts:0,direct:0,reactive:0,rituals:0,failed:0,baseDamageCasts:0};
   const recipes=CataclysmRules.combos.filter(c=>slots.includes(c.mark)&&slots.includes(c.attack));
   const style=id=>policy==='ritual'||policy==='mixed'&&recipes.some(c=>c.mark===id)?'ritual':'quick';
   function aimSpell(id,preferCombo=false){
    const enemies=S.enemies.filter(e=>e.hp>0),allies=S.units.filter(u=>u.hp>0&&!u.down);if(!enemies.length)return null;
    const points=id==='barrier'?allies:id==='lightning'?enemies:enemies.flatMap(e=>[{x:e.x,y:e.y},{x:e.x-15,y:e.y}]);let best=null;
    for(const p of points){const plan=magicPlan(id,p,true);if(!plan?.target)continue;const react=magicPotentialReaction(id,plan),hits=plan.hits||[],near=hits.filter(e=>e.x<WALL_X+150).length;
      let score=hits.length+near*.5+(react&&preferCombo?25:0);
      if(id==='barrier'){if(!plan.shields.length)continue;const danger=enemies.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<130).length;if(!danger&&!react)continue;score=danger+plan.shields.length+(1-p.hp/p.maxHp)*2+(react&&preferCombo?25:0);}
      if(id==='harvest')score+=hits.filter(e=>e.hp<e.maxHp*.55).length;
      if(!best||score>best.score)best={point:{x:p.x,y:p.y},score,react,hits:hits.length};
    }return best;
   }
   function choose(){
    if(policy==='none'||!S.enemies.some(e=>e.hp>0))return null;
    const candidates=slots.flatMap(id=>{const mode=style(id);if(!magicAvailable(id,mode))return [];const a=aimSpell(id,policy!=='quick');return a&&a.score>0?[{id,mode,...a}]:[];});
    const open=S.resonance.procs<CataclysmRules.max&&S.fightT>=S.resonance.lockUntil;
    if(policy==='direct'&&open){const f=recipes.filter(c=>!fusionReason(c)).flatMap(c=>{const d=CataclysmRules.defs[c.id];return S.enemies.filter(e=>e.hp>0).map(e=>{let p={x:e.x,y:e.y};if(c.id==='citadel')p.x=Math.max(WALL_X+45,e.x-35);const plan=fusionPlan(c,p);const hits=c.id==='citadel'?S.enemies.filter(o=>o.hp>0&&o.x>=plan.target.x&&o.x-plan.target.x<160&&Math.abs(o.y-plan.target.y)<d.halfHeight+o.r).length:plan.hits.length;return {fusion:c,mode:'quick',point:p,score:hits*2+(c.id==='frozen'?1:0)};});}).sort((a,b)=>b.score-a.score);if(f[0]?.score>0)return f[0];}
    if(['reactive','mixed','ritual'].includes(policy)&&open){const follow=candidates.filter(x=>x.react).sort((a,b)=>b.score-a.score);if(follow.length)return follow[0];const prep=candidates.filter(x=>recipes.some(c=>c.mark===x.id&&m.cooldowns[c.attack]<=8&&(style(c.attack)==='ritual'||m.mana-(x.mode==='quick'?SPELL_DATA[x.id].mana:0)>=SPELL_DATA[c.attack].mana))).sort((a,b)=>b.score-a.score);if(prep.length)return prep[0];}
    if(policy==='direct'&&open){const unused=candidates.filter(x=>!recipes.some(c=>c.mark===x.id||c.attack===x.id));return unused.sort((a,b)=>b.score-a.score)[0]||null;}
    return candidates.sort((a,b)=>b.score-a.score)[0]||null;
   }
   function cast(a){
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
    if(!pending&&real+1e-6>=nextAction){const a=choose();if(a)pending={a,until:real+(a.mode==='ritual'?2.4:a.fusion?.65:.35)};}
    const dt=pending?.a.mode==='ritual'?.015:.05;
    for(const e of S.enemies){if(e.hp<=0)continue;const root=spellEnemyRooted(e)||!!cataclysmWall(e),factor=root?0:spellEnemySpeedFactor(e);if(factor<.999){meter.controlSeconds+=dt;meter.slowEquivalent+=(1-factor)*dt;}if(cataclysmZones().some(z=>CataclysmRules.defs[z.id].pull&&!e.boss&&CataclysmRules.targets(z.id,z,[e]).length))meter.pullSeconds+=dt;}
    update(dt);real+=.05;S.fx=[];S.floats=[];S.parts=[];
   }
   if(!Number.isFinite(meter.totalDamage)||!Number.isFinite(S.wallHp)||!Number.isFinite(S.gold)||S.resonance.procs>4||m.mana<-.0001||m.mana>100.0001)throw Error('combat invariant');
   return {scenario:scenario.id,slots:slots.join('+'),policy,seed,roster:JSON.stringify(roster),width,queueSize,outcome:S.phase==='lab-win'?'win':S.phase==='over'?'loss':'timeout',simSeconds:S.fightT,realSeconds:real,altar:Math.max(0,S.wallHp),altarMax:S.wallMax,kills:S.kills,souls:S.gold,survivors:originalUnits.filter(u=>u.hp>0&&!u.down).length,armySize:originalUnits.length,armyHP:originalUnits.reduce((n,u)=>n+Math.max(0,u.hp),0)/initialHP,manaEnd:m.mana,procs:S.resonance.procs,refund:S.resonance.manaRefunded||0,...meter};
  }finally{meter=null;Math.random=oldRandom;}
 };
});
const rows=[];for(const scenario of scenarios){for(const seed of seeds){for(const [slots,policy] of [[builds[0],'none'],...builds.flatMap(b=>policies.map(p=>[b,p]))]){const row=await page.evaluate(x=>runCombatLab(x),{scenario,seed,slots,policy});rows.push(row);if(rows.length%25===0)console.log('PROGRESS '+rows.length);}}
console.log('SCENARIO_DONE '+scenario.id);}
const expected=scenarios.length*seeds.length*(builds.length*policies.length+1);assert.equal(rows.length,expected);
for(const scenario of scenarios)for(const seed of seeds){const group=rows.filter(x=>x.scenario===scenario.id&&x.seed===seed);assert.equal(new Set(group.map(x=>x.roster)).size,1,'identical roster');assert.equal(new Set(group.map(x=>x.width)).size,1,'identical field');}
assert.equal(errors.length,0,errors.join('\n'));
const compact=rows.map(({roster,...r})=>r);const metrics=['simSeconds','realSeconds','altar','kills','souls','survivors','armyHP','manaEnd','procs','grossMP','refund','totalDamage','spellDamage','fusionDamage','absorbed','harvest','controlSeconds','slowEquivalent','pullSeconds','casts','direct','reactive','rituals','failed'];function aggregate(group){return {n:group.length,wins:group.filter(x=>x.outcome==='win').length,losses:group.filter(x=>x.outcome==='loss').length,timeouts:group.filter(x=>x.outcome==='timeout').length,...Object.fromEntries(metrics.map(k=>[k,+(group.reduce((n,x)=>n+x[k],0)/group.length).toFixed(3)]))};}
const byPolicy=Object.fromEntries(['none',...policies].map(p=>[p,aggregate(rows.filter(x=>x.policy===p))]));const byBuild=builds.map(b=>({slots:b.join('+'),...Object.fromEntries(policies.map(p=>[p,aggregate(rows.filter(x=>x.slots===b.join('+')&&x.policy===p))]))}));const byScenario=scenarios.map(s=>({id:s.id,...Object.fromEntries(['none',...policies].map(p=>[p,aggregate(rows.filter(x=>x.scenario===s.id&&x.policy===p))]))}));const result={source:'583c115e75d6d55278c5ceb067dfcb0067aabfe8',config:{stress,scenarios,seeds,policies,tier:2,dt:.05,ritualDraw:2,ritualAim:.4,recognition:.9},runs:rows.length,byPolicy,byBuild,byScenario,rows:compact};fs.writeFileSync(dir+'/results.json',JSON.stringify(result,null,2));console.log('LAB_POLICY '+JSON.stringify(byPolicy));console.log('LAB_BUILDS '+JSON.stringify(byBuild.map(b=>({slots:b.slots,...Object.fromEntries(policies.map(p=>[p,{w:b[p].wins,a:b[p].altar,d:b[p].spellDamage+b[p].fusionDamage,c:b[p].slowEquivalent,h:b[p].harvest,s:b[p].survivors}]))}))));console.log('LAB_SCENARIOS '+JSON.stringify(byScenario));console.log('LAB_COMPLETE '+rows.length);
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
