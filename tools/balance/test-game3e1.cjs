'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game3e1-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});






await page.evaluate(()=>{
 closeFront();sessionRunId=uid();runName='Formation Presets QA';newGame(false,'sorcerer',null,5,'valley','normal');startRun(2);
 S.units=[];S.bench=[null,null,null];S.maxUnits=8;for(const type of ['B','N','A','M','W','W']){const u=makeUnit(type,2);if(!placeNew(u))throw Error('Cannot build test army');}
 S.bench[0]=makeUnit('M',1);syncReservePositions();renderUI();
});
await page.locator('#formationToggle').click();await page.locator('#formationPreset').waitFor();const before=await page.evaluate(()=>JSON.stringify({units:S.units,bench:S.bench,gold:S.gold,hand:S.hand,deck:S.deck}));
await page.locator('#formationPreset').selectOption('balanced');await page.locator('#formationApply').click();
const report=await page.evaluate(()=>{
 const a=(v,m)=>{if(!v)throw Error(m);};const out=[];
 a(S.units.every(u=>canStand(u,u.x,u.y).ok),'Illegal final placement');out.push('All placements legal');
 a(S.units.filter(u=>u.type==='W').every(u=>u.x>S.units.find(x=>x.type==='B').x),'Tanks ahead of support');out.push('Roles placed correctly');
 a(prepUndoAvailable(),'Undo unavailable');out.push('Undo recorded');
 return out;
});checks.push(...report);
const after=await page.evaluate(()=>JSON.stringify({units:S.units,bench:S.bench,gold:S.gold,hand:S.hand,deck:S.deck}));const strip=s=>{const v=JSON.parse(s);v.units=v.units.map(({x,y,hx,hy,...u})=>u);return v;};assert.deepEqual(strip(after),strip(before));assert.notEqual(after,before);checks.push('No changes to units, reserve, cards or money');
await page.evaluate(()=>{if(!prepUndo())throw Error('Undo failed');});assert.equal(await page.evaluate(()=>JSON.stringify({units:S.units,bench:S.bench,gold:S.gold,hand:S.hand,deck:S.deck})),before);checks.push('Undo restores exact army');
for(const id of ['iron','legion','spectral']){await page.locator('#formationPreset').selectOption(id);await page.locator('#formationApply').click();assert.ok(await page.evaluate(()=>S.units.every(u=>canStand(u,u.x,u.y).ok)));checks.push(id+' legal');}
await page.screenshot({path:dir+'/formation-presets.png'});await page.setViewportSize({width:844,height:390});await page.waitForTimeout(250);assert.ok(await page.locator('#formationApply').isVisible());await page.screenshot({path:dir+'/formation-presets-compact.png'});
await page.evaluate(()=>{S.phase='fight';formationSync();if(formationApplyPreset('balanced'))throw Error('Allowed during combat');});assert.ok(await page.locator('#formationPlanner').isHidden());checks.push('Disabled during combat');
assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks,errors}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
