'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game3b-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});



const report=await page.evaluate(()=>{
 const assert=(ok,msg)=>{if(!ok)throw Error(msg);checks.push(msg);},checks=[];
 closeFront();sessionRunId=uid();runName='Guardian Synergy QA';newGame(false,'sorcerer',null,5,'valley','normal');startRun(0);S.phase='fight';S.fightT=4;
 const unit=(type,x,y)=>Object.assign(makeUnit(type,1),{x,y,hx:x,hy:y,hp:100,maxHp:100});
 const foe=(x,y)=>({x,y,r:10,hp:100,maxHp:100,kind:'sol',dmg:0,sp:0,cd:999,armor:0,flash:0,lunge:0,kbv:0});
 const w=unit('A',110,110),d=unit('M',125,150),z=unit('W',180,110),n=unit('N',110,150),b=unit('B',95,110),near=foe(230,110),alt=foe(235,180);
 S.units=[w,d,z,n,b];S.enemies=[near,alt];S.shots=[{k:'fire',source:d,tgt:near,x:210,y:110,sp:300,splash:50,dmg:4}];
 assert(synergyActive(w).some(r=>r.id==='crossfire'),'Crossfire active with nearby Dragon');
 assert(synergyCrossfire(w,near,240)===alt,'Wraith chooses uncovered legal alternative');
 assert(synergyCrossfire(w,near,100)===near,'No extra attack reach');
 S.enemies=[near];assert(synergyCrossfire(w,near,240)===near,'Single target never skipped');S.enemies=[near,alt];
 S.shots[0].x=0;assert(synergyCrossfire(w,near,240)===near,'Distant projectile does not redirect');S.shots[0].x=210;
 d.hp=0;assert(synergyCrossfire(w,near,240)===near,'Dead Dragon does not provide synergy');d.hp=100;
 d.x=380;assert(synergyCrossfire(w,near,240)===near,'Distant Dragon does not provide synergy');d.x=125;
 assert(synergyFactor(w,'attackRate')===1.15,'Existing Spectral Choir unchanged');assert(synergyFactor(w,'damageTaken')===.85,'Existing Boneguard unchanged');assert(synergyFactor(n,'raiseCooldown')===.75,'Existing Ash Ritual unchanged');
 const z2=unit('W',170,100);S.units.push(z2);assert(synergyFactor(w,'damageTaken')===.85,'Duplicate sources do not stack');S.units.pop();
 const corpse=foe(210,110),home=synergyGraveEscort(n,corpse);assert(home&&home.x===152&&home.y===110,'Grave Escort chooses defensive patrol home');
 assert(synergyGraveEscort(n,foe(350,110))===null,'Distant corpse does not change home');
 z.temp=true;assert(synergyGraveEscort(n,corpse)===null,'Temporary Zombie excluded');z.temp=false;
 S.drag={u:z};assert(synergyGraveEscort(n,corpse)===null,'Dragged source excluded');S.drag=null;
 S.phase='prep';assert(synergyCrossfire(w,near,240)===near&&synergyGraveEscort(n,corpse)===null,'No tactical effects outside fight');
 assert(synergyRulesFor('N').some(r=>r.id==='graveescort')&&synergyRulesFor('A').some(r=>r.id==='crossfire'),'Codex can expose both rules');
 S.phase='fight';S.queue=[];S.nextQueue=[];S.enemies=[{...corpse,hp:0,r:10,kind:'sol'},foe(380,200)];S.shots=[];n.cd=0;n.skels=0;S.units=[n,z];z.cd=999;
 const hp=n.hp;update(.017);
 const k=S.units.find(u=>u.type==='K');assert(k&&k.temp&&k.hx!==k.x&&k.hx<=z.x,'Actual raise assigns defensive anchor without teleporting');assert(n.skels===1,'Existing summon count retained');assert(n.hp===hp,'No extra stats from escort');
 return checks;
});checks.push(...report);await page.screenshot({path:dir+'/guardian-fight.png'});assert.equal(errors.length,0,errors.join('\n'));
await page.goto('http://127.0.0.1:'+server.address().port+'/?guardianSynergies=off',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});assert.ok(await page.evaluate(()=>!tacticalSynergiesEnabled()&&!synergyRulesFor('A').some(r=>r.id==='crossfire')&&synergyRulesFor('A').some(r=>r.id==='boneguard')));checks.push('URL off preserves legacy rules');
assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks,errors}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
