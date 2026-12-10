'use strict';
// Browser-runtime experiment. Same roster budget, fixed queue + spawn lanes, no campaign writes.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const config={seeds:[11,29,47],heroes:['warlord','sorcerer'],policies:['casual','strategic'],grants:[0,2],step:.05,timeout:150},root=path.resolve(__dirname,'../..'),dir=path.join(root,'game3f3-progression');
fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.json':'application/json','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const url=new URL(req.url,'http://localhost'),p=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));if(!p.startsWith(root+path.sep))return res.writeHead(403).end();fs.stat(p,(err,st)=>{if(err||!st.isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;


(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const rows=[],errors=[];
 try{
 for(const seed of config.seeds)for(const hero of config.heroes)for(const policy of config.policies)for(const grant of config.grants){
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});const page=await ctx.newPage();
  page.on('pageerror',e=>errors.push(String(e.stack||e)));
  await page.addInitScript(()=>{localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});
  await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
  const result=await page.evaluate(({seed,hero,policy,grant,step,timeout})=>{
   const rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
   const stream=(w,i)=>rng((seed^Math.imul(w+1,0x9e3779b9)^Math.imul(i+1,0x85ebca6b))>>>0);
   const insist=(v,m)=>{if(!v)throw Error(m+' / '+hero+' / '+policy+' / '+seed+' / '+grant);};
   const old=Math.random,rows=[];let completed=0,terminal='timeout',grantPaid=false;
   try{
    Math.random=stream(0,0);closeFront();sessionRunId=uid();runName='Economy QA';newGame(false,hero,null,5,'valley','normal');S.campaign.seed=seed;
    startRun(seed%5);insist(S.phase==='prep'&&S.invasionVersion===1,'new regional start');
    const probs=Object.fromEntries([...new Set(BAG)].map(k=>[k,BAG.filter(x=>x===k).length/BAG.length]));
    function holds(grid){let best=[],score=-1;for(let i=0;i<9;i++)for(let j=i+1;j<9;j++){let e=0;for(const l of LINES){let free=l.filter(k=>k!==i&&k!==j).length,fixed=l.filter(k=>k===i||k===j).map(k=>grid[k]);for(const k of ['W','A','M','N','B','C'])if(fixed.every(x=>x===k||x==='X'))e+=(k==='C'?1.5:1)*((probs[k]+probs.X)**free-(fixed.every(x=>x==='X')?probs.X**free:0));if(fixed.every(x=>x==='X'))e+=2*probs.X**free;}if(e>score){score=e;best=[i,j];}}return best.slice(0,S.holdsMax);}
    function merge(){if(policy==='casual')return;for(let i=0;i<100;i++){let pair=null;const units=allMine();for(const a of units){const b=units.find(b=>mergeable(a,b)&&BAL6.mergeAllowed(S,a,b));if(b){pair=[a,b];break;}}if(!pair)break;doMerge(...pair);}
     for(const u of S.bench.filter(Boolean)){if(fieldCount()+u.pile<=S.maxUnits&&placeNew(u))S.bench[S.bench.indexOf(u)]=null;}syncReservePositions();
    }
    for(let w=1;w<=5;w++){
     let receipt=[],goldStart=S.gold,spins=0,route=null;
     const tx=(kind,fn)=>{let before=S.gold;const v=fn();receipt.push({kind,delta:S.gold-before});insist(Number.isFinite(S.gold)&&S.gold>=0&&Number.isInteger(S.gold),'wallet invariant');return v;};
     if(w>1){
      if(S.phase==='reward'){const choices=S.offer,order=['Necromancy','Full Moon','Soul Harvest','Fortified Altar'];let idx=policy==='strategic'?order.map(n=>choices.findIndex(o=>o.n===n)).find(i=>i>=0):0;idx=idx??0;tx('blessing',()=>$('#ov').querySelector('[data-act="reward"][data-i="'+idx+'"]').click());}
      insist(S.phase==='journey','journey state');const options=journeyOptions();const choice=policy==='strategic'&&options[1]?.merchant?options[1]:options[0];route=choice.icon;
      insist(journeyChoose(choice.id),'route selection');const next=$('#journeyContinue');if(next)next.disabled=false;insist(tx('route:'+route,()=>journeyContinue()),'route continuation');insist(S.phase==='prep','prep after route');
      if(policy==='strategic'&&choice.merchant){for(const id of ['spincharm','bloodfang','boneplate','hourglass','altarstone','lens']){if(id==='spincharm'&&w>=4)continue;if(BAL6.allowed(S,id)&&!artifactOwned(id)&&S.gold>=artifactPrice(id)+4){tx('artifact:'+id,()=>buyArtifact(id));$('#ov2').hidden=true;break;}}}
     }
     Math.random=stream(w,901);merge();
     function spin(){insist(S.spinsLeft>0,'spin available');const rand=stream(w,spins);S.held=new Set(policy==='strategic'&&spins>0?holds(S.grid):[]);S.wins.clear();S.grid=S.grid.map((x,i)=>{const v=BAG[Math.floor(rand()*BAG.length)];return S.held.has(i)?x:v;});S.spinsLeft--;S.spunOnce=true;S.confirmFight=false;spins++;tx('spin',()=>evaluate());merge();}
     while(S.spinsLeft>0)spin();
     if(policy==='strategic'&&fieldCount()>=S.maxUnits&&S.bench.some(Boolean)&&S.gold>=slotCost()+4){tx('slot',()=>buySlot());merge();}
     for(let i=0;i<(policy==='strategic'?2:1);i++){if(S.gold<spinCost()+(policy==='strategic'?4:0))break;tx('extra-spin',()=>buySpin());spin();}
     if(policy==='strategic'&&w>=2&&S.gold>=18){const id=soulCardOffers(S).find(id=>id!=='aullido'&&soulCardBuyCheck(S,id));if(id&&S.gold-SOUL_CARD_PRICES[id]>=8)tx('merchant:'+id,()=>soulCardAppend(S,id));}
     if(w>=2&&S.gold>=17&&buyable().length)tx('card',()=>buyCard());
     for(let i=0;i<S.hand.length;i++)if(!S.hand[i].used&&isPrepCard(S.hand[i].id))tx('prep-card',()=>useCard(i));
     merge();if(policy==='strategic')formationApplyPreset('balanced');
     insist(fieldCount()<=S.maxUnits&&S.bench.filter(Boolean).length<=3,'capacity invariant');
     const pre={gold:S.gold,field:fieldCount(),rank2:S.units.filter(u=>u.lvl===2).length,rank3:S.units.filter(u=>u.lvl===3).length,artifacts:S.artifacts.length,wall:S.wallHp,wallMax:S.wallMax,spins,route};
     insist(pre.gold===goldStart+receipt.reduce((n,r)=>n+r.delta,0),'prep ledger');
     const startKills=S.kills;let lastTime=0,heroFell=false,cardCasts=0,spellCasts=0,skillCasts=0,carryBefore=S.soulHalfCarry===1?1:0,combatReceipt=[];
     Math.random=stream(w,999);startFight();insist(S.phase==='fight','fight start');
     let nextAct=0,nextHeroOrder=0;const initial=S.units.slice();
     for(let i=0;i<Math.ceil(timeout/step)&&S.phase==='fight';i++){
      const foes=S.enemies.filter(e=>e.hp>0);
      if(hero==='warlord'){
       const h=S.hero;
       if(h.status==='throne'&&foes.length){if(heroDeploy())heroConfirmDescent(heroClampLanding({x:Math.max(WALL_X+40,foes[0].x-38),y:foes[0].y}));}
       else if(heroActive()&&foes.length&&S.fightT>=nextHeroOrder){
        nextHeroOrder=S.fightT+.35;const e=foes.slice().sort((a,b)=>dist(a,h)-dist(b,h))[0],d=talentHeroStats(h);
        if(WarlordPrecision.gap(h,e,d)>d.range)heroMoveOrder(heroClampLanding({x:e.x-16,y:e.y}));else{heroStopMove(h);h.martial.direction=martialDirection(e.x-h.x,e.y-h.y,h.facing);if(martialNearby(h,64).length>=2&&martialCast('cleave'))skillCasts++;}
       }
       if(h.status==='fallen')heroFell=true;
      }
      if(foes.length&&S.fightT>=nextAct){
       nextAct=S.fightT+(policy==='strategic'?1:2.5);
       const best=foes.slice().sort((a,b)=>foes.filter(e=>dist(e,b)<=72).length-foes.filter(e=>dist(e,a)<=72).length||a.x-b.x)[0];
       if(hero==='sorcerer'){
        const id='fire',d=SPELL_DATA[id],m=magicData();
        // Same resource/cooldown gates as quick cast; aim UI intentionally bypassed.
        if(magicAvailable(id,'quick')&&(foes.filter(e=>dist(e,best)<=72).length>=2||best.boss||S.fightT>=10)){
         const target=magicTarget(id,{x:best.x,y:best.y});if(target){m.mana=Math.max(0,m.mana-d.mana);m.cooldowns[id]=d.cd;spellExecute(id,target);spellCasts++;}
        }
       }
       for(let j=0;j<S.hand.length;j++){const card=S.hand[j],id=card.id;if(card.used||isPrepCard(id))continue;
        const should=id==='festin'?S.units.some(u=>u.down||u.hp<u.maxHp*.45):id==='ofrenda'?S.wallHp<=S.wallMax-2:id==='cosecha'?foes.length>=3:id==='aullido'?foes.length>=2:id==='rugido'?foes.length>=3:foes.length>=3||best.boss;
        if(!should)continue;const before=S.gold;useCard(j);if(S.aim===j){const p=id==='aullido'?{x:zoneMax()-25,y:WORLD_H*.5}:{x:best.x,y:best.y};castAim(p);}
        if(card.used){cardCasts++;if(S.gold!==before)combatReceipt.push({kind:'card:'+id,delta:S.gold-before});}else if(S.aim!==null)S.aim=null;break;
       }
      }
      lastTime=S.fightT+step;update(step);
      S.fx=S.fx.filter(f=>(f.t-=step)>0).slice(-120);S.parts=[];S.floats=[];
     }
     const outcome=S.phase==='over'?'loss':S.phase==='fight'?'timeout':'win';
     const kills=S.kills-startKills,baseGold=Math.floor((carryBefore+kills)/2);
     const afterCombat=S.gold;const observedDelta=afterCombat-pre.gold;
     if(outcome==='win'&&w===1&&grant&&!grantPaid){S.gold+=grant;grantPaid=true;persist();}
     rows.push({wave:w,outcome,pre,receipt,combatReceipt,kills,baseGold,observedDelta,gold:S.gold,carry:S.soulHalfCarry||0,wall:S.wallHp,seconds:+lastTime.toFixed(2),heroFell,cardCasts,spellCasts,skillCasts,remaining:S.phase==='fight'?S.enemies.length+S.queue.length:0});
     if(outcome!=='win'){terminal=outcome;break;}completed++;terminal='win';
    }
    return {seed,hero,policy,grant,completed,terminal,gold:S.gold,rows};
   }finally{Math.random=old;if(S?.phase==='fight')S.phase='prep';}
  },{seed,hero,policy,grant,step:config.step,timeout:config.timeout});
  rows.push(result);console.log(JSON.stringify({seed,hero,policy,grant,completed:result.completed,terminal:result.terminal,gold:result.gold}));await ctx.close();
 }
 assert.equal(errors.length,0,errors.join('\n'));
 assert.equal(rows.length,config.seeds.length*config.heroes.length*config.policies.length*config.grants.length);
 const summary=[];for(const hero of config.heroes)for(const policy of config.policies)for(const grant of config.grants){let a=rows.filter(r=>r.hero===hero&&r.policy===policy&&r.grant===grant),boss=a.flatMap(r=>r.rows.filter(w=>w.wave===5)),w2=a.flatMap(r=>r.rows.filter(w=>w.wave===2));summary.push({hero,policy,grant,n:a.length,wins:a.filter(r=>r.completed===5).length,meanCleared:+mean(a.map(r=>r.completed)).toFixed(2),reachedWave2:w2.length,meanWave2Gold:w2.length?+mean(w2.map(r=>r.pre.gold)).toFixed(2):null,meanWave2Rank2:w2.length?+mean(w2.map(r=>r.pre.rank2)).toFixed(2):null,reachedBoss:boss.length,meanPreBossGold:boss.length?+mean(boss.map(r=>r.pre.gold)).toFixed(2):null,meanBossRank3:boss.length?+mean(boss.map(r=>r.pre.rank3)).toFixed(2):null});}
 fs.writeFileSync(path.join(dir,'trials.json'),JSON.stringify(rows,null,2));fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify({config,summary},null,2));console.log(JSON.stringify({campaigns:rows.length,summary},null,2));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
