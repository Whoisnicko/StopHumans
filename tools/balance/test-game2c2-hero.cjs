'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game2c2-hero-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
async function heroMenu(){
 await page.locator('#homeView [data-front="new"]').first().click();await page.locator('#campaignMapView:not([hidden])').waitFor();await page.locator('#campaignMapView [data-front="campaign-start"]').first().click();await page.locator('#playerName').fill('Doctrine tester');await page.locator('#newGameView [data-front="new-confirm"]').click();await page.locator('#heroSelectView:not([hidden])').waitFor();
}
await heroMenu();
assert.equal(await page.locator('#heroSelectView [data-hero-class]').count(),2);
assert.ok((await page.locator('#heroSorcererControls').textContent()).includes('free ritual')&&(await page.locator('#heroWarlordControls').textContent()).includes('Right click'));
checks.push('both heroes describe real H3 controls');
await page.screenshot({path:dir+'/hero-selection.png'});
await page.locator('#heroSelectView [data-hero-class="warlord"]').click();await page.locator('#woContinue').click();
assert.equal(await page.locator('#talentTree .doctrine-card').count(),3);assert.equal(await page.locator('#talentTree [data-doctrine-state="locked"]').count(),9);assert.ok(await page.locator('#talentNone').getAttribute('aria-pressed')==='true');
checks.push('fresh profile shows base Warlord and all locked ranks without forced purchases');
await page.setViewportSize({width:1024,height:768});await page.waitForTimeout(200);
const geo=await page.evaluate(()=>{const a=document.querySelector('.doctrine-header').getBoundingClientRect(),b=document.querySelector('.doctrine-content').getBoundingClientRect(),f=document.querySelector('.doctrine-footer').getBoundingClientRect(),c=document.getElementById('talentProceed').getBoundingClientRect();return a.bottom<=b.top+2&&b.bottom<=f.top+2&&c.bottom<=innerHeight&&c.top>=0;});assert.ok(geo);checks.push('compact doctrine footer visible, no overlap');
await page.screenshot({path:dir+'/doctrines-compact.png'});
await page.evaluate(()=>{talentProfile=talentNormalize({best:5,ranks:{berserker:1,juggernaut:0,commander:0}});localStorage.setItem(TALENT_KEY,JSON.stringify(talentProfile));talentRender();});
await page.locator('[data-talent-buy="berserker"]').click();assert.ok(await page.evaluate(()=>talentInit().ranks.berserker===2&&talentPoints()===3));checks.push('one VP spent for rank II through real click');
await page.locator('[data-talent-pick="berserker"][data-rank="1"]').click();assert.ok(await page.evaluate(()=>talentPending.branch==='berserker'&&talentPending.rank===1));checks.push('lower learned rank selectable');
await page.locator('[data-talent-pick="berserker"][data-rank="2"]').click();assert.ok((await page.locator('#talentSelected').textContent()).includes('Rank 2'));checks.push('selected doctrine visible');
await page.screenshot({path:dir+'/doctrine-learned.png'});
await page.locator('#talentProceed').click();await page.locator('#skillMasteryView:not([hidden])').waitFor();assert.ok((await page.locator('#skillMasteryDoctrine').textContent()).includes('Berserker'));await page.locator('#skillMasteryContinue').click();await page.locator('#ov .relic-opt').first().waitFor();assert.ok(await page.evaluate(()=>S.hero.build.branch==='berserker'&&S.hero.build.rank===2&&S.damageVersion==='H3'));checks.push('chosen doctrine reaches real campaign and H3');
await page.locator('#ov .relic-opt').first().click();await page.evaluate(()=>{persist();showHome();});
await heroMenu();await page.locator('#heroSelectView [data-hero-class="sorcerer"]').click();await page.locator('#spellLoadoutView:not([hidden])').waitFor();assert.ok(await page.locator('#spellLoadoutView [data-loadout-confirm]').isVisible());checks.push('Summoner still routes to equipped spells');
await page.locator('#spellLoadoutView [data-loadout-confirm]').click();await page.locator('#confirmView:not([hidden])').waitFor();await page.locator('#confirmView [data-front="confirm"]').click();await page.locator('#ov .relic-opt').first().waitFor();assert.ok(await page.evaluate(()=>S.hero.classId==='sorcerer'&&S.damageVersion==='H3'&&S.spellLoadout.length>0));checks.push('Summoner real campaign with loadout');
await page.locator('#ov .relic-opt').first().click();await page.evaluate(()=>{showHome();heroChoose('sandbox');});await page.locator('#heroSelectView [data-hero-class="warlord"]').click();assert.equal(await page.locator('#talentTree [data-talent-pick]').count(),9);assert.equal(await page.locator('#talentTree [data-talent-buy]').count(),0);checks.push('sandbox all ranks available without permanent purchase');
await page.locator('[data-talent-pick="juggernaut"][data-rank="3"]').click();assert.ok(await page.evaluate(()=>talentPending.rank===3&&talentPending.branch==='juggernaut'&&talentInit().ranks.juggernaut===0));checks.push('sandbox rank selection does not change permanent profile');
assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks:checks.length,errors,details:checks}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
