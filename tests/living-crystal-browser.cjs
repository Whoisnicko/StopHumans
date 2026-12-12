'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=process.cwd(),dir='journey3g-evidence/living-crystal';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(root,'.'+(name==='/'?'/index.html':name));if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);}catch(e){res.writeHead(404);res.end();}});
(async()=>{let browser;const report=[];try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true});
 for(const hero of ['warlord','sorcerer']){
 const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 async function ready(){await page.goto(origin+'/index.html',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!document.getElementById('artLoading')&&typeof sandboxEnter==='function',{},{timeout:90000});}
 async function openMap(region,step){await page.locator('#armyProductionMap').click();const svg=page.locator('#journeyRegionalOverview .j-crystal-regional');await svg.waitFor({state:'visible'});assert.equal(await svg.getAttribute('data-region'),region);assert.equal(await svg.getAttribute('data-step'),String(step));const p=await svg.locator('[data-j3h-convoy]').evaluate(e=>[+e.dataset.x,+e.dataset.y]);assert.deepEqual(p,await page.evaluate(({region,step})=>Object.values(JourneyExpedition.waypoint(region,step)),{region,step}));await page.locator('#journeyOverviewClose').click();return p;}
 await ready();await page.locator('#newGameBtn').click();await page.locator('#armyLaunchNew').click();await page.locator('[data-army5hero="'+hero+'"]').click();
 let previous=await openMap('valley',0);
 const rows=[],regions=['valley','forest','frozen','ashen','cathedral'];
 for(let stage=1;stage<=25;stage++){
  const ri=Math.floor((stage-1)/5),wave=(stage-1)%5+1,region=regions[ri];
  // Controlled completion fixture; real campaign transition, not an autonomous win.
  await page.evaluate(w=>{S.phase='fight';S.queue=[];S.enemies=[];S.wallHp=5;if(w===5)S.army5BossStart=30;endWave();},wave);
  if(stage===25){assert.equal(await page.evaluate(()=>S.army5Run.finished&&!S.army5Run.failed),true);break;}
  const map=page.locator('#ov .j-crystal-regional'),convoy=map.locator('[data-j3h-convoy]');await map.waitFor({state:'visible'});
  assert.equal(await map.getAttribute('data-region'),region);assert.equal(await map.getAttribute('data-step'),String(wave-1));
  const source=await convoy.evaluate(e=>[+e.dataset.x,+e.dataset.y]);assert.deepEqual(source,previous,'crystal teleported between battles');
  const side=stage%2,choice=stage+':'+(side?'supply':'heal'),expected=await page.evaluate(({region,wave,side})=>JourneyExpedition.leg(region,wave-1,side),{region,wave,side});
  if(stage===1){const denied=await page.evaluate(id=>{const write=ArmyJourney.write,old=JSON.stringify([S.army5Run,S.gold,S.wallHp]);ArmyJourney.write=()=>({ok:false,value:null});try{return !ArmyLab.chooseRoute(id)&&JSON.stringify([S.army5Run,S.gold,S.wallHp])===old;}finally{ArmyJourney.write=write;}},choice);assert.equal(denied,true);}
  const before=await page.evaluate(()=>({gold:S.gold,hp:S.wallHp,max:S.wallMax}));await page.locator('[data-army5route="'+choice+'"]').click();
  await page.waitForFunction(()=>{const e=document.querySelector('#ov [data-native-mid]');return e&&+e.dataset.progress>.12&&+e.dataset.progress<.9;});
  const travel=await convoy.evaluate(e=>({t:+e.dataset.progress,pos:e.getAttribute('transform'),start:[+e.dataset.start,+e.dataset.fromY],end:[+e.dataset.x,+e.dataset.y],control:[+e.dataset.cx,+e.dataset.cy],hero:e.dataset.hero}));
  assert.deepEqual(travel.start,source);assert.deepEqual(travel.end,Object.values(expected.to));assert.deepEqual(travel.control,[expected.cx,expected.cy]);assert.equal(travel.hero,hero);
  const coords=travel.pos.match(/-?[0-9.]+/g).map(Number),u=travel.t*travel.t*(3-2*travel.t),v=1-u;
  assert.ok(Math.abs(coords[0]-(v*v*source[0]+2*v*u*expected.cx+u*u*expected.to.x))<1);
  assert.ok(Math.abs(coords[1]-(v*v*source[1]+2*v*u*expected.cy+u*u*expected.to.y))<1);
  assert.equal(await map.locator('[data-regional-leg="'+(wave-1)+':'+side+'"]').getAttribute('class'),'j-chosen');
  const committed=await page.evaluate(id=>({saved:ArmyJourney.read(localStorage).value.run.route.includes(id),blocked:!ArmyLab.beforeFight(),duplicate:!ArmyLab.chooseRoute(id),gold:S.gold,hp:S.wallHp}),choice);assert.deepEqual(committed,{saved:true,blocked:true,duplicate:true,gold:before.gold+(side?6:0),hp:Math.min(before.max,before.hp+(side?0:2))});
  if(wave===1)await page.screenshot({path:dir+'/'+hero+'-'+region+'-travel.png'});
  if(stage===1){await ready();await page.locator('#newGameBtn').click();await page.locator('#armyLaunchResume').click();assert.equal(await page.evaluate(id=>ArmyJourney.read(localStorage).value.run.route.includes(id),choice),true);assert.equal(await page.evaluate(()=>S.gold),committed.gold);previous=await openMap(region,wave);rows.push({stage,region,hero,source,end:previous,reloadDuringTravel:true});continue;}
  await page.waitForFunction(()=>document.querySelector('#ov [data-native-mid]')?.dataset.motion==='done');
  const arrival=await convoy.evaluate(e=>({pos:e.getAttribute('transform'),metrics:JSON.parse(e.dataset.metrics)}));assert.equal(arrival.pos,'translate('+travel.end.join(' ')+')');assert.ok(arrival.metrics.frames>=10);assert.ok(arrival.metrics.p95<50,'travel frame gap');rows.push({stage,region,hero,source,end:travel.end,metrics:arrival.metrics});
  await page.waitForFunction(()=>!document.querySelector('#ov [data-native-mid]')||document.getElementById('ov').hidden);
  if(wave===5){await page.locator('[data-army5hero="'+hero+'"]').click();previous=await openMap(regions[ri+1],0);}else previous=await openMap(region,wave);
 }
 assert.equal(rows.length,24);assert.deepEqual(errors,[]);report.push({hero,rows,errors});fs.writeFileSync(dir+'/report.json',JSON.stringify(report,null,2));await context.close();
 }console.log('LIVING CRYSTAL QA '+JSON.stringify(report.map(r=>({hero:r.hero,choices:r.rows.length,regions:[...new Set(r.rows.map(x=>x.region))],reload:r.rows[0].reloadDuringTravel,errors:r.errors}))));
 }finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
