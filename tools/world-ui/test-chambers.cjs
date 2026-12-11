'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=process.cwd(),out='world-ui-2a-evidence';fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.ogg':'audio/ogg'};
const server=http.createServer((req,res)=>{try{const url=new URL(req.url,'http://localhost'),p=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));if(!p.startsWith(root+path.sep))return res.writeHead(403).end();fs.stat(p,(e,s)=>{if(e||!s.isFile())return res.writeHead(404).end();res.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res)})}catch{return res.writeHead(400).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),url='http://127.0.0.1:'+server.address().port+'/';
try{for(const [width,height] of [[1366,768],[1920,1080],[2560,1440],[390,844],[844,390]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto(url,{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
 const back=page.locator('#worldSharedBack'),home=page.locator('#homeView');await home.waitFor({state:'visible'});assert.equal(await back.isVisible(),false);
 const open=async(selector,target)=>{await page.locator(selector).click();await page.locator(target).waitFor({state:'visible'});await back.waitFor({state:'visible'});};
 await open('#homeView [data-chamber="hub"]','#heroChambersView');
 const baseline=await back.boundingBox();assert.ok(baseline&&Math.abs(baseline.x-16)<=1&&Math.abs(baseline.y-16)<=1);
 assert.equal(await page.locator('#heroChambersView .hc-door').first().getAttribute('class').then(x=>x.includes('hc-martial')),true);
 const noOverflow=async()=>{assert.ok(await page.locator('#front').evaluate(el=>el.scrollWidth<=el.clientWidth+3),'front horizontal overflow');};
 await noOverflow();await page.screenshot({path:out+'/'+width+'x'+height+'-hub.png'});
 await open('#heroChambersView [data-chamber="warlord"]','#warlordChamberView');assert.deepEqual(await back.boundingBox(),baseline);
 await back.click();await page.locator('#heroChambersView').waitFor({state:'visible'});await open('#heroChambersView [data-chamber="summoner"]','#summonerChamberView');assert.deepEqual(await back.boundingBox(),baseline);await noOverflow();await page.screenshot({path:out+'/'+width+'x'+height+'-summoner.png'});await page.keyboard.press('Escape');await page.locator('#heroChambersView').waitFor({state:'visible'});await back.click();await home.waitFor({state:'visible'});
 await open('#homeView [data-chamber="warlord"]','#warlordChamberView');await page.screenshot({path:out+'/'+width+'x'+height+'-warlord.png'});await back.click();await home.waitFor({state:'visible'});
 if(width===1366){for(const [sel,target] of [['[data-front="settings"]','#settingsView'],['[data-front="credits"]','#creditsView'],['.world-sanctum','#sanctumView'],['.world-codex','#codexView'],['.world-treasury','#treasuryView'],['.world-scores','#scoresView'],['#sandboxEnter','#academyView']]){await open('#homeView '+sel,target);assert.deepEqual(await back.boundingBox(),baseline);await back.click();await home.waitFor({state:'visible'});}await page.locator('#newGameBtn').click();await page.locator('#campaignMapView').waitFor({state:'visible'});assert.equal(await back.isVisible(),false);}
 assert.deepEqual(errors,[]);console.log(width+'x'+height+' PASS navigation, layout and native routes');await page.close();
 }}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1)});
