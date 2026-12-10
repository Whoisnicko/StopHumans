'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='warlord-release-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});








const report=await page.evaluate(()=>{
 const out=[],a=(v,m)=>{if(!v)throw Error(m);out.push(m);};
 a(invasionRequested(false,5)===1,'Director default for new regional campaigns');a(invasionRequested(false,10)===0&&invasionRequested(true,5)===0,'Classic and sandbox default preserved');
 let ledger={invasionVersion:1};a(invasionKillReward(1,ledger)===0&&ledger.soulHalfCarry===1,'First half stored');a(invasionKillReward(1,ledger)===1&&ledger.soulHalfCarry===0,'Second kill pays one soul');a(invasionKillReward(5,ledger)===2&&ledger.soulHalfCarry===1,'Odd batch carries');let saved=JSON.parse(JSON.stringify(ledger));a(invasionKillReward(1,saved)===1&&saved.soulHalfCarry===0,'Carry survives serialization');a(invasionKillReward(3,{invasionVersion:0})===3,'Legacy kill rewards preserved');a(invasionSoulLabel(1,ledger)==='+1.5 souls','Harvest bonus preserved in feedback');
 closeFront();sessionRunId=uid();runName='Aggro QA';newGame(false,'warlord',null,5,'valley','normal');startRun(2);a(S.nextQueue.length===14,'Default campaign actual new queue');S.spinsLeft=0;startFight();S.queue=[];S.spawnT=999;S.altarCd=999;S.units=[];S.enemies=[];
 const h=S.hero;h.status='active';h.hp=h.maxHp;h.x=250;h.y=130;h.cd=999;
 const foe=(x,y,kind='sol')=>({kind,x,y,r:11,hp:100,maxHp:100,sp:32,dmg:1,cd:999,range:150,armor:0,root:0,flash:0,kbv:0});
 a(typeof WR31_COMBO!=='undefined'&&WR31_COMBO.active(h),'Triple combo enabled in latest campaign');
 a(typeof WR31_LAYERS!=='undefined'&&typeof WR31_AUDIO!=='undefined','Visual and audio integration loaded');
 a(talentHeroStats(h).range===44,'Approved increased attack reach');
 a(WR31_COMBO.stage(3).maxTargets===5,'Approved finisher target cap');
 a(WR31_COMBO.bonus(18,100,false,3)===8,'Current-HP finisher');
 const front=foe(290,130),side=foe(285,145),rear=foe(210,130);
 S.enemies=[front,side,rear];const selected=WR31_COMBO.targets(h,S.enemies,talentHeroStats(h),{x:1,y:0},1,front);
 a(selected.includes(front)&&selected.includes(side)&&!selected.includes(rear),'Frontal area excludes rear target');
 S.enemies=[];
 const e=foe(180,130);S.enemies=[e];a(!warlordEnemyTargets(e,'melee').includes(h),'No proximity aggro');a(!warlordEnemyTargets(e,'support').includes(h),'Cleric support ignores roaming hero');a(warlordEnemyTargets(foe(180,130,'bal'),'ranged').includes(h),'Ranged normal attack remains');a(!warlordEnemyTargets(foe(450,130,'bal'),'ranged').includes(h),'Out of range shooter ignores hero');
 const x=e.x;update(.05);a(e.x<x,'Actual enemy advances toward altar despite Warlord behind it');
 const contact=foe(h.x+20,h.y);a(warlordEnemyTargets(contact,'melee').includes(h),'Contact attacks remain');
 a(warlordTauntLeashed({x:200,y:130,heroTauntOriginX:190,heroTauntOriginY:130},h),'Explicit taunt within leash');a(!warlordTauntLeashed({x:200,y:130,heroTauntOriginX:100,heroTauntOriginY:130},h),'Taunt travel capped');a(!warlordTauntLeashed({x:100,y:130},h),'Taunt breaks on distance');
 S.phase='prep';S.soulHalfCarry=1;const snap=snapshot();a(snap.state.soulHalfCarry===1&&snap.state.invasionVersion===1,'Actual campaign snapshot preserves ledger');
 return out;
});checks.push(...report);
await page.goto('http://127.0.0.1:'+server.address().port+'/?invasion=legacy',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});assert.ok(await page.evaluate(()=>invasionRequested(false,5)===0));checks.push('Legacy comparison URL');
assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks,errors}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
