'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='warlord-g5-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});








await page.evaluate(()=>WR31_COMBO_LIVE.prepare());
await page.waitForFunction(()=>WR31_COMBO_LIVE.ready(),{},{timeout:90000});
const report=await page.evaluate(()=>{
 const out=[],a=(v,m)=>{if(!v)throw Error(m);out.push(m);},near=(x,y)=>Math.abs(x-y)<1e-7;
 a(document.querySelector('meta[name="game-version"]').content==='GAME.3F.3A Perfect Defense','Latest gameplay retained');
 a(document.querySelector('meta[name="warlord-visual-version"]').content==='VIS.UI.1D.G.5','Visual build marker');
 a(WR31_COMBO_LIVE.status().cells===137&&WR31_COMBO_LIVE.status().particles===196,'Actual baked sprites and approved frost ready');
 closeFront();sessionRunId=uid();runName='G.5 QA';newGame(false,'warlord',null,5,'valley','normal');startRun(2);S.spinsLeft=0;startFight();S.queue=[];S.spawnT=999;S.altarCd=999;S.units=[];S.enemies=[];
 const h=S.hero;h.status='active';h.hp=h.maxHp;h.x=250;h.y=130;h.cd=0;const d=talentHeroStats(h);
 a(WR31_COMBO_LIVE.active(h),'Live combo active');a(!WR31_COMBO_LIVE.active({classId:'sorcerer'}),'Summoner unchanged');
 const timing=[1,2,3].map(n=>WR31_COMBO_LIVE.timing(n,d.attackInterval));
 a(near(timing.reduce((s,t)=>s+t.cooldown,0),d.attackInterval*3),'Cycle preserves attack interval budget');
 a(near(timing[0].cooldown,d.attackInterval/1.4)&&timing[2].cooldown> d.attackInterval,'Two fast strikes and longer finisher recovery');
 const foe={kind:'sol',x:290,y:130,r:11,hp:10000,maxHp:10000,sp:0,dmg:0,cd:999,range:150,armor:0,root:0,flash:0,kbv:0};
 S.enemies=[foe];HeavyBlade.resetChain(h);const at=S.fightT;
 for(let i=0;i<3;i++){
  const t=timing[i],before=foe.hp;WarlordPrecision.begin(h,foe,d);const v=WarlordPrecision.visual(h);
  a(v.timing.stage===i+1&&near(h.cd,t.cooldown),'Real stage '+(i+1)+' cooldown');
  WarlordPrecision.step(h,d,t.contact-.002);a(foe.hp===before,'No early damage '+(i+1));
  WarlordPrecision.step(h,d,.002);a(foe.hp<before,'Real hit '+(i+1));
  const effect=S.fx.filter(f=>f.k==='wr31Combo').at(-1);a(effect.flowVisual?.stage===i+1,'Visual event bound to actual contact '+(i+1));
  const canv=document.createElement('canvas');canv.width=256;canv.height=180;const c=canv.getContext('2d');c.translate(120,80);
  a(WR31_COMBO_LIVE.drawBody(c,h),'Real Canvas sprite draw '+(i+1));
  if(i===2){const x=effect.x,y=effect.y;h.x+=16;const beforePixels=c.getImageData(0,0,256,180).data.some(x=>x!==0);a(beforePixels,'Real sprite pixels');const frost=document.createElement('canvas');frost.width=1100;frost.height=500;const fc=frost.getContext('2d');a(WR31_COMBO_LIVE.drawImpact(fc,effect,.12),'Real anchored impact draw');a(fc.getImageData(0,0,1100,500).data.some(x=>x!==0),'Real ice impact pixels');a(effect.x===x&&effect.y===y,'Impact stays at contact after hero moves');h.x-=16;}
  WarlordPrecision.step(h,d,t.duration);a(!WarlordPrecision.visual(h),'Animation completes '+(i+1));S.fightT=at+timing.slice(0,i+1).reduce((s,t)=>s+t.cooldown,0);h.cd=0;
 }
 a(HeavyBlade.timing(h).stage===1,'Chain returns to first attack');
 return out;
});checks.push(...report);
await page.screenshot({path:dir+'/integrated.png'});
assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks,errors}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});