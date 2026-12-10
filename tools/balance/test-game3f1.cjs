'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game3f1-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/?invasion=director',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});







const report=await page.evaluate(()=>{
 const out=[],a=(v,m)=>{if(!v)throw Error(m);out.push(m);};
 const old=[9,11,14,16,11],now=[14,20,28,36,41];
 for(const region of Object.keys(BIOME_DATA))for(let w=1;w<=5;w++){
  const q=rollWave(w,region,'normal',1),legacy=rollWave(w,region);
  a(legacy.length===old[w-1]&&q.length===now[w-1],region+' wave '+w+' counts');
  a(q.filter(e=>e.boss).length===(w===5?1:0),'Boss count '+region+' '+w);
  a(q.filter(e=>e.kind==='bal').length>=1,'Guaranteed Crossbowman '+region+' '+w);
  a(q.filter(e=>e.kind==='bal').every(e=>snipeShooter(e)===(w>=2)),'Snipe gate '+region+' '+w);
  for(const k of new Set(regionalSlots(w,region)))a(q.filter(e=>e.kind===k).length===regionalSlots(w,region).filter(x=>x===k).length,'Regional quota '+k+' '+w);
  a(q.filter(e=>e.invasionGroupStart).length===INVASION_RECIPES[w-1].length,'Group boundaries '+region+' '+w);
  a(q.every(e=>Number.isFinite(e.hp)&&e.hp>0&&e.invasionDelay>0),'Valid enemies '+region+' '+w);
 }
 closeFront();sessionRunId=uid();runName='Invasion QA';newGame(false,'sorcerer',null,5,'valley','normal');startRun(2);
 a(S.invasionVersion===1&&S.nextQueue.length===14,'New experimental campaign uses director');
 a(S.nextQueue.some(e=>e.snipeAllowed===false),'Wave 1 basic ranged only');
 a(invasionGroupMarkup(S).includes('Ranged assault'),'Wave plan shown');
 const snap=snapshot();a(snap.state.invasionVersion===1&&snap.state.nextQueue[0].invasionGroupStart,'Save preserves planned queue');
 S.spinsLeft=0;startFight();a(S.phase==='fight'&&S.queue.length===14,'Actual campaign starts director queue');
 update(.05);a(S.enemies[0]?.invasionGroup===1&&S.spawnT===1.05,'Actual scheduler honors interval');
 S.phase='prep';return out;
});checks.push(...report);await page.screenshot({path:dir+'/invasion.png'});
await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});assert.ok(await page.evaluate(()=>invasionRequested(false,5)===1&&invasionRequested(false,10)===0&&invasionRequested(true,5)===0&&rollWave(1).length===9));checks.push('Default new regional uses director; classic and default sandbox legacy');
assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks,errors}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
