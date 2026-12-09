'use strict';
// Browser-runtime experiment. Same roster budget, fixed queue + spawn lanes, no campaign writes.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const config=require('./composition-game3e-data.json'),root=path.resolve(__dirname,'../..'),dir=path.join(root,'game3e-evidence');
fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.json':'application/json','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const url=new URL(req.url,'http://localhost'),p=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));if(!p.startsWith(root+path.sep))return res.writeHead(403).end();fs.stat(p,(err,st)=>{if(err||!st.isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const results=[],errors=[];
 try{
  for(const snipe of [true,false]){
   const ctx=await browser.newContext({viewport:{width:1440,height:900}}),page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e.stack||e)));
   await page.goto('http://127.0.0.1:'+server.address().port+'/?snipe='+ (snipe?'on':'off'),{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
   const rows=await page.evaluate(({config,snipe})=>{
    const rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};};
    const insist=(v,msg)=>{if(!v)throw Error(msg);},rows=[],originalRandom=Math.random,originalReset=sandboxResetBattle;
    insist(SNIPE_RULES.damage===10,'Unexpected Snipe damage');insist(snipeEnabled({})===snipe,'Snipe toggle mismatch');
    try{
     for(const scenario of config.scenarios)for(const seed of config.seeds){
      Math.random=rng(seed);const queue=rollWave(scenario.wave,scenario.region,'normal');
      const laneRng=rng(seed^0x9e3779b9),lanes=queue.map(()=>laneRng());
      for(const army of config.armies){
       Math.random=rng(seed^0x12345678);
       closeFront();sessionRunId='composition-lab';runName='Composition Lab';newGame(true,'sorcerer',null,5,scenario.region,'normal');startRun(2);
       S.sandboxGod=false;S.relic=null;S.wave=scenario.wave;S.units=[];S.bench=[null,null,null];S.maxUnits=8;S.kills=0;S.nextQueue=queue.map(q=>({...q}));
       const front=zoneMax()-12,mid=front-57,rear=mid-57;
       const xy=[[rear,100],[rear,190],[mid,100],[mid,190],[front,100],[front,190]];
       for(let i=0;i<army.types.length;i++){const u=makeUnit(army.types[i],config.rank),[x,y0]=xy[i],y=fieldY(y0,radius(u)+8,WORLD_H-radius(u)-12,scenario.region);insist(canStand(u,x,y).ok,'Invalid formation '+army.id+' '+i+' at '+x+','+y+' zone='+zoneMax());Object.assign(u,{x,y,hx:x,hy:y,cd:.3});S.units.push(u);}
       const initial=S.units.slice(),initialHP=initial.reduce((n,u)=>n+u.hp,0),links=formationModel(S).links.length;let terminal=null,spawnIndex=0,nextSpawn=0,maxSkeletons=0,snipeShots=0;
       // Capture before sandbox reset revives units and removes summons. No campaign reward path.
       sandboxResetBattle=message=>{terminal=message.startsWith('Wave completed')?'cleared':'altar-defeated';S.phase='labComplete';};
       startFight();insist(S.phase==='fight','Failed to start actual combat');
       for(let step=0;step<Math.ceil(config.timeout/config.step)&&!terminal;step++){
        // Fix only arrival lanes and schedule to compare exactly the same invasion. All attacks, movement, damage, cooldowns, spells, deaths and altar rules use production update().
        S.spawnT=1e9;
        if(S.queue.length&&S.fightT+1e-8>=nextSpawn&&sbStressCanSpawn(S)){
         const q=S.queue.shift(),[lo,hi]=walkableBand(scenario.region,30,WORLD_H-28);
         S.enemies.push({...q,maxHp:q.hp,x:invasionX(worldW()),y:lo+(hi-lo)*lanes[spawnIndex++],cd:0,flash:0,root:0,ph:0});
         nextSpawn=S.fightT+sbStressSpawnDelay(S,q.kind);
        }
        const previous=new Set(S.shots);update(config.step);
        for(const shot of S.shots)if(shot.snipe&&!previous.has(shot))snipeShots++;
        maxSkeletons=Math.max(maxSkeletons,S.units.filter(u=>u.type==='K'&&!u.down&&u.hp>0).length);
        S.fx=S.fx.filter(f=>(f.t-=config.step)>0).slice(-120);S.parts=[];S.floats=[];
       }
       const alive=initial.filter(u=>!u.down&&u.hp>0);
       rows.push({scenario:scenario.id,seed,army:army.id,snipe,outcome:terminal||'timeout',seconds:+S.fightT.toFixed(2),altar:Math.max(0,S.wallHp),survivors:alive.length,remainingHP:+alive.reduce((n,u)=>n+u.hp,0).toFixed(2),initialHP,kills:S.kills,spawned:spawnIndex,totalEnemies:queue.length,initialLinks:links,maxSkeletons,snipeShots,queueKey:queue.map(q=>q.kind).join(','),laneKey:lanes.map(x=>x.toFixed(6)).join(',')});
       S.phase='prep';
      }
     }
    }finally{Math.random=originalRandom;sandboxResetBattle=originalReset;if(S)S.phase='prep';}
    return rows;
   },{config,snipe});
   results.push(...rows);await ctx.close();
  }
  const expected=config.scenarios.length*config.seeds.length*config.armies.length*2;assert.equal(results.length,expected);assert.equal(errors.length,0,errors.join('\n'));
  for(const scenario of config.scenarios)for(const seed of config.seeds){const rows=results.filter(r=>r.scenario===scenario.id&&r.seed===seed);assert.equal(new Set(rows.map(r=>r.queueKey)).size,1);assert.equal(new Set(rows.map(r=>r.laneKey)).size,1);}
  assert.ok(results.filter(r=>!r.snipe).every(r=>r.snipeShots===0));assert.ok(results.some(r=>r.snipe&&r.snipeShots>0),'Expected real Snipe shots in at least one trial');
  assert.ok(results.every(r=>Number.isFinite(r.seconds)&&Number.isFinite(r.remainingHP)&&r.altar>=0&&r.survivors<=6));
  const summary=[];for(const scenario of config.scenarios)for(const army of config.armies)for(const snipe of [true,false]){const a=results.filter(r=>r.scenario===scenario.id&&r.army===army.id&&r.snipe===snipe);summary.push({scenario:scenario.id,army:army.id,snipe,n:a.length,cleared:a.filter(r=>r.outcome==='cleared').length,altarDefeats:a.filter(r=>r.outcome==='altar-defeated').length,timeouts:a.filter(r=>r.outcome==='timeout').length,meanAltar:+mean(a.map(r=>r.altar)).toFixed(2),meanSurvivors:+mean(a.map(r=>r.survivors)).toFixed(2),meanSeconds:+mean(a.map(r=>r.seconds)).toFixed(2),meanKills:+mean(a.map(r=>r.kills)).toFixed(2),meanSnipeShots:+mean(a.map(r=>r.snipeShots)).toFixed(2)});}
  fs.writeFileSync(path.join(dir,'trials.json'),JSON.stringify(results,null,2));fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify({config,summary},null,2));
  const keys=Object.keys(summary[0]);fs.writeFileSync(path.join(dir,'summary.csv'),keys.join(',')+'\n'+summary.map(r=>keys.map(k=>r[k]).join(',')).join('\n')+'\n');console.log(JSON.stringify({trials:results.length,summary},null,2));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
