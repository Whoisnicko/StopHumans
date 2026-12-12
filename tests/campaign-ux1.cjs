/* CAMPAIGN.UX.1 browser checks; use isolated browser contexts only. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=process.cwd(),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);}catch{res.writeHead(404);res.end();}});
(async()=>{let browser;try{
fs.mkdirSync('campaign-ux1-evidence',{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=process.env.CUX_ORIGIN||'http://127.0.0.1:'+server.address().port;
assert.ok(origin.startsWith('http://127.0.0.1:')||origin==='https://campaign-ux1.stophumans.pages.dev');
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
await p.locator('#armyLaunchFormation').selectOption('melee');await p.locator('[data-cm-region=frozen]').click();assert.equal(await p.locator('#armyLaunchFormation').inputValue(),'melee');
await p.locator('#armyLaunchClassic').click();assert.equal(await p.locator('#cmDifficulty').isVisible(),true);assert.equal(await p.locator('#armyCampaignLauncher').count(),0);
await p.locator('[data-cm-region=valley]').click();await p.screenshot({path:'campaign-ux1-evidence/regional-desktop.png'});
assert.deepEqual(await p.evaluate(()=>({cp:ArmyJourney.read(localStorage).value,save:localStorage.getItem(SAVE_KEY),score:JSON.stringify(scores())})),initial);
await p.locator('[data-front=campaign-start]').click();await p.locator('#newGameView').waitFor({state:'visible'});
await p.locator('#playerName').fill('CUX QA');
await p.locator('[data-front=new-confirm]').click();await p.locator('#heroSelectView').waitFor({state:'visible'});
// Create a real legacy save through existing launch and relic handlers.
await p.evaluate(()=>{const ok=launchNew('sorcerer');if(ok!==true)throw Error(String(ok));const r=RELICS.findIndex(x=>regionalRelicAvailable(x));startRun(r);persist();showHome();});
const old=await p.evaluate(()=>({save:!!localStorage.getItem(SAVE_KEY),region:S.biomeId,wave:S.wave,hero:heroClass(S).id,score:JSON.stringify(scores())}));assert.equal(old.save,true);
await p.locator('#newGameBtn').click();await p.locator('#armyLaunchFormation').selectOption('balanced');await p.screenshot({path:'campaign-ux1-evidence/full-desktop.png'});
await p.locator('#armyLaunchNew').click();await p.locator('[data-army5hero=warlord]').click();await p.locator('#armyProductionControls').waitFor({state:'visible'});
assert.equal(await p.evaluate(()=>ArmyLab.managed()),true);assert.equal(await p.locator('#sandboxPanel').isVisible(),false);await p.locator('#armyProductionSave').click();await p.locator('#armyProductionExit').click();await p.locator('#homeView').waitFor({state:'visible'});
await ready(p);assert.equal(await p.locator('#continueBtn').isEnabled(),true);await p.locator('#continueBtn').click();await p.locator('#armyLaunchResume').waitFor({state:'visible'});assert.equal(await p.locator('#armyLaunchLegacyResume').isVisible(),true);
const before=await p.evaluate(()=>JSON.stringify(ArmyJourney.read(localStorage).value));await p.locator('#armyLaunchLegacyResume').click();assert.equal(await p.evaluate(()=>!!ArmyLab.managed()),false);
assert.equal(await p.evaluate(()=>JSON.stringify(ArmyJourney.read(localStorage).value)),before);
assert.deepEqual(await p.evaluate(()=>({save:!!localStorage.getItem(SAVE_KEY),region:S.biomeId,wave:S.wave,hero:heroClass(S).id,score:JSON.stringify(scores())})),old);
await p.evaluate(()=>showHome());await p.locator('#continueBtn').click();await p.locator('#armyLaunchResume').click();assert.equal(await p.evaluate(()=>ArmyLab.managed()&&heroClass(S).id==='warlord'),true);
const mobile=await pageFor({width:390,height:844});await ready(mobile);await mobile.locator('#newGameBtn').click();await mobile.locator('#armyLaunchNew').waitFor({state:'visible'});await mobile.screenshot({path:'campaign-ux1-evidence/full-mobile.png'});await mobile.locator('#armyLaunchClassic').click();await mobile.locator('#cmDifficulty').waitFor({state:'visible'});await mobile.screenshot({path:'campaign-ux1-evidence/regional-mobile.png'});await mobile.locator('[data-cm-pane=map]').click();await mobile.locator('[data-cm-region=valley]').waitFor({state:'visible'});
assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);console.log('CUX1 PASS '+JSON.stringify({origin,desktop:true,mobile:true,legacyAndFullSaves:true,rosterAdapter:[3,6,8],errors,missing}));
}catch(e){console.error(e);process.exitCode=1;}finally{if(browser)await browser.close();server.close();}})();
