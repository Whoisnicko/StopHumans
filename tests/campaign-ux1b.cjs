/* CAMPAIGN.UX.1 browser checks; use isolated browser contexts only. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=process.cwd(),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);}catch{res.writeHead(404);res.end();}});
(async()=>{let browser;try{
fs.mkdirSync('campaign-ux1b-evidence',{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=process.env.CUX_ORIGIN||'http://127.0.0.1:'+server.address().port;
assert.ok(origin.startsWith('http://127.0.0.1:')||['https://campaign-ux1b.stophumans.pages.dev','https://campaign-ux2.stophumans.pages.dev','https://campaign-ux3.stophumans.pages.dev','https://campaign-ux4.stophumans.pages.dev'].includes(origin));
browser=await chromium.launch({headless:true});
const errors=[],missing=[];
async function pageFor(viewport){const ctx=await browser.newContext({viewport});await ctx.route('**/*',r=>['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());const p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.url().startsWith(origin+'/')&&r.status()>=400&&['script','stylesheet','image','font','media'].includes(r.request().resourceType()))missing.push(r.url());});return p;}
async function ready(p){await p.goto(origin+'/index.html',{waitUntil:'load'});await p.waitForFunction(()=>!document.getElementById('artLoading')&&!!window.CampaignUX,{},{timeout:90000});}
// Reproduce a first-boot profile read before the asynchronous exclusive lock resolves.
const race=await pageFor({width:1440,height:900});
await race.route('**/engine/game.js*',async route=>{
 const response=await route.fetch();const body=await response.text();
 await route.fulfill({response,body:body+"\n; if(progressionSessionMode==='pending'){campaignProfileInit();window.__cuxEarlyProfileRead=campaignProfileIssue;}\n"});
});
await ready(race);
assert.deepEqual(await race.evaluate(()=>({early:window.__cuxEarlyProfileRead,held:progressionCanWrite(),issue:campaignProfileIssue,disk:!!campaignProfileDisk()})),{early:true,held:true,issue:false,disk:true},'recover early fallback only after writer lock');
await race.context().close();
const p=await pageFor({width:1440,height:900});await ready(p);
assert.equal(await p.locator('#continueBtn').isDisabled(),true);
const initial=await p.evaluate(()=>({cp:ArmyJourney.read(localStorage).value,save:localStorage.getItem(SAVE_KEY),score:JSON.stringify(scores())}));
await p.locator('#newGameBtn').click();await p.locator('#campaignMapView').waitFor({state:'visible'});
assert.equal(await p.locator('dialog#armyCampaignLauncher').count(),0);assert.equal(await p.locator('#armyCampaignLauncher').isVisible(),true);assert.equal(await p.locator('#armyLaunchResume').isDisabled(),true);assert.equal(await p.locator('#armyLaunchDifficulty option[value=normal]').isDisabled(),true);
assert.deepEqual(await p.evaluate(()=>CampaignUXModel.levels.map(x=>[x.id,x.legacy,x.label])),[['easy','normal','Normal'],['normal','veteran','Veteran'],['hard','nightmare','Nightmare']]);
assert.deepEqual(await p.evaluate(()=>['easy','normal','hard'].map(d=>CampaignUXModel.roster('forest',d,'full',REGIONAL_ENEMIES,ArmyDirector,ARMY1_DATA).length)),[3,6,8]);
await p.locator('[data-cm-region=forest]').click();assert.match(await p.locator('.cux-note').first().textContent(),/3 specialist types/);
// Check all 15 region/difficulty pairs against authoritative pools, without unlocking launch.
const beforeIntel=await p.evaluate(()=>JSON.stringify({...localStorage}));
assert.equal(await p.locator('#cux-panel-overview').isVisible(),true);
await p.locator('#cux-tab-overview').focus();await p.keyboard.press('ArrowRight');
assert.equal(await p.locator('#cux-tab-enemies').getAttribute('aria-selected'),'true');
assert.equal(await p.locator('#cux-panel-overview').isVisible(),false);
assert.equal(await p.locator('#cux-panel-enemies').isVisible(),true);
for(const region of ['valley','forest','frozen','ashen','cathedral']){
 await p.locator('[data-cm-region='+region+']').click();
 for(const level of ['easy','normal','hard']){
  await p.locator('#cuxRosterDifficulty').selectOption(level);
  const result=await p.evaluate(({region,level})=>({shown:[...document.querySelectorAll('[data-roster-type=specialist][data-eligible=true]')].map(x=>x.dataset.rosterId).sort(),expected:ArmyDirector.allowed(region,level).slice().sort(),all:document.querySelectorAll('[data-roster-type=specialist]').length,total:ArmyDirector.allowed(region,'hard').length,launch:document.getElementById('armyLaunchDifficulty').value,locked:document.querySelector('#armyLaunchDifficulty option[value=normal]').disabled,base:document.querySelectorAll('[data-roster-type=base]').length}),{region,level});
  assert.deepEqual(result.shown,result.expected);assert.equal(result.all,result.total);assert.equal(result.launch,'easy');assert.equal(result.locked,true);assert.ok(result.base>=6);
 }
}
assert.equal(await p.evaluate(()=>JSON.stringify({...localStorage})),beforeIntel);
await p.locator('[data-cm-region=forest]').click();await p.screenshot({path:'campaign-ux1b-evidence/roster-desktop.png'});
await p.locator('#cux-tab-expedition').click();assert.equal(await p.locator('#cux-panel-enemies').isVisible(),false);
await p.locator('#armyLaunchFormation').selectOption('melee');await p.locator('[data-cm-region=frozen]').click();assert.equal(await p.locator('#armyLaunchFormation').inputValue(),'melee');
assert.equal(await p.locator('[data-cux-mode],#armyLaunchClassic,#armyLaunchLegacyResume,[data-front=campaign-start]').count(),0);
assert.deepEqual(await p.evaluate(()=>({cp:ArmyJourney.read(localStorage).value,save:localStorage.getItem(SAVE_KEY),score:JSON.stringify(scores())})),initial);
await p.locator('#armyLaunchCancel').click();
// Seed archived regional save using existing handlers, not a user-facing navigation route.
await p.evaluate(()=>{campaignMapSelected='valley';campaignMapDifficulty='normal';campaignMapStart();document.getElementById('playerName').value='CUX QA';beginNew();});
// Create a real legacy save through existing launch and relic handlers.
await p.evaluate(()=>{const ok=launchNew('sorcerer');if(ok!==true)throw Error(String(ok));const r=RELICS.findIndex(x=>regionalRelicAvailable(x));startRun(r);persist();showHome();});
// The engine declares `let S` without an initializer; a fresh document may use undefined.
await ready(p);assert.equal(await p.evaluate(()=>S==null),true,'archived save not live in memory');
const old=await p.evaluate(()=>({save:localStorage.getItem(SAVE_KEY),score:JSON.stringify(scores())}));assert.ok(old.save);assert.equal(await p.locator('#continueBtn').isDisabled(),true,'archive alone must not enable campaign Continue');
await p.locator('#newGameBtn').click();await p.locator('#cux-tab-expedition').click();await p.locator('#armyLaunchFormation').selectOption('balanced');await p.screenshot({path:'campaign-ux1b-evidence/full-desktop.png'});
await p.locator('#armyLaunchNew').click();await p.locator('[data-army5hero=warlord]').click();await p.locator('#armyProductionControls').waitFor({state:'visible'});
assert.equal(await p.evaluate(()=>ArmyLab.managed()),true);assert.equal(await p.locator('#sandboxPanel').isVisible(),false);await p.locator('#armyProductionSave').click();await p.locator('#armyProductionExit').click();await p.locator('#homeView').waitFor({state:'visible'});
await ready(p);assert.equal(await p.locator('#continueBtn').isEnabled(),true);await p.locator('#continueBtn').click();await p.locator('#armyLaunchResume').waitFor({state:'visible'});assert.equal(await p.locator('#armyLaunchLegacyResume').count(),0);
const before=await p.evaluate(()=>JSON.stringify(ArmyJourney.read(localStorage).value));
p.once('dialog',d=>d.dismiss());await p.locator('#armyLaunchNew').click();
assert.equal(await p.evaluate(()=>JSON.stringify(ArmyJourney.read(localStorage).value)),before);
assert.deepEqual(await p.evaluate(()=>({save:localStorage.getItem(SAVE_KEY),score:JSON.stringify(scores())})),old);
await p.locator('#armyLaunchResume').click();assert.equal(await p.evaluate(()=>ArmyLab.managed()&&heroClass(S).id==='warlord'),true);
await p.locator('#armyProductionExit').click();await p.locator('#homeView').waitFor({state:'visible'});
assert.deepEqual(await p.evaluate(()=>({save:localStorage.getItem(SAVE_KEY),score:JSON.stringify(scores())})),old);
await p.locator('#sandboxEnter').click();await p.locator('#academyView').waitFor({state:'visible'});
const mobile=await pageFor({width:390,height:844});await ready(mobile);await mobile.locator('#newGameBtn').click();await mobile.locator('#armyLaunchNew').waitFor({state:'visible'});await mobile.screenshot({path:'campaign-ux1b-evidence/full-mobile.png'});await mobile.locator('button[data-cm-pane=map]').click();await mobile.locator('[data-cm-region=forest]').click();await mobile.locator('#campaignMapView[data-cm-pane=detail]').waitFor({state:'visible'});await mobile.locator('#cux-tab-enemies').click();await mobile.locator('#cuxRosterDifficulty').selectOption('hard');await mobile.locator('[data-roster-id=falcon]').scrollIntoViewIfNeeded();await mobile.screenshot({path:'campaign-ux1b-evidence/roster-mobile.png'});assert.equal(await mobile.locator('[data-roster-type=specialist][data-eligible=true]').count(),8);await mobile.locator('#cux-tab-expedition').click();assert.equal(await mobile.locator('#armyLaunchFormation').isVisible(),true);await mobile.screenshot({path:'campaign-ux1b-evidence/expedition-mobile.png'});assert.equal(await mobile.locator('#armyLaunchDifficulty').inputValue(),'easy');assert.equal(await mobile.locator('[data-cux-mode],#armyLaunchClassic').count(),0);await mobile.locator('button[data-cm-pane=map]').click();await mobile.locator('[data-cm-region=valley]').waitFor({state:'visible'});
assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);console.log('CUX1B PASS '+JSON.stringify({origin,desktop:true,mobile:true,archivedSavePreserved:true,singleCampaign:true,academy:true,rosterAdapter:[3,6,8],rosterMatrix:15,tabs:true,mobileForest:true,errors,missing}));
}catch(e){console.error(e);process.exitCode=1;}finally{if(browser)await browser.close();server.close();}})();
