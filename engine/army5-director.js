/* ARMY.5A: opt-in real wave queue director. Does not mutate production or storage. */
(()=>{'use strict';
const R=window.ARMY5_RULES,D=window.ARMY1_DATA;
if(!R||!D)return;
const level=d=>Object.hasOwn(R.limits,d)?d:'hard';
const validWave=w=>Math.max(1,Math.min(5,Math.trunc(Number(w)||1)));
function allowed(region,difficulty){const r=R.roster[region];if(!r)return [];return [...r.easy,...(level(difficulty)==='easy'?[]:r.normal),...(level(difficulty)==='hard'?r.hard:[])];}
function selection(region,w,difficulty,variant=0){
 w=validWave(w);const pool=allowed(region,difficulty),budget=R.budgets[level(difficulty)][w-1],target=Math.min(w===1?2:w===2?2:w===3?3:w===4?3:4,pool.length),chosen=[];let spent=0;
 const desired=R.recipes[region]?.[w-1]||[];
 const rotated=pool.slice();if(rotated.length){const n=Math.abs(Math.trunc(variant||0))%rotated.length;rotated.push(...rotated.splice(0,n));}
 for(const id of [...desired,...rotated]){const cost=R.cost[id]||1;if(!pool.includes(id)||chosen.includes(id)||spent+cost>budget||chosen.length>=target)continue;chosen.push(id);spent+=cost;}
 return {ids:chosen,cost:spent,budget};
}
function build(w,region,difficulty='hard',variant=0,fullCampaign=false){
 w=validWave(w);difficulty=level(difficulty);
 // Use exact existing invasion recipes and their native difficulty stats.
 const native={easy:'normal',normal:'veteran',hard:'nightmare'}[difficulty];const base=invasionBuild(w,region,native);
 if(!Array.isArray(base))throw Error('ARMY.5A missing base wave');
 const q=base.filter(e=>!e.boss).map(e=>({...e})),boss=base.find(e=>e.boss);
 const plan=selection(region,w,difficulty,variant),used=new Set(),W=waveInfo(w);
 const diff=DIFFICULTIES[difficultyId(native)];
 const slot=(kind,prefer,used)=>{const available=q.map((e,i)=>i).filter(i=>!used.has(i));return available.find(i=>q[i].kind===kind)??available.find(i=>q[i].kind==='sol')??available.find(i=>prefer.includes(q[i].kind))??available[0];};
 function replace(i,kind,tag){const old=q[i],K=KIND[kind];if(!old||!K)throw Error('Invalid specialist slot '+kind);q[i]={...old,kind,hp:W.hp*K.hp*diff.hp,dmg:W.dmg*K.dmg*diff.damage,sp:W.sp*K.sp,r:K.r,range:K.range||0,armor:K.armor?W.armor:0,snipeAllowed:false,...tag};used.add(i);}
 const assigned=new Map();
 for(const id of plan.ids){const d=D[id];const partner=(R.pairs[region]||[]).filter(pair=>pair.includes(id)).map(pair=>pair.find(x=>x!==id)).find(x=>assigned.has(x));const prior=partner?assigned.get(partner):null;
 const candidates=prior==null?[]:q.map((e,j)=>j).filter(j=>!used.has(j)&&q[j].invasionGroup===q[prior].invasionGroup&&[d.kind,'sol'].includes(q[j].kind)).sort((a,b)=>Math.abs(a-prior)-Math.abs(b-prior));
 const i=candidates[0]??slot(d.kind,[],used);if(i===undefined)break;assigned.set(id,i);const group=region+'-'+w+'-'+id;
  replace(i,d.kind,{army1Id:id,army5Threat:R.critical[id]||0,army2NexusFalcon:id==='falcon'&&difficulty!=='easy'&&w>=3,...(id==='squad'?{army2Group:group}:{})});
  if(id==='squad')for(const offset of [-25,25]){const j=q.findIndex((e,j)=>!used.has(j)&&e.invasionGroup===q[i].invasionGroup&&['sol','ranger','bal'].includes(e.kind));const ix=j>=0?j:slot('ranger',['bal'],used);if(ix===undefined)throw Error('Squad needs three existing slots');replace(ix,'ranger',{army2Group:group,army2Role:'archer',army2Offset:offset});}
 }
 if(w===5){if(!boss)throw Error('Missing regional boss');q.push({...boss,invasionGroup:Math.max(0,...q.map(e=>e.invasionGroup||0))+1,invasionGroupStart:true,invasionLabel:'Regional Boss',army5Boss:true,invasionDelay:1});}
 return fullCampaign&&globalThis.ArmyProgress?globalThis.ArmyProgress.apply(q,difficulty,region,w,W,waveInfo(1),diff):q;
}
const running=state=>!!state?.army5Run&&!!state.sandbox;
const alive=e=>!!e&&e.hp>0&&!e.down;
function critical(e,target){return !!R.critical[e?.army1Id]&&(e.army1Id!=='falcon'||(e.army2NexusFalcon&&target&&!target.type));}
function pending(e){return !!(e.army1Flight||e.army5CriticalCast||['seed','crystal','siegebolt','emberbolt'].includes(e.army2Aux)||(e.army2Aux==='falcon'&&e.army2Nexus&&!e.army2Returning));}
function threats(state){const owners=new Set();for(const e of state.enemies||[])if(alive(e)&&pending(e))owners.add(e.army2Owner||e);return owners;}
function mayCast(state,e,t){if(!running(state)||!critical(e,t))return true;const a=threats(state);if(a.has(e))return false;return a.size<R.limits[level(state.army5Run.difficulty)]&&(state.fightT||0)>=(state.army5NextCritical||0);}
function castStarted(state,e,t){if(!running(state)||!critical(e,t))return;e.army5CriticalCast=true;state.army5NextCritical=(state.fightT||0)+R.criticalGap;}
function castEnded(e){delete e.army5CriticalCast;}
// A deferred boss is not a living escort. Last support units must advance
// instead of waiting for an ally which cannot spawn until they are cleared.
function waitingForEscort(state){return (state.queue||[]).some(q=>q.kind!=='cle'&&!(running(state)&&q.army5Boss));}
function canSpawn(state,q){
 if(!running(state)||!q?.army5Boss)return true;
 if((state.enemies||[]).some(alive)){delete state.army5BossAt;return false;}
 if(!Number.isFinite(state.army5BossAt)){state.army5BossAt=(state.fightT||0)+R.bossDelay;return false;}
 return (state.fightT||0)>=state.army5BossAt;
}
function bossSpawn(state){if(!running(state))return;state.army5BossStart=state.fightT||0;state.charge=false;}
function chargeReady(state){return (state.fightT||0)-(state.army5BossStart||0)>40;}
function resetBattle(state){delete state.army5BossAt;delete state.army5BossStart;delete state.army5NextCritical;}
function alerts(state){if(!running(state))return [];return (state.enemies||[]).filter(e=>alive(e)&&pending(e)&&(!e.army2Owner||!e.army2Owner.army5CriticalCast)).map(e=>{const owner=e.army2Owner||e,id=owner.army1Id,d=D[id];return {name:d?.name||'Siege',damage:R.critical[id]||0,left:e.army1Cast?.left??(e.army2Aux==='seed'?Math.max(0,e.army2Due-state.fightT):null),phase:e.army1Flight?'FLIGHT':e.army2Aux?'OBJECT':'CAST'};});}
window.ArmyDirector={rules:R,allowed,selection,build,running,critical,threats,mayCast,castStarted,castEnded,waitingForEscort,canSpawn,bossSpawn,chargeReady,resetBattle,alerts};
})();