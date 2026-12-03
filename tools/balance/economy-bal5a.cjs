'use strict';
// BAL.5A: isolated conditional economy model. Does not load or change runtime.
function lab(){
 const bag=[...'WWWWWWAAAAAAMMMMNNNNBBBBCCCCXXXXX'], lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],types=[...'WANMB'];
 const prices={bloodfang:8,boneplate:8,hourglass:10,lens:9,altarstone:10,spincharm:14};
 const routes=['vault','crypt','shrine','forge','sanctuary'];
 function rng(seed){let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
 function stream(seed,w,i){return rng((seed^Math.imul(w+1,0x9e3779b9)^Math.imul(i+1,0x85ebca6b))>>>0)}
 function evaluate(grid){return lines.flatMap(l=>{const n=l.map(i=>grid[i]).filter(x=>x!=='X');return n.every(x=>x===n[0])?[n[0]||'XXX']:[]})}
 const probs=Object.fromEntries([...new Set(bag)].map(k=>[k,bag.filter(x=>x===k).length/bag.length]));
 function bestHold(grid){let best=[],score=-1;for(let i=0;i<9;i++)for(let j=i+1;j<9;j++){let e=0;for(const l of lines){let free=l.filter(k=>k!==i&&k!==j).length, fixed=l.filter(k=>k===i||k===j).map(k=>grid[k]);for(const k of [...types,'C'])if(fixed.every(x=>x===k||x==='X'))e+=(k==='C'?1.5:1)*((probs[k]+probs.X)**free-(fixed.every(x=>x==='X')?probs.X**free:0));if(fixed.every(x=>x==='X'))e+=2*probs.X**free;}if(e>score){score=e;best=[i,j]}}return best}
 function legacy(seed){let r=rng(seed);return Array.from({length:4},()=>{let a=Math.floor(r()*5),b=(a+1+Math.floor(r()*4))%5;return [routes[a],routes[b]]})}
 function journey(seed){let r=stream(seed,0,8), mandatory=1+Math.floor(r()*3),second=[1,2,3,4].filter(x=>x!==mandatory)[Math.floor(r()*3)];return Array.from({length:4},(_,i)=>{const w=i+1,h=w===mandatory||w===second, outcomes=['crypt','shrine','forge','sanctuary'];return {w,visible:'sanctuary',unknown:h?'vault':outcomes[Math.floor(r()*outcomes.length)],hadesOffered:h,offers:h?Object.keys(prices).map(id=>({id,k:r()})).sort((a,b)=>a.k-b.k).slice(0,3).map(x=>x.id):[]}})}
 function simulate(seed,model,policy,clear=[9,11,14,16,11],mergeN=3){
 let s={gold:0,field:[{t:'W',l:1,p:1},{t:'A',l:1,p:1}],bench:[],capacity:8,slots:0,artifacts:[],spins:0,units:0,overflow:0,merges:0,visits:0,artifactSpend:0,spinSpend:0,slotSpend:0,cardSpend:0,routeIncome:0,spinIncome:0,killIncome:0,cards:0,healing:0,receipts:[],waves:[]};
 let grid=Array.from({length:9},()=> 'X'),old=legacy(seed),next=journey(seed);
 const count=()=>s.field.reduce((n,u)=>n+u.p,0);
 function add(t){s.units++;let u={t,l:1,p:1};if(count()<s.capacity)s.field.push(u);else if(s.bench.length<3)s.bench.push(u);else{s.gold+=3;s.overflow++;} }
 function fuse(){for(let l=1;l<=2;l++)for(const t of types){let a=[...s.field,...s.bench].filter(u=>u.l===l&&u.t===t);while(a.length>=mergeN){let batch=a.splice(0,mergeN),onField=batch.some(u=>s.field.includes(u));s.field=s.field.filter(u=>!batch.includes(u));s.bench=s.bench.filter(u=>!batch.includes(u));(onField?s.field:s.bench).push({t,l:l+1,p:1});s.merges++;}}while(s.bench.length&&count()<s.capacity)s.field.push(s.bench.shift())}
 function buy(kind,cost){if(s.gold<cost)return false;s.gold-=cost;s[kind+'Spend']+=cost;return true}
 function spin(w,i){const rand=stream(seed,w,i),hold=policy==='plain'||i===0?[]:bestHold(grid);grid=grid.map((x,k)=>{const v=bag[Math.floor(rand()*bag.length)];return hold.includes(k)?x:v});let hits=evaluate(grid);s.spins++;let inc=hits.length===8?10:0;for(const hit of hits){if(hit==='C')inc+=3;else if(hit==='XXX')inc+=6;else add(hit)}s.gold+=inc;s.spinIncome+=inc;if(policy!=='plain')fuse()}
 for(let w=1;w<=5;w++){let available=[],discount=0,route=null,pre=s.gold;
 if(w>1){if(model==='legacy'){let options=old[w-2];route=options.includes('vault')&&policy==='artifact'?'vault':options.includes('shrine')?'shrine':options[0];available=Object.keys(prices);discount=route==='vault'?2:0;}
 else {let node=next[w-2];route=policy==='safe'?'sanctuary':node.unknown;if(route==='vault'){s.visits++;available=node.offers;}}
 let income=route==='shrine'?6:route==='crypt'?0:3;s.gold+=income;s.routeIncome+=income;if(route==='crypt')add(types[((seed>>>0)+(w-1)*7)%5]);if(route==='sanctuary')s.healing+=2;if(policy!=='plain')fuse();
 }else if(model==='legacy')available=Object.keys(prices);
 const initialSpins=3+Number(s.artifacts.includes('spincharm'));let spins=initialSpins;
 if(policy==='artifact'||policy==='safe'){let order=w<=3?['spincharm','bloodfang','hourglass','boneplate','altarstone','lens']:['bloodfang','hourglass','boneplate','altarstone','lens','spincharm'];for(const id of order){if(!available.includes(id)||s.artifacts.includes(id)||id==='spincharm'&&w>=4)continue;let price=prices[id]-discount;if(s.gold-price<4||!buy('artifact',price))continue;s.artifacts.push(id);if(id==='spincharm')spins++;if(model!=='legacy')break;}}
 for(let i=0;i<spins;i++)spin(w,i);
 if(policy==='army'&&count()>=s.capacity&&s.bench.length&&buy('slot',10+6*s.slots)){s.slots++;s.capacity++;fuse()}
 if(policy==='army'||policy==='plain'){for(let j=0;j<2;j++){if(!buy('spin',4+2*j))break;spin(w,spins+j)}}
 if(policy==='artifact'&&w>=2&&s.cards<2&&s.gold>=18&&buy('card',8))s.cards++;
 if(policy==='safe'&&s.gold>=20&&s.cards<2&&buy('card',8))s.cards++;
 const preBossGold=s.gold;s.gold+=clear[w-1];s.killIncome+=clear[w-1];
 s.waves.push({w,route,pre,preFightGold:preBossGold,field:s.field.length,rank2:s.field.filter(u=>u.l>=2).length,rank3:s.field.filter(u=>u.l===3).length,artifacts:s.artifacts.length,spins:s.spins});
 if(s.gold<0||count()>s.capacity||s.bench.length>3||s.visits>2)throw Error('state bounds');
 }
 const earned=s.spinIncome+s.killIncome+s.routeIncome+3*s.overflow,spent=s.artifactSpend+s.spinSpend+s.slotSpend+s.cardSpend;if(earned-spent!==s.gold)throw Error('ledger');
 return {...s,preBossGold:s.waves[4].preFightGold,rank2:s.field.filter(u=>u.l>=2).length,rank3:s.field.filter(u=>u.l===3).length,field:s.field.length,bench:s.bench.length,artifacts:s.artifacts.length,embers:10,xp:310};
 }
 function run(n=500){let checks=0;function ck(x){if(!x)throw Error('check '+checks);checks++}
 ck(bag.length===33);ck(evaluate(Array(9).fill('X')).length===8);ck(evaluate(['W','W','X','A','M','N','B','C','A']).includes('W'));
 let summary=[];for(const model of ['legacy','journey2'])for(const policy of ['plain','army','artifact','safe']){let rows=[];for(let seed=1001;seed<1001+n;seed++){let a=simulate(seed,model,policy);rows.push(a);ck(JSON.stringify(journey(seed))===JSON.stringify(journey(seed)));ck(journey(seed).filter(x=>x.hadesOffered).length===2);ck(a.gold>=0);ck(a.visits<=2);ck(a.artifacts<=6)}let avg=k=>Math.round(rows.reduce((n,r)=>n+r[k],0)/rows.length*100)/100;summary.push({model,policy,n,...Object.fromEntries(['gold','preBossGold','field','rank2','rank3','artifacts','spins','overflow','merges','visits','artifactSpend','spinSpend','slotSpend','cardSpend','routeIncome','spinIncome','killIncome','cards'].map(k=>[k,avg(k)]))})}
 let hold=[];for(const policy of ['plain','army']){let linesTotal=0,soul=0;for(let seed=1;seed<=3000;seed++){let grid=Array(9).fill('X');for(let i=0;i<3;i++){let h=i&&policy==='army'?bestHold(grid):[],r=stream(seed,1,i);grid=grid.map((x,k)=>{let v=bag[Math.floor(r()*bag.length)];return h.includes(k)?x:v});const hits=evaluate(grid);linesTotal+=hits.filter(k=>k!=='C'&&k!=='XXX').length;soul+=hits.reduce((n,k)=>n+(k==='C'?3:k==='XXX'?6:0),hits.length===8?10:0)}}hold.push({policy,spins:9000,unitsPerSpin:linesTotal/9000,soulsPerSpin:soul/9000})}
 let nec=[];for(const threshold of [2,3]){let rows=Array.from({length:n},(_,i)=>simulate(1001+i,'journey2','army',undefined,threshold));nec.push({threshold,rank2:rows.reduce((a,b)=>a+b.rank2,0)/n,rank3:rows.reduce((a,b)=>a+b.rank3,0)/n,overflow:rows.reduce((a,b)=>a+b.overflow,0)/n})}
 return {n,simulations:8*n+2*n,checks,hold,summary,nec,limitations:['Conditional full clear, no combat, no wall HP or actual utility','Simplified roster: exact-threshold fusion only, no stacks, training, geometry or sale','Card purchase is an illustrative fixed-price proxy, not real merchant eligibility','No relic or blessing bonuses; no actual altar healing; no scrolls, infusions or permanent purchases','Journey model is candidate; safe always sanctuary; mystery identity hidden in UI not implemented','Legacy policy buys selected artifacts before spins, not optimized; full-clear souls Valley Normal only']};
 }
 return {run,journey,simulate,evaluate,bestHold};
}
module.exports=lab();
if(require.main===module)console.log(JSON.stringify(module.exports.run(500),null,2));
