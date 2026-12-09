'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game2a-browser-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
const out=await page.evaluate(()=>{
 const result=[];const check=(v,name)=>{if(!v)throw Error(name);result.push(name)};
 check(typeof CombatMomentum==='object'&&typeof BAL6==='object'&&typeof AUDIO4==='object'&&typeof WINTER_REGENT==='object','runtime/audio/visual');
 // Park a real campaign before using the lab, and preserve the same object after exiting.
 closeFront();sessionRunId=uid();runName='Momentum test';newGame(false,'warlord',null,5,'valley','normal');startRun(0);
 check(S.momentumVersion===1&&BAL6.plan(S).id==='H3'&&momentumEnabled(S),'new H3 campaign enabled');
 const saved=snapshot();check(CampaignSave.decode(saved).state.momentumVersion===1,'new flag persisted');
 const legacy=JSON.parse(JSON.stringify(saved));delete legacy.state.momentumVersion;check(!momentumEnabled(CampaignSave.decode(legacy).state),'existing H3 save disabled');
 const p=S;showHome();check(momentumLabOpen(),'lab opens');HeavyBlade.settings().enabled=false;check(S.sandbox&&S.momentumLab&&S.phase==='prep'&&S.hero.classId==='warlord','real sandbox arena');
 check(BAL6.plan(S).id==='H3'&&!S.sandboxGod&&!S.martialLab.infinite&&!S.martialLab.noCooldown,'same H3 real resources');
 check(momentumLabAction('toggle')&&!momentumEnabled(S)&&BAL6.plan(S).id==='H3','A/B off');check(momentumLabAction('toggle')&&momentumEnabled(S),'A/B on');
 check(momentumLabAction('boss')&&S.nextQueue.some(e=>e.boss),'boss scenario');check(momentumLabAction('wave')&&S.wave===3&&S.nextQueue.length>1,'group scenario');
 startFight();check(S.phase==='fight'&&labPlan.id==='H3','lab fight H3');
 update(.017);check(S.enemies.length>0,'real enemy spawned');
 let e=S.enemies[0],h=S.hero;h.status='descending';h.descentTarget={x:Math.max(WALL_X+70,worldW()*.55),y:WORLD_H/2};heroLand();
 e.x=h.x+25;e.y=h.y;e.hp=e.maxHp=10000;e.armor=0;
 h.martial.momentum=CombatMomentum.fresh();h.martial.rage=20;h.martial.direction={x:1,y:0};
 for(let i=0;i<3;i++){S.fightT=1+i*.8;h.cd=0;heroAdvance(.017);heroAdvance(.08);}
 check(h.martial.momentum.points===3,'three real automatic hits');check(h.martial.rage>=38,'native rage retained');
 const before=h.martial.rage,cost=talentSkill('cleave',h).cost,life=e.hp;check(martialCast('cleave'),'real cleave cast');check(e.hp<life,'actual skill damages enemy');check(h.martial.momentum.rewards===1&&h.martial.momentum.points===0,'one reward consumed');check(Math.abs(h.martial.rage-Math.min(100,before-cost+8))<1e-6,'8 rage refund');
 check(!martialCast('cleave'),'cooldown unchanged');
 const token={},old=h.martial.momentum.rewards;h.martial.momentum={...CombatMomentum.fresh(),points:3,expires:20};S.fightT=10;labBatch('storm',[{e,d:10,c:'steel',o:{pierce:true,kb:0}}],token);check(token.momentumResolved&&h.martial.momentum.rewards===1,'storm first effective hit');h.martial.momentum={...CombatMomentum.fresh(),points:3,expires:20};labBatch('storm',[{e,d:10,c:'steel',o:{pierce:true,kb:0}}],token);check(h.martial.momentum.rewards===0,'storm cannot repeat refund');
 h.martial.momentum=CombatMomentum.fresh();h.martial.charge={left:.22,dx:1,dy:0};martialAdvance(h,.22);check(h.martial.momentum.dashUntil>S.fightT,'completed dash primes next attack');
 h.martial.momentum={...CombatMomentum.fresh(),points:2,expires:S.fightT+4};heroRender();check(!document.getElementById('momentumHud').hidden&&document.querySelector('#momentumHud meter').value===2,'HUD reflects actual points');
 sandboxResetBattle();check(labPlan===null&&S.phase==='prep'&&S.hero.martial.momentum.points===0,'reset clears combo');sandboxExit();check(S===p&&S.momentumVersion===1,'parked campaign retained');closeFront();
 // Verify a real campaign snapshot restores normalized momentum state.
 S.spinsLeft=0;startFight();update(.017);h=S.hero;h.status='descending';h.descentTarget={x:Math.max(WALL_X+70,worldW()*.55),y:WORLD_H/2};heroLand();h.martial.momentum={...CombatMomentum.fresh(),points:2,expires:S.fightT+3,rewards:2,rageRefunded:16};const v=snapshot();restore(v);check(S.hero.martial.momentum.points===2&&S.hero.martial.momentum.rewards===2&&S.hero.martial.momentum.rageRefunded===16,'actual restore of momentum');check(labPlan.id==='H3','H3 restored');
 return result;
});checks.push(...out);await page.screenshot({path:dir+'/campaign-momentum.png'});await page.setViewportSize({width:1024,height:768});await page.waitForTimeout(300);await page.screenshot({path:dir+'/compact-momentum.png'});assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks:checks.length,errors,details:checks}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
