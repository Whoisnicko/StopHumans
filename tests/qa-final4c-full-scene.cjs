/* QA.FINAL.4C: full browser scene, actual requestAnimationFrame, no accelerated update loop. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),{execFileSync}=require('node:child_process');
const root=process.cwd(),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.woff2':'font/woff2'};
const baseline=execFileSync('git',['show','d00fd7b645fd0ea73bcc9114339bf49875bd6388:engine/summoner-r8.js'],{encoding:'utf8',maxBuffer:4*1024*1024});
const server=http.createServer((req,res)=>{try{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);}catch(e){res.writeHead(404);res.end();}});
const report={targetFps:60,minimumFps:55,maxP95Ms:25,scenes:[],errors:[],missing:[]};
(async()=>{let browser;try{
fs.mkdirSync('qa-final4c-evidence',{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
browser=await chromium.launch({headless:true});
for(const variant of ['baseline','candidate']){
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,reducedMotion:'no-preference'});
 page.on('pageerror',e=>report.errors.push({variant,error:String(e.stack||e)}));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(origin))report.missing.push({variant,url:r.url()});});
 if(variant==='baseline')await page.route('**/engine/summoner-r8.js*',r=>r.fulfill({contentType:'text/javascript',body:baseline}));
 await page.addInitScript(()=>{let seed=471;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};});
 await page.goto(origin+(process.env.QA_CAMPAIGN_ENTRY||'/army1-lab.html')+'?testMode=on',{waitUntil:'load'});await page.waitForFunction(()=>!document.getElementById('artLoading'),{},{timeout:90000});
 const bosses=await page.evaluate(()=>sandboxBossOptions().filter(x=>x.id!=='classic'));assert.equal(bosses.length,5);
 for(const hero of ['warlord','sorcerer'])for(const boss of bosses){
  const setup=await page.evaluate(({hero,boss})=>{if(S?.sandbox)sandboxExit();sandboxEnter(hero);startRun(0);S.units=[];S.bench=[null,null,null];S.maxUnits=12;for(const type of ['W','A','M'])sandboxAddUnit(type,1);const e=sandboxEncounter(boss.region,boss.wave,boss.id);if(!e||!sandboxLoadEncounter(e,false))throw Error('Encounter setup');S.sandboxGod=false;S.speed=1;prefs.reduced=false;return {region:S.biomeId,phase:S.phase,effects:prefs.effects,guardians:S.units.length};},{hero,boss});
  assert.equal(setup.phase,'prep');assert.ok(setup.guardians>0);assert.notEqual(setup.effects,'off');
  if(hero==='sorcerer')await page.waitForFunction(()=>SUMMONER_R8.status().spriteReady&& !SUMMONER_R8.status().failed);
  const measure=()=>page.evaluate(()=>new Promise(resolve=>{const times=[];let start=null,prev=null,fightFrames=0,enemyFrames=0;function tick(t){if(start===null){start=prev=t;requestAnimationFrame(tick);return;}times.push(t-prev);prev=t;if(S.phase==='fight')fightFrames++;if(S.enemies.some(e=>e.hp>0))enemyFrames++;if(t-start<5000){requestAnimationFrame(tick);return;}const sorted=[...times].sort((a,b)=>a-b);resolve({fps:times.length*1000/(t-start),p50:sorted[Math.floor(sorted.length*.5)],p95:sorted[Math.floor(sorted.length*.95)],p99:sorted[Math.floor(sorted.length*.99)],frames:times.length,fightFrames,enemyFrames,elapsed:t-start});}requestAnimationFrame(tick);}));
  await page.waitForTimeout(500);const prep=await measure();
  await page.evaluate(()=>{startFight();if(heroClass(S).id==='warlord'&&heroDeploy())heroConfirmDescent(heroDefaultLanding());});
  await page.waitForFunction(()=>S.enemies.some(e=>e.boss),{},{timeout:15000});
  const fight=await measure();report.scenes.push({variant,hero,region:boss.region,setup,prep,fight});console.log('Full scene',JSON.stringify(report.scenes.at(-1)));
  await page.screenshot({path:'qa-final4c-evidence/'+variant+'-'+hero+'-'+boss.region+'.png'});
 }
 await page.close();
}
assert.equal(report.scenes.length,20);assert.deepEqual(report.errors,[]);assert.deepEqual(report.missing,[]);
const candidate=report.scenes.filter(r=>r.variant==='candidate');
assert.ok(candidate.every(r=>r.fight.fightFrames>=r.fight.frames*.8&&r.fight.enemyFrames>=r.fight.frames*.8),'Invalid fight sampling: battle not active');
assert.ok(candidate.every(r=>[r.prep,r.fight].every(x=>x.fps>=report.minimumFps&&x.p95<=report.maxP95Ms)),'Full-scene frame pacing below gate (55 FPS floor, 25 ms p95); 60 FPS target not certified.');
}catch(e){report.error=String(e.stack||e);console.error(e);process.exitCode=1;}finally{fs.writeFileSync('qa-final4c-evidence/full-scene-report.json',JSON.stringify(report,null,2));if(browser)await browser.close();server.close();}})();
