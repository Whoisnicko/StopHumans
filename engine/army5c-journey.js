/* ARMY.5C: checkpoint schema and Journey decisions; never touches legacy keys. */
(()=>{'use strict';
const P=window.ArmyProgress;if(!P)return;
const KEY='stophumans.army5c.checkpoint.v1',regions=P.rules.regions;
const heroes=['sorcerer','warlord'],types=['W','A','M','N','B','L'],int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b,finite=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
const copy=x=>JSON.parse(JSON.stringify(x));
function init(run,id,hero){return {...run,journeyVersion:1,id,hero,heroPending:true,routePending:null,route:[],rewardStart:0,rewardHeroes:[],challengeTrack:{regionIndex:0,failed:false,earned:[]}};}
function next(run,step,previousRegion,w){const n={...step.run,heroPending:step.kind==='region',routePending:step.kind==='campaign'?null:{region:previousRegion,wave:w},route:[...run.route],rewardStart:run.rewardStart??(regions.indexOf(previousRegion)*5+w-1),rewardHeroes:[...(run.rewardHeroes||[]),run.hero]};if(run.challengeTrack&&step.kind==='region')n.challengeTrack={regionIndex:step.run.regionIndex,failed:false,earned:[...run.challengeTrack.earned]};return n;}
function choices(run,nodes=[]){
 if(!run?.routePending)return [];
 const p=run.routePending,stage=regions.indexOf(p.region)*5+p.wave;
 const fallback={icon:'forge',name:'Forgotten Forge',color:'#f0a17c'};
 const alt=nodes.find(n=>n&&['vault','crypt','forge'].includes(n.icon))||fallback;
 const options=[{id:stage+':heal',icon:'sanctuary',name:'Soul Shrine',color:'#9bcba6',heal:2,souls:0},
 {id:stage+':supply',icon:alt.icon,name:alt.name,color:alt.color||'#e8bd73',heal:0,souls:6}];
 return options;
}
function choose(run,id,hp,max,gold,nodes=[]){
 if(!run?.routePending||run.finished||!finite(hp,0,max)||hp<=0)return null;
 const n=choices(run,nodes).find(x=>x.id===id);if(!n||run.route.some(x=>x.split(':')[0]===id.split(':')[0]))return null;
 return {run:{...run,route:[...run.route,id],routePending:null,optionalReward:undefined},hp:Math.min(max,hp+n.heal),gold:gold+n.souls,choice:n};
}
function hero(run,id){if(!run?.heroPending||run.routePending||run.finished||!heroes.includes(id))return null;return {...run,hero:id,heroPending:false};}
function unit(u){if(!u||!types.includes(u.type)||!int(u.lvl,1,3)||!finite(u.x,-100,10000)||!finite(u.y,-100,10000))throw Error('Invalid guardian');return {type:u.type,lvl:u.lvl,pile:int(u.pile,1,64)?u.pile:1,train:int(u.train,0,3)?u.train:0,x:u.x,y:u.y,...(['veil','bone','fury','speed','blood','sight','death'].includes(u.infusion)?{infusion:u.infusion}:{})};}
function cleanRun(r){
 if(!r?.campaign||r.journeyVersion!==1||typeof r.id!=='string'||!/^[-a-zA-Z0-9]{1,100}$/.test(r.id)||!heroes.includes(r.hero)||!P.rules.levels.includes(r.difficulty)||!int(r.regionIndex,0,4)||regions[r.regionIndex]!==r.region||!int(r.completed,0,5)||!int(r.expectedWave,1,6)||!int(r.variant,-1000000,1000000)||!Array.isArray(r.completedRegions)||!Array.isArray(r.route))throw Error('Invalid run');
 const cleared=r.regionIndex*5+r.completed,won=r.finished&&!r.failed;
 if(r.completedRegions.length!==(won?5:r.regionIndex)||!r.completedRegions.every((x,i)=>x===regions[i])||(!won&&r.completed>4)||r.expectedWave!==r.completed+1||won&&(r.regionIndex!==4||r.completed!==5))throw Error('Invalid stage');
 const pending=r.routePending;if(pending&&(r.finished||cleared<1||regions.indexOf(pending.region)*5+pending.wave!==cleared||!int(pending.wave,1,5)))throw Error('Invalid route');
 const stages=r.route.map(x=>typeof x==='string'&&/^(?:[1-9]|1[0-9]|2[0-4]):(?:heal|supply)$/.test(x)?Number(x.split(':')[0]):-1);
 const expected=won?24:Math.max(0,cleared-(pending?1:0));
 if(stages.length!==expected||!stages.every((x,i)=>x===i+1))throw Error('Invalid route history');
 if(r.heroPending&&r.completed!==0)throw Error('Invalid hero selection');
 const rewardStart=r.rewardStart??cleared,rewardHeroes=r.rewardHeroes??[];if(!int(rewardStart,0,cleared)||!Array.isArray(rewardHeroes)||rewardHeroes.length!==cleared-rewardStart||rewardHeroes.some(x=>!heroes.includes(x))||rewardHeroes.length&&r.id.length>95)throw Error('Invalid reward history');
 const tracker=r.challengeTrack;
 if(tracker!==undefined&&(!tracker||tracker.regionIndex!==r.regionIndex||typeof tracker.failed!=='boolean'||!Array.isArray(tracker.earned)||new Set(tracker.earned).size!==tracker.earned.length||tracker.earned.some(id=>!r.completedRegions.includes(id))))throw Error('Invalid regional challenge history');
 const optional=r.optionalReward;
 if(optional!==undefined&&(!pending||![2,4].includes(pending.wave)||r.finished||!Array.isArray(optional.offers)||optional.offers.length<1||optional.offers.length>3||new Set(optional.offers).size!==optional.offers.length||optional.offers.some(x=>typeof x!=='string'||!/^(?:b:[0-7]|c:[-a-zA-Z0-9_]{1,80})$/.test(x))||!(optional.chosen===null||optional.offers.includes(optional.chosen))))throw Error('Invalid optional reward');
 const offers=r.terminalCardOffers;if(offers!==undefined&&(!r.finished||!Array.isArray(offers)||offers.length<1||offers.length>3||new Set(offers).size!==offers.length||offers.some(x=>typeof x!=='string'||!/^[-a-zA-Z0-9_]{1,80}$/.test(x))))throw Error('Invalid terminal card offers');
 return {...(tracker===undefined?{}:{challengeTrack:{regionIndex:tracker.regionIndex,failed:tracker.failed,earned:[...tracker.earned]}}),...(offers===undefined?{}:{terminalCardOffers:[...offers]}),...(optional===undefined?{}:{optionalReward:{offers:[...optional.offers],chosen:optional.chosen}}),campaign:true,journeyVersion:1,id:r.id,difficulty:r.difficulty,region:r.region,regionIndex:r.regionIndex,completedRegions:[...r.completedRegions],completed:r.completed,expectedWave:r.expectedWave,variant:r.variant,finished:!!r.finished,failed:!!r.failed,hero:r.hero,heroPending:!!r.heroPending,routePending:pending?{region:pending.region,wave:pending.wave}:null,route:[...r.route],rewardStart,rewardHeroes:[...rewardHeroes]};
}
function validate(v){
 if(!v||v.version!==1||!int(v.revision,1,1000000))throw Error('Invalid checkpoint version');
 const run=cleanRun(v.run);if(!finite(v.maxHp,1,100)||!finite(v.hp,0,v.maxHp)||(!run.finished&&v.hp<=0)||!finite(v.gold,0,1000000)||!int(v.spins,0,999)||!int(v.maxUnits,1,64)||!Array.isArray(v.units)||v.units.length>64||!Array.isArray(v.bench)||v.bench.length!==3||!Array.isArray(v.grid)||v.grid.length!==9||!v.grid.every(x=>typeof x==='string'&&x.length<=12))throw Error('Invalid checkpoint state');
 const mods={};for(const [k,defaultValue] of Object.entries({archSpd:1,warHp:1,mageDmg:1,splash:1,coin:1,coinBonus:0,mergeN:3,wallRegen:0})){const x=v.mods?.[k];mods[k]=finite(x,0,100)?x:defaultValue;}
 const scrolls=v.paidSpellScrolls,rituals=v.paidMasteryRituals;
 if(scrolls!==undefined&&(!Array.isArray(scrolls)||scrolls.length>2||new Set(scrolls).size!==scrolls.length||scrolls.some(id=>!['frost','harvest'].includes(id))))throw Error('Invalid paid scrolls');
 if(rituals!==undefined&&(!Array.isArray(rituals)||rituals.length>12||rituals.some(r=>!r||!['fire','lightning','frost','grasp','harvest','barrier'].includes(r.id)||![2,3].includes(r.tier))||new Set(rituals.map(r=>r.id+':'+r.tier)).size!==rituals.length))throw Error('Invalid paid rituals');
 return {...(scrolls===undefined?{}:{paidSpellScrolls:[...scrolls]}),...(rituals===undefined?{}:{paidMasteryRituals:rituals.map(r=>({id:r.id,tier:r.tier}))}),version:1,revision:v.revision,run,hp:v.hp,maxHp:v.maxHp,gold:v.gold,spins:v.spins,maxUnits:v.maxUnits,units:v.units.map(unit),bench:v.bench.map(u=>u?unit(u):null),grid:[...v.grid],mods,relicIndex:int(v.relicIndex,-1,100)?v.relicIndex:-1,artifacts:Array.isArray(v.artifacts)?v.artifacts.filter(x=>typeof x==='string'&&x.length<=80).slice(0,64):[],build:v.build&&typeof v.build==='object'?copy(v.build):null,progression:v.progression&&typeof v.progression==='object'&&!Array.isArray(v.progression)?copy(v.progression):null,spellLoadout:Array.isArray(v.spellLoadout)?[...new Set(v.spellLoadout.filter(x=>['fire','lightning','frost','grasp','harvest','barrier'].includes(x)))].slice(0,4):[],deck:Array.isArray(v.deck)?v.deck.filter(x=>typeof x==='string'&&x.length<=80).slice(0,256):[],hand:Array.isArray(v.hand)?v.hand.filter(h=>h&&typeof h.id==='string'&&h.id.length<=80&&int(h.di,-1,255)).slice(0,256).map(h=>({id:h.id,di:h.di,used:!!h.used,free:!!h.free,fresh:!!h.fresh})):[],held:Array.isArray(v.held)?[...new Set(v.held.filter(x=>int(x,0,8)))]:[],bought:int(v.bought,0,999)?v.bought:0,cardBuys:int(v.cardBuys,0,999)?v.cardBuys:0,slotBuys:int(v.slotBuys,0,999)?v.slotBuys:0,spinsPer:int(v.spinsPer,1,999)?v.spinsPer:3,holdsMax:int(v.holdsMax,0,9)?v.holdsMax:2,handSize:int(v.handSize,1,256)?v.handSize:3,exhaustedHowl:Array.isArray(v.exhaustedHowl)?[...new Set(v.exhaustedHowl.filter(i=>int(i,0,255)))]:[]};
}
function read(store){try{const raw=store.getItem(KEY);return {ok:true,value:raw===null?null:validate(JSON.parse(raw))};}catch(e){return {ok:false,value:null};}}
function write(store,value,expectedRevision){try{const old=read(store);if(!old.ok||(old.value?.revision||0)!==expectedRevision)return {ok:false,value:null};const v=validate({...value,version:1,revision:expectedRevision+1});const raw=JSON.stringify(v);store.setItem(KEY,raw);const after=read(store);return {ok:after.ok&&JSON.stringify(after.value)===raw,value:v};}catch(e){return {ok:false,value:null};}}
function rewardPlan(run){
 const r=cleanRun(run),embers=[],xp=[],regionsWon=[],mastery={},heroWins={warlord:0,sorcerer:0},difficulty={easy:'normal',normal:'veteran',hard:'nightmare'}[r.difficulty],rank=P.rules.levels.indexOf(r.difficulty)+1;
 for(let i=0;i<r.rewardHeroes.length;i++){const stage=r.rewardStart+i,regionIndex=Math.floor(stage/5),w=stage%5+1,region=regions[regionIndex],id=r.id+'-r'+regionIndex,hero=r.rewardHeroes[i];heroWins[hero]++;
 embers.push('wave:'+id+':'+w);if(hero==='warlord')xp.push('x2:'+id+':'+w+':'+difficulty+':5');
 if(w===5){embers.push('boss:'+id,'first:'+region+':'+id);if(difficulty!=='normal')embers.push('difficulty:'+id+':'+difficulty);regionsWon.push(region);mastery[region]=rank;}
 }
 const seals=(r.challengeTrack?.earned||[]).filter(region=>regionsWon.includes(region));
 for(const region of seals)embers.push('challenge:'+r.id+'-r'+regions.indexOf(region));
 return {embers,xp,regionsWon,mastery,heroWins,seals};
}
window.ArmyJourney={key:KEY,init,next,choices,choose,hero,validate,read,write,rewardPlan};
})();