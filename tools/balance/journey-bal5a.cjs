'use strict';
// Prototype pure Journey transactions, not connected to runtime or browser storage.
function createJourneyCore(){
 const prices=Object.freeze({bloodfang:8,boneplate:8,hourglass:10,lens:9,altarstone:10,spincharm:14});
 function rng(seed){let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
 function schedule(seed){const r=rng((seed^0x7d34e912)>>>0),first=1+Math.floor(r()*3),rest=[1,2,3,4].filter(w=>w!==first),second=rest[Math.floor(r()*rest.length)];return Array.from({length:4},(_,i)=>{const w=i+1,merchant=w===first||w===second,pool=Object.keys(prices),offers=[];while(merchant&&offers.length<3)offers.push(pool.splice(Math.floor(r()*pool.length),1)[0]);return {w,merchant,unknown:merchant?'vault':['crypt','shrine','forge','sanctuary'][Math.floor(r()*4)],offers}})}
 function init(seed,gold=0){if(!Number.isSafeInteger(seed)||!Number.isSafeInteger(gold)||gold<0)throw Error('invalid initial state');return {version:2,seed,gold,owned:[],visits:0,receipts:[],choices:{},purchases:{}}}
 function options(s,w){const n=schedule(s.seed)[w-1];if(!n)return [];return [{id:'safe',name:'Soul Fountain',hint:'3 Souls; restore up to 2 altar segments'},{id:'unknown',name:'Unknown Path',hint:n.merchant?'Merchant opportunity; trade Souls for a relic':'Uncertain reward; no forced damage or cost'}]}
 function choose(s,w,id){if(s.version!==2||!Number.isInteger(w)||w<1||w>4||!['safe','unknown'].includes(id)||s.choices[w]||w!==Object.keys(s.choices).length+1)return null;const n=schedule(s.seed)[w-1],kind=id==='safe'?'sanctuary':n.unknown,gold=kind==='shrine'?6:kind==='crypt'?0:3;return {...s,gold:s.gold+gold,visits:s.visits+Number(kind==='vault'),choices:{...s.choices,[w]:kind},receipts:[...s.receipts,{key:`route:${w}`,kind,gold,heal:kind==='sanctuary'?2:0,recruit:kind==='crypt'?['W','A','M','N','B'][((s.seed>>>0)+w*7)%5]:null,infusionDiscount:kind==='forge'?2:0}]}}
 function offers(s,w){if(s.choices[w]!=='vault'||s.purchases[w])return [];return schedule(s.seed)[w-1].offers.filter(id=>!s.owned.includes(id)).map(id=>({id,price:prices[id]}))}
 function purchase(s,w,id){if(w!==Object.keys(s.choices).length)return null;const a=offers(s,w).find(x=>x.id===id);if(!a||s.gold<a.price)return null;return {...s,gold:s.gold-a.price,owned:[...s.owned,id],purchases:{...s.purchases,[w]:id},receipts:[...s.receipts,{key:`purchase:${w}`,id,gold:-a.price}]}}
 return {init,schedule,options,choose,offers,purchase,prices}
}
module.exports=createJourneyCore();
