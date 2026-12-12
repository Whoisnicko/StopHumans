/* ARMY.5B: isolated progression and continuous campaign enemy scaling. */
(()=>{'use strict';
const R=window.ARMY5B_RULES;if(!R)return;
const valid=d=>R.levels.includes(d);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const legacyRank=x=>Number.isInteger(x)?clamp(x,0,3):0;
function normalize(raw,legacy={}){
 const source=raw&&raw.version===1?raw:{};
 const wins=Array.isArray(source.completed)?source.completed:[];
 const completed=[];for(const d of R.levels){if(!wins.includes(d))break;completed.push(d);}
 const prior=source.legacyMastery||legacy||{};
 return {version:1,completed,legacyMastery:Object.fromEntries(R.regions.map(id=>[id,legacyRank(prior[id])]))};
}
function merge(a,b){a=normalize(a);b=normalize(b);return normalize({version:1,completed:[...a.completed,...b.completed],legacyMastery:Object.fromEntries(R.regions.map(id=>[id,Math.max(a.legacyMastery[id],b.legacyMastery[id])]))});}
function unlocked(p,d){return valid(d)&&R.levels.indexOf(d)<=normalize(p).completed.length;}
function newRun(p,d,variant=0){if(!unlocked(p,d))return null;return {campaign:true,difficulty:d,region:R.regions[0],regionIndex:0,completedRegions:[],completed:0,expectedWave:1,variant:Number.isFinite(variant)?Math.trunc(variant):0,finished:false,failed:false};}
function recordWave(run,w,region){
 if(!run?.campaign||run.finished||run.failed||!valid(run.difficulty)||!Number.isInteger(w)||w<1||w>5||w!==run.expectedWave||region!==run.region||R.regions[run.regionIndex]!==region||!Array.isArray(run.completedRegions)||run.completedRegions.length!==run.regionIndex||!run.completedRegions.every((id,i)=>id===R.regions[i]))return null;
 const next={...run,completed:w,completedRegions:[...run.completedRegions]};
 if(w<5){next.expectedWave=w+1;return {kind:'wave',run:next};}
 next.completedRegions.push(region);
 if(next.regionIndex===R.regions.length-1){next.finished=true;next.expectedWave=6;return {kind:'campaign',run:next};}
 next.regionIndex++;next.region=R.regions[next.regionIndex];next.completed=0;next.expectedWave=1;return {kind:'region',run:next};
}
function defeat(run){return {...run,finished:true,failed:true};}
function award(p,run){
 const profile=normalize(p);if(!run?.campaign||!run.finished||run.failed||run.completed!==5||run.expectedWave!==6||run.regionIndex!==4||run.region!==R.regions[4]||!valid(run.difficulty)||!unlocked(profile,run.difficulty)||run.completedRegions?.length!==5||!run.completedRegions.every((id,i)=>id===R.regions[i]))return profile;
 return normalize({...profile,completed:[...profile.completed,run.difficulty]});
}
function startingArmy(d,formation='balanced'){
 if(!valid(d))throw Error('Invalid campaign difficulty');
 const types=Object.hasOwn(R.formations,formation)?R.formations[formation]:R.formations.balanced;
 return types.map((type,i)=>({type,lvl:R.startingRanks[d][i]}));
}
function scale(d,region,w){
 if(!valid(d)||!R.regions.includes(region)||!Number.isInteger(w)||w<1||w>5)throw Error('Invalid campaign stage');
 const stage=R.regions.indexOf(region)*5+w, t=(stage-1)/24,C=R.curve[d],lerp=a=>a[0]+(a[1]-a[0])*t;
 return {stage,hp:lerp(C.hp),damage:lerp(C.damage),count:Math.round(lerp(C.count)),pressure:lerp(C.hp)*Math.round(lerp(C.count))};
}
function apply(queue,d,region,w,base,first,native){
 const p=scale(d,region,w),hp=p.hp*first.hp/(base.hp*native.hp),damage=p.damage*first.dmg/(base.dmg*native.damage);
 const boss=queue.find(e=>e.boss),regular=queue.filter(e=>!e.boss).map(e=>({...e}));
 // Preserve all specialists and squad members; ordinary slots absorb population changes.
 for(let i=regular.length-1;i>=0&&regular.length>p.count;i--)if(regular[i].kind==='sol'&&!regular[i].army1Id&&!regular[i].army2Role)regular.splice(i,1);
 for(let i=regular.length-1;i>=0&&regular.length>p.count;i--)if(!regular[i].army1Id&&!regular[i].army2Role)regular.splice(i,1);
 const sample=queue.find(e=>e.kind==='sol'&&!e.army1Id&&!e.army2Role)||null;
 const lastGroup=Math.max(0,...regular.map(e=>e.invasionGroup||0));
 if(regular.length<p.count&&!sample)throw Error('Missing ordinary reinforcement template');
 while(regular.length<p.count){regular.push({...sample,invasionGroup:lastGroup+1,invasionLabel:'Campaign reinforcements',invasionGroupStart:false,invasionDelay:1.2,snipeAllowed:false});}
 if(boss)regular.push({...boss,invasionGroup:Math.max(0,...regular.map(e=>e.invasionGroup||0))+1,invasionGroupStart:true});
 let group=null;for(let i=0;i<regular.length;i++){const e=regular[i];e.invasionGroupStart=e.invasionGroup!==group;group=e.invasionGroup;e.hp*=hp;e.dmg*=damage;e.army5Stage=p.stage;if(!Number.isFinite(e.hp)||e.hp<=0||!Number.isFinite(e.dmg))throw Error('Invalid scaled enemy');}
 return regular;
}
function read(store,legacy={}){try{const raw=store.getItem(R.storageKey);if(raw===null)return {profile:normalize(null,legacy),ok:true};const parsed=JSON.parse(raw);if(parsed?.version!==1)return {profile:normalize(null,legacy),ok:false};return {profile:normalize(parsed,legacy),ok:true};}catch(e){return {profile:normalize(null,legacy),ok:false};}}
function write(store,p,legacy={}){try{const current=read(store,legacy);if(!current.ok)return {profile:normalize(p,legacy),ok:false};const merged=merge(current.profile,p);store.setItem(R.storageKey,JSON.stringify(merged));const check=read(store,legacy);return {profile:merged,ok:check.ok&&check.profile.completed.join(',')===merged.completed.join(',')};}catch(e){return {profile:normalize(p,legacy),ok:false};}}
window.ArmyProgress={rules:R,normalize,merge,unlocked,newRun,recordWave,defeat,award,startingArmy,scale,apply,read,write};
})();