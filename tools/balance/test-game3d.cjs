'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game3d-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});





await page.evaluate(()=>{
 closeFront();sessionRunId=uid();runName='Formation QA';newGame(false,'sorcerer',null,5,'valley','normal');startRun(0);S.phase='prep';
 const u=(type,x,y)=>Object.assign(makeUnit(type,1),{x,y,hx:x,hy:y});
 S.units=[u('W',180,100),u('A',110,100),u('M',110,160),u('N',180,170),u('B',70,170)];S.bench=[null,null,null];S.maxUnits=8;renderUI();
});
await page.locator('#formationToggle').waitFor();assert.equal(await page.locator('#formationToggle').getAttribute('aria-pressed'),'false');await page.locator('#formationToggle').click();assert.equal(await page.locator('#formationToggle').getAttribute('aria-pressed'),'true');checks.push('Actual Formation toggle enabled');
const report=await page.evaluate(()=>{
 const checks=[],a=(v,m)=>{if(!v)throw Error(m);checks.push(m);};
 const [z,w,d,n,b]=S.units,base=formationModel(S),before=JSON.stringify(S.units);
 a(base.links.some(l=>l.rule.id==='boneguard'&&l.target===w),'Boneguard relationship matches real rules');
 a(base.links.some(l=>l.rule.id==='spectralchoir'&&l.target===w),'Spectral Choir matches real rules');
 a(base.links.some(l=>l.rule.id==='ashritual'&&l.target===n),'Ash Ritual matches real rules');
 a(base.links.some(l=>l.rule.id==='graveescort'&&l.target===n),'Grave Escort matches real rules');
 formationDraw();a(JSON.stringify(S.units)===before,'Overlay is read-only');
 const z2=Object.assign(makeUnit('W',1),{x:170,y:120});S.units.push(z2);a(formationModel(S).links.filter(l=>l.rule.id==='boneguard'&&l.target===w).length===1,'Duplicate sources count once');S.units.pop();
 S.drag={u:z,from:'field',moved:true,ox:z.x,oy:z.y};z.x=190;z.y=210;
 const projected=formationProjection(S,{kind:'place'});a(projected.state!==S&&projected.state.drag===null&&S.drag.u===z,'Legal drag projection does not mutate state');
 a(!formationModel(projected.state).links.some(l=>l.rule.id==='boneguard'&&l.target===w),'Moving away previews lost protection');
 const removal=formationProjection(S,{kind:'bench'});a(!removal.state.units.includes(z)&&S.units.includes(z),'Reserve removal preview does not move unit');
 const invalid=formationProjection(S,{kind:'bad'});a(!formationModel(invalid.state).links.some(l=>l.source===z),'Invalid placement never promises a bonus');
 z.x=180;z.y=100;S.drag=null;
 const bench=Object.assign(makeUnit('W',1),{x:175,y:105});S.bench[0]=bench;S.drag={u:bench,from:'bench',moved:true,ox:0,oy:292};
 const deploy=formationProjection(S,{kind:'place'});a(deploy.state.units.includes(bench)&&!S.units.includes(bench),'Reserve deployment preview is virtual');S.drag=null;S.bench[0]=null;
 formationSync();return checks;
});checks.push(...report);
await page.screenshot({path:dir+'/formation-links.png'});
await page.setViewportSize({width:844,height:390});await page.waitForTimeout(250);assert.ok(await page.locator('#formationToggle').isVisible());await page.screenshot({path:dir+'/formation-compact.png'});
await page.evaluate(()=>{S.phase='fight';formationSync();});assert.ok(await page.locator('#formationPlanner').isHidden());checks.push('Planner hidden in fight');
await page.evaluate(()=>{S.phase='prep';formationSync();});await page.locator('#formationToggle').click();assert.equal(await page.locator('#formationToggle').getAttribute('aria-pressed'),'false');assert.ok(await page.locator('#formationLegend').isHidden());checks.push('Toggle restores clean field');
assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks,errors}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
