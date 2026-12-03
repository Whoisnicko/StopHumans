'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='bal6b-browser-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).on('error',()=>res.writeHead(404).end()).pipe(res);}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],checks=[];
 page.on('pageerror',e=>errors.push(String(e.stack||e)));
 try{
 await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.waitForTimeout(750);
 assert.equal(await page.evaluate(()=>typeof BAL6),'object');assert.equal(await page.evaluate(()=>typeof AUDIO4),'object');assert.equal(await page.evaluate(()=>typeof WINTER_REGENT),'object');checks.push('boot/audio/visual symbols');
 const out=await page.evaluate(()=>{
  const result=[];function check(v,n){if(!v)throw Error(n);result.push(n)}
  check(CampaignSave.metadata('lab',{id:'lab',maxWaves:5,routeEconomy:2}).routeEconomy===2,'new route metadata');
  check(CampaignSave.metadata('lab',{id:'lab',maxWaves:5,routeEconomy:1}).routeEconomy===1,'legacy route metadata');
  for(let seed=1;seed<=50;seed++){const rows=Journey.generate(seed,5,2);check(rows.length===4&&rows.every(r=>r.length===2&&r[0].icon==='sanctuary')&&rows.flat().filter(n=>n.merchant).length===2,'journey schedule '+seed)}
  closeFront();sessionRunId=uid();runName='BAL6B test';newGame(false,'warlord',null,5,'valley','normal');check(BAL6.active(S),'new regional candidate');
  check(S.campaign.routeEconomy===2,'regional Journey2');check(S.hero.maxHp===talentHeroStats(S.hero).maxHp,'hero HP parity');
  startRun(0);check(S.phase==='prep'&&S.units.length===2,'relic & initial army');
  const old=JSON.parse(JSON.stringify(S.nextQueue));check(old.length>0,'enemy queue');
  check(BAL6.overflow(S)===1,'overflow candidate '+JSON.stringify({version:S.balanceVersion,campaign:S.campaign,sandbox:S.sandbox}));
  const st=stats('W',1,S.units[0]);check(st.hp>0&&st.dmg>0,'guardian stats');
  check(!BAL6.allowed(S,'bloodfang'),'no wave-one artifact');
  let n=0;while(fieldCount()<S.maxUnits&&n++<20){if(!placeNew(makeUnit('W',1)))break;}
  const src=makeUnit('W',1);check(toBench(src)&&fieldCount()===S.maxUnits,'full field fixture');const target=S.units.find(u=>u.type==='W'&&u.lvl===1);check(!BAL6.mergeAllowed(S,target,src),'capacity guard');while(S.bench.some(x=>!x))check(toBench(makeUnit('A',1)),'fill reserve');const before=S.gold;summon('W');check(S.gold===before+1,'actual overflow payout');
  const seed=S.campaign.seed,merchant=Journey.generate(seed,5,2).flat().find(n=>n.merchant);S.wave=merchant.wave+1;S.campaign.route=[merchant.id];S.gold=100;check(BAL6.journey.schedule(seed)[merchant.wave-1].offers.every(id=>BAL6.allowed(S,id)),'merchant offer gate');const id=BAL6.journey.schedule(seed)[merchant.wave-1].offers[0];check(buyArtifact(id),'actual artifact purchase');check(S.balArtifactWaves[merchant.wave]===id&&!BAL6.allowed(S,id),'one purchase per visit');$('#ov2').hidden=true;
  S.wave=1;S.campaign.route=[];S.spinsLeft=0;startFight();check(S.phase==='fight'&&labPlan?.id==='J','candidate fight start');check(S.queue.length>0,'fight queue');
  const saved=snapshot();check(saved.state.balanceVersion==='J-6B'&&saved.state.balLedger.wave===1,'versioned combat snapshot');check(CampaignSave.decode(saved).state.balanceVersion==='J-6B'&&CampaignSave.decode(saved).state.campaign.routeEconomy===2,'candidate snapshot decode');
  const legacy=JSON.parse(JSON.stringify(saved));delete legacy.state.balanceVersion;legacy.state.campaign.routeEconomy=1;check(!BAL6.active(CampaignSave.decode(legacy).state),'old save retains rules');
  return result;
 });checks.push(...out);
 await page.waitForTimeout(1600);await page.screenshot({path:dir+'/gameplay.png'});assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks:checks.length,errors,details:checks}));
 }finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
