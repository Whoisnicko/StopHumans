'use strict';
// GAME.3F.5 factorial study. Isolated real browser campaign; fresh profile per trial. No production writes.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=require('./campaign-game3f5-data.json'),config={...base,seeds:[13],policies:['HMF','HMF-OFF']},region=process.argv[2],difficulty=process.argv[3]||'normal';
assert.ok(config.regions.includes(region)&&config.difficulties.includes(difficulty),'Usage: node campaign-game3f5.cjs <region> <difficulty>');
const root=path.resolve(__dirname,'../..'),dir=path.join(root,'human-b5-campaign-evidence',region+'-'+difficulty);
fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.json':'application/json','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const url=new URL(req.url,'http://localhost'),p=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));if(!p.startsWith(root+path.sep))return res.writeHead(403).end();fs.stat(p,(err,st)=>{if(err||!st.isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;


(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const rows=[],errors=[];
 try{
 for(const seed of config.seeds)for(const hero of config.heroes)for(const policy of config.policies){const bonus=true;
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});const page=await ctx.newPage();
  page.on('pageerror',e=>errors.push(String(e.stack||e)));
  await page.addInitScript(()=>{localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});
  await page.goto('http://127.0.0.1:'+server.address().port+'/' + (process.env.HUMAN_ARMY_B6==='1'?'?humanArmy=B6':''),{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
  await page.waitForFunction(()=>HumanAnimation.status().ready.length===18,null,{timeout:30000});
  const result=await page.evaluate(({seed,hero,policy,bonus,region,difficulty,step,timeout})=>{
   HumanAnimation.setEnabled(!policy.endsWith('-OFF'));
   const rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
   const stream=(w,i)=>rng((seed^Math.imul(w+1,0x9e3779b9)^Math.imul(i+1,0x85ebca6b))>>>0);
   const insist=(v,m)=>{if(!v)throw Error(m+' / '+hero+' / '+policy+' / '+seed+' / '+bonus+' / '+region+' / '+difficulty);};
   const factors={hold:policy.includes('H'),merge:policy.includes('M'),formation:policy.includes('F')};
   const old=Math.random,realAward=perfectDefenseAward,realFall=perfectDefenseFall,rows=[];
   let completed=0,terminal='timeout',qualified=0,paid=0,falls=0,survivors=null,eligibleAtStart=false,mergeActions=0,heldCells=0,formationApplied=false;
   // Disable only the reward in the control group; observe identical eligibility logic.
   perfectDefenseAward=(state=S)=>{survivors=state.units.filter(u=>perfectDefenseGuardian(u)&&u.hp>0&&!u.down&&!u.gone).length;const n=realAward(state);qualified=n>0?1:0;paid=bonus?n:0;if(!bonus&&n){state.gold-=n;state.perfectDefense.reward=0;state.perfectDefense.paid=false;}return paid;};
   perfectDefenseFall=(u,state=S)=>{if(perfectDefenseGuardian(u)&&state.phase==='fight')falls++;return realFall(u,state);};
   try{
    Math.random=stream(0,0);closeFront();sessionRunId=uid();runName='Campaign Lab';newGame(false,hero,null,5,region,difficulty);S.campaign.seed=seed;
    startRun(seed%5);insist(S.phase==='prep'&&S.invasionVersion===1&&biomeId(S)===region&&campaignDifficulty(S)===difficulty,'new regional start');
    const probs=Object.fromEntries([...new Set(BAG)].map(k=>[k,BAG.filter(x=>x===k).length/BAG.length]));
    function holds(grid){let best=[],score=-1;for(let i=0;i<9;i++)for(let j=i+1;j<9;j++){let e=0;for(const l of LINES){let free=l.filter(k=>k!==i&&k!==j).length,fixed=l.filter(k=>k===i||k===j).map(k=>grid[k]);for(const k of ['W','A','M','N','B','C'])if(fixed.every(x=>x===k||x==='X'))e+=(k==='C'?1.5:1)*((probs[k]+probs.X)**free-(fixed.every(x=>x==='X')?probs.X**free:0));if(fixed.every(x=>x==='X'))e+=2*probs.X**free;}if(e>score){score=e;best=[i,j];}}return best.slice(0,S.holdsMax);}
    function merge(){if(!factors.merge)return;for(let i=0;i<100;i++){let pair=null;const units=allMine();for(const a of units){const b=units.find(b=>mergeable(a,b)&&BAL6.mergeAllowed(S,a,b));if(b){pair=[a,b];break;}}if(!pair)break;doMerge(...pair);mergeActions++;}
     for(const u of S.bench.filter(Boolean)){if(fieldCount()+u.pile<=S.maxUnits&&placeNew(u))S.bench[S.bench.indexOf(u)]=null;}syncReservePositions();
    }
    for(let w=1;w<=5;w++){
     let receipt=[],goldStart=S.gold,spins=0,route=null;qualified=paid=falls=0;survivors=null;eligibleAtStart=false;mergeActions=heldCells=0;formationApplied=false;
     const tx=(kind,fn)=>{let before=S.gold;const v=fn();receipt.push({kind,delta:S.gold-before});insist(Number.isFinite(S.gold)&&S.gold>=0&&Number.isInteger(S.gold),'wallet invariant');return v;};
     if(w>1){
      if(S.phase==='reward'){const choices=S.offer,order=['Necromancy','Full Moon','Soul Harvest','Fortified Altar'];let idx=order.map(n=>choices.findIndex(o=>o.n===n)).find(i=>i>=0);idx=idx??0;tx('blessing',()=>$('#ov').querySelector('[data-act="reward"][data-i="'+idx+'"]').click());}
      insist(S.phase==='journey','journey state');const options=journeyOptions();const choice=options[0];route=choice.icon;
      insist(journeyChoose(choice.id),'route selection');const next=$('#journeyContinue');if(next)next.disabled=false;insist(tx('route:'+route,()=>journeyContinue()),'route continuation');insist(S.phase==='prep','prep after route');
      if(choice.merchant){for(const id of ['spincharm','bloodfang','boneplate','hourglass','altarstone','lens']){if(id==='spincharm'&&w>=4)continue;if(BAL6.allowed(S,id)&&!artifactOwned(id)&&S.gold>=artifactPrice(id)+4){tx('artifact:'+id,()=>buyArtifact(id));$('#ov2').hidden=true;break;}}}
     }
     Math.random=stream(w,901);merge();
     function spin(){insist(S.spinsLeft>0,'spin available');const rand=stream(w,spins);S.held=new Set(factors.hold&&spins>0?holds(S.grid):[]);heldCells+=S.held.size;S.wins.clear();S.grid=S.grid.map((x,i)=>{const v=BAG[Math.floor(rand()*BAG.length)];return S.held.has(i)?x:v;});S.spinsLeft--;S.spunOnce=true;S.confirmFight=false;spins++;tx('spin',()=>evaluate());merge();}
     while(S.spinsLeft>0)spin();
     if(fieldCount()>=S.maxUnits&&S.bench.some(Boolean)&&S.gold>=slotCost()+4){tx('slot',()=>buySlot());merge();}
     for(let i=0;i<1;i++){if(S.gold<spinCost()+4)break;tx('extra-spin',()=>buySpin());spin();}
     if(w>=2&&S.gold>=18){const id=soulCardOffers(S).find(id=>id!=='aullido'&&soulCardBuyCheck(S,id));if(id&&S.gold-SOUL_CARD_PRICES[id]>=8)tx('merchant:'+id,()=>soulCardAppend(S,id));}
     if(w>=2&&S.gold>=17&&buyable().length)tx('card',()=>buyCard());
     for(let i=0;i<S.hand.length;i++)if(!S.hand[i].used&&isPrepCard(S.hand[i].id))tx('prep-card',()=>useCard(i));
     merge();if(factors.formation){formationApplied=formationApplyPreset('balanced');insist(formationApplied||!formationPresetAllowed()||!formationPresetPlan('balanced'),'formation should apply if legal');}
     if(hero==='sorcerer')for(const id of loadoutAllowed())loadoutFill(id);
     insist(fieldCount()<=S.maxUnits&&S.bench.filter(Boolean).length<=3,'capacity invariant');
     const pre={gold:S.gold,mergeActions,heldCells,formationApplied,field:fieldCount(),rank2:S.units.filter(u=>u.lvl===2).length,rank3:S.units.filter(u=>u.lvl===3).length,artifacts:S.artifacts.length,wall:S.wallHp,wallMax:S.wallMax,spins,route};
     insist(pre.gold===goldStart+receipt.reduce((n,r)=>n+r.delta,0),'prep ledger');
     const startKills=S.kills;let lastTime=0,heroFell=false,cardCasts=0,spellCasts=0,skillCasts=0,carryBefore=S.soulHalfCarry===1?1:0,combatReceipt=[];
     Math.random=stream(w,999);startFight();insist(S.phase==='fight','fight start');eligibleAtStart=!!S.perfectDefense?.eligible;
     let nextAct=0,nextHeroOrder=0,snipeShots=0;const initial=S.units.filter(perfectDefenseGuardian);const casts={};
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
       nextAct=S.fightT+1.75;
       const best=foes.slice().sort((a,b)=>foes.filter(e=>dist(e,b)<=72).length-foes.filter(e=>dist(e,a)<=72).length||a.x-b.x)[0];
       if(hero==='sorcerer'){
        // Fresh knowledge; use actual learned/equipped spells and real quick-cast mana/CD gates.
        const m=magicData(),cluster=foes.filter(e=>dist(e,best)<=72).length;
        const threatened=S.units.filter(u=>!u.temp&&!u.down&&u.hp>0&&u.hp/u.maxHp<=.8&&foes.some(e=>dist(e,u)<=125)).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
        const candidates=['barrier','fire','lightning'];
        for(const id of candidates){
         if(!magicAvailable(id,'quick'))continue;
         const d=SPELL_DATA[id];let target=null;
         if(id==='barrier'&&threatened&&spellBarrierPlan(threatened,masterySpell(id)).length)target=magicTarget(id,threatened);
         if(id==='fire'&&(cluster>=2||best.boss||S.fightT>=10))target=magicTarget(id,best);
         if(id==='lightning'&&(cluster>=2||best.boss))target=magicTarget(id,best);
         if(!target)continue;
         m.mana=Math.max(0,m.mana-d.mana);m.cooldowns[id]=d.cd;spellExecute(id,target);spellCasts++;casts[id]=(casts[id]||0)+1;break;
        }
       }
       for(let j=0;j<S.hand.length;j++){const card=S.hand[j],id=card.id;if(card.used||isPrepCard(id))continue;
        const should=id==='festin'?S.units.some(u=>u.down||u.hp<u.maxHp*.45):id==='ofrenda'?S.wallHp<=S.wallMax-2:id==='cosecha'?foes.length>=3:id==='aullido'?foes.length>=2:id==='rugido'?foes.length>=3:foes.length>=3||best.boss;
        if(!should)continue;const before=S.gold;useCard(j);if(S.aim===j){const p=id==='aullido'?{x:zoneMax()-25,y:WORLD_H*.5}:{x:best.x,y:best.y};castAim(p);}
        if(card.used){cardCasts++;if(S.gold!==before)combatReceipt.push({kind:'card:'+id,delta:S.gold-before});}else if(S.aim!==null)S.aim=null;break;
       }
      }
      lastTime=S.fightT+step;const previous=new Set(S.shots);update(step);for(const shot of S.shots)if(shot.snipe&&!previous.has(shot))snipeShots++;
      if(i%20===0)renderFrame();S.fx=S.fx.filter(f=>(f.t-=step)>0).slice(-120);S.parts=[];S.floats=[];
     }
     const outcome=S.phase==='over'?'loss':S.phase==='fight'?'timeout':['journey','reward','win','prep'].includes(S.phase)?'win':'unexpected';insist(outcome!=='unexpected','unexpected phase '+S.phase);
     const kills=S.kills-startKills,baseGold=Math.floor((carryBefore+kills)/2);
     const afterCombat=S.gold;const observedDelta=afterCombat-pre.gold;
     insist(paid===(bonus&&qualified?2:0),'reward accounting');insist(!paid||outcome==='win'&&falls===0&&eligibleAtStart,'invalid perfect defense reward');insist(Number.isInteger(S.gold)&&S.gold>=0,'combat wallet');
     rows.push({wave:w,outcome,pre,receipt,combatReceipt,kills,baseGold,observedDelta,gold:S.gold,carry:S.soulHalfCarry||0,wall:S.wallHp,seconds:+lastTime.toFixed(2),heroFell,cardCasts,spellCasts,skillCasts,casts,snipeShots,eligibleAtStart,qualified,bonusPaid:paid,falls,initialGuardians:initial.length,survivors:survivors??S.units.filter(u=>perfectDefenseGuardian(u)&&u.hp>0&&!u.down&&!u.gone).length,remaining:S.phase==='fight'?S.enemies.length+S.queue.length:0});
     if(outcome!=='win'){terminal=outcome;break;}completed++;terminal='win';
    }
    return {seed,hero,policy,bonus,region,difficulty,completed,terminal,gold:S.gold,rows};
   }finally{Math.random=old;perfectDefenseAward=realAward;perfectDefenseFall=realFall;if(S?.phase==='fight')S.phase='prep';}
  },{seed,hero,policy,bonus,region,difficulty,step:config.step,timeout:config.timeout});
  rows.push(result);console.log(JSON.stringify({region,difficulty,seed,hero,policy,bonus,completed:result.completed,terminal:result.terminal,gold:result.gold,bonusPaid:result.rows.reduce((a,w)=>a+w.bonusPaid,0)}));await ctx.close();
 }
 assert.equal(errors.length,0,errors.join('\n'));
 assert.equal(rows.length,config.seeds.length*config.heroes.length*config.policies.length);
 for(const hero of config.heroes){const a=rows.find(r=>r.hero===hero&&r.policy==='HMF'),b=rows.find(r=>r.hero===hero&&r.policy==='HMF-OFF');assert.ok(a&&b);assert.deepEqual({...a,policy:''},{...b,policy:''},'animation on/off campaign parity '+region+' '+hero);}
 console.log('B5 CAMPAIGN PARITY '+JSON.stringify({region,trials:rows.map(r=>({hero:r.hero,policy:r.policy,completed:r.completed,terminal:r.terminal,waves:r.rows.length}))}));
 const {summarize}=require('./campaign-game3f5-report.cjs');
 const summary=summarize(rows);
 fs.writeFileSync(path.join(dir,'trials.json'),JSON.stringify(rows,null,2));fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify({region,difficulty,config,summary},null,2));console.log(JSON.stringify({campaigns:rows.length,region,difficulty,summary},null,2));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
