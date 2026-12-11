// ARMY.7 real Chromium smoke. Run via integration workflow; not a full playthrough.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=process.cwd(),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(root,'.'+name);if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);}catch(e){res.writeHead(404);res.end();}});
// Real update loop, actual spins/merge/cards/hero actions; no forced clears, HP or damage.
(async()=>{let browser;const report={attempts:[],errors:[]};try{
 fs.mkdirSync('qa-final3-evidence',{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;browser=await chromium.launch({headless:true});
 for(const difficulty of ['easy','normal','hard'])for(const hero of ['warlord','sorcerer']){
 const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));const seed=17+['easy','normal','hard'].indexOf(difficulty)*100+Number(hero==='sorcerer');const row={difficulty,hero,seed,waves:[],outcome:'incomplete'};report.attempts.push(row);
 try{
 await page.addInitScript(seed=>{let n=seed>>>0;Math.random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};},seed);await page.goto(origin+'/army1-lab.html?testMode=on',{waitUntil:'load'});await page.waitForFunction(()=>!document.getElementById('artLoading'),{},{timeout:90000});
 // Unlock prerequisite difficulties ONLY as a test fixture; no victory credited.
 await page.evaluate(({difficulty})=>{const P=window.ArmyProgress;P.write(localStorage,P.normalize({version:1,completed:difficulty==='hard'?['easy','normal']:difficulty==='normal'?['easy']:[]}));prefs.warlordAttack='auto';prefs.warlordControls='mouse';prefs.volume=0;},{difficulty});
 await page.locator('#newGameBtn').click();await page.locator('#armyLaunchDifficulty').selectOption(difficulty);await page.locator('#armyLaunchNew').click();await page.locator('[data-army5hero="'+hero+'"]').click();
 for(let stage=1;stage<=25;stage++){
 const prep=await page.evaluate(async()=>{if(S.phase!=='prep'||S.army5Run.finished)throw Error('Not ready');function mergeAll(){for(let round=0;round<24;round++){const all=[...S.units,...S.bench.filter(Boolean)];let pair=null;for(const a of all){const b=all.find(x=>mergeable(a,x)&&a.infusion===x.infusion);if(b){pair=[a,b];break;}}if(!pair)break;const n=all.length;doMerge(pair[0],pair[1]);if([...S.units,...S.bench.filter(Boolean)].length>=n)break;}}
 if(S.gold>=slotCost()&&fieldCount()>=S.maxUnits&&S.maxUnits<12)buySlot();for(let j=0;j<3&&S.spinsLeft>0;j++){await spin();mergeAll();}
 if(S.gold>=cardCost())buyCard();for(let i=0;i<S.hand.length;i++)if(!S.hand[i].used&&usableNow(S.hand[i].id)&&!CARDS[S.hand[i].id].aim)useCard(i);
 if(heroUsesMagic(S)){const known=loadoutAllowed(false);if(S.spellLoadout?.length<Math.min(4,known.length)){S.spellLoadout=DualCasting.normalize([...S.spellLoadout,...known],known);window.ArmyLab.saveCheckpoint();}}
 const before={region:S.biomeId,wave:S.wave,hp:S.wallHp,gold:S.gold,army:S.units.map(u=>({type:u.type,lvl:u.lvl,pile:u.pile}))};startFight();if(S.phase!=='fight')throw Error('Fight did not start');if(heroClass(S).id==='warlord'&&heroDeploy())heroConfirmDescent(heroDefaultLanding());return before;});
 const result=await page.evaluate(()=>{let steps=0,finite=true,bossSeen=false,casts=0,lowest=S.wallHp;const start=performance.now();while(S.phase==='fight'&&steps<4000){
 if(steps%10===0){const enemies=S.enemies.filter(e=>e.hp>0),target=enemies.sort((a,b)=>(b.army1Cast?1000:0)-(a.army1Cast?1000:0)||a.x-b.x)[0];
 if(target&&heroActive()){WarlordPrecision.order(target);for(const id of ['cleave','storm','rend','pulse','cry','skin'])if(martialAvailability(id)==='Ready'&&Math.hypot(target.x-S.hero.x,target.y-S.hero.y)<100){martialCast(id);break;}}
 if(target&&heroUsesMagic(S)){const id=(target.army1Cast&&magicAllowed('grasp')&&magicAvailable('grasp','quick'))?'grasp':['fire','lightning','frost','grasp','harvest'].find(x=>magicAllowed(x)&&magicAvailable(x,'quick'));const now=start+steps*50;if(id&&magicQuickSelect(id,now)&&magicConfirm({x:target.x,y:target.y},now,true))casts++;}
 if(target&&!magicActive()){const i=S.hand.findIndex(c=>!c.used&&usableNow(c.id));if(i>=0){useCard(i);if(S.aim===i)castAim({x:target.x,y:target.y});}}
 }
 bossSeen||=S.enemies.some(e=>e.boss);update(.05);steps++;lowest=Math.min(lowest,S.wallHp);finite&&=Number.isFinite(S.wallHp)&&S.units.every(u=>Number.isFinite(u.hp)&&Number.isFinite(u.x)&&Number.isFinite(u.y))&&S.enemies.every(e=>Number.isFinite(e.hp)&&Number.isFinite(e.x)&&Number.isFinite(e.y));
 // Equivalent effect lifetime cleanup from the browser loop; no combat objects removed.
 S.fx.forEach(f=>f.t-=.05);S.fx=S.fx.filter(f=>f.t>0);S.floats.forEach(f=>f.t-=.05);S.floats=S.floats.filter(f=>f.t>0);S.parts.forEach(p=>p.t-=.05);S.parts=S.parts.filter(p=>p.t>0);
 }
 return {seconds:steps*.05,phase:S.phase,finite,bossSeen,casts,lowest,hp:S.wallHp,gold:S.gold,finished:!!S.army5Run.finished,failed:!!S.army5Run.failed,cleared:S.army5Run.completedRegions.length*5+(S.army5Run.finished&&!S.army5Run.failed?0:S.army5Run.completed),route:S.army5Run.routePending,...(S.phase==='fight'?{remaining:S.enemies.filter(e=>e.hp>0).map(e=>({kind:e.kind,id:e.army1Id,aux:e.army2Aux,hp:e.hp,x:e.x,y:e.y,root:e.root,cast:e.army1Cast?.left})),queue:S.queue.map(q=>({kind:q.kind,id:q.army1Id,boss:!!q.boss})),bossAt:S.army5BossAt,heroStatus:S.hero?.status,guardians:S.units.map(u=>({type:u.type,hp:u.hp,x:u.x,y:u.y}))}:{})};});
 row.waves.push({...prep,...result});console.log('Native campaign',JSON.stringify({difficulty,hero,stage,result}));
 if(!result.finite){row.outcome='nonfinite';break;}if(result.failed){row.outcome='defeat';break;}if(result.phase==='fight'){row.outcome='timeout';break;}if(result.finished){row.outcome='victory';break;}
 if(!result.route)throw Error('Missing route after clear');const route=result.hp<=7?'heal':'supply';await page.locator('[data-army5route="'+stage+':'+route+'"]').click();if(stage%5===0)await page.locator('[data-army5hero="'+hero+'"]').click();
 }
 }catch(e){row.outcome='error';row.error=String(e.stack||e);}finally{row.errors=errors;console.log('Native attempt result',JSON.stringify({difficulty,hero,seed,outcome:row.outcome,error:row.error,errors,waves:row.waves.length}));await context.close();}
 }
 report.summary=['easy','normal','hard'].map(d=>({difficulty:d,attempts:report.attempts.filter(r=>r.difficulty===d).length,wins:report.attempts.filter(r=>r.difficulty===d&&r.outcome==='victory').length}));console.log('Native campaign summary',JSON.stringify(report.summary));assert.ok(report.attempts.every(r=>!r.errors.length&&!['error','nonfinite','timeout','incomplete'].includes(r.outcome)),'Native campaign runtime failure');assert.ok(report.summary.every(r=>r.wins>0),'No verified native campaign victory for at least one difficulty; release remains blocked.');
 }catch(e){report.error=String(e.stack||e);console.error(e);process.exitCode=1;}finally{fs.writeFileSync('qa-final3-evidence/campaign-report.json',JSON.stringify(report,null,2));if(browser)await browser.close();server.close();}})();