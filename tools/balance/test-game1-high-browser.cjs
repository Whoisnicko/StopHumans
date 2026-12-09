'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game1b-browser-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).on('error',()=>res.writeHead(404).end()).pipe(res);}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{for(const variant of ['H2','H3','H4','J']){const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.goto('http://127.0.0.1:'+server.address().port+'/?hybrid='+variant,{waitUntil:'load'});
const out=await page.evaluate(variant=>{
 let result=[];const check=(ok,name)=>{if(!ok)throw Error(name);result.push(name)};
 check(typeof BAL6==='object'&&typeof AUDIO4==='object'&&typeof WINTER_REGENT==='object','runtime/audio/visual');
 closeFront();sessionRunId=uid();runName='GAME1 test';newGame(false,'warlord',null,5,'valley','normal');startRun(0);
 check(BAL6.active(S)&&BAL6.plan(S).id===variant,'selected damage model');
 check(S.hybridLevel>=1&&S.hybridLevel<=20,'real level snapshot');
 check(S.campaign.routeEconomy===2&&BAL6.overflow(S)===1,'economy unchanged');
 S.spinsLeft=0;startFight();check(S.phase==='fight'&&labPlan.id===variant,'fight starts');
 update(.017);const e=S.enemies[0];check(!!e,'enemy spawned');
 const a={e,id:'probe',d:100,c:'steel',o:{pierce:true,kb:0}};
 const b=BAL6.model.allocate(labPlan,'basic',BAL6.model.newCast('basic',labPlan),[a]);const before=e.hp;
 labBatch('basic',[a]);check(before-e.hp>=0&&before-e.hp<=b.hits[0].raw+1e-6,'actual capped hit');
 const v=snapshot();check(CampaignSave.decode(v).state.damageVersion===S.damageVersion,'save model retained');
 const legacy=JSON.parse(JSON.stringify(v));delete legacy.state.damageVersion;delete legacy.state.hybridLevel;check(BAL6.plan(CampaignSave.decode(legacy).state).id==='J','old BAL6B save unchanged');
 check(BAL6.model.plan('J',{mode:'regional',region:'valley',difficulty:'normal',wave:1,hero:'warlord',level:1}).id==='J','baseline available');
 if(variant!=='J'){const p=labPlan,t={d:100,e:{hp:500,maxHp:500,boss:false}},f=BAL6.model.components(p,'cleave',t),w=BAL6.model.components(p,'cleave',{...t,e:{...t.e,hp:10}});check(f.percent>w.percent&&f.flat===w.flat,'current HP damage');check(BAL6.model.components({...p,hybridLevel:20},'cleave',t).flat>BAL6.model.components({...p,hybridLevel:1},'cleave',t).flat,'flat progression');check(BAL6.model.components(p,'cleave',t,1).percent===0,'persistent cast no repeated percent');if(['H3','H4'].includes(variant)){check(Math.abs(f.percent-75)<1e-7,'15 percent current HP normal');const boss=BAL6.model.components(p,'cleave',{...t,e:{...t.e,boss:true}});check(Math.abs(boss.percent-50)<1e-7,'10 percent current HP boss');const basic=BAL6.model.components(p,'basic',t);check(variant==='H4'?Math.abs(basic.percent-75)<1e-7:basic.percent<75,'basic variant distinction');}}
 return result;},variant);
 checks.push(...out.map(x=>variant+': '+x));await page.waitForTimeout(500);await page.screenshot({path:dir+'/'+variant+'.png'});await page.close();}
 assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks:checks.length,errors,details:checks}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
