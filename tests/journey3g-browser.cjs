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
 await page.screenshot({path:dir+'/mobile-reduced-motion.png'});await page.locator('#journeyContinue').click();assert.equal(await page.evaluate(()=>S.phase),'prep');
 assert.deepEqual(errors,[]);const report={assets,modelCases:model,runs,mobile:true,reducedMotion:true,errors,scope:'Simulated wave victories through real endWave; not full combat.'};fs.writeFileSync(dir+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
 }finally{if(browser)await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
