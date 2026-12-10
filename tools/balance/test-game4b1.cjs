'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game4b1-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});











const base='http://127.0.0.1:'+server.address().port+'/';
const original=await page.evaluate(()=>{localStorage.setItem('qa-real-profile-marker','preserve');return Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]));});
await page.locator('#testModeToggle').click();await page.waitForURL('**testMode=on');await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
assert.equal(await page.locator('#testModeToggle').textContent(),'TEST MODE · ON');
const unlocks=await page.evaluate(()=>({spells:loadoutAllowed(),mastery:loadoutAllowed().map(id=>masteryTier(id)),regions:campaignMapData().map(r=>r.unlocked),difficulty:EMBER_REGIONS.every(r=>difficultyUnlocked(campaignProfileInit(),r,'nightmare')),talents:talentInit().ranks,skills:treeOwned(campaignProfileInit().progression.training),ready:Object.values(TREE_NODES).filter(d=>d.ready).map(d=>d.id),marker:localStorage.getItem('qa-real-profile-marker'),cards:Object.keys(CARDS).every(id=>META.deck.includes(id)),gear:Object.entries(PROGRESSION_CATALOG).filter(([,d])=>d.kind==='equipment').every(([id])=>progressionRanks(campaignProfileInit().progression.receipts)[id]===1)}));assert.equal(unlocks.spells.length,6);assert.ok(unlocks.mastery.every(x=>x===3)&&unlocks.regions.every(Boolean)&&unlocks.difficulty&&Object.values(unlocks.talents).every(x=>x===3)&&unlocks.ready.every(id=>unlocks.skills.includes(id))&&unlocks.marker===null&&unlocks.cards&&unlocks.gear);checks.push('Isolated profile unlocks all implemented regions, difficulties, spells, doctrines, skills, cards and gear');
await page.locator('[data-chamber="hub"]').click();await page.locator('[data-chamber="summoner"]').click();const slots=page.locator('#hcLoadoutSlots .hc-slot');assert.equal(await slots.count(),4);
await page.locator('[data-spell="harvest"] summary').dragTo(slots.nth(0));assert.match(await slots.nth(0).textContent(),/Soul Harvest/);await slots.nth(0).dragTo(slots.nth(1));assert.match(await slots.nth(1).textContent(),/Soul Harvest/);await page.locator('#hcSaveLoadout').click();assert.equal(await page.evaluate(()=>store.get(SPELL_LOADOUT_KEY,null)[1]),'harvest');checks.push('Actual spell drag replacement and swap');
await page.locator('#summonerChamberView [data-front="back"]').click();await page.locator('[data-chamber="warlord"]').click();await page.locator('#warlordChamberView [data-front="skill-mastery"]').click();await page.locator('[data-tree-branch-tab="warfare"]').click();const card=page.locator('[data-drag-skill="rend"].tree-ux-card');await card.dragTo(page.locator('[data-tree-select-slot="0"]'));assert.match(await page.locator('[data-tree-select-slot="0"]').textContent(),/Soul Rend/);checks.push('Actual Warlord drag assignment');await page.screenshot({path:dir+'/test-mode-skills.png'});
await page.evaluate(()=>{closeFront();sessionRunId=uid();runName='Temporary QA';newGame(false,'sorcerer',null,5,'cathedral','nightmare');startRun(0);S.gold=12345;persist();if(!validSave(loadedSave))throw Error('temporary campaign invalid');if(S.spellLoadout.length!==4)throw Error('spell cap');showHome();});checks.push('Real Nightmare campaign starts; temporary save only');
await page.evaluate(()=>{localStorage.setItem('qa-real-profile-marker','wrong');});page.on('dialog',d=>d.accept());await page.locator('#testModeToggle').click();await page.waitForURL(u=>!u.searchParams.has('testMode'));await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
assert.equal(await page.locator('#testModeToggle').textContent(),'TEST MODE · OFF');assert.equal(await page.evaluate(()=>localStorage.getItem('qa-real-profile-marker')),'preserve');assert.equal(await page.evaluate(()=>knowledgeLearned('harvest')),false);const restored=await page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])));for(const [k,v] of Object.entries(original))if(k!=='gs14.settings')assert.equal(restored[k],v,'real storage changed: '+k);checks.push('OFF restores untouched real profile; no test unlock or save leaks');
assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks,errors}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
