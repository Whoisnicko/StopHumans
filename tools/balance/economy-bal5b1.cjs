'use strict';
// BAL.5B.1: exact runtime preparation transactions in isolated fixtures.
// No runtime changes; no browser, no combat simulation.
function createLab(read,journey){
const g=read('engine/game.js'),sh=read('engine/shop.js'),j=read('engine/journey.js'),m=read('engine/soul-merchant-v75d.js'),i=read('engine/infusions.js'),d=read('engine/deck-builder-v75c.js');
function cut(s,a,b){const x=s.indexOf(a),y=s.indexOf(b,x+a.length);if(x<0||y<0||s.indexOf(a,x+1)>=0)throw Error('anchor '+a);return s.slice(x,y);}
const chunks=[
cut(g,'const SYM = {','const guardOf ='),cut(g,'const BANSHEE_RANGE =','/* Cuánto potencia'),
cut(g,'const CARDS = {','const START_DECK'),cut(g,'const START_DECK =','const META ='),cut(g,'const isPrepCard =','const INFERNAL_CARD_ART_IDS'),
cut(g,'function stats(type, lvl, u, state=S){','/* Map-bound Howl'),cut(g,'function howlExhausted(state,di){','function howlExhaust(state,c){'),
cut(g,'function zoneMax(){','/* ================= Cards en juego'),cut(g,'function drawHand(){','function useCard(i){'),cut(g,'function evaluate(){','/* ================= Combate'),
cut(g,'function dropPlan(u){','/* Confirmación antes'),
cut(sh,'const SHOP_ARTIFACTS=','const ARTIFACT_ART_ORDER'),cut(sh,'function artifactOwned(id,state=S){','function renderArtifactShelf'),cut(sh,'function buyArtifact(id){','/* Keep permanent purchases'),
cut(j,'const Journey =','let journeyAnimation=null;'),cut(m,'const SOUL_CARD_RULES=','function soulMerchantAvailable'),cut(i,'const INFUSIONS=','function infusionHTML'),cut(d,'const DECK_BUILD_RULES=','function deckCounts')];
const prefix=`
let S,spinning=false,menuOpen=false;const WORLD_H=260,WALL_X=40,TILE=52,SANDBOX_MAX_UNITS=24;
const noop=()=>{},sfx=noop,renderUI=noop,renderHand=noop,tip=noop,bigMsg=noop,setResult=noop,prepUndoClear=noop,tutorialSignal=noop,burst=noop;
const prepUndoRecord=()=>true,sandboxActive=()=>false,heroIsTarget=()=>false,worldW=()=>800,biomeId=s=>s.biomeId,campaignLimit=()=>5;
const guardianForgeStats=x=>x,guardianForgeGuard=x=>x; // zero permanent ranks
const node={hidden:true,classList:{contains:()=>false}},document={querySelector:()=>node},$=()=>node,window={},location={search:''},URLSearchParams=class{get(){return null}},setTimeout=noop,seen=new Set();
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),confirm=()=>true,showShop=noop;
const Math=Object.create(globalThis.Math);function rng(seed){let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
let random=rng(0);Math.random=()=>random();
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
`;
const runner=`
function init(seed,gold=0){random=rng(seed);S={phase:'prep',sandbox:false,biomeId:'valley',campaign:{seed,routeEconomy:1,route:[]},wave:1,gold,wallHp:8,wallMax:10,maxUnits:8,units:[],bench:[null,null,null],mods:{warHp:1,archSpd:1,mageDmg:1,splash:1,coin:1,coinBonus:0,mergeN:3},artifacts:[],spinsPer:3,spinsLeft:3,bought:0,slotBuys:0,cardBuys:0,holdsMax:2,grid:Array(9).fill('X'),held:new Set(),wins:new Set(),hand:[],handSize:3,deck:START_DECK.slice(),exhaustedHowl:[],fx:[],parts:[],shake:0};}
function run(n=1000){let checks=0;const ck=(v,msg)=>{checks++;if(!v)throw Error(msg+' check '+checks);};
let payout=0,overflow=0,units=0,hadesOffered=0,merchantPurchases=0;
for(let seed=1;seed<=n;seed++){
 init(seed);const r=rng(seed^0x5f4219);S.grid=S.grid.map(()=>BAG[Math.floor(r()*BAG.length)]);
 const hits=LINES.map(l=>l.map(k=>S.grid[k]).filter(x=>x!=='X')).filter(a=>a.every(x=>x===a[0])).map(a=>a[0]||'XXX');
 evaluate();const expected=hits.reduce((a,k)=>a+(k==='XXX'?6:k==='C'?3:0),hits.length===8?10:0);
 ck(S.gold===expected,'payout');ck(allMine().length===hits.filter(k=>k!=='C'&&k!=='XXX').length,'summon');ck(fieldCount()<=8,'field');payout+=S.gold;units+=allMine().length;
 init(seed,100);for(let k=0;k<3;k++){let old=S.gold,cost=spinCost();buySpin();ck(old-S.gold===cost&&cost===4+2*k,'spin price');}
 for(let k=0;k<2;k++){let old=S.gold,cost=slotCost();buySlot();ck(old-S.gold===cost&&cost===10+6*k,'slot price');}
 drawHand();for(let k=0;k<2;k++){let old=S.gold,cost=cardCost();buyCard();ck(old-S.gold===cost&&cost===5+3*k,'hand price');}
 init(seed,100);const oldGold=S.gold;ck(buyArtifact('spincharm')&&S.gold===oldGold-14&&S.spinsPer===4&&S.spinsLeft===4,'charm');ck(!buyArtifact('spincharm')&&S.spinsPer===4,'duplicate charm');ck(buyArtifact('altarstone')&&S.wallMax===12&&S.wallHp===10,'altar stone');ck(!buyArtifact('altarstone')&&S.wallMax===12,'duplicate stone');
 const a=soulCardOffers(S).find(id=>soulCardBuyCheck(S,id));let gold=S.gold;ck(soulCardAppend(S,a)&&S.gold===gold-SOUL_CARD_PRICES[a]&&S.deck.includes(a),'merchant');merchantPurchases++;
 const u=makeUnit('W',1);placeNew(u);gold=S.gold;ck(infusionBuy(u,'bone')&&S.gold===gold-8&&u.infusion==='bone','infusion');
 init(seed,0);let st=journey.init(seed);let offersCount=0;
 for(let w=1;w<=4;w++){S.wave=w+1;S.wallHp=8;const next=journey.choose({...st,gold:S.gold,owned:S.artifacts.slice()},w,'unknown');ck(!!next,'route choice');const rec=next.receipts[next.receipts.length-1];const before=S.gold;routeApply({icon:rec.kind,wave:w,side:0});ck(S.gold===next.gold||rec.kind==='crypt'&&S.gold===next.gold+3,'route parity');ck(S.wallHp===8+rec.heal,'route heal');ck(journey.choose(next,w,'safe')===null,'duplicate route');
 if(rec.kind==='vault'){offersCount++;const os=journey.offers(next,w);ck(os.length===3&&new Set(os.map(x=>x.id)).size===3,'offers');}
 st={...next,gold:S.gold};}
 ck(offersCount===2,'guaranteed offers');hadesOffered+=offersCount;
 init(seed);S.maxUnits=1;placeNew(makeUnit('W',1));for(let k=0;k<3;k++)toBench(makeUnit('A',1));summon('M');ck(S.gold===3,'overflow');overflow+=S.gold;
}
function fixture(threshold,capacity){init(1);S.mods.mergeN=threshold;S.maxUnits=capacity;const target=makeUnit('W',1),src=makeUnit('W',1);placeNew(target);toBench(src);const before=fieldCount();S.drag={from:'bench'};src.x=target.x;src.y=target.y;const plan=dropPlan(src);ck(plan.kind==='merge','drop plan');doMerge(plan.target,src);return {threshold,capacity,before,after:fieldCount(),plan:plan.kind,rank:S.units[0].lvl,pile:S.units[0].pile,overCapacity:fieldCount()>S.maxUnits};}
const regressions=[fixture(3,1),fixture(2,1),fixture(3,2)];
ck(regressions[0].overCapacity&&regressions[0].after===2,'known capacity defect reproduced');ck(!regressions[1].overCapacity&&!regressions[2].overCapacity,'controls');
return {seeds:n,checks,payoutPerGrid:payout/n,unitsPerGrid:units/n,overflowPerFullFixture:overflow/n,hadesOffered,merchantPurchases,regressions,limitations:['isolated transaction fixtures, not full campaign paths','grid seeded directly; asynchronous spin animation not tested','no combat J, kill rewards, wall carryover, cards used, scrolls or permanent ranks','do not infer win rates or prices']};
}
return run;
`;
return new Function('journey',prefix+chunks.join('\n')+'\n'+runner)(journey);
}
module.exports={createLab};
if(require.main===module){const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'../..');console.log(JSON.stringify(createLab(p=>fs.readFileSync(path.join(root,p),'utf8'),require('./journey-bal5a.cjs'))(1000),null,2));}
