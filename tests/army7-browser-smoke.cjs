// ARMY.7 real Chromium smoke. Run via integration workflow; not a full playthrough.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=process.cwd(),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(root,'.'+name);if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);}catch(e){res.writeHead(404);res.end();}});
(async()=>{let browser;try{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port;browser=await chromium.launch({headless:true});const context=await browser.newContext({viewport:{width:1440,height:900}});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 async function ready(url){await page.goto(origin+url,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!document.getElementById('artLoading')&&typeof sandboxEnter==='function',{},{timeout:90000});}
 await ready('/index.html');assert.equal(await page.evaluate(()=>typeof window.ArmyLab),'undefined','legacy route remains isolated');assert.equal(await page.locator('#homeView').count(),1);
 await ready('/army1-lab.html');assert.equal(await page.evaluate(()=>Object.keys(window.ArmyLab.definitions).length),30);
 const keys=await page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>!k.startsWith('stophumans.army5')).map(k=>[k,localStorage.getItem(k)])));
 await page.locator('#newGameBtn').click();await page.locator('#armyCampaignLauncher').waitFor({state:'visible'});assert.deepEqual(await page.evaluate(()=>({disabled:document.querySelector('#armyLaunchDifficulty option[value=normal]').disabled,unlocked:window.ArmyProgress.unlocked(window.ArmyProgress.read(localStorage).profile,'normal')})),{disabled:true,unlocked:false},'Normal stays locked on a fresh profile');await page.locator('#armyLaunchNew').click();
 assert.deepEqual(await page.evaluate(()=>({wave:S.wave,region:S.biomeId,heroPending:S.army5Run?.heroPending,army:S.units.length+S.bench.filter(Boolean).length,god:S.sandboxGod})),{wave:1,region:'valley',heroPending:true,army:6,god:false});
 await page.locator('[data-army5hero="warlord"]').click();assert.equal(await page.evaluate(()=>heroClass(S).id),'warlord');await page.evaluate(()=>startFight());await page.waitForFunction(()=>S.phase==='fight'&&S.enemies.length>0,{},{timeout:15000});await page.waitForTimeout(1200);
 // Controlled fixture: exercise the real transition, not a claim of an autonomous battle win.
 await page.evaluate(()=>{S.wallHp=6;S.enemies=[];S.queue=[];endWave();});
 assert.equal(await page.evaluate(()=>S.wallHp),6);assert.equal(await page.evaluate(()=>S.wave),2);await page.locator('[data-army5route="1:heal"]').click();assert.equal(await page.evaluate(()=>S.wallHp),8);
 const economy=await page.evaluate(()=>{const u=S.units.find(u=>u.type==='W');S.gold=0;const denied=!infusionCanBuy(u,'bone');S.gold=20;const bought=infusionBuy(u,'bone');const cost=20-S.gold;const guard=sandboxLoadEncounter(sandboxEncounter('valley',1),false)===false&&S.army5Run.expectedWave===2;const saved=window.ArmyLab.saveCheckpoint();return {denied,bought,cost,guard,saved,infusion:u.infusion};});assert.deepEqual(economy,{denied:true,bought:true,cost:8,guard:true,saved:true,infusion:'bone'});
 const before=await page.evaluate(()=>({hp:S.wallHp,wave:S.wave,hero:heroClass(S).id,route:[...S.army5Run.route],gold:S.gold,infusion:S.units.find(u=>u.type==='W').infusion}));
 // Reload on normal origin, then enter real Sandbox and restore its separate checkpoint.
 await ready('/army1-lab.html');await page.locator('#newGameBtn').click();await page.locator('#armyLaunchResume').click();
 assert.deepEqual(await page.evaluate(()=>({hp:S.wallHp,wave:S.wave,hero:heroClass(S).id,route:[...S.army5Run.route],gold:S.gold,infusion:S.units.find(u=>u.type==='W').infusion})),before);
 assert.equal(await page.evaluate(()=>window.ArmyLab.chooseRoute('1:heal')),false);
 // Advance remaining first-region fixtures and test actual second-region hero/HP gate.
 for(let w=2;w<=5;w++){await page.evaluate(w=>{S.phase='fight';S.queue=[];S.enemies=[];S.wallHp=5;if(w===5)S.army5BossStart=30;endWave();},w);await page.locator('[data-army5route="'+w+':supply"]').click();}
 assert.equal(await page.evaluate(()=>S.biomeId),'forest');assert.equal(await page.evaluate(()=>S.wallHp),5);await page.locator('[data-army5hero="sorcerer"]').click();assert.equal(await page.evaluate(()=>heroClass(S).id),'sorcerer');await page.evaluate(()=>startFight());await page.waitForFunction(()=>S.phase==='fight'&&S.enemies.length>0,{},{timeout:15000});await page.waitForTimeout(1200);
 // Controlled completion fixtures cover every regional boundary and difficulty award.
 for(let stage=6;stage<=25;stage++){const w=(stage-1)%5+1;await page.evaluate(w=>{S.phase='fight';S.queue=[];S.enemies=[];S.wallHp=4;if(w===5)S.army5BossStart=30;endWave();},w);if(stage<25){await page.locator('[data-army5route="'+stage+':supply"]').click();if(w===5)await page.locator('[data-army5hero="warlord"]').click();}}
 assert.equal(await page.evaluate(()=>S.army5Run.finished&&!S.army5Run.failed&&S.army5Run.completedRegions.length===5),true);assert.equal(await page.evaluate(()=>window.ArmyProgress.unlocked(window.ArmyProgress.read(localStorage).profile,'normal')),true);assert.equal(await page.evaluate(()=>window.ArmyProgress.unlocked(window.ArmyProgress.read(localStorage).profile,'hard')),false);
 const after=await page.evaluate(keys=>Object.fromEntries(Object.keys(keys).map(k=>[k,localStorage.getItem(k)])),keys);
 // Existing campaign/profile keys must not be rewritten by experimental checkpoint operations.
 for(const k of Object.keys(keys).filter(k=>/campaign|profile/i.test(k)))assert.equal(after[k],keys[k],'legacy key '+k);
 assert.deepEqual(errors,[],'uncaught page errors');console.log('ARMY.7 browser smoke passed: legacy entry, latest candidate, both heroes, live spawn, 25 controlled wave transitions, economy, infusion persistence, debug isolation, Normal unlock, save/reload.');
 }catch(e){console.error(e);process.exitCode=1;}finally{if(browser)await browser.close();server.close();}})();