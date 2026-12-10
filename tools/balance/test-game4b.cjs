'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game4b-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});










await page.locator('[data-chamber="hub"]').click();
const tooltip=page.locator('#heroChambersView .hc-tooltip'),button=page.locator('#heroChambersView .hc-ember-button');await button.hover();await page.waitForFunction(()=>getComputedStyle(document.querySelector('#heroChambersView .hc-tooltip')).visibility==='visible');assert.equal(await button.getAttribute('aria-expanded'),'false');checks.push('Hover shows tooltip without click');
await page.mouse.move(0,0);await button.focus();assert.equal(await tooltip.evaluate(e=>getComputedStyle(e).visibility),'visible');await button.click();assert.equal(await button.getAttribute('aria-expanded'),'true');checks.push('Keyboard focus and click support');
await page.evaluate(()=>{knowledgeGrant(DualCasting.order);store.set(SPELL_LOADOUT_KEY,['fire','lightning','frost','grasp','harvest']);});
await page.locator('[data-chamber="summoner"]').click();assert.equal(await page.locator('.hc-slot').count(),4);assert.match(await page.locator('#hcLoadoutStatus').textContent(),/first four retained/);assert.equal(await page.locator('#hcComboSummary .hc-combo-chip').count(),2);
await page.locator('[data-spell="barrier"] summary').click();assert.ok(await page.locator('[data-hc-equip="barrier"]').isDisabled());await page.locator('[data-hc-slot="3"]').click();await page.locator('[data-hc-equip="barrier"]').click();assert.match(await page.locator('[data-hc-slot="3"]').textContent(),/Soul Barrier/);assert.match(await page.locator('#hcComboSummary').textContent(),/Frozen Citadel/);await page.locator('#hcSaveLoadout').click();assert.deepEqual(await page.evaluate(()=>store.get(SPELL_LOADOUT_KEY,null)),['fire','lightning','frost','barrier']);assert.ok(await page.evaluate(()=>knowledgeLearned('harvest')&&knowledgeLearned('grasp')));checks.push('Four-slot migration and explicit replacement; learned spells retained');await page.screenshot({path:dir+'/grimoire-desktop.png'});
await page.setViewportSize({width:844,height:390});await page.screenshot({path:dir+'/grimoire-compact.png'});assert.ok(await page.evaluate(()=>document.getElementById('summonerChamberView').scrollWidth<=document.getElementById('summonerChamberView').clientWidth+2));
const report=await page.evaluate(()=>{const out=[],a=(v,m)=>{if(!v)throw Error(m);out.push(m);};closeFront();sessionRunId=uid();runName='Four slots QA';newGame(false,'sorcerer',null,5,'valley','normal');startRun(0);a(DualCasting.max===4&&S.spellLoadout.length===4,'Actual campaign cap');a(!magicAllowed('grasp')&&!magicAllowed('harvest'),'Unequipped spell blocked in either casting mode');S.spellLoadout=['fire','lightning','frost','grasp','harvest'];const saved=snapshot();restore(saved);a(S.spellLoadout.length===4&&S.spellLoadoutMigration.includes('harvest')&&knowledgeLearned('harvest'),'Actual restore migration retains knowledge');S.spellLoadout=['fire','lightning','frost','barrier','harvest'];a(!magicAllowed('harvest'),'Fifth injected slot blocked at runtime');loadoutInitRun(S);S.spinsLeft=0;startFight();update(.017);magicRender();a(document.querySelectorAll('#magicSpells [data-magic-id]').length===4,'Four actual HUD spells');a(!magicQuickSelect('harvest',performance.now()+5000),'Fifth quickcast denied');a(!magicAvailable('harvest','ritual'),'Fifth ritual denied');newGame(false,'sorcerer',null,10,'valley','normal');startRun(0);a(S.spellLoadout.length===4&&!dualEnabled(S)&&!magicAllowed('harvest'),'Classic rituals also capped without changing cast style');return out;});checks.push(...report);assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks,errors}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
