'use strict';
// Browser-runtime experiment. Same roster budget, fixed queue + spawn lanes, no campaign writes.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const config=require('./invasion-game3f1-data.json'),root=path.resolve(__dirname,'../..'),dir=path.join(root,'game3f1-simulation');
fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.json':'application/json','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const url=new URL(req.url,'http://localhost'),p=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));if(!p.startsWith(root+path.sep))return res.writeHead(403).end();fs.stat(p,(err,st)=>{if(err||!st.isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;

(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const results=[],errors=[];
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));
 await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
 results.push(...await page.evaluate(config=>{
  const rows=[],orig=Math.random,reset=sandboxResetBattle;
  const rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
  try{for(const sc of config.scenarios)for(const seed of config.seeds)for(const [ai,army] of sc.armies.entries())for(const director of [0,1]){
   Math.random=rng(seed);const queue=rollWave(sc.wave,'valley','normal',director);
   Math.random=rng(seed^0x12345678);closeFront();sessionRunId='invasion-lab';runName='Invasion Lab';newGame(true,'sorcerer',null,5,'valley','normal');startRun(2);
   S.sandboxGod=false;S.relic=null;S.wave=sc.wave;S.units=[];S.bench=[null,null,null];S.maxUnits=8;S.kills=0;S.nextQueue=queue.map(q=>({...q}));S.invasionVersion=director;
   const front=zoneMax()-12,mid=front-57,rear=mid-57;
   const ordered=army.slice().sort((a,b)=>'B NAMW'.indexOf(a)-'B NAMW'.indexOf(b));
   // Use exact same adaptive positioning policy in both treatments.
   for(const type of ordered){const u=makeUnit(type,sc.rank);if(!placeNew(u))throw Error('Initial placement failed');}
   const moves=formationPresetPlan('balanced',S);if(!moves)throw Error('No legal lab formation');
   for(const p of moves)Object.assign(p.u,{x:p.x,y:p.y,hx:p.x,hy:p.y,cd:.3});
   const initial=S.units.slice();let terminal=null,lastArrival=0,emptySeconds=0,snipeShots=0,maxAlive=0,maxSkeletons=0;
   sandboxResetBattle=message=>{terminal=message.startsWith('Wave completed')?'cleared':'altar-defeated';S.phase='labComplete';};
   startFight();if(S.phase!=='fight')throw Error('Failed start');const gold=S.gold;
   for(let i=0;i<Math.ceil(config.timeout/config.step)&&!terminal;i++){
    const before=S.queue.length,prev=new Set(S.shots);update(config.step);
    if(S.queue.length<before)lastArrival=S.fightT;
    if(!S.enemies.some(e=>e.hp>0)&&S.queue.length)emptySeconds+=config.step;
    for(const shot of S.shots)if(shot.snipe&&!prev.has(shot))snipeShots++;
    maxAlive=Math.max(maxAlive,S.enemies.length);maxSkeletons=Math.max(maxSkeletons,S.units.filter(u=>u.type==='K'&&!u.down&&u.hp>0).length);
    S.fx=S.fx.filter(f=>(f.t-=config.step)>0).slice(-120);S.parts=[];S.floats=[];
   }
   rows.push({wave:sc.wave,rank:sc.rank,army:ai,seed,director,outcome:terminal||'timeout',seconds:+S.fightT.toFixed(2),lastArrival:+lastArrival.toFixed(2),emptySeconds:+emptySeconds.toFixed(2),altar:Math.max(0,S.wallHp),survivors:initial.filter(u=>!u.down&&u.hp>0).length,enemyCount:queue.length,kills:S.kills,souls:S.gold-gold,snipeShots,maxAlive,maxSkeletons});S.phase='prep';
  }}finally{Math.random=orig;sandboxResetBattle=reset;if(S)S.phase='prep';}return rows;
 },config));
 assert.equal(results.length,config.scenarios.length*2*config.seeds.length*2);assert.equal(errors.length,0,errors.join('\n'));
 assert.ok(results.filter(r=>r.director===1&&r.wave===1).every(r=>r.snipeShots===0));assert.ok(results.some(r=>r.director===1&&r.wave>=2&&r.snipeShots>0));
 const summary=[];for(const sc of config.scenarios)for(const army of [0,1])for(const director of [0,1]){const a=results.filter(r=>r.wave===sc.wave&&r.army===army&&r.director===director);summary.push({wave:sc.wave,army,director,n:a.length,cleared:a.filter(r=>r.outcome==='cleared').length,defeated:a.filter(r=>r.outcome==='altar-defeated').length,timeouts:a.filter(r=>r.outcome==='timeout').length,...Object.fromEntries(['seconds','lastArrival','emptySeconds','altar','survivors','enemyCount','kills','souls','snipeShots','maxAlive','maxSkeletons'].map(k=>[k,+mean(a.map(r=>r[k])).toFixed(2)]))});}
 fs.writeFileSync(path.join(dir,'trials.json'),JSON.stringify(results,null,2));fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify({config,summary},null,2));console.log(JSON.stringify({trials:results.length,summary},null,2));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
