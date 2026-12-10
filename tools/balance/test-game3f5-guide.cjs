'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game3f5-guide-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});










await page.evaluate(()=>{
 closeFront();sessionRunId=uid();runName='Merge Guide QA';newGame(false,'warlord',null,5,'valley','normal');startRun(2);S.units=[];S.bench=[null,null,null];S.maxUnits=8;
 const a=makeUnit('W',1),b=makeUnit('W',1);a.pile=2;refreshHp(a);if(!placeNew(a)||!placeNew(b))throw Error('Cannot place test units');renderUI();
});
await page.locator('#mergeGuide').waitFor({state:'visible'});assert.match(await page.locator('#mergeGuide').textContent(),/Merge: Zombie/);const before=await page.evaluate(()=>JSON.stringify({units:S.units,bench:S.bench,gold:S.gold}));
await page.locator('#mergeGuide').click();assert.ok(await page.locator('[data-act="mergeYes"]').isVisible());assert.equal(await page.evaluate(()=>JSON.stringify({units:S.units,bench:S.bench,gold:S.gold})),before);checks.push('Review does not mutate army');
await page.locator('[data-act="mergeNo"]').click();assert.equal(await page.evaluate(()=>JSON.stringify({units:S.units,bench:S.bench,gold:S.gold})),before);checks.push('Cancel preserves army');
await page.locator('#mergeGuide').click();await page.locator('[data-act="mergeYes"]').click();assert.ok(await page.evaluate(()=>S.units.length===1&&S.units[0].lvl===2&&S.units[0].pile===1&&prepUndoAvailable()));assert.ok(await page.locator('#mergeGuide').isHidden());checks.push('Confirm invokes actual fusion and Undo');
await page.evaluate(()=>{if(!prepUndo())throw Error('Undo failed');});assert.equal(await page.evaluate(()=>JSON.stringify({units:S.units,bench:S.bench,gold:S.gold})),before);assert.ok(await page.locator('#mergeGuide').isVisible());checks.push('Undo restores original roster');
await page.screenshot({path:dir+'/merge-guide.png'});await page.setViewportSize({width:844,height:390});await page.waitForTimeout(250);await page.screenshot({path:dir+'/merge-guide-compact.png'});assert.ok(await page.locator('#mergeGuide').isVisible());
await page.evaluate(()=>{S.spinsLeft=0;startFight();if(mergeGuidePair())throw Error('Guide enabled during battle');});assert.ok(await page.locator('#mergeGuide').isHidden());checks.push('Combat hides guide');
assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks,errors}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
