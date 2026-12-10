'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game4a-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});









await page.locator('[data-chamber="hub"]').click();assert.ok(await page.locator('#heroChambersView').isVisible());assert.equal(await page.locator('#heroChambersView [data-hc-embers]').textContent(),await page.evaluate(()=>String(emberBalance())));checks.push('Hub and actual Ember balance');
await page.screenshot({path:dir+'/hero-chambers.png'});
const before=await page.evaluate(()=>JSON.stringify({knowledge:knowledgeRead(),loadout:store.get(SPELL_LOADOUT_KEY,null),embers:emberBalance()}));
await page.locator('[data-chamber="summoner"]').click();assert.equal(await page.locator('#hcSpellList details').count(),6);assert.equal(await page.locator('#hcLoadoutSlots .hc-slot').count(),5);checks.push('Actual six spells and existing five slots');
await page.locator('[data-spell="fire"] summary').click();assert.ok(await page.locator('[data-spell="fire"] .hc-detail').isVisible());assert.match(await page.locator('[data-spell="fire"]').textContent(),/Infernal Maelstrom/);assert.ok(await page.locator('[data-spell="fire"] .hc-rune-card svg').isVisible());await page.screenshot({path:dir+'/grimoire-expanded.png'});
await page.locator('[data-hc-filter="Protection"]').click();assert.equal(await page.locator('#hcSpellList details').count(),1);await page.locator('[data-spell="barrier"] summary').click();assert.match(await page.locator('[data-spell="barrier"]').textContent(),/Survive wave 1/);await page.locator('[data-spell="barrier"] [data-hc-practice]').click();assert.ok(await page.locator('#runePractice').isVisible());assert.match(await page.locator('#runeName').textContent(),/Soul Barrier/);await page.locator('#runeClose').click();checks.push('Filter, lock requirements, actual rune and practice');
assert.equal(await page.evaluate(()=>JSON.stringify({knowledge:knowledgeRead(),loadout:store.get(SPELL_LOADOUT_KEY,null),embers:emberBalance()})),before);checks.push('No profile or loadout writes');
await page.locator('#summonerChamberView [data-front="back"]').click();await page.locator('[data-chamber="warlord"]').click();assert.ok(await page.locator('#warlordChamberView').isVisible());await page.screenshot({path:dir+'/warlord-chamber.png'});await page.locator('#talentMenu').click();assert.ok(await page.locator('#talentView').isVisible());await page.locator('#talentView [data-front="back"]').click();assert.ok(await page.locator('#warlordChamberView').isVisible());checks.push('Existing talents and back navigation');
await page.locator('#warlordChamberView [data-front="back"]').click();await page.setViewportSize({width:844,height:390});await page.locator('[data-chamber="summoner"]').click();await page.locator('[data-spell="fire"] summary').click();await page.screenshot({path:dir+'/grimoire-compact.png'});assert.ok(await page.evaluate(()=>document.getElementById('summonerChamberView').scrollWidth<=document.getElementById('summonerChamberView').clientWidth+2));checks.push('Compact view no horizontal overflow');
assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks,errors}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
