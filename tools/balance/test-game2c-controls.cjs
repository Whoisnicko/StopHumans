'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game2c-controls-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
async function navigate(){
 await page.locator('#homeView [data-front="new"]').first().click();await page.locator('#campaignMapView:not([hidden])').waitFor();await page.locator('#campaignMapView [data-front="campaign-start"]').first().click();await page.locator('#playerName').fill('UX tester');await page.locator('#newGameView [data-front="new-confirm"]').click();await page.locator('#heroSelectView [data-hero-class="warlord"]').click();await page.locator('#woContinue').click();await page.locator('#talentNone').click();await page.locator('#talentProceed').click();await page.locator('#skillMasteryView:not([hidden])').waitFor();
}
await page.locator('#homeView [data-front="settings"]').click();
await page.locator('#settingsView [data-warlord-control="keyboard"]').click();
assert.equal(await page.evaluate(()=>WarlordControls.mode()),'keyboard');
assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem(SETTINGS_KEY)).warlordControls),'keyboard');checks.push('settings real choice persisted');
await page.screenshot({path:dir+'/settings-controls.png'});
await page.locator('#settingsView [data-front="back"]').click();
await navigate();
const getLabels=()=>page.locator('#skillMasterySlots kbd').allTextContents();
assert.deepEqual(await getLabels(),['Q','E','R','F','Space']);checks.push('keyboard tree labels');
const slots=await page.evaluate(()=>JSON.stringify(campaignProfileInit().progression.training.tree.combatSlots));
await page.locator('#skillMasteryView [data-warlord-control="mouse"]').click();assert.deepEqual(await getLabels(),['Q','W','E','R','Space']);assert.equal(await page.evaluate(()=>JSON.stringify(campaignProfileInit().progression.training.tree.combatSlots)),slots);checks.push('mouse tree labels and unchanged equipped skills');
await page.locator('#skillMasteryView [data-warlord-control="keyboard"]').click();await page.screenshot({path:dir+'/tree-controls.png'});
await page.locator('#skillMasteryContinue').click();await page.locator('#ov .relic-opt').first().click();
await page.evaluate(()=>{S.spinsLeft=0;startFight();update(.017);const h=S.hero;h.status='descending';h.descentTarget={x:worldW()*.5,y:WORLD_H/2};heroLand();h.cd=10;h.martial.rage=100;S.enemies.forEach(e=>{e.hp=e.maxHp=10000;e.sp=0;e.x=worldW()-30;});});
assert.ok(await page.evaluate(()=>S.hero.mouseCombat&&S.damageVersion==='H3'&&!WarlordControls.mouse()));checks.push('H3 progression marker independent of movement');
const hud=()=>page.locator('#heroHud .hero-skill kbd').allTextContents();
const readHud=()=>page.evaluate(()=>['cleave','storm','charge','cry','skin'].map(id=>document.querySelector('#heroSkill-'+id+' kbd').textContent));
assert.deepEqual(await readHud(),['Q','E','R','F','Space']);checks.push('keyboard HUD actual labels');
const x=await page.evaluate(()=>S.hero.x);await page.keyboard.down('d');await page.waitForTimeout(180);await page.keyboard.up('d');assert.ok(await page.evaluate(x=>S.hero.x>x+3,x));checks.push('actual D moves hero');
const y=await page.evaluate(()=>S.hero.y);await page.keyboard.down('w');await page.waitForTimeout(150);await page.keyboard.up('w');assert.ok(await page.evaluate(y=>S.hero.y<y-3,y));checks.push('actual W moves rather than casts');
const rage=await page.evaluate(()=>S.hero.martial.rage);await page.keyboard.press('q');assert.ok(await page.evaluate(r=>S.hero.martial.rage<r,rage));checks.push('Q casts equipped Cleave once deployed');
await page.evaluate(()=>{showHome();showSettings();});await page.locator('#settingsView [data-warlord-control="mouse"]').click();await page.evaluate(()=>closeFront());assert.deepEqual(await readHud(),['Q','W','E','R','Space']);checks.push('live mouse HUD rebind');
const p=await page.evaluate(()=>{const h=S.hero,r=cv.getBoundingClientRect(),c=feelCamera();return {x:r.left+(h.x+75+c.x)*scale,y:r.top+(h.y+c.y)*scale,old:h.x};});await page.mouse.click(p.x,p.y,{button:'right'});await page.waitForTimeout(180);assert.ok(await page.evaluate(old=>S.hero.x>old+2,p.old));await page.keyboard.press('s');assert.ok(await page.evaluate(()=>S.hero.moveTarget===null));checks.push('mouse movement and S stop');
await page.evaluate(()=>{showHome();showSettings();});await page.locator('#settingsView [data-warlord-control="keyboard"]').click();await page.reload({waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});assert.equal(await page.evaluate(()=>WarlordControls.mode()),'keyboard');checks.push('preference survives reload');
assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks:checks.length,errors,details:checks}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
