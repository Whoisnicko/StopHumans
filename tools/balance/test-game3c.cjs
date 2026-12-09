'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game3c-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});




const report=await page.evaluate(()=>{
 const checks=[],assert=(v,m)=>{if(!v)throw Error(m);checks.push(m);};
 closeFront();sessionRunId=uid();runName='Snipe QA';newGame(false,'sorcerer',null,5,'valley','normal');startRun(0);S.phase='fight';S.fightT=1;
 const unit=(type,x,y,hp=100)=>Object.assign(makeUnit(type,1),{x,y,hx:x,hy:y,hp,maxHp:hp,cd:999});
 const foe=(x,y,kind='bal')=>({x,y,r:10,hp:100,maxHp:100,kind,dmg:3,sp:0,cd:999,armor:0,flash:0,lunge:0,kbv:0,root:0,range:150});
 const z=unit('W',200,110),k=unit('K',90,110),a=unit('A',120,110,16),b=unit('B',150,150,22),n=unit('N',180,190,24),d=unit('M',160,90,17),near=foe(200,150,'sol'),e=foe(340,110),e2=foe(350,120),e3=foe(355,130);
 S.units=[z,k,a,b,n,d];S.enemies=[near,e,e2,e3];S.shots=[];
 assert(snipeAdvance(e)&&snipeTarget(e)===a,'First shot locks deepest eligible guardian, ignoring Zombie and Skeleton');
 assert(snipeAdvance(e2)&&snipeTarget(e2)===a,'Second shooter may reserve same guardian');
 assert(snipeAdvance(e3)&&snipeTarget(e3)===b,'Third shooter cannot focus same target');
 assert(guardianDefenseTarget(d,near,240)===e,'Nearest threatening sniper prioritized within range');
 assert(guardianDefenseTarget(d,near,20)===near,'No extra range for defensive focus');
 assert(guardianDefenseTarget(z,near,22)===near,'Melee does not leave attack reach');
 S.fightT=2;assert(snipeAdvance(e)&&S.shots.length===0,'Windup delays projectile');
 e2.root=1;snipeSweep();assert(!e2.snipeTargetId&&e2.snipeNext===10,'Root interrupts and starts recharge');
 S.fightT=2.2;assert(snipeAdvance(e)&&S.shots.length===1&&S.shots[0].snipe,'Actual bolt queued after preparation');
 assert(snipeReservations(a)===1,'In-flight bolt reserves target');
 assert(!snipeAdvance(e),'Eight-second cooldown after launch');
 const shot=S.shots[0],hp=a.hp;landShot(shot);assert(Math.abs(hp-a.hp-8.5)<1e-6,'Normal damage pipeline applies Boneguard mitigation');
 shot.done=true;S.shots=[];assert(snipeThreat(e),'Protective focus persists briefly after fire');
 S.fightT=6;assert(!snipeThreat(e),'Focus expires');
 e3.hp=0;snipeSweep();assert(!e3.snipeTargetId,'Dead shooter cancels windup');
 S.units=[z,k];S.fightT=20;assert(!snipeAdvance(e),'No eligible target falls back to ordinary behavior');
 assert(!snipeShooter({...e,boss:true})&&!snipeShooter(foe(300,110,'ranger')),'Bosses and regional ranged specialists unchanged');
 S.units=[a,d];a.hp=16;d.hp=17;S.enemies=[e,near];e.hp=100;e.snipeNext=0;S.shots=[];S.queue=[];S.nextQueue=[];S.altarCd=999;
 update(.017);assert(!!e.snipeTargetId,'Real fight update begins Snipe');return checks;
});checks.push(...report);await page.screenshot({path:dir+'/snipe-windup.png'});assert.equal(errors.length,0,errors.join('\n'));
await page.goto('http://127.0.0.1:'+server.address().port+'/?snipe=off',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});assert.ok(await page.evaluate(()=>!snipeEnabled()&&tacticalSynergiesEnabled()));checks.push('Snipe toggle preserves Grave Escort');
assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks,errors}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
