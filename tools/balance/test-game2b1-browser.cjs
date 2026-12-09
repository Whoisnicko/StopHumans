'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game2b1-browser-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
const out=await page.evaluate(()=>{
const result=[];const check=(v,n)=>{if(!v)throw Error(n);result.push(n)};
check(typeof ArcaneResonance==='object'&&typeof CombatMomentum==='object'&&typeof AUDIO4==='object'&&typeof WINTER_REGENT==='object','both heroes, audio, visual loaded');
closeFront();sessionRunId=uid();runName='Resonance test';newGame(false,'sorcerer',null,5,'valley','normal');startRun(0);
check(S.resonanceVersion===1&&resonanceEnabled(S)&&BAL6.plan(S).id==='H3','new H3 campaign resonance');
const saved=snapshot(),legacy=JSON.parse(JSON.stringify(saved));delete legacy.state.resonanceVersion;check(!resonanceEnabled(CampaignSave.decode(legacy).state),'existing H3 save unchanged');
const p=S;showHome();check(resonanceLabOpen(),'lab opens');check(S.sandbox&&S.resonanceLab&&S.hero.classId==='sorcerer','real sandbox');check(BAL6.plan(S).id==='H3'&&!magicData().infinite&&!magicData().noCooldown&&!S.sandboxGod,'H3 real costs');
check(resonanceLabAction('toggle')&&!resonanceEnabled(S),'comparison off');check(resonanceLabAction('toggle')&&resonanceEnabled(S),'comparison on');check(resonanceLabAction('boss')&&S.nextQueue.some(e=>e.boss),'boss preset');check(resonanceLabAction('wave')&&S.wave===3,'wave preset');
startFight();update(.017);check(labPlan.id==='H3'&&S.enemies.length>0,'real H3 combat');
const e=S.enemies[0];e.x=Math.max(WALL_X+80,worldW()*.55);e.y=WORLD_H/2;e.hp=e.maxHp=10000;e.armor=0;const target={x:e.x,y:e.y};let clock=performance.now()+100;
function cast(id,now){S.fightT=now;clock+=4000;check(magicQuickSelect(id,clock),'aim '+id);check(magicConfirm(target,clock+10),'cast '+id);}
cast('frost',1);check(e.arcaneFrostUntil>1,'frost applied');const hp=e.hp;cast('lightning',2);check(e.hp<hp&&e.arcaneFreezeUntil===2.8&&S.resonance.last==='frozen','frozen conduit actual damage and freeze');check(magicData().mana===50&&magicData().cooldowns.lightning===6,'native mana/cooldown');
magicData().mana=100;cast('grasp',8);const end=e.arcaneGraspUntil;cast('fire',9);check(e.arcaneAfterSlowUntil===end+1.5&&S.resonance.procs===2,'infernal prison');check(magicData().mana===55,'no control mana refund');
magicData().mana=100;magicData().cooldowns.lightning=0;cast('harvest',15);const gold=S.gold;cast('lightning',16);check(S.resonance.last==='soul'&&S.resonance.procs===3&&S.resonance.manaRefunded===6,'soul resonance');check(magicData().mana===51&&S.gold===gold,'6 mana no extra souls');
magicData().mana=100;magicData().cooldowns.lightning=0;cast('lightning',17);check(S.resonance.procs===3,'lock and mark prevents repeats');check(magicData().mana===80,'no repeated mana');
magicRender();check(!document.getElementById('resonanceHud').hidden&&document.getElementById('resonanceHud').textContent.includes('3/4'),'HUD actual state');
sandboxResetBattle();check(S.resonance.procs===0&&labPlan===null,'reset clears resonance');sandboxExit();check(S===p,'parked campaign retained');closeFront();
S.spinsLeft=0;startFight();update(.017);S.resonance={procs:2,lockUntil:S.fightT+4,manaRefunded:6,last:'soul'};S.enemies[0].resonanceUsed={harvest:S.fightT+3};const v=snapshot();restore(v);check(S.resonance.procs===2&&S.resonance.manaRefunded===6&&S.resonanceVersion===1&&labPlan.id==='H3','real campaign restore');check(S.enemies[0].resonanceUsed.harvest>S.fightT,'used mark restored');
return result;
});checks.push(...out);
const prep=await page.evaluate(()=>{
 showHome();if(!resonanceLabOpen())throw Error('real-time lab failed');startFight();update(.017);
 const e=S.enemies[0];e.x=Math.max(WALL_X+90,worldW()*.55);e.y=WORLD_H/2;e.hp=e.maxHp=10000;e.sp=0;e.armor=0;window.__resonanceTarget=e;
 if(!magicQuickSelect('grasp')||!magicConfirm({x:e.x,y:e.y}))throw Error('real grasp');
 const notice=document.getElementById('resonanceNotice');
 if(notice.hidden||!notice.textContent.includes('COMBO PREPARED')||!notice.textContent.includes('FIRE'))throw Error('setup banner');
 if(!(e.resonanceMarks.grasp>e.arcaneGraspUntil))throw Error('independent mark');
 if(magicQuickSelect('fire'))throw Error('recovery must remain');
 return ['real Grasp cast','setup banner visible','independent mark','recovery enforced'];
});checks.push(...prep);
await page.screenshot({path:dir+'/combo-prepared.png'});
await page.waitForFunction(()=>S.fightT>window.__resonanceTarget.arcaneGraspUntil&&performance.now()>=magicReadyAt,{},{timeout:20000});
const late=await page.evaluate(()=>{
 const e=window.__resonanceTarget;if(!(S.fightT>e.arcaneGraspUntil&&S.fightT<e.resonanceMarks.grasp))throw Error('expired root, live mark');
 const before=e.hp;if(!magicQuickSelect('fire')||!magicConfirm({x:e.x,y:e.y}))throw Error('real fire after recovery');
 const notice=document.getElementById('resonanceNotice'),rect=notice.getBoundingClientRect();
 if(S.resonance.last!=='prison'||e.hp>=before||e.arcaneAfterSlowUntil<=S.fightT)throw Error('late real reaction');
 if(notice.hidden||!notice.textContent.includes('INFERNAL PRISON')||rect.width<150||rect.height<35)throw Error('reaction banner not visible');
 if(resonanceMarks(e,S.fightT).grasp)throw Error('consumed mark');
 return ['root expired before follow-up','real recovery elapsed','Fire reacted after root expired','late slow applied','large reaction banner visible','used mark removed from hints'];
});checks.push(...late);
await page.screenshot({path:dir+'/reaction-real-timing.png'});await page.setViewportSize({width:1024,height:768});await page.waitForTimeout(300);await page.screenshot({path:dir+'/compact.png'});assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks:checks.length,errors,details:checks}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
