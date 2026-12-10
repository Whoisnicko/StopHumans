'use strict';
// Conditional progression sensitivity model. Inputs extracted from production 1bee5dab183c91a394ba0abfc048bc3ac28f11eb.
const bag=["W","W","W","W","W","W","A","A","A","A","A","A","M","M","M","M","N","N","N","N","B","B","B","B","C","C","C","C","X","X","X","X","X"],lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],prices={"bloodfang":8,"boneplate":8,"hourglass":10,"lens":9,"altarstone":10,"spincharm":14},types=[...'WANMB'];
const probs=Object.fromEntries([...new Set(bag)].map(k=>[k,bag.filter(x=>x===k).length/bag.length]));
 function bestHold(grid){let best=[],score=-1;for(let i=0;i<9;i++)for(let j=i+1;j<9;j++){let e=0;for(const l of lines){let free=l.filter(k=>k!==i&&k!==j).length, fixed=l.filter(k=>k===i||k===j).map(k=>grid[k]);for(const k of [...types,'C'])if(fixed.every(x=>x===k||x==='X'))e+=(k==='C'?1.5:1)*((probs[k]+probs.X)**free-(fixed.every(x=>x==='X')?probs.X**free:0));if(fixed.every(x=>x==='X'))e+=2*probs.X**free;}if(e>score){score=e;best=[i,j]}}return best}

const schedule=(()=>{const prices=Object.freeze({bloodfang:8,boneplate:8,hourglass:10,lens:9,altarstone:10,spincharm:14});
 function rng(seed){let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
 function schedule(seed){const r=rng((seed^0x7d34e912)>>>0),first=1+Math.floor(r()*3),rest=[1,2,3,4].filter(w=>w!==first),second=rest[Math.floor(r()*rest.length)];return Array.from({length:4},(_,i)=>{const w=i+1,merchant=w===first||w===second,pool=Object.keys(prices),offers=[];while(merchant&&offers.length<3)offers.push(pool.splice(Math.floor(r()*pool.length),1)[0]);return {w,merchant,unknown:merchant?'vault':['crypt','shrine','forge','sanctuary'][Math.floor(r()*4)],offers}})}
;return schedule;})();
function study({bag,lines,schedule,bestHold,prices},n=500){
 const rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;}};
 const stream=(seed,w,i)=>rng((seed^Math.imul(w+1,0x9e3779b9)^Math.imul(i+1,0x85ebca6b))>>>0);
 const avg=(a,k)=>+(a.reduce((s,r)=>s+r[k],0)/a.length).toFixed(2);
 const evaluate=grid=>lines.flatMap(l=>{let v=l.map(i=>grid[i]).filter(k=>k!=='X');return v.every(x=>x===v[0])?[v[0]||'XXX']:[]});
 const schemes={original:{counts:[9,11,14,16,11],rate:1,grant:0},half:{counts:[14,20,28,36,41],rate:.5,grant:0},early:{counts:[14,20,28,36,41],rate:.5,grant:2}};
 const out=[],details=[];
 const pct=(a,k,q)=>a.map(x=>x[k]).sort((a,b)=>a-b)[Math.floor((a.length-1)*q)];
 for(const [name,scheme] of Object.entries(schemes))for(const condition of ['full','breaches'])for(const policy of ['casual','strategic']){
  let rows=[];
  for(let seed=1001;seed<1001+n;seed++){
   let s={gold:0,carry:0,units:[{type:'W',rank:1,pile:1},{type:'A',rank:1,pile:1}],bench:[],cap:8,slotBuys:0,spinsPer:3,coinBonus:0,coinMult:1,mergeN:3,heldMax:2,artifacts:[],spinIncome:0,routeIncome:0,killIncome:0,overflowIncome:0,spinSpend:0,slotSpend:0,artifactSpend:0,cardSpend:0,grantIncome:0,spins:0,merges:0,recruits:0,overflow:0,preBossGold:0,preBossRank2:0,preBossRank3:0,preBossUnits:0,earlyGold:0,earlySpend:0,earlyRank2:0,earlyUnits:0,earlyCanBuy:0,earlyExtraSpin:0,preBossSpend:0};
   // Relics cycle through five actual base relics. Only economic / initial roster effects modeled.
   const relic=seed%5;if(relic===1)s.units[0].rank=2;if(relic===2){s.coinBonus=2;s.heldMax=3;}
   const count=()=>s.units.reduce((sum,u)=>sum+u.pile,0),add=t=>{s.recruits++;let u={type:t,rank:1,pile:1};if(count()<s.cap)s.units.push(u);else if(s.bench.length<3)s.bench.push(u);else{s.overflow++;s.gold++;s.overflowIncome++;}};
   const merge=()=>{if(policy==='casual')return;for(let loop=0;loop<100;loop++){let done=false;const all=[...s.units,...s.bench];for(let i=0;i<all.length&&!done;i++)for(let j=i+1;j<all.length&&!done;j++){let a=all[i],b=all[j];if(a.type!==b.type||a.rank!==b.rank||a.rank>=3)continue;if(!s.units.includes(a)&&s.units.includes(b))[a,b]=[b,a];const total=a.pile+b.pile;if(s.units.includes(a)&&s.bench.includes(b)&&total<s.mergeN&&count()+b.pile>s.cap)continue;const arr=s.units.includes(b)?s.units:s.bench;arr.splice(arr.indexOf(b),1);if(total>=s.mergeN){a.rank++;a.pile=1;s.merges++;let leftover=total-s.mergeN;if(leftover){let u={type:a.type,rank:a.rank-1,pile:leftover};if(count()+leftover<=s.cap)s.units.push(u);else if(s.bench.length<3)s.bench.push(u);else{s.gold++;s.overflowIncome++;s.overflow++;}}}else a.pile=total;done=true;}if(!done)break;}for(let i=0;i<s.bench.length;){let u=s.bench[i];if(count()+u.pile<=s.cap){s.units.push(u);s.bench.splice(i,1);}else i++;}};
   const buy=(key,cost)=>{if(s.gold<cost)return false;s.gold-=cost;s[key]+=cost;return true;};
   let grid=Array.from({length:9},()=>bag[Math.floor(stream(seed,0,0)()*bag.length)]); // overwritten on first spin
   const routes=schedule(seed);
   for(let w=1;w<=5;w++){
    const waveStart=s.gold;let offers=[];
    if(w>1){const r=routes[w-2];const route=policy==='strategic'?r.unknown:'sanctuary';if(route==='crypt')add(['W','A','M','N','B'][(seed+(w-1)*7)%5]);else{let inc=route==='shrine'?6:3;s.gold+=inc;s.routeIncome+=inc;}if(route==='vault')offers=r.offers;}
    // Blessing selection is a modeled policy: two sampled choices from real names, economic effects only.
    if(w===3||w===5){let pool=['Ectoplasm','Tough Flesh','Ancient Fire','Soul Harvest','Full Moon','Steady Claws','Fortified Altar',...(s.mergeN>2?['Necromancy']:[])],r=stream(seed,w,800);let a=pool.splice(Math.floor(r()*pool.length),1)[0],b=pool[Math.floor(r()*pool.length)],pref=['Necromancy','Full Moon','Soul Harvest','Steady Claws'];let choice=policy==='strategic'?(pref.find(x=>x===a||x===b)||a):a;if(choice==='Necromancy')s.mergeN=2;if(choice==='Full Moon')s.spinsPer++;if(choice==='Soul Harvest')s.coinMult*=2;if(choice==='Steady Claws')s.heldMax++;}
    merge();let num=s.spinsPer;
    if(policy==='strategic'&&offers.length){for(const id of ['spincharm','bloodfang','hourglass','boneplate','altarstone','lens'])if(offers.includes(id)&&!s.artifacts.includes(id)&&!(id==='spincharm'&&w>=4)&&s.gold>=prices[id]+4){buy('artifactSpend',prices[id]);s.artifacts.push(id);if(id==='spincharm'){s.spinsPer++;num++;}break;}}
    function spin(i){let r=stream(seed,w,i),hold=policy==='strategic'&&i>0?bestHold(grid).slice(0,s.heldMax):[];grid=grid.map((x,k)=>{let v=bag[Math.floor(r()*bag.length)];return hold.includes(k)?x:v;});let hits=evaluate(grid);s.spins++;let inc=hits.length===8?10:0;for(const t of hits){if(t==='C')inc+=3*s.coinMult+s.coinBonus;else if(t==='XXX')inc+=6;else add(t);}s.gold+=inc;s.spinIncome+=inc;merge();}
    for(let i=0;i<num;i++)spin(i);
    if(w===2){s.earlyGold=s.gold;s.earlyCanBuy=+(s.gold>=4);}
    if(policy==='strategic'&&count()>=s.cap&&s.bench.length&&s.gold>=10+s.slotBuys*6+4){buy('slotSpend',10+s.slotBuys*6);s.slotBuys++;s.cap++;merge();}
    for(let j=0;j<(policy==='strategic'?2:1);j++){let cost=4+2*j;if(s.gold<cost+(policy==='strategic'?4:0))break;buy('spinSpend',cost);if(w===2)s.earlyExtraSpin++;spin(num+j);}
    if(w>=2&&s.gold>=17)buy('cardSpend',5); // one first extra card per wave, availability abstracted
    if(w===2){s.earlySpend=s.spinSpend+s.artifactSpend+s.slotSpend+s.cardSpend;s.earlyRank2=s.units.filter(u=>u.rank>=2).length;s.earlyUnits=s.units.length;}
    if(w===5){s.preBossGold=s.gold;s.preBossRank2=s.units.filter(u=>u.rank>=2).length;s.preBossRank3=s.units.filter(u=>u.rank===3).length;s.preBossUnits=s.units.length;s.preBossSpend=s.spinSpend+s.slotSpend+s.cardSpend+s.artifactSpend;}
    const kills=condition==='full'?scheme.counts[w-1]:(name==='original'?[7,11,14,16,10]:[11,13,28,36,37])[w-1];const raw=kills*scheme.rate+s.carry,pay=Math.floor(raw);s.carry=raw-pay;s.gold+=pay;s.killIncome+=pay;if(w===1){s.gold+=scheme.grant;s.grantIncome+=scheme.grant;}
    if(count()>s.cap||s.bench.length>3||s.gold<0)throw Error('bounds '+seed+'/'+w);
   }
   const earned=s.killIncome+s.routeIncome+s.spinIncome+s.overflowIncome+s.grantIncome,spent=s.spinSpend+s.slotSpend+s.cardSpend+s.artifactSpend;if(earned-spent!==s.gold)throw Error('ledger');
   rows.push({...s,artifacts:s.artifacts.length}); 
  }
  const keys=['earlyGold','earlyCanBuy','earlyExtraSpin','earlyRank2','earlyUnits','preBossGold','preBossRank2','preBossRank3','preBossUnits','preBossSpend','killIncome','spinIncome','routeIncome','overflowIncome','spinSpend','slotSpend','cardSpend','artifactSpend','artifacts','gold','spins','merges'];
  out.push({scheme:name,condition,policy,n,...Object.fromEntries(keys.map(k=>[k,avg(rows,k)])),preBossP10:pct(rows,'preBossGold',.1),preBossP90:pct(rows,'preBossGold',.9),earlyP10:pct(rows,'earlyGold',.1),earlyP90:pct(rows,'earlyGold',.9)});
 }
 return {runs:out.reduce((n,r)=>n+r.n,0),n,summary:out,limitations:['Conditional clear, no combat; stress kills rounded from earlier isolated fixture averages, not true linked campaign outcomes.','Abstract field/bench stacks, no geometry, training, cards eligibility, combat effect, scrolls, infusions or sales.','Modeled hold policy uses old lab bestHold (two symbols max); relic/beneficial blessing effects modeled only if economic.','One card draw per wave if budget permits; no card income. Unknown route choice assumes route outcome is known for the modeled strategic policy.','Not a win-rate study.']};
}
const result=study({bag,lines,schedule,bestHold,prices},500);if(require.main===module)console.log(JSON.stringify(result,null,2));module.exports={study,result};
