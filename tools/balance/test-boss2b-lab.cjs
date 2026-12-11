'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep))return res.writeHead(403).end();fs.stat(p,(err,st)=>{if(err||!st.isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.goto('http://127.0.0.1:'+server.address().port+'/?testMode=on',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
const report=await page.evaluate(()=>{
 const ok=(v,m)=>{if(!v)throw Error(m);};
 closeFront();newGame(true,'sorcerer',null,5,'valley','normal');startRun(0);
 ok(sandboxPickBoss('inquisitor',true),'native Sandbox encounter');ok(S.phase==='fight'&&biomeId(S)==='frozen','Frozen Frontier selected');
 S.sandboxGod=false;const q=S.queue[0];S.queue=[];S.spawnT=999;
 const e={...q,x:worldW()*.75,y:fieldY(WORLD_H*.55,22,WORLD_H-22),hp:100000,maxHp:100000,dmg:10,armor:0,cd:0,flash:0,root:0,ph:0};
 S.enemies=[e];const u=S.units[0];S.units=[u];u.x=worldW()*.35;u.y=e.y;u.hp=u.maxHp=1000;
 bossLabAdvance(e,2);e.hp=71000;bossLabAdvance(e,.1);const crystals=inquisitorCrystals(e,S);
 ok(crystals.length===3&&bossLabHudEnemy(S)===e,'three real targetable crystals and central HUD');
 const before=e.hp;damage(e,100,{pierce:true,quiet:true});ok(Math.abs(before-e.hp-40)<1e-6,'real damage mitigation');
 hitEnemy(crystals[0],100000,'m',{pierce:true,kb:30});ok(inquisitorCrystals(e,S).length===2,'real crystal damage reduces shielding');
 for(const id of ['fire','lightning']){inquisitorCast(e,INQUISITOR_CONFIG.prison,u);spellExecute(id,id==='lightning'?{entity:e,x:e.x,y:e.y}:{x:e.x,y:e.y});ok(!e.bossLab.cast,'real spell interrupt '+id);}
 inquisitorCast(e,INQUISITOR_CONFIG.prison,u);spellExecute('fire',{x:-9999,y:-9999});ok(!!e.bossLab.cast,'missed spell leaves cast intact');
 e.root=0;delete e.arcaneGraspUntil;delete e.arcaneFreezeUntil;S.fightT=3;bossLabAdvance(e,2.5);ok(frostFrozen(u),'actual freeze status');
 e.hp=29000;bossLabAdvance(e,.1);ok(e.bossLab.phase===2,'Ice Revenant');
 // Leave a real shielded encounter visible for frame rendering.
 e.hp=70000;e.bossLab.mode='hunt';e.bossLab.abilityAt=e.bossLab.elapsed+999;u.frostUntil=0;return {crystals:inquisitorCrystals(e,S).length,phase:e.bossLab.phase};
});await page.waitForTimeout(400);assert.deepEqual(errors,[]);fs.mkdirSync('boss2b-evidence',{recursive:true});await page.screenshot({path:'boss2b-evidence/encounter.png'});console.log(JSON.stringify(report));
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exit(1)});
