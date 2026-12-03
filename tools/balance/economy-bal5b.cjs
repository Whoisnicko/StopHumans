'use strict';
// BAL.5B offline experiment. Never writes profile or runtime.
function adapter(source){
 const replace=(a,b)=>{if(source.split(a).length!==2)throw Error("BAL5B anchor "+a);source=source.replace(a,()=>b)};
 replace("function prepUndoClear(){}function prepUndoRecord(){}","function prepUndoClear(){}function prepUndoRecord(){return true;}let labDiscount=0;function routeDiscount(kind){return kind==='infusion'?labDiscount:0;}");
 replace("const fixed=roster||","const fixed=options.economy?[]:roster||");
 replace(" const initialArmy=S.units.map"," if(options.economy){options.prepare({state:S,api:{makeUnit,placeNew,canStand,toBench,removeUnit,allMine,fieldCount,mergeable,doMerge,refreshHp,guardianTraining,infusionCompatible,infusionPrice,infusionBuy,evaluate,buySpin,buySlot,buyCard,drawHand,useCard,spinCost,slotCost,cardCost,reconcileNecromancyStacks,SHOP_ARTIFACTS,RELICS,BLESS,CARDS,BAG,LINES,START_DECK,INFUSIONS,SPELL_UNLOCKS,knowledgeLearned,sellValue,randomize:f=>{random=f;},discount:n=>{labDiscount=n;}},streams});}\n const initialArmy=S.units.map");
 replace("if(cards.length&&S.fightT>=nextCard)","if((options.economy?S.hand.length:cards.length)&&S.fightT>=nextCard)");
 replace("S.hand.findIndex(c=>!c.used&&","S.hand.findIndex(c=>!c.used&&(!options.economy||!CARDS[c.id].prep)&&");
 replace(" return {...(plan?.integrated?"," const economyResult=options.economy?options.finish({state:S,terminal:terminal||'timeout',api:{guardianTraining}}):null;\n return {...(options.economy?{economyResult}:{}),...(plan?.integrated?");
 return source;
}
function createCampaign(read,H,B,E,J){
 const realJourney=new Function(read('engine/journey.js').split('// Economy v1')[0]+';return Journey;')();
 function rng(seed){let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
 function stream(seed,w,i){return rng((seed^Math.imul(w+1,0x9e3779b9)^Math.imul(i+1,0x85ebca6b))>>>0)}
 function run({seed=1,hero='warlord',model='journey2',policy='artifact',region='valley',difficulty='normal',maxSeconds=120}={}){
  const combat=H.buildRunner(read,B.createIntegrated(read)),rows=[];let carry=null,j=J.init(seed),spells=['fire'],cleared=0;
  const check=(x,n)=>{if(!x)throw Error('BAL5B '+n+' seed '+seed+' wave '+(rows.length+1))};
  for(let wave=1;wave<=5;wave++){
   let receipt=[],startGold=carry?.gold||0,preFightGold=null,visits=0,route=null,spins=0,prepRoster=null;
   const prepare=({state:S,api:a})=>{
    const tx=(kind,fn)=>{let before=S.gold,v=fn();receipt.push({kind,delta:S.gold-before});check(Number.isFinite(S.gold)&&S.gold>=0,kind);return v};
    const rand=stream(seed,wave,999);a.randomize(rand);
    S.grid=carry?.grid?.slice()||Array.from({length:9},()=>a.BAG[Math.floor(rand()*a.BAG.length)]);
    if(carry){Object.assign(S,{gold:carry.gold,wallHp:carry.wallHp,wallMax:carry.wallMax,spinsPer:carry.spinsPer,holdsMax:carry.holdsMax,handSize:carry.handSize,maxUnits:carry.maxUnits,slotBuys:carry.slotBuys,mods:{...carry.mods},artifacts:[...carry.artifacts],deck:[...carry.deck],hand:carry.hand.map(x=>({...x})),exhaustedHowl:[...carry.exhaustedHowl],relic:a.RELICS[0]});
     const restore=u=>{let v=a.makeUnit(u.type,u.lvl);Object.assign(v,{pile:u.pile,train:u.train,infusion:u.infusion});a.refreshHp(v);return v};
     for(const u of carry.field){let v=restore(u);if(a.canStand(v,u.x,u.y).ok){v.x=u.x;v.y=u.y;S.units.push(v)}else check(a.placeNew(v),'restore placement')}
     for(const u of carry.bench){let v=restore(u);check(a.toBench(v),'restore bench')}
    }else{S.relic=a.RELICS[0];S.relic.a();check(a.placeNew(a.makeUnit('W',S.startZombiee)),'starter W');check(a.placeNew(a.makeUnit('A',1)),'starter A')}
    S.spinsLeft=S.spinsPer;
    a.reconcileNecromancyStacks();a.drawHand();
    function merge(){
     if(policy==='plain')return;
     for(let i=0;i<100;i++){let units=a.allMine(),target=units.find(u=>units.some(v=>a.mergeable(u,v)));if(!target)break;let other=units.find(v=>a.mergeable(target,v));if(S.bench.includes(target)&&S.units.includes(other))[target,other]=[other,target];if(S.units.includes(target)&&S.bench.includes(other)&&target.pile+other.pile<S.mods.mergeN&&a.fieldCount()+other.pile>S.maxUnits)[target,other]=[other,target];tx('merge',()=>a.doMerge(target,other));check(a.fieldCount()<=S.maxUnits,'merge capacity');}
     for(const u of S.bench.filter(Boolean)){if(a.fieldCount()+u.pile<=S.maxUnits&&a.placeNew(u)){S.bench[S.bench.indexOf(u)]=null}}
    }
    if(wave>1&&(wave-1)%2===0){let choices=a.BLESS.filter(b=>!b.ok||b.ok());let r=stream(seed,wave,800);let offers=[];while(offers.length<2&&choices.length)offers.push(choices.splice(Math.floor(r()*choices.length),1)[0]);let chosen=offers.find(b=>b.n==='Necromancy')||offers[0];if(chosen)tx('blessing:'+chosen.n,()=>chosen.a())}
    let offers=[],discount=0;
    function recruit(t){let u=a.makeUnit(t,1);if(a.fieldCount()<S.maxUnits&&a.placeNew(u))return;if(a.toBench(u))return;S.gold+=3}
    if(wave>1){
     if(model==='journey2'){j={...j,gold:S.gold};const row=J.schedule(seed)[wave-2];let choice=policy==='safe'?'safe':policy==='artifact'?(row.merchant?'unknown':S.wallHp<S.wallMax?'safe':'unknown'):S.wallHp<=4?'safe':'unknown';let next=J.choose(j,wave-1,choice);check(!!next,'route choice');j=next;let rr=j.receipts.at(-1);route=rr.kind;tx('route:'+route,()=>{S.gold=j.gold;if(rr.heal)S.wallHp=Math.min(S.wallMax,S.wallHp+rr.heal);if(rr.recruit)recruit(rr.recruit);a.discount(rr.infusionDiscount||0)});j={...j,gold:S.gold};offers=J.offers(j,wave-1).map(x=>x.id);visits=j.visits}
     else{let options=realJourney.options(seed,wave-1,5),n=options.find(x=>x.icon==='sanctuary'&&S.wallHp<S.wallMax)||options.find(x=>x.icon==='vault'&&policy==='artifact')||options.find(x=>x.icon==='shrine')||options[0];route=n.icon;tx('route:'+route,()=>{if(route==='crypt')recruit(['W','A','M','N','B'][((seed>>>0)+n.wave*7+n.side*3)%5]);else S.gold+=route==='shrine'?6:3;if(route==='sanctuary')S.wallHp=Math.min(S.wallMax,S.wallHp+2);if(route==='forge')a.discount(2)});discount=route==='vault'?2:0;offers=Object.keys(a.SHOP_ARTIFACTS)}
    }else if(model==='legacy')offers=Object.keys(a.SHOP_ARTIFACTS);
    merge();
    if(policy==='artifact'||policy==='safe'){let order=wave<=3?['spincharm','bloodfang','hourglass','boneplate','altarstone','lens']:['bloodfang','hourglass','boneplate','altarstone','lens','spincharm'];for(const id of order){if(!offers.includes(id)||S.artifacts.includes(id)||id==='spincharm'&&wave>=4)continue;const def=a.SHOP_ARTIFACTS[id],price=def.price-discount;if(S.gold-price<4)continue;tx('artifact:'+id,()=>{if(model==='journey2'){j={...j,gold:S.gold};const n=J.purchase(j,wave-1,id);check(!!n,'artifact purchase');j=n;S.gold=j.gold}else S.gold-=price;S.artifacts.push(id);def.apply?.();if(id==='boneplate')a.allMine().forEach(a.refreshHp)});if(model==='journey2')break}}
    function spin(){check(S.spinsLeft>0,'spin count');const r=stream(seed,wave,spins);let held=policy==='plain'||!spins?[]:E.bestHold(S.grid);S.held=new Set(held);S.wins.clear();S.grid=S.grid.map((x,i)=>{let v=a.BAG[Math.floor(r()*a.BAG.length)];return S.held.has(i)?x:v});S.spinsLeft--;spins++;tx('spin',()=>a.evaluate());merge()}
    while(S.spinsLeft>0)spin();
    if(policy==='army'&&a.fieldCount()>=S.maxUnits&&S.bench.some(Boolean)&&S.gold>=a.slotCost()){tx('slot',()=>a.buySlot());merge()}
    if(policy==='plain'||policy==='army'){for(let k=0;k<2&&S.gold>=a.spinCost();k++){tx('extra-spin',()=>a.buySpin());spin()}}
    if(policy==='artifact'&&wave>=2&&S.gold>=18){tx('card',()=>a.buyCard())}
    if(policy==='army'&&wave>=3&&S.gold>=20){let u=S.units.find(x=>x.type==='W'&&x.lvl>=2&&!x.infusion);if(u)tx('infusion',()=>a.infusionBuy(u,'bone'))}
    for(let i=0;i<S.hand.length;i++)if(a.CARDS[S.hand[i].id].prep&&!S.hand[i].used)tx('prep-card',()=>a.useCard(i));
    check(a.fieldCount()<=S.maxUnits,'field cap');check(S.bench.filter(Boolean).length<=3,'reserve cap');
    preFightGold=S.gold;check(startGold+receipt.reduce((n,x)=>n+x.delta,0)===S.gold,'prep ledger');
    prepRoster={field:S.units.length,rank3:S.units.filter(x=>x.lvl===3).length,artifacts:S.artifacts.slice(),maxUnits:S.maxUnits,wall:S.wallHp,wallMax:S.wallMax,mergeN:S.mods.mergeN,bench:S.bench.filter(Boolean).length};
   };
   const finish=({state:S,terminal,api})=>{
    const snap=u=>({type:u.type,lvl:u.lvl,pile:u.pile,train:Math.min(3,api.guardianTraining(u)),infusion:u.infusion,x:u.hx??u.x,y:u.hy??u.y});
    const combatIncome=S.gold-preFightGold;check(combatIncome>=0,'combat income');
    const bench=S.bench.filter(Boolean).map(u=>({...snap(u),train:Math.min(3,api.guardianTraining(u)+(terminal==='win'?1:0))}));
    carry={gold:S.gold,wallHp:Math.max(0,Math.min(S.wallMax,S.wallHp+(terminal==='win'?S.mods.wallRegen:0))),wallMax:S.wallMax,spinsPer:S.spinsPer,holdsMax:S.holdsMax,handSize:S.handSize,maxUnits:S.maxUnits,slotBuys:S.slotBuys,mods:{...S.mods},artifacts:S.artifacts.slice(),deck:S.deck.slice(),hand:S.hand.map(x=>({...x})),exhaustedHowl:S.exhaustedHowl.slice(),grid:S.grid.slice(),field:S.units.filter(u=>!u.temp).map(snap),bench};
    return {startGold,receipt,preFightGold,combatIncome,gold:S.gold,route,visits,spins,prepRoster};
   };
   const v=combat({seed:(seed^Math.imul(wave,0x9e3779b9))>>>0,wave,region,difficulty,hero,policy:policy==='plain'?'novice':'optimized',candidate:'J',cleanup:true,maxSeconds,spells:spells.slice(),economy:true,prepare,finish});
   check(Math.abs(v.conservationResidual)<=1e-4&&v.damage.unknown<=1e-5,'combat metrics');
   check(v.terminal!=='win'||wave!==5||v.bossKills>0,'boss gate');
   rows.push({wave,terminal:v.terminal,wall:v.wallHP,seconds:v.seconds,kills:v.kills,boss:v.bossKills,down:v.guardianDown,heroDead:v.heroDeathTime!==null,share:v.heroInitialVitalityShare,...v.economyResult});
   if(v.terminal!=='win')break;
   cleared++;if(cleared===1)spells.push('barrier');if(cleared===3)spells.push('lightning');
  }
  return {seed,hero,model,policy,region,difficulty,cleared,terminal:rows.at(-1).terminal,wall:rows.at(-1).wall,gold:carry.gold,artifacts:carry.artifacts.length,embers:cleared+(cleared===5?5+({normal:0,veteran:3,nightmare:6}[difficulty]):0),xp:[25,35,45,55,150].slice(0,cleared).reduce((n,x)=>n+Math.round(x*({normal:1,veteran:1.25,nightmare:1.5}[difficulty])),0),rows};
 }
 return {run};
}
function fromDisk(){
 const fs=require('node:fs'),path=require('node:path'),read=p=>fs.readFileSync(path.resolve(__dirname,'../..',p),'utf8');
 const m={exports:{}};new Function('module','exports',adapter(read('tools/balance/headless.cjs')))(m,m.exports);
 return createCampaign(read,m.exports,require('./integrated-candidate.cjs'),require('./economy-bal5a.cjs'),require('./journey-bal5a.cjs'));
}
if(require.main===module){
 const fs=require('node:fs'),c=fromDisk(),rows=[],errors=[];
 const n=process.argv.includes('--smoke')?1:5;
 for(const hero of ['warlord','sorcerer'])for(const policy of ['plain','army','artifact','safe'])for(const model of ['legacy','journey2'])for(let i=0;i<n;i++){
  const spec={seed:2101+i,hero,policy,model};try{rows.push(c.run(spec))}catch(e){errors.push({spec,error:String(e),stack:e.stack});console.error(spec,String(e))}
 }
 const summary={runs:rows.length,errors:errors.length,waves:rows.reduce((n,r)=>n+r.rows.length,0),rows,failures:errors};
 fs.writeFileSync('bal5b-screening.json',JSON.stringify(summary,null,2));
 console.log(JSON.stringify({runs:summary.runs,errors:summary.errors,waves:summary.waves,results:rows.map(({seed,hero,policy,model,cleared,terminal,wall,gold,artifacts})=>({seed,hero,policy,model,cleared,terminal,wall,gold,artifacts}))},null,2));
 if(errors.length)process.exitCode=1;
}
module.exports={adapter,createCampaign,fromDisk};
