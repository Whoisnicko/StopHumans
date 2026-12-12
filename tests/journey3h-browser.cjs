'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=process.cwd(),dir='journey3g-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.ogg':'audio/ogg','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end()}});
(async()=>{let browser;const errors=[],runs=[];try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));
 await page.goto('http://127.0.0.1:'+server.address().port+'/?testMode=on',{waitUntil:'load'});
 await page.locator('#artLoading').waitFor({state:'detached',timeout:40000});
 const atlas=await page.evaluate(async()=>{const frames=await JourneyExpedition.walkFrames();if(!frames||frames.length!==12)throw Error('walk frame cache unavailable');const source=new Image();source.src='assets/winter-regent-r31-walk-atlas.png';await source.decode();const canvas=document.createElement('canvas');canvas.width=384;canvas.height=256;const ctx=canvas.getContext('2d');for(let i=0;i<12;i++){ctx.clearRect(0,0,384,256);ctx.drawImage(source,i%4*384,Math.floor(i/4)*256,384,256,0,0,384,256);const original=ctx.getImageData(0,0,384,256).data;const im=new Image();im.src=frames[i];await im.decode();ctx.clearRect(0,0,384,256);ctx.drawImage(im,0,0);const decoded=ctx.getImageData(0,0,384,256).data;for(let j=0;j<original.length;j++)if(Math.abs(original[j]-decoded[j])>1)throw Error('atlas frame parity '+i+' pixel '+j);}return frames.length;});assert.equal(atlas,12);console.log('3H.2C.1 original atlas frame parity '+atlas);
 const cameraCases=await page.evaluate(()=>{let count=0;for(const base of [[0,0,1000,520],[0,62,380,405],[620,62,380,405]])for(const native of [true,false])for(const x of [100,500,900])for(const y of [130,260,390])for(const t of [0,.25,.5,.75,1]){const v=JourneyExpedition.cameraFrame(base,x,y,t,native);if(v.some(n=>!Number.isFinite(n))||v[0]<0||v[1]<0||v[0]+v[2]>1000.001||v[1]+v[3]>520.001)throw Error('camera bounds');if((t===0||t===1)&&v.some((n,i)=>Math.abs(n-base[i])>.001))throw Error('camera restore');count++;}return count;});assert.equal(cameraCases,270);console.log('3H.2C camera cases '+cameraCases);
 const assets=await page.evaluate(async()=>{const result={};for(const id of JOURNEY3G_REGIONS){const im=new Image();im.src='assets/journey/3g-'+id+'.webp';await im.decode();result[id]=[im.naturalWidth,im.naturalHeight]}for(const src of ['assets/visual-lab/winter-regent-r31-guard.png','assets/journey/3g-summoner.webp']){const im=new Image();im.src=src;await im.decode();result[src]=[im.naturalWidth,im.naturalHeight]}return result;});
 for(const id of ['valley','forest','frozen','ashen','cathedral'])assert.deepEqual(assets[id],[1600,832]);
 const model=await page.evaluate(()=>{let count=0;for(let seed=1;seed<=100;seed++)for(const limit of [5,10])for(const version of [0,1,2]){const rows=Journey.generate(seed,limit,version);if(rows.length!==limit-1||JSON.stringify(rows)!==JSON.stringify(Journey.generate(seed,limit,version)))throw Error('route model');for(let w=1;w<limit;w++)if(rows[w-1].map(n=>n.id).join(',')!=='w'+w+'-l,w'+w+'-r')throw Error('ids');count++;}return count;});
 for(const hero of ['warlord','sorcerer'])for(const region of ['valley','forest','frozen','ashen','cathedral']){
  await page.evaluate(({hero,region})=>{closeFront();sessionRunId=uid();runName='Journey QA';newGame(false,hero,null,5,region,'normal');startRun(0);tutorialStop('skipped');S.spinsLeft=0;startFight();endWave();},{hero,region});
  const state=await page.evaluate(()=>({phase:S.phase,wave:S.wave,route:S.campaign.route.slice(),ids:journeyOptions().map(n=>n.id),gold:S.gold,wall:S.wallHp,seed:S.campaign.seed}));
  assert.equal(state.phase,'journey');assert.equal(state.wave,2);assert.deepEqual(state.route,[]);
  assert.equal(await page.locator('.j-map-wide .j3g-art').getAttribute('href'),'assets/journey/3g-'+region+'.webp');
  assert.deepEqual(await page.locator('.j-choice').evaluateAll(els=>els.map(el=>el.dataset.journeyChoose)),state.ids);
  assert.equal(await page.evaluate(()=>{const s=JSON.stringify(S.campaign);journeyMap();return JSON.stringify(S.campaign)===s}),true);
  assert.equal(await page.evaluate(()=>journeyChoose('invalid')),false);
  await page.locator('.j-choice').first().click();await page.locator('#journeyContinue').waitFor({state:'visible'});await page.waitForFunction(()=>!document.getElementById('journeyContinue').disabled);
  assert.equal(await page.evaluate(()=>journeyChoose(journeyOptions()[1].id)),false);
  assert.equal(await page.evaluate(()=>S.campaign.route[0]),state.ids[0]);
  if(hero==='warlord')await page.screenshot({path:dir+'/'+region+'.png'});
  await page.locator('#journeyContinue').click();
  const after=await page.evaluate(()=>({phase:S.phase,wave:S.wave,route:S.campaign.route.slice(),gold:S.gold,wall:S.wallHp,valid:validSave(loadedSave)}));
  assert.equal(after.phase,'prep');assert.equal(after.wave,2);assert.deepEqual(after.route,[state.ids[0]]);assert.equal(after.gold-state.gold,3);assert.equal(after.valid,true);assert.equal(await page.evaluate(()=>journeyContinue()),false);
  runs.push({hero,region,before:state,after});
 }
 await page.evaluate(()=>{closeFront();sessionRunId=uid();runName='Journey mobile QA';newGame(false,'warlord',null,10,'valley','normal');startRun(0);tutorialStop('skipped');S.spinsLeft=0;startFight();endWave();});
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await page.locator('.j-map-focus').isVisible(),true);assert.equal(await page.locator('.j-map-wide').isVisible(),false);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.locator('.j-choice').first().focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>!document.getElementById('journeyContinue').disabled);
 assert.equal(await page.locator('.j-map-focus .j-travel-3g').evaluate(el=>getComputedStyle(el).animationName),'none');
 const mobileFit=await page.locator('.j-map-focus').evaluate((svg)=>{const b=svg.getBoundingClientRect(),v=svg.viewBox.baseVal,m=svg.getScreenCTM(),p=new DOMPoint(v.x,v.y).matrixTransform(m),q=new DOMPoint(v.x+v.width,v.y+v.height).matrixTransform(m);return {width:b.width,height:b.height,errors:[Math.abs(p.x-b.left),Math.abs(p.y-b.top),Math.abs(q.x-b.right),Math.abs(q.y-b.bottom)],uniform:Math.abs(m.a-m.d)<.001}});assert.ok(mobileFit.uniform&&Math.max(...mobileFit.errors)<2,'mobile fit '+JSON.stringify(mobileFit));console.log('3H.2C mobile fit '+JSON.stringify(mobileFit));await page.screenshot({path:dir+'/mobile-reduced-motion.png'});await page.locator('#journeyContinue').click();assert.equal(await page.evaluate(()=>S.phase),'prep');

 // JOURNEY.3G.1: full campaign lifecycle, not a combat bot. Isolated test storage.

 // Real motion evidence before reduced-motion matrix.
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.setViewportSize({width:1440,height:900});
 const motionRows=[];
 for(const hero of ['warlord','sorcerer'])for(const region of ['valley','forest','frozen','ashen','cathedral']){
  await page.evaluate(({hero,region})=>{closeFront();sessionRunId=uid();runName='3H motion QA';newGame(false,hero,null,5,region,'normal');startRun(0);tutorialStop('skipped');S.spinsLeft=0;startFight();endWave();},{hero,region});
  await page.locator('.j-choice').first().click();
  const marker=page.locator('.j-map-wide [data-j3h-convoy]');
  await marker.waitFor();
  await page.waitForFunction(()=>{const e=document.querySelector('.j-map-wide [data-j3h-convoy]');return e&&+e.dataset.progress>.12&&+e.dataset.progress<.9;});

  await page.waitForFunction(()=>document.querySelector('.j-map-wide [data-j3h-convoy]')?.dataset.motion==='done');
  const info=await marker.evaluate(el=>({metrics:JSON.parse(el.dataset.metrics),progress:el.dataset.progress,point:el.getAttribute('transform'),end:[+el.dataset.x,+el.dataset.y],hero:el.dataset.hero}));
  assert.equal(info.progress,'1.000');assert.equal(info.point,'translate('+info.end.join(' ')+')');assert.equal(info.hero,hero);if(hero==='warlord')assert.notEqual(await marker.getAttribute('data-walk-frame'),null,'walk animation must actually use cached frames');console.log('3H measured '+JSON.stringify({region,...info}));motionRows.push({region,...info});fs.writeFileSync(dir+'/3h-motion.json',JSON.stringify(motionRows,null,2));assert.ok(info.metrics.frames>=10,'insufficient animation samples');assert.ok(info.metrics.mean<20,'mean interval regression');assert.ok(info.metrics.p95<50,'travel p95 exceeds 50ms');await page.screenshot({path:dir+'/3h-'+hero+'-'+region+'-arrival.png'});
  await page.locator('#journeyContinue').click();
 }
 fs.writeFileSync(dir+'/3h-motion.json',JSON.stringify(motionRows,null,2));console.log('JOURNEY.3H MOTION '+JSON.stringify(motionRows));

 // Separately capture motion, without contaminating the timing gate.
 const vctx=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:dir+'/video',size:{width:960,height:600}}});
 try{
 const vp=await vctx.newPage();vp.on('pageerror',e=>errors.push(String(e.stack||e)));
 await vp.goto('http://127.0.0.1:'+server.address().port+'/?testMode=on',{waitUntil:'load'});await vp.locator('#artLoading').waitFor({state:'detached',timeout:40000});
 for(const hero of ['warlord','sorcerer']){
 await vp.evaluate(hero=>{closeFront();sessionRunId=uid();runName='3H recording';newGame(false,hero,null,5,'frozen','normal');startRun(0);tutorialStop('skipped');S.spinsLeft=0;startFight();endWave();},hero);
 await vp.locator('.j-choice').first().click();await vp.waitForFunction(()=>{const e=document.querySelector('.j-map-wide [data-j3h-convoy]');return e&&+e.dataset.progress>.1&&+e.dataset.progress<.95;});const desktopFit=await vp.locator('.j-map-wide').evaluate((svg)=>{const b=svg.getBoundingClientRect(),v=svg.viewBox.baseVal,m=svg.getScreenCTM(),p=new DOMPoint(v.x,v.y).matrixTransform(m),q=new DOMPoint(v.x+v.width,v.y+v.height).matrixTransform(m);return {width:b.width,height:b.height,errors:[Math.abs(p.x-b.left),Math.abs(p.y-b.top),Math.abs(q.x-b.right),Math.abs(q.y-b.bottom)],uniform:Math.abs(m.a-m.d)<.001}});assert.ok(desktopFit.uniform&&Math.max(...desktopFit.errors)<2,'classic fit '+JSON.stringify(desktopFit));console.log('3H.2C classic fit '+JSON.stringify(desktopFit));await vp.screenshot({path:dir+'/3h-'+hero+'-frozen-travel.png'});await vp.waitForFunction(()=>document.querySelector('.j-map-wide [data-j3h-convoy]')?.dataset.motion==='done');await vp.locator('#journeyContinue').click();
 }
 }finally{await vctx.close();}
 await page.emulateMedia({reducedMotion:'reduce'});
 const campaigns=[],coverage={},rollback=[];
 await page.setViewportSize({width:1440,height:900});
 const state=()=>page.evaluate(()=>({phase:S.phase,wave:S.wave,route:S.campaign.route.slice(),gold:S.gold,wall:S.wallHp,wallMax:S.wallMax,army:S.units.length+S.bench.filter(Boolean).length,claimed:S.campaign.claimedWaveRewards.slice(),valid:validSave(loadedSave)}));
 const matrix=[];
 for(const hero of ['warlord','sorcerer']){
  for(const region of JOURNEY_REGIONS())for(const difficulty of ['normal','veteran','nightmare'])matrix.push({hero,region,difficulty,limit:5,side:matrix.length%2});
  for(const side of [0,1])matrix.push({hero,region:'valley',difficulty:'normal',limit:10,side});
 }
 function JOURNEY_REGIONS(){return ['valley','forest','frozen','ashen','cathedral'];}
 for(const cfg of matrix){
  await page.evaluate(({hero,region,difficulty,limit})=>{closeFront();sessionRunId=uid();runName='Journey full QA';newGame(false,hero,null,limit,region,difficulty);startRun(0);tutorialStop('skipped');},cfg);
  const expected=[],claims=[],records=[];
  for(let w=1;w<=cfg.limit;w++){
   assert.equal(await page.evaluate(()=>S.wave),w);
   const queue=await page.evaluate(()=>({length:S.nextQueue.length,boss:S.nextQueue.filter(e=>e.boss||e.bossId).map(e=>e.bossId||e.kind)}));
   assert.ok(queue.length>0);
   await page.evaluate(()=>{S.spinsLeft=0;startFight();if(S.phase!=='fight')throw Error('fight did not start');endWave();});
   if(w===cfg.limit){
    assert.equal(await page.evaluate(()=>S.phase),'win');
    assert.deepEqual((await state()).route,expected);
    await page.locator('[data-act="endcard"]').first().click();
    assert.equal(await page.evaluate(()=>campaignEndClaimed()),true);
    assert.equal(await page.evaluate(()=>{const saved=JSON.parse(JSON.stringify(loadedSave));if(!validSave(saved))return false;restore(saved);return S.phase==='win'&&campaignEndClaimed();}),true);
    records.push({wave:w,queue,terminal:true});break;
   }
   if(w%2===0){
    assert.equal(await page.evaluate(()=>S.phase),'reward');
    await page.locator('[data-act="reward"]').first().click();
    claims.push(w);
   }
   const before=await state();assert.equal(before.phase,'journey');assert.deepEqual(before.claimed,claims);assert.deepEqual(before.route,expected);
   const choice=await page.evaluate(side=>{const n=journeyOptions()[side];return {id:n.id,icon:n.icon,reward:ROUTE_REWARDS[n.icon],merchant:!!n.merchant,overflow:BAL6.overflow(S)};},(cfg.side+w)%2);
   assert.equal(await page.locator('.j-map-wide .j3g-art').getAttribute('href'),'assets/journey/3g-'+cfg.region+'.webp');
   if(!rollback.length){
    const failed=await page.evaluate(id=>{const write=campaignWrite,route=JSON.stringify(S.campaign),saved=loadedSave;try{campaignWrite=()=>false;return journeyChoose(id)===false&&JSON.stringify(S.campaign)===route&&loadedSave===saved;}finally{campaignWrite=write;}},choice.id);
    assert.equal(failed,true);rollback.push('selection');
   }
   await page.locator('[data-journey-choose="'+choice.id+'"]').click();await page.waitForFunction(()=>!document.getElementById('journeyContinue')?.disabled);
   expected.push(choice.id);
   assert.equal(await page.evaluate(()=>{const saved=JSON.parse(JSON.stringify(loadedSave));if(!validSave(saved))return false;restore(saved);return S.phase==='journey'&&!!journeySelected();}),true);
   assert.deepEqual((await state()).route,expected);
   if(rollback.length===1){
    const failed=await page.evaluate(()=>{const write=campaignWrite,saved=loadedSave,signature=()=>JSON.stringify([S.phase,S.gold,S.wallHp,S.units,S.bench,S.campaign]);const before=signature();try{campaignWrite=()=>false;return journeyContinue()===false&&signature()===before&&loadedSave===saved;}finally{campaignWrite=write;}});
    assert.equal(failed,true);rollback.push('reward');
   }
   await page.locator('#journeyContinue').click();
   const after=await state();assert.equal(after.phase,'prep');assert.equal(after.wave,w+1);assert.equal(after.valid,true);assert.deepEqual(after.route,expected);
   const delta=choice.reward.souls+(choice.reward.recruit&&after.army===before.army?choice.overflow:0);
   assert.equal(after.gold-before.gold,delta);
   assert.equal(after.wall,Math.min(before.wallMax,before.wall+(choice.reward.heal||0)));
   if(choice.reward.recruit)assert.ok([0,1].includes(after.army-before.army));
   assert.equal(await page.evaluate(()=>journeyContinue()),false);
   assert.equal(await page.evaluate(()=>{const saved=JSON.parse(JSON.stringify(loadedSave));const gold=S.gold;restore(saved);return S.phase==='prep'&&S.gold===gold;}),true);
   coverage[choice.icon]=(coverage[choice.icon]||0)+1;
   records.push({wave:w,queue,choice:choice.id,icon:choice.icon,merchant:choice.merchant,goldDelta:delta});
  }
  campaigns.push({...cfg,records,route:expected,claims});
 }
 assert.equal(campaigns.length,34);assert.deepEqual(rollback,['selection','reward']);
 const fullReport={campaigns,coverage,rollback,scope:'Native campaign lifecycle with simulated victories; serialized save restoration in testMode, not browser reload or combat balance.'};
 fs.writeFileSync(dir+'/campaign-validation.json',JSON.stringify(fullReport,null,2));console.log('JOURNEY.3G.1 '+JSON.stringify({campaigns:campaigns.length,coverage,rollback}));

 assert.deepEqual(errors,[]);const report={assets,modelCases:model,runs,mobile:true,reducedMotion:true,errors,scope:'Simulated wave victories through real endWave; not full combat.'};fs.writeFileSync(dir+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
 }finally{if(browser){for(const ctx of browser.contexts())await ctx.close();await browser.close();}server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
