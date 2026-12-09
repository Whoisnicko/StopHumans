'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game2c-heavy-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
await page.evaluate(()=>{closeFront();sessionRunId=uid();runName='Heavy Blade test';newGame(false,'warlord',null,5,'valley','normal');startRun(0);if(HeavyBlade.active())throw Error('campaign leak');showHome();if(!momentumLabOpen())throw Error('lab');});
assert.ok(await page.locator('#heavyBladeTools').isVisible());checks.push('real tuner visible inside Momentum Lab');
assert.deepEqual(await page.evaluate(()=>HeavyBlade.status().settings),{hold:45,shake:2,push:8,flash:90,chain:true,enabled:true});checks.push('approved defaults');
await page.locator('[data-heavy="hold"]').focus();await page.keyboard.press('End');assert.equal(await page.evaluate(()=>HeavyBlade.settings().hold),100);await page.locator('[data-heavy="enabled"]').uncheck();assert.ok(await page.evaluate(()=>!HeavyBlade.active()));await page.locator('[data-heavy-reset]').click();assert.equal(await page.evaluate(()=>HeavyBlade.settings().hold),45);assert.ok(await page.evaluate(()=>HeavyBlade.active()));checks.push('live keyboard slider, comparison toggle and reset');
await page.screenshot({path:dir+'/tuner.png'});
const out=await page.evaluate(()=>{
const result=[],check=(x,n)=>{if(!x)throw Error(n);result.push(n)};
sbEl('sandboxPanel').open=false;startFight();update(.017);let h=S.hero;h.status='descending';h.descentTarget={x:Math.max(WALL_X+100,worldW()*.45),y:WORLD_H/2};heroLand();const e=S.enemies[0];e.hp=e.maxHp=10000;e.sp=0;e.armor=0;e.boss=false;h.martial.rage=20;h.martial.momentum=CombatMomentum.fresh();
const d=talentHeroStats(h),dt=[.072,.09,.12];
for(let i=0;i<3;i++){e.x=h.x+25;e.y=h.y;h.cd=0;S.fightT=1+i*.8;const x=e.x,hp=e.hp;heroAdvance(.017);check(WarlordPrecision.stage(h)===i+1&&e.hp===hp,'stage '+(i+1)+' winds up');heroAdvance(dt[i]-.01);check(e.hp===hp,'stage '+(i+1)+' no premature damage');heroAdvance(.01);check(e.hp<hp&&HeavyBlade.status().stage===i+1&&Math.abs(e.x-x-8)<.001,'stage '+(i+1)+' effective contact and exact light push');check(h.cd>0,'native cooldown retained');}
check(h.martial.rage>=38&&h.martial.momentum.points===3&&labPlan.id==='H3','native H3 rage and Momentum retained');
check(HeavyBlade.status().last.flash===90&&HeavyBlade.status().last.type==='light','approved flash and light impact');
S.fightT+=.8;e.x=h.x+25;e.y=h.y;e.armor=5;h.cd=0;heroAdvance(.017);heroAdvance(.13);check(HeavyBlade.status().last.type==='armor'&&HeavyBlade.status().last.pushed===0,'armor impact no push');
S.fightT+=.8;e.x=h.x+25;e.y=h.y;e.armor=0;e.boss=true;h.cd=0;heroAdvance(.017);heroAdvance(.13);check(HeavyBlade.status().last.type==='boss'&&HeavyBlade.status().last.pushed===0,'boss impact no push');
HeavyBlade.settings().chain=false;check(HeavyBlade.timing(h).stage===1&&HeavyBlade.timing(h).contact===.072,'chain toggle restores single cadence');HeavyBlade.settings().enabled=false;check(HeavyBlade.timing(h).hold===.045&&!HeavyBlade.active(),'A/B retains Precision Melee');sandboxExit();check(!HeavyBlade.active(),'campaign restored without experimental impacts');
return result;});checks.push(...out);
assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks:checks.length,errors,details:checks}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
