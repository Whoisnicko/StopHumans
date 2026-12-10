'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game3f3a-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});









const report=await page.evaluate(()=>{
 const out=[],a=(v,m)=>{if(!v)throw Error(m);out.push(m);};
 closeFront();sessionRunId=uid();runName='Perfect Defense QA';newGame(false,'warlord',null,5,'valley','normal');startRun(2);
 S.spinsLeft=0;startFight();a(S.phase==='fight'&&S.perfectDefense?.eligible,'Actual startFight arms bonus');
 const u=S.units.find(perfectDefenseGuardian);
 a(!!u,'Has eligible deployed guardian');a(perfectDefenseAward(S)===0,'Cannot claim during invasion');
 const p=S.perfectDefense;const k=makeUnit('K',1);k.temp=true;perfectDefenseFall(k);a(!p.fallen,'Temporary skeleton excluded');
 S.queue=[];S.enemies=[];const before=S.gold;a(perfectDefenseAward(S)===2&&S.gold===before+2,'Clean win awards +2');
 a(perfectDefenseAward(S)===0&&S.gold===before+2,'Duplicate claim denied');
 S.wave=2;perfectDefenseBegin();a(S.perfectDefense.wave===2&&!S.perfectDefense.paid,'Next wave resets ledger');
 S.enemies=[{hp:100,x:worldW()-30,y:100,r:10,kind:'sol',dmg:0,sp:0,cd:999,armor:0}];
 S.spawnT=999;u.hp=0;update(.01);a(S.perfectDefense.fallen&&u.down,'Real death path latches casualty');
 CARDS.festin.play();a(!u.down&&u.hp>0,'Feast revives guardian');S.enemies=[];S.queue=[];a(perfectDefenseAward(S)===0,'Revival cannot restore reward');
 S.wave=3;perfectDefenseBegin();S.perfectDefense.fallen=true;
 const snap=snapshot();a(snap.state.perfectDefense.fallen&&snap.state.perfectDefense.wave===3,'Casualty survives snapshot');
 S.perfectDefense=null;a(perfectDefenseAward(S)===0,'Old mid-wave save fails closed');
 perfectDefenseBegin();S.wallHp=0;a(perfectDefenseAward(S)===0,'Defeat cannot award');S.wallHp=10;
 S.units=[];perfectDefenseBegin();a(!S.perfectDefense.eligible&&perfectDefenseAward(S)===0,'Empty army cannot earn bonus');
 const fake={...S,units:[u],sandbox:true};perfectDefenseBegin(fake);a(fake.perfectDefense===null,'Sandbox excluded');
 S.phase='prep';S.wave=1;S.units=[u];u.down=false;u.hp=u.maxHp;S.spinsLeft=0;startFight();S.enemies=[];S.queue=[];const wallet=S.gold;
 endWave();a(S.gold===wallet+2&&S.wave===2&&S.perfectDefense.paid,'Actual endWave pays before revival and Journey');
 a(perfectDefenseNotice(1).includes('+2 souls'),'Reward is visible in Journey');
 return out;
});checks.push(...report);await page.screenshot({path:dir+'/perfect-defense-journey.png'});
assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks,errors}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
