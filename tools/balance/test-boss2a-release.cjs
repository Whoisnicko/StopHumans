'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep))return res.writeHead(403).end();fs.stat(p,(err,st)=>{if(err||!st.isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.goto('http://127.0.0.1:'+server.address().port+'/?testMode=on',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
const result=await page.evaluate(()=>{
 const ok=(v,msg)=>{if(!v)throw Error(msg);};
 closeFront();sessionRunId=uid();runName='Boss QA';newGame(false,'sorcerer',null,5,'forest','normal');startRun(0);S.spinsLeft=0;startFight();S.queue=[];S.spawnT=999;
 const boss=id=>({kind:'com',boss:true,bossId:id,x:worldW()*.75,y:WORLD_H*.55,r:22,hp:100000,maxHp:100000,sp:30,dmg:10,cd:0,flash:0,root:0,ph:0,armor:0});
 const guardian={x:worldW()*.35,y:WORLD_H*.55,hp:100,maxHp:100,type:'W',lvl:1,pile:1,cd:0};
 const e=boss('huntsman');S.enemies=[e];S.units=[guardian];bossLabAdvance(e,2);
 ok(!S.sandbox&&huntsmanOwns(e,S)&&bossLabHudEnemy(S)===e,'Huntsman in real campaign');
 for(const id of ['fire','lightning']){huntsmanCast(e,HUNTSMAN_CONFIG.pierce,guardian);const hp=e.hp;
  spellExecute(id,id==='lightning'?{entity:e,x:e.x,y:e.y}:{x:e.x,y:e.y});
  ok(e.bossLab.cast===null,'Real '+id+' cancels Pierce');ok(e.hp<hp,'Real '+id+' damage preserved');
  ok(e.bossLab.nextCastAt>e.bossLab.elapsed,'Post-interrupt recovery');
 }
 huntsmanCast(e,HUNTSMAN_CONFIG.pierce,guardian);spellExecute('fire',{x:-9999,y:-9999});ok(e.bossLab.cast?.name==='Piercing Shot','Missed fire does not interrupt');
 e.bossLab.cast=null;const c=boss('crusader');S.enemies=[c];bossLabAdvance(c,.05);ok(bossLabOwns(c,S)&&c.bossLab,'Crusader in real campaign');
 ok(bossStamp({kind:'com',hp:10,dmg:1},10,'valley').bossId==='crusader','Classic commander replaced');
 S.enemies=[];S.units=[];S.phase='prep';showHome();return true;
});assert.equal(result,true);assert.deepEqual(errors,[]);console.log('Real browser: campaign bosses, real spell impacts, miss, classic migration, no page errors');
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exit(1)});
