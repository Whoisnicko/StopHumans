/* Campaign schema and permanent deck receipts. Route economy is versioned; legacy runs retain their original rewards. */
const CAMPAIGN_SAVE_VERSION=18;
/* Phase 8C — Guardian Forge. Historical p1 prices remain immutable; new guardian purchases use p2. */
const PROGRESSION_SCHEMA=1;
const PROGRESSION_SLOTS=Object.freeze(['weapon','armor','ring','aura']);
const PROGRESSION_CATALOG=(()=>{
 const entries={};
 const add=(id,def)=>entries[id]=Object.freeze({...def,prices:Object.freeze(def.prices.slice()),values:Object.freeze(def.values.slice())});
 for(const family of ['W','A','M','N','B','L','K']){
  add('guardian.'+family+'.hp',{kind:'rank',family,stat:'hp',prices:[6,8,10],values:[.05,.10,.15]});
  if(!['N','B'].includes(family))add('guardian.'+family+'.damage',{kind:'rank',family,stat:'damage',prices:[6,8,10],values:[.05,.10,.15]});
  add('guardian.'+family+'.reach',{kind:'rank',family,stat:['W','L','K'].includes(family)?'patrol':'range',prices:[6,8,10],values:[.05,.10,.15]});
 }
 for(const [id,slot,price,stat,value] of [['ironblade','weapon',12,'basicDamage',.05],['frostguard','armor',12,'maxHp',.06],['pursuit','ring',16,'moveSpeed',.05],['commander','aura',16,'warCryRadius',.05]])
  add('warlord.'+id,{kind:'equipment',hero:'warlord',slot,setId:null,stat,prices:[price],values:[value]});
 for(const [id,name,slot,setId,stat,value] of [["bastionblade","Bastion Blade","weapon","bastion","basicDamage",0.15],["dreadplate","Dread Plate","armor","bastion","maxHp",0.4],["ironseal","Iron Seal","ring","bastion","reduction",0.1],["frostblade","Frostblade","weapon","frost","basicDamage",0.2],["frozenplate","Frozen Plate","armor","frost","maxHp",0.3],["winterseal","Winter Seal","ring","frost","warCryRadius",0.3],["bloodfang","Bloodfang","weapon","blood","basicDamage",0.3],["crimsonplate","Crimson Plate","armor","blood","maxHp",0.2],["bloodseal","Blood Seal","ring","blood","attackRate",0.25],["soulcleaver","Soul Cleaver","weapon","soul","specialDamage",0.3],["obsidianplate","Obsidian Plate","armor","soul","maxHp",0.2],["soulseal","Soul Seal","ring","soul","offensiveRadius",0.25],["hellfireblade","Hellfire Blade","weapon","infernal","rageGain",0.4],["infernalplate","Infernal Plate","armor","infernal","maxHp",0.25],["flameseal","Flame Seal","ring","infernal","startRage",20],["guardiansoath","Guardian's Oath","aura",null,"reduction",0.1],["undyingwill","Undying Will","aura",null,"maxHp",0.2],["bloodlust","Bloodlust","aura",null,"basicDamage",0.2],["eternalflame","Eternal Flame","aura",null,"rageGain",0.25],["souldominion","Soul Dominion","aura",null,"cooldownReduction",0.15]])add('warlord.'+id,{kind:'equipment',hero:'warlord',armory:true,name,slot,setId,stat,prices:[slot==='aura'?12:10],values:[value]});
 for(const [id,stat,values] of [['reservoir','maxMana',[5,10,15]],['flow','manaRegen',[.2,.4,.6]],['potency','directSpellDamage',[.02,.04,.06]]])
  add('summoner.'+id,{kind:'rank',hero:'sorcerer',stat,prices:[6,12,18],values});
 return Object.freeze(entries);
})();
function progressionReceipt(raw){
 if(typeof raw!=='string')return null;
 const m=/^(p1|p2|p3):([A-Za-z0-9.]+):([1-3])$/.exec(raw);if(!m||!Object.hasOwn(PROGRESSION_CATALOG,m[2]))return null;
 const level=Number(m[3]),d=PROGRESSION_CATALOG[m[2]];if(m[1]==='p2'&&!d.family||m[1]==='p3'&&!d.armory||m[1]!=='p3'&&d.armory)return null;
 const prices=m[1]==='p1'&&d.family?[6,12,18]:d.prices;
 return level<=prices.length?{id:m[2],level,cost:prices[level-1]}:null;
}
function progressionReceipts(a,b=[]){
 const all=new Map();
 for(const list of [a,b]){if(list===undefined)continue;if(!Array.isArray(list))throw Error('Invalid progression ledger');for(const raw of list){const r=progressionReceipt(raw);if(!r)throw Error('Unknown progression receipt');const key=r.id+':'+r.level;const previous=all.get(key);if(!previous||raw.startsWith('p1:'))all.set(key,raw);}}
 const receipts=[...all.values()].sort((a,b)=>{const x=progressionReceipt(a),y=progressionReceipt(b);return x.id.localeCompare(y.id)||x.level-y.level;}),ranks={};
 for(const raw of receipts){const r=progressionReceipt(raw);if((ranks[r.id]||0)+1!==r.level)throw Error('Missing progression level');ranks[r.id]=r.level;}
 return receipts;
}
function progressionRanks(receipts){const out={};for(const raw of progressionReceipts(receipts)){const r=progressionReceipt(raw);out[r.id]=r.level;}return out;}
function progressionSpent(receipts){return progressionReceipts(receipts).reduce((n,raw)=>n+progressionReceipt(raw).cost,0);}
function progressionLoadout(raw,ranks){
 if(raw===undefined)return {revision:0,equipment:{},skills:null};
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||!Number.isSafeInteger(raw.revision)||raw.revision<0)throw Error('Invalid loadout revision');
 const equipment={};if(!raw.equipment||typeof raw.equipment!=='object'||Array.isArray(raw.equipment))throw Error('Invalid equipment');
 for(const [slot,id] of Object.entries(raw.equipment)){const d=Object.hasOwn(PROGRESSION_CATALOG,id)?PROGRESSION_CATALOG[id]:null;if(!PROGRESSION_SLOTS.includes(slot)||!d||d.kind!=='equipment'||d.slot!==slot||ranks[id]!==1)throw Error('Unowned or invalid equipment');equipment[slot]=id;}
 // null preserves the original martial skills. Future skill registry/selection is reserved.
 if(raw.skills!==null&&raw.skills!==undefined)throw Error('Skill loadout not available yet');
 return {revision:raw.revision,equipment:Object.fromEntries(PROGRESSION_SLOTS.filter(s=>equipment[s]).map(s=>[s,equipment[s]])),skills:null};
}

/* V8D.2.1 — versioned XP rewards and progressive levels. Historical receipts retain original value. */
const SKILL_XP_RULES=Object.freeze({maxLevel:20,firstLevelXp:100,levelStepXp:50,regional:Object.freeze([25,35,45,55,150]),classic:Object.freeze([25,35,45,55,150,65,75,85,95,200]),difficulty:Object.freeze({normal:1,veteran:1.25,nightmare:1.5})});
const SKILL_DEFAULT=Object.freeze(['cleave','storm','cry']);
const SKILL_LEARN=Object.freeze({rend:Object.freeze({name:'Soul Rend',cost:1,minWave:1,desc:'55 damage to closest frontal enemy; +30% against bosses.'}),pulse:Object.freeze({name:'Dread Pulse',cost:2,minWave:3,desc:'20 area damage and radial knockback; bosses resist displacement.'})});
const SKILL_COMMON=Object.freeze([...SKILL_DEFAULT,...Object.keys(SKILL_LEARN)]);
function skillReceipt(raw){
 if(typeof raw!=='string')return null;
 const m=/^(x2:)?([a-zA-Z0-9_-]{1,100}):([1-9]|10):(normal|veteran|nightmare):(5|10)$/.exec(raw);
 if(!m||+m[3]>+m[5]||+m[5]===10&&m[4]!=='normal')return null;
 const version=m[1]?2:1,wave=+m[3],limit=+m[5],difficulty=m[4],xp=version===1?Math.round((50+15*(wave-1)+(wave%5===0?100:0)+(wave===limit?75:0))*({normal:1,veteran:1.5,nightmare:2}[difficulty])):Math.round(SKILL_XP_RULES[limit===5?'regional':'classic'][wave-1]*SKILL_XP_RULES.difficulty[difficulty]);
 return {key:m[2]+':'+wave,wave,limit,difficulty,version,xp,raw};
}
function skillReceipts(a=[],b=[]){
 if(!Array.isArray(a)||!Array.isArray(b))throw Error('Invalid training receipts');
 const map=new Map();for(const raw of [...a,...b]){const r=skillReceipt(raw);if(!r)throw Error('Invalid XP receipt');const prev=map.has(r.key)?skillReceipt(map.get(r.key)):null;if(prev&&(prev.limit!==r.limit||prev.difficulty!==r.difficulty))throw Error('Conflicting XP receipt');if(!prev||r.version<prev.version)map.set(r.key,raw);}
 return [...map.values()].sort();
}
function skillXp(receipts){return receipts.reduce((n,r)=>n+skillReceipt(r).xp,0);}
function skillLevelThreshold(level){const n=Math.max(0,Math.floor(level)-1);return n*SKILL_XP_RULES.firstLevelXp+SKILL_XP_RULES.levelStepXp*n*(n-1)/2;}
function skillLevel(xp){let level=1;while(level<SKILL_XP_RULES.maxLevel&&xp>=skillLevelThreshold(level+1))level++;return level;}
function skillLevelProgress(xp){const level=skillLevel(xp),max=level===SKILL_XP_RULES.maxLevel,required=max?0:skillLevelThreshold(level+1)-skillLevelThreshold(level),current=max?0:Math.max(0,xp-skillLevelThreshold(level));return {level,max,current,required,percent:max?100:Math.min(100,100*current/required)};}
function skillSpent(ids){return ids.reduce((n,id)=>n+SKILL_LEARN[id].cost,0);}
function skillPoints(t){return Math.max(0,skillLevel(skillXp(t.receipts))-1-skillSpent(t.unlocked));}
function skillSlotsNormalize(raw,owned=SKILL_COMMON){
 if(!Array.isArray(raw)||raw.length!==3||new Set(raw).size!==3||raw.some(id=>!SKILL_COMMON.includes(id)||!owned.includes(id)))throw Error('Invalid skill loadout');
 return raw.slice();
}
/* V8D.3A — tree catalog, independent entrances, immutable campaign builds. Pending nodes cannot be purchased. */
const TREE_BRANCHES=Object.freeze([['warfare','Warfare'],['dominion','Dominion'],['command','Command'],['mobility','Mobility'],['defense','Dread Bastion'],['entrance','Infernal Entrances']]);
const TREE_NODES=Object.freeze(Object.fromEntries([
 ['cleave',"Executioner's Cleave",'warfare','active',1,0,[],true,'Initial frontal attack.'],
 ['storm','Bloodstorm','warfare','active',2,1,[],true,'Four damage pulses around the Warlord.'],
 ['rend','Soul Rend','warfare','active',4,1,['storm'],true,'Focused frontal attack; bonus against bosses.'],
 ['reaper',"Reaper’s Judgment",'warfare','active',10,3,['rend'],false,'Execute weakened common enemies; bonus damage to bosses.'],
 ['pulse','Dread Pulse','dominion','active',3,2,[],true,'Radial damage and knockback; common enemies Dazed (35% movement slow for 3s).'],
 ['chains','Soul Chains','dominion','active',6,2,['pulse'],false,'Root nearby enemies.'],
 ['collapse','Grave Collapse','dominion','active',12,3,['chains'],false,'Pull enemies together and damage them.'],
 ['cry','War Cry','command','active',3,1,[],true,'Buff nearby guardians; separate from Death’s Challenge in five-slot builds.'],
 ['pact','Blood Pact','command','active',6,2,['cry'],false,'Guardians recover health on kills.'],
 ['legion','Infernal Legion','command','active',14,4,['pact'],false,'Temporary guardian power boost.'],
 ['charge','Shadow Charge','mobility','mobility',2,1,[],true,'Quick evasive dash.'],
 ['mounted','Mounted Charge','mobility','mobility',5,2,['charge'],false,'Mouse-directed mounted attack.'],
 ['descent','Infernal Descent','mobility','active',7,3,['mounted'],false,'Targeted leap and area impact.'],
 ['hardened','Hardened Armor','defense','passive',2,1,[],false,'10% damage reduction.'],
 ['provoke',"Death's Challenge · Taunt",'defense','active',3,1,[],true,'Taunt nearby enemies for 4s (bosses 2s); independent of War Cry.'],
 ['whirlwind','Whirlwind Counter','defense','passive',5,2,['hardened'],false,'Chance to counter in a 360-degree area on hit.'],
 ['thorn','Thorn Armor','defense','passive',7,2,['whirlwind'],false,'Reactive area damage on hit.'],
 ['iron','Iron Skin','defense','active',8,2,['provoke'],false,'Stationary defense; reactive passives remain active.'],
 ['fortress','Infernal Fortress','defense','passive',12,3,['iron','thorn'],false,'Improved Iron Skin and defensive passives.'],
 ['standard','Standard Deployment','entrance','entrance',1,0,[],true,'Existing Q deployment; unchanged in foundation.'],
 ['meteor','Meteor Arrival','entrance','entrance',3,1,[],false,'Explosive landing.'],
 ['shadowarrival','Shadow Arrival','entrance','entrance',4,1,[],false,'Immobilizing arrival.'],
 ['royal','Royal Arrival','entrance','entrance',6,2,[],false,'Protect nearby guardians.'],
 ['dreadarrival','Dread Arrival','entrance','entrance',8,2,[],false,'Terrify nearby common enemies.']
].map(([id,name,branch,kind,level,cost,requires,ready,desc])=>[id,Object.freeze({id,name,branch,kind,level,cost,requires:Object.freeze(requires),ready,desc})])));
const TREE_BASE=Object.freeze(['cleave',null,null,null]);
// V8D.3A.1 — shared five-slot loadout. Doctrine abilities are conditional grants, not SP purchases.
const COMBAT_KEYS=Object.freeze(['KeyQ','KeyW','KeyE','KeyR','Space']);
const COMBAT_LABELS=Object.freeze(['Q','W','E','R','Space']);
const COMBAT_DOCTRINE=Object.freeze({
 retaliation:Object.freeze({id:'retaliation',name:'Retaliation',kind:'passive',rank:2,ready:true,desc:'Juggernaut II · reactive counterattack'}),
 skin:Object.freeze({id:'skin',name:'Iron Skin (doctrine)',kind:'active',rank:3,ready:true,desc:'Juggernaut III · existing defensive skill'})
});
function combatDef(id){return Object.hasOwn(COMBAT_DOCTRINE,id)?COMBAT_DOCTRINE[id]:Object.hasOwn(TREE_NODES,id)?TREE_NODES[id]:null;}
function combatDoctrineAllowed(id,build){const d=COMBAT_DOCTRINE[id];return !!d&&build?.branch==='juggernaut'&&build.rank>=d.rank;}
function combatMigrate(slots){return [slots[0],slots[1],slots[2],null,slots[3]];}
function combatSlotsNormalize(raw,owned=null){
 if(!Array.isArray(raw)||raw.length!==5||new Set(raw.filter(id=>id!==null)).size!==raw.filter(id=>id!==null).length)throw Error('Invalid five-slot loadout');
 if(raw.some(id=>{if(id===null)return false;const d=combatDef(id);return !d||!d.ready||d.kind==='entrance'||(owned&&!owned.includes(id)&&!Object.hasOwn(COMBAT_DOCTRINE,id));}))throw Error('Invalid combat skill');
 return raw.slice();
}
function combatForBuild(slots,build){return combatSlotsNormalize(slots).map(id=>Object.hasOwn(COMBAT_DOCTRINE,id)&&!combatDoctrineAllowed(id,build)?null:id);}
function combatPassives(slots){return slots.filter(id=>combatDef(id)?.kind==='passive');}
function combatPlanSlot(profile,i,id,build=null){
 const t=progressionNormalize(profile.progression).training,slots=t.tree.combatSlots.slice();
 if(!Number.isInteger(i)||i<0||i>4||Object.hasOwn(COMBAT_DOCTRINE,id)&&!combatDoctrineAllowed(id,build))throw Error('Invalid combat slot');
 if(id!==null){const j=slots.indexOf(id);if(j>=0&&j!==i)slots[j]=slots[i];}slots[i]=id;
 return treePlan(profile,{combatSlots:slots});
}
function combatPlanReset(profile){const t=progressionNormalize(profile.progression).training;return treePlan(profile,{combatSlots:combatMigrate(treeDefaultSlots(t))});}

function treeGrants(t,legacy=t.tree?.legacy===true){return ['cleave','standard',...(legacy?['storm','cry','charge']:[]),...t.unlocked];}
function treeOwned(t){return [...new Set([...treeGrants(t),...t.tree.learned])];}
function treeSpent(t){return skillSpent(t.unlocked)+t.tree.learned.reduce((sum,id)=>sum+TREE_NODES[id].cost,0);}
function treePoints(t){return Math.max(0,skillLevel(skillXp(t.receipts))-1-treeSpent(t));}
function treeSlotsNormalize(raw,owned=null){
 if(!Array.isArray(raw)||raw.length!==4||new Set(raw.filter(id=>id!==null)).size!==raw.filter(id=>id!==null).length)throw Error('Invalid tree loadout');
 if(raw.some((id,i)=>id!==null&&(!Object.hasOwn(TREE_NODES,id)||!TREE_NODES[id].ready||TREE_NODES[id].kind!==(i===3?'mobility':'active')||(owned&&!owned.includes(id)))))throw Error('Invalid tree slot');
 return raw.slice();
}
function treeNormalize(raw,t,legacyDefault=false){
 const legacy=raw===undefined?legacyDefault:raw?.legacy===true;
 if(raw!==undefined&&(!raw||raw.version!==1||typeof raw.legacy!=='boolean'||!Number.isSafeInteger(raw.revision)||raw.revision<0||!Array.isArray(raw.learned)||raw.learned.some(id=>!Object.hasOwn(TREE_NODES,id)||!TREE_NODES[id].ready||TREE_NODES[id].cost===0)))throw Error('Invalid skill tree');
 const grants=treeGrants(t,legacy),learned=[...new Set(raw?.learned||[])].filter(id=>!grants.includes(id)).sort(),owned=[...grants,...learned],level=skillLevel(skillXp(t.receipts));
 if(learned.some(id=>TREE_NODES[id].level>level||TREE_NODES[id].requires.some(req=>!owned.includes(req))))throw Error('Tree prerequisites not met');
 const paid=learned.reduce((sum,id)=>sum+TREE_NODES[id].cost,0);
 if(paid>Math.max(0,level-1-skillSpent(t.unlocked)))throw Error('Unfunded tree skills');
 const slots=treeSlotsNormalize(raw?.slots||(legacy?[...t.slots,'charge']:TREE_BASE),owned);
 const entrance=raw?.entrance??'standard';if(!owned.includes(entrance)||TREE_NODES[entrance]?.kind!=='entrance'||!TREE_NODES[entrance].ready)throw Error('Invalid entrance');
 const combatSlots=combatSlotsNormalize(raw?.combatSlots??combatMigrate(slots),owned);
 return {version:1,legacy,revision:raw?.revision??0,learned,slots,entrance,combatSlots};
}
function treeMerge(x,y,t){
 const a=x.tree,b=y.tree;
 // XP receipts and historical unlocks merge, but allocations are one revisioned build.
 // Never union allocations: doing so could resurrect a respec or overspend points.
 const chosen=b.revision>a.revision||b.revision===a.revision&&b.legacy&&!a.legacy?b:a;
 return treeNormalize({...chosen,legacy:a.legacy||b.legacy},t);
}
function treeCanLearn(t,id){
 const d=Object.hasOwn(TREE_NODES,id)?TREE_NODES[id]:null,owned=treeOwned(t);
 if(!d||owned.includes(id))return {ok:false,reason:'Already learned or unknown skill.'};
 if(!d.ready)return {ok:false,reason:'Coming in a later phase — no points can be spent.'};
 if(skillLevel(skillXp(t.receipts))<d.level)return {ok:false,reason:'Requires level '+d.level+'.'};
 if(d.requires.some(req=>!owned.includes(req)))return {ok:false,reason:'Learn the prerequisite first.'};
 if(treePoints(t)<d.cost)return {ok:false,reason:'Not enough skill points.'};
 return {ok:true};
}
function treePlan(profile,change){
 const p=progressionNormalize(profile.progression),t=p.training,a=t.tree;
 const next=treeNormalize({...a,...change,revision:a.revision+1},t);
 return {...profile,progression:progressionNormalize({...p,training:{...t,tree:next}})};
}
function treePlanLearn(profile,id){const t=progressionNormalize(profile.progression).training,check=treeCanLearn(t,id);return check.ok?{ok:true,next:treePlan(profile,{learned:[...t.tree.learned,id]})}:check;}
function treePlanSlot(profile,i,id){
 const t=progressionNormalize(profile.progression).training,slots=t.tree.slots.slice();
 if(!Number.isInteger(i)||i<0||i>3)throw Error('Invalid slot');
 if(id!==null){const j=slots.indexOf(id);if(j>=0&&j!==i)slots[j]=slots[i];}slots[i]=id;
 return treePlan(profile,{slots,combatSlots:combatMigrate(slots)});
}
function treePlanEntrance(profile,id){return treePlan(profile,{entrance:id});}
function treeDefaultSlots(t){const own=treeOwned(t);return ['cleave',own.includes('storm')?'storm':null,own.includes('cry')?'cry':null,own.includes('charge')?'charge':null];}
function treePlanRespec(profile){const t=progressionNormalize(profile.progression).training,grants=treeGrants(t);return treePlan(profile,{learned:[],slots:['cleave',grants.includes('storm')?'storm':null,grants.includes('cry')?'cry':null,grants.includes('charge')?'charge':null],entrance:'standard',combatSlots:combatMigrate(['cleave',grants.includes('storm')?'storm':null,grants.includes('cry')?'cry':null,grants.includes('charge')?'charge':null])});}
function skillTrainingNormalize(raw){
 if(raw===undefined){const t={receipts:[],unlocked:[],legacyUnlocked:[],revision:0,slots:SKILL_DEFAULT.slice()};return {...t,tree:treeNormalize(undefined,t,false)};}
 if(!raw||!Number.isSafeInteger(raw.revision)||raw.revision<0||!Array.isArray(raw.unlocked)||raw.unlocked.some(id=>!Object.hasOwn(SKILL_LEARN,id)))throw Error('Invalid training');
 const receipts=skillReceipts(raw.receipts),unlocked=[...new Set(raw.unlocked)].sort(),best=receipts.reduce((n,r)=>Math.max(n,skillReceipt(r).wave),0);
 // Migration grants protection only to skills already learned with historical XP. Never mint points.
 const historical=receipts.filter(r=>skillReceipt(r).version===1),oldBest=historical.reduce((n,r)=>Math.max(n,skillReceipt(r).wave),0);
 const legacyRaw=raw.legacyUnlocked===undefined?(historical.length===receipts.length?unlocked:[]):raw.legacyUnlocked;
 if(!Array.isArray(legacyRaw)||legacyRaw.some(id=>!unlocked.includes(id)))throw Error('Invalid legacy skill protection');
 const legacyUnlocked=[...new Set(legacyRaw)].sort(),legacySpent=skillSpent(legacyUnlocked),earned=skillLevel(skillXp(receipts))-1;
 if(legacySpent>Math.floor(skillXp(historical)/100)||legacyUnlocked.some(id=>oldBest<SKILL_LEARN[id].minWave))throw Error('Unfunded historical skill');
 const t={receipts,unlocked,legacyUnlocked,revision:raw.revision,slots:skillSlotsNormalize(raw.slots,[...SKILL_DEFAULT,...unlocked])};
 if(skillSpent(unlocked)>Math.max(earned,legacySpent)||unlocked.some(id=>best<SKILL_LEARN[id].minWave))throw Error('Unfunded or locked skill');
 return {...t,tree:treeNormalize(raw.tree,t,raw.tree===undefined)};
}
function skillTrainingMerge(a,b){
 const x=skillTrainingNormalize(a),y=skillTrainingNormalize(b),chosen=y.revision>x.revision?y:x;
 const t={receipts:skillReceipts(x.receipts,y.receipts),unlocked:[...new Set([...x.unlocked,...y.unlocked])],legacyUnlocked:[...new Set([...x.legacyUnlocked,...y.legacyUnlocked])],revision:chosen.revision,slots:chosen.slots};
 return skillTrainingNormalize({...t,tree:treeMerge(x,y,t)});
}
function skillPlanLearn(profile,id){
 const p=progressionNormalize(profile.progression),t=p.training,d=SKILL_LEARN[id];if(!Object.hasOwn(SKILL_LEARN,id)||t.unlocked.includes(id))return {ok:false,reason:'Already learned or unknown skill.'};
 if(!t.receipts.some(r=>skillReceipt(r).wave>=d.minWave))return {ok:false,reason:'Complete wave '+d.minWave+' first.'};
 if(skillPoints(t)<d.cost)return {ok:false,reason:'Not enough skill points.'};
 return {ok:true,next:{...profile,progression:progressionNormalize({...p,training:{...t,unlocked:[...t.unlocked,id]}})}};
}
function skillPlanSlots(profile,slots){const p=progressionNormalize(profile.progression),t=p.training;return {...profile,progression:progressionNormalize({...p,training:{...t,revision:t.revision+1,slots}})};}
function skillSlots(h){return h?.skillSlots||SKILL_DEFAULT;}
function skillForSlot(h,id){if(h?.mouseCombat){const i=['cleave','storm','charge','cry','skin'].indexOf(id);return i<0?null:h.skillSlots[i];}if(h?.skillTreeMode){const i=['cleave','storm','cry','charge'].indexOf(id);return i<0?id:h.skillSlots[i];}const i=SKILL_DEFAULT.indexOf(id);return i<0?id:skillSlots(h)[i];}
function skillForCode(h,code){return WarlordControls.skill(h,code);}
function skillEquipped(h,id){if(h?.mouseCombat)return typeof id==='string'&&h.skillSlots.includes(id);return typeof id==='string'&&(id==='skin'||(!h?.skillTreeMode&&id==='charge')||skillSlots(h).includes(id));}
function skillEnhanced(state){return !!state&&(!state.sandbox||state.army5Run?.journeyVersion===1)&&state.hero?.classId==='warlord'&&([5,6].includes(state.progression?.version)||state.progression?.version===4&&Array.isArray(state.progression.skills)&&state.progression.skills.some(id=>Object.hasOwn(SKILL_LEARN,id)));}
function skillSync(state,cleared=state?.wave-1){
 if(!state||state.sandbox||state.hero?.classId!=='warlord'||![4,5,6].includes(state.progression?.version)||!emberEligible(state))return {ok:true,delta:0};
 const limit=state.campaign.maxWaves,diff=campaignDifficulty(state),n=Math.max(0,Math.min(limit,Number.isInteger(cleared)?cleared:0));
 if(!n)return {ok:true,delta:0};
 try{const p=campaignProfileInit(),pr=progressionNormalize(p.progression),t=pr.training,known=new Set(t.receipts.map(r=>skillReceipt(r).key));
 const expected=Array.from({length:n},(_,i)=>'x2:'+state.runId+':'+(i+1)+':'+diff+':'+limit).filter(r=>!known.has(skillReceipt(r).key)),receipts=skillReceipts(t.receipts,expected),delta=skillXp(receipts)-skillXp(t.receipts);
 if(!delta)return {ok:true,delta:0};return campaignProfileCommit({...p,progression:{...pr,training:{...t,receipts}}})?{ok:true,delta}:{ok:false,delta:0};}catch(e){return {ok:false,delta:0};}
}

function progressionNormalize(raw){
 if(raw===undefined)return {version:PROGRESSION_SCHEMA,receipts:[],loadout:progressionLoadout(undefined,{}),training:skillTrainingNormalize(undefined)};
 if(!raw||raw.version!==PROGRESSION_SCHEMA)throw Error('Unsupported progression schema');
 const receipts=progressionReceipts(raw.receipts),ranks=progressionRanks(receipts);
 return {version:PROGRESSION_SCHEMA,receipts,loadout:progressionLoadout(raw.loadout,ranks),training:skillTrainingNormalize(raw.training)};
}
function progressionMerge(a,b){
 const x=progressionNormalize(a),y=progressionNormalize(b),receipts=progressionReceipts(x.receipts,y.receipts);
 // Keep current selection on equal revision (including divergent imports); never discard purchases.
 const chosen=y.loadout.revision>x.loadout.revision?y.loadout:x.loadout;
 return {version:PROGRESSION_SCHEMA,receipts,loadout:progressionLoadout(chosen,progressionRanks(receipts)),training:skillTrainingMerge(x.training,y.training)};
}
function progressionPlanBuy(profile,id,expectedLevel){
 const p=progressionNormalize(profile.progression),d=Object.hasOwn(PROGRESSION_CATALOG,id)?PROGRESSION_CATALOG[id]:null,rank=progressionRanks(p.receipts)[id]||0;
 if(!d||!Number.isInteger(expectedLevel)||expectedLevel!==rank+1||expectedLevel>d.prices.length)return {ok:false,reason:'Unknown, stale or maximum upgrade.'};
 const cost=d.prices[expectedLevel-1];if(emberBalance(profile)<cost)return {ok:false,reason:'Not enough Embers.'};
 return {ok:true,cost,next:{...profile,progression:progressionNormalize({...p,receipts:[...p.receipts,(d.armory?'p3:':d.family?'p2:':'p1:')+id+':'+expectedLevel]})}};
}
function progressionPlanEquip(profile,slot,id){
 const p=progressionNormalize(profile.progression);if(!PROGRESSION_SLOTS.includes(slot))throw Error('Invalid slot');
 const equipment={...p.loadout.equipment};if(id===null)delete equipment[slot];else equipment[slot]=id;
 return {...profile,progression:progressionNormalize({...p,loadout:{revision:p.loadout.revision+1,equipment,skills:null}})};
}
function progressionNeutral(){return {version:1,ranks:{},equipment:{},skills:null};}
function progressionSnapshot(profile,heroId,sandbox=false,treeMode=false,build=null){
 if(sandbox)return progressionNeutral();
 const p=progressionNormalize(profile.progression),ranks=progressionRanks(p.receipts);
 return progressionSnapshotNormalize({version:heroId==='warlord'?(treeMode===2?6:treeMode?5:4):3,ranks:Object.fromEntries(Object.entries(ranks).filter(([id])=>{const d=PROGRESSION_CATALOG[id];return d.kind==='rank'&&(!d.hero||d.hero===heroId);})),equipment:heroId==='warlord'?p.loadout.equipment:{},skills:heroId==='warlord'?(treeMode===2?combatForBuild(p.training.tree.combatSlots,build):treeMode?p.training.tree.slots:p.training.slots):null,...(heroId==='warlord'&&treeMode?{passives:treeMode===2?combatPassives(combatForBuild(p.training.tree.combatSlots,build)):treeOwned(p.training).filter(id=>TREE_NODES[id].kind==='passive'),entrance:p.training.tree.entrance}:{})},heroId);
}
function progressionSnapshotNormalize(raw,heroId){
 if(raw===undefined||raw===null)return progressionNeutral();
 if(![1,2,3,4,5,6].includes(raw.version)||!raw.ranks||typeof raw.ranks!=='object'||Array.isArray(raw.ranks)||([4,5,6].includes(raw.version)?heroId!=='warlord'||!Array.isArray(raw.skills):raw.skills!==null))throw Error('Invalid campaign progression');
 const ranks={};for(const [id,level] of Object.entries(raw.ranks)){const d=Object.hasOwn(PROGRESSION_CATALOG,id)?PROGRESSION_CATALOG[id]:null;if(!d||d.kind!=='rank'||(d.hero&&d.hero!==heroId)||!Number.isInteger(level)||level<1||level>d.prices.length)throw Error('Invalid campaign upgrade');ranks[id]=level;}
 if(!raw.equipment||typeof raw.equipment!=='object'||Array.isArray(raw.equipment))throw Error('Invalid campaign equipment');
 const equipment={};for(const [slot,id] of Object.entries(raw.equipment)){const d=Object.hasOwn(PROGRESSION_CATALOG,id)?PROGRESSION_CATALOG[id]:null;if(heroId!=='warlord'||!PROGRESSION_SLOTS.includes(slot)||!d||d.kind!=='equipment'||d.slot!==slot)throw Error('Invalid campaign equipment');equipment[slot]=id;}
 if(raw.version===6){const skills=combatSlotsNormalize(raw.skills),passives=combatPassives(skills);if(!Array.isArray(raw.passives)||JSON.stringify(raw.passives)!==JSON.stringify(passives)||!Object.hasOwn(TREE_NODES,raw.entrance)||TREE_NODES[raw.entrance].kind!=='entrance'||!TREE_NODES[raw.entrance].ready)throw Error('Invalid combat snapshot');return {version:6,ranks,equipment,skills,passives,entrance:raw.entrance};}
 if(raw.version===5){if(!Array.isArray(raw.passives)||new Set(raw.passives).size!==raw.passives.length||raw.passives.some(id=>!Object.hasOwn(TREE_NODES,id)||!TREE_NODES[id].ready||TREE_NODES[id].kind!=='passive')||!Object.hasOwn(TREE_NODES,raw.entrance)||TREE_NODES[raw.entrance].kind!=='entrance'||!TREE_NODES[raw.entrance].ready)throw Error('Invalid tree snapshot');return {version:5,ranks,equipment,skills:treeSlotsNormalize(raw.skills),passives:raw.passives.slice(),entrance:raw.entrance};}
 return {version:raw.version,ranks,equipment,skills:raw.version===4?skillSlotsNormalize(raw.skills):null};
}
/* Exclusive browser session prevents concurrent profile writers in this runtime.
   An older already-open runtime cannot participate: close older tabs before migration.
   Pure unit tests do not start a browser session. */
let progressionSessionMode='unmanaged';
function progressionCanWrite(){return progressionSessionMode==='unmanaged'||progressionSessionMode==='held';}
function progressionStartSession(locks=typeof navigator==='undefined'?null:navigator.locks){
 if(typeof TEST_MODE!=='undefined'&&TEST_MODE){progressionSessionMode='held';return Promise.resolve(true);}
 progressionSessionMode='pending';
 if(!locks?.request){progressionSessionMode='blocked';return Promise.resolve(false);}
 return new Promise(resolve=>{
  try{Promise.resolve(locks.request('stophumans-profile-writer-v1',{mode:'exclusive',ifAvailable:true},lock=>{
   if(!lock){progressionSessionMode='blocked';resolve(false);return;}
   progressionSessionMode='held';resolve(true);
   return new Promise(()=>{}); // released automatically when this document is destroyed
  })).catch(()=>{progressionSessionMode='blocked';resolve(false);});}catch(e){progressionSessionMode='blocked';resolve(false);}
 });
}

/* Ember rewards, derived from unique receipts instead of a mutable earned balance.
   Exchange spending uses a separate transaction ledger in this same profile. */
const EMBER_REWARDS=Object.freeze({wave:1,boss:5,challenge:3,veteran:3,nightmare:6,first:5});
const EMBER_REGIONS=Object.freeze(['valley','forest','frozen','ashen','cathedral']);
function emberReceipt(raw){
 if(typeof raw!=='string')return null;const [kind,a,b,...rest]=raw.split(':');if(rest.length)return null;
 if(kind==='wave'&&CampaignSave.validId(a)&&/^(?:[1-9]|10)$/.test(b||''))return {key:raw,run:a,amount:EMBER_REWARDS.wave};
 if((kind==='boss'||kind==='challenge')&&CampaignSave.validId(a)&&b===undefined)return {key:raw,run:a,amount:EMBER_REWARDS[kind]};
 if(kind==='difficulty'&&CampaignSave.validId(a)&&['veteran','nightmare'].includes(b))return {key:kind+':'+a,run:a,amount:EMBER_REWARDS[b]};
 if(kind==='first'&&EMBER_REGIONS.includes(a)&&CampaignSave.validId(b))return {key:kind+':'+a,run:b,amount:EMBER_REWARDS.first};
 return null;
}
function emberMergeReceipts(a,b=[]){
 const map=new Map();for(const raw of [...(Array.isArray(a)?a:[]),...(Array.isArray(b)?b:[])]){const r=emberReceipt(raw);if(r&&!map.has(r.key))map.set(r.key,raw);}return [...map.values()];
}
/* V7.75E.2 — immutable v1 price schedule; future prices need a new receipt version. */
const EMBER_EXCHANGE_V1=Object.freeze({
 rugido:8, manos:8, huesos:8, ofrenda:8,
 festin:14, niebla:14, temblor:14, murcielagos:14, cosecha:14,
 aullido:20, eclipse:20, cripta:20
});
const emberExchangeCap=id=>id==='aullido'?4:2;
function emberPurchaseReceipt(raw){
 if(typeof raw!=='string')return null;
 const m=/^v1:([a-z]+):([1-4])$/.exec(raw);
 if(!m||!Object.hasOwn(EMBER_EXCHANGE_V1,m[1])||!campaignCardId(m[1])||Number(m[2])>emberExchangeCap(m[1]))return null;
 return {id:raw,cardId:m[1],ordinal:Number(m[2]),cost:EMBER_EXCHANGE_V1[m[1]]};
}
function emberMergePurchases(a,b=[]){
 const out=new Set();
 for(const list of [a,b]){
  if(list===undefined)continue;
  if(!Array.isArray(list))throw Error('Invalid Ember purchase ledger');
  for(const raw of list){if(!emberPurchaseReceipt(raw))throw Error('Invalid Ember purchase receipt');out.add(raw);}
 }
 const receipts=[...out].sort(),counts=new Map();
 for(const raw of receipts){const r=emberPurchaseReceipt(raw),n=(counts.get(r.cardId)||0)+1;if(n!==r.ordinal)throw Error('Incomplete Ember purchase ledger');counts.set(r.cardId,n);}
 return receipts;
}
function emberEarned(profile){return emberMergeReceipts(profile.emberReceipts).reduce((n,x)=>n+emberReceipt(x).amount,0);}
function emberSpent(profile){return emberMergePurchases(profile.emberPurchases).reduce((n,x)=>n+emberPurchaseReceipt(x).cost,0)+progressionSpent(progressionNormalize(profile.progression).receipts);}
function emberValidateProfile(p){
 if(emberSpent(p)>emberEarned(p))throw Error('Conflicting Ember purchases exceed earned balance');
 return p;
}
function emberOwnedCount(p,id){return p.baseDeck.filter(x=>x===id).length+p.claims.filter(r=>r.cardId===id).length+emberMergePurchases(p.emberPurchases).filter(raw=>emberPurchaseReceipt(raw).cardId===id).length;}
function emberBuyCard(id){
 if(!progressionCanWrite())return {ok:false,reason:'Profile open in another tab.'};
 if(!menuOpen||frontCurrent!=='emberExchangeView'||sandboxActive())return {ok:false,reason:'Exchange is available only in Eternal Sanctum.'};
 if(!Object.hasOwn(EMBER_EXCHANGE_V1,id)||!campaignCardId(id))return {ok:false,reason:'Unknown card.'};
 try{
  const memory=campaignProfileInit(),disk=campaignProfileDisk();
  if(!disk)return {ok:false,reason:'Profile storage unavailable. Try again.'};
  const p=campaignProfileMerge(disk,memory);
  if(emberOwnedCount(p,id)>=emberExchangeCap(id))return {ok:false,reason:'Collection purchase limit reached.'};
  if(emberBalance(p)<EMBER_EXCHANGE_V1[id])return {ok:false,reason:'Not enough Embers.'};
  const purchases=emberMergePurchases(p.emberPurchases);
  const n=purchases.filter(raw=>emberPurchaseReceipt(raw).cardId===id).length+1;
  if(!campaignProfileCommit({...p,emberPurchases:[...purchases,'v1:'+id+':'+n]}))return {ok:false,reason:'Purchase could not be saved. Nothing was charged.'};
  return {ok:true,reason:'Card added permanently to your collection.'};
 }catch(e){return {ok:false,reason:'Profile conflict or storage error. Purchase cancelled.'};}
}
function emberBalance(profile=campaignProfileInit()){return emberEarned(profile)-emberSpent(profile);}
function emberRunEarned(state=S,profile=campaignProfileInit()){if(!state||state.sandbox||state.campaign?.emberEconomy!==1)return 0;return emberMergeReceipts(profile.emberReceipts).reduce((n,x)=>{const r=emberReceipt(x);return n+(r.run===state.runId?r.amount:0);},0);}
function emberEligible(state){return !!state&&!state.sandbox&&state.campaign?.emberEconomy===1&&CampaignSave.validId(state.runId)&&state.campaign.id===state.runId;}
function emberMarkFirst(state,done){
 if(!emberEligible(state)||done!==5||typeof state.emberFirstEligible==='boolean')return;
 let p=campaignProfileInit();try{const disk=campaignProfileDisk();if(disk){p=campaignProfileMerge(disk,p);campaignProfileApply(p);}}catch(e){}
 state.emberFirstEligible=!normalizeRegionalRewards(p).includes(biomeId(state));
}
function emberExpected(state,cleared,won){
 if(!emberEligible(state)||!Number.isInteger(cleared)||cleared<1||cleared>campaignLimit(state))return [];
 const id=state.runId,region=biomeId(state),r=Array.from({length:cleared},(_,j)=>'wave:'+id+':'+(j+1));
 // The regional boss/relic is earned at wave 5, including Classic Valley.
 if(cleared>=5){r.push('boss:'+id);if(state.emberFirstEligible===true&&EMBER_REGIONS.includes(region))r.push('first:'+region+':'+id);}
 if(won&&cleared===campaignLimit(state)&&state.campaign.maxWaves===5){
  const diff=campaignDifficulty(state);if(diff!=='normal')r.push('difficulty:'+id+':'+diff);
  if(challengeOutcome({...state,phase:'win',wave:cleared+1})===true)r.push('challenge:'+id);
 }
 return r;
}
function emberSync(state=S,cleared=state?.wave-1,won=state?.phase==='win'){
 const expected=emberExpected(state,cleared,won);if(!expected.length)return {ok:true,delta:0};
 const profile=campaignProfileInit(),before=emberBalance(profile),merged=emberMergeReceipts(profile.emberReceipts,expected);
 if(merged.length===emberMergeReceipts(profile.emberReceipts).length)return {ok:true,delta:0};
 if(!campaignProfileCommit({...profile,emberReceipts:merged}))return {ok:false,delta:0};
 return {ok:true,delta:Math.max(0,emberBalance()-before)};
}
function emberRunHTML(state=S){
 if(!emberEligible(state))return '';
 const profile=campaignProfileInit(),earned=emberRunEarned(state,profile),balance=emberBalance(profile),saved=emberMergeReceipts(profile.emberReceipts),pending=emberMergeReceipts(saved,emberExpected(state,state.wave-1,state.phase==='win')).length>saved.length;
 return '<p class="ember-run-note" style="color:#f0b36d"><strong>'+(typeof currencyIcon==='function'?currencyIcon('ember'):'◆ ') +earned+' Embers earned this map</strong> · '+balance+' saved'+(pending?' · reward save pending':'')+'</p>';
}

const DIFFICULTIES=Object.freeze({
 normal:Object.freeze({name:'Normal',hp:1,damage:1,rank:1}),
 veteran:Object.freeze({name:'Veteran',hp:1.2,damage:1.15,rank:2}),
 nightmare:Object.freeze({name:'Nightmare',hp:1.4,damage:1.3,rank:3})
});
function difficultyId(id){return Object.hasOwn(DIFFICULTIES,id)?id:'normal';}
function campaignDifficulty(state=S){return state?.sandbox||state?.campaign?.maxWaves!==5?'normal':difficultyId(state.campaign.difficulty);}
function normalizeMastery(p){const conquered=normalizeRegionalRewards(p),out={};for(const id of ['valley','forest','frozen','ashen','cathedral']){const rank=Number.isInteger(p.mastery?.[id])?Math.max(0,Math.min(3,p.mastery[id])):0;out[id]=Math.max(rank,conquered.includes(id)?1:0);}return out;}
function mergeMastery(a,b){const x=normalizeMastery(a),y=normalizeMastery(b);return Object.fromEntries(Object.keys(x).map(id=>[id,Math.max(x[id],y[id])]));}
function difficultyUnlocked(profile,region,id){return Object.hasOwn(DIFFICULTIES,id)&&DIFFICULTIES[id].rank<=1+(normalizeMastery(profile)[region]||0);}
function masteryGrant(state=S){if(!state||state.sandbox||state.phase!=='win'||state.campaign?.maxWaves!==5||state.wave!==6)return false;const p=campaignProfileInit(),region=biomeId(state),rank=DIFFICULTIES[campaignDifficulty(state)].rank,mastery=normalizeMastery(p);if(!difficultyUnlocked(p,region,campaignDifficulty(state)))return false;if(mastery[region]>=rank)return true;return campaignProfileCommit({...p,mastery:{...mastery,[region]:rank}});}
function scoreDifficulty(r){return r?.maxWaves===5?difficultyId(r.difficulty):'normal';}
function scoreBucket(r){return String(scoreRegion(r))+'|'+scoreDifficulty(r)+'|'+(r.skills===true?'skills':r.armory===true?'armory':r.forge===true?'forge':'classic');}

/* Regional challenges: one optional seal per region; older runs cannot prove completion. */
const REGIONAL_CHALLENGES=Object.freeze({
 valley:Object.freeze({name:'Altar Endurance',description:'Win with at least 70% Altar HP.',event:null}),
 forest:Object.freeze({name:'Unmarked',description:'Win without a guardian being caught in Hunter’s Mark.',event:'hunterMark'}),
 frozen:Object.freeze({name:'Unfrozen',description:'Win without a guardian being frozen by Glacial Prison.',event:'glacialPrison'}),
 ashen:Object.freeze({name:'Walk Through Fire',description:'Win without a guardian dying to permanent or residual Burning Ground.',event:'burningGroundDeath'}),
 cathedral:Object.freeze({name:'Final Rest',description:'Win without a successful Hierophant resurrection.',event:'resurrection'})
});
function normalizeRegionalSeals(p){return Object.keys(REGIONAL_CHALLENGES).filter(id=>Array.isArray(p?.regionalSeals)&&p.regionalSeals.includes(id));}
function challengeRunNormalize(value){return value&&value.version===1&&typeof value.failed==='boolean'?{version:1,failed:value.failed}:null;}
function challengeEvent(event,state=S){
 if(state?.sandbox){
  const r=state.army5Run,t=r?.challengeTrack;
  if(state===S&&globalThis.ArmyLab?.managed()&&state.phase==='fight'&&t?.regionIndex===r.regionIndex&&!r.finished&&!state.sandboxGod&&REGIONAL_CHALLENGES[biomeId(state)]?.event===event)t.failed=true;
  return;
 }
 if(!state||state.sandbox||state.phase!=='fight'||state.campaign?.maxWaves!==5||!state.campaign.challenge)return;
 if(REGIONAL_CHALLENGES[biomeId(state)]?.event===event)state.campaign.challenge.failed=true;
}
function challengeOutcome(state=S){
 if(!state||state.sandbox||state.campaign?.maxWaves!==5||state.phase!=='win'||state.wave!==6||!state.campaign.challenge)return null;
 if(state.campaign.challenge.failed)return false;
 return biomeId(state)!=='valley'||(Number.isFinite(state.wallMax)&&state.wallMax>0&&state.wallHp>=state.wallMax*.7);
}
function challengeGrant(state=S){
 if(challengeOutcome(state)!==true)return false;
 const p=campaignProfileInit(),region=biomeId(state);
 if(!Object.hasOwn(REGIONAL_CHALLENGES,region)||!difficultyUnlocked(p,region,campaignDifficulty(state)))return false;
 const regionalSeals=normalizeRegionalSeals(p);return regionalSeals.includes(region)||campaignProfileCommit({...p,regionalSeals:[...regionalSeals,region]});
}
function challengeResultHTML(state=S){
 const outcome=challengeOutcome(state);
 if(outcome===null)return '';
 const d=REGIONAL_CHALLENGES[biomeId(state)],saved=normalizeRegionalSeals(campaignProfileInit()).includes(biomeId(state));
 return '<p class="cm-challenge-result '+(outcome?'earned':'missed')+'"><strong>Regional challenge · '+d.name+'</strong><br>'+(outcome?(saved?'Mastery Seal earned':'Challenge met · seal not saved'):'Not completed this run')+'</p>';
}
function challengeMapHTML(region,rank,profile){
 const d=REGIONAL_CHALLENGES[region],seal=normalizeRegionalSeals(profile).includes(region);
 const medals=['Bronze','Silver','Gold','Mastery Seal'].map((name,i)=>{const earned=i===3?seal:rank>=i+1;return '<span class="cm-mastery-medal '+(earned?'earned':'locked')+' tier-'+(i+1)+'" aria-label="'+name+(earned?' earned':' locked')+'"><span class="cm-medal-label">'+name+' '+(earned?'✓':'—')+'</span></span>';}).join('');
 return '<section class="cm-challenge" data-region="'+region+'"><h3 class="cm-section-title">Regional mastery</h3><div class="cm-mastery-medals">'+medals+'</div><p><strong>'+d.name+'</strong> · '+(seal?'Mastery Seal earned':'Mastery Seal locked')+'</p><small>'+d.description+' Optional · any regional difficulty.</small></section>';
}

const DEFAULT_CAMPAIGN_WAVES=5, CLASSIC_CAMPAIGN_WAVES=10;
function campaignLimit(state=S){return state?.sandbox?(['forest','frozen','ashen','cathedral'].includes(state.biomeId)?5:CLASSIC_CAMPAIGN_WAVES):state?.campaign?.maxWaves===10?10:DEFAULT_CAMPAIGN_WAVES;}
const CAMPAIGN_PROFILE_KEY='gs22.campaignProfile.v1';
const CAMPAIGN_LEGACY_BACKUP='gs22.legacySave.v14';
const CampaignSave=(()=>{
 const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const validId=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(v);
 const hash=s=>{let h=2166136261;for(const c of String(s)){h=Math.imul(h^c.charCodeAt(0),16777619);}return h>>>0;};
 const terminal=p=>p==='win'||p==='over';
 function runId(v){return validId(v.runId)?v.runId:'legacy-'+hash([v.savedAt,v.name,v.worldWidth,JSON.stringify(v.state.grid)].join('|')).toString(16);}
 function metadata(id,raw,legacyTerminal=false){
  const m=object(raw)?raw:{};
  const maxWaves=m.id===id&&m.maxWaves===5?5:10,route=Journey.normalizeRoute(m.route).filter(n=>Number(n.slice(1,-2))<maxWaves);
  return {version:1,id,maxWaves,difficulty:maxWaves===5&&m.id===id?difficultyId(m.difficulty):'normal',routeEconomy:m.id===id&&[1,2].includes(m.routeEconomy)?m.routeEconomy:0,emberEconomy:m.id===id&&m.emberEconomy===1?1:0,seed:m.id===id&&Number.isInteger(m.seed)&&m.seed>=0&&m.seed<=0xffffffff?m.seed:hash(id),nodeId:route.at(-1)||null,route,
   challenge:maxWaves===5&&m.id===id?challengeRunNormalize(m.challenge):null,claimedWaveRewards:Array.isArray(m.claimedWaveRewards)?[...new Set(m.claimedWaveRewards.filter(x=>Number.isInteger(x)&&x>=1&&x<maxWaves))]:[],legacyTerminal:legacyTerminal||m.legacyTerminal===true};
 }
 function valid(v){const s=v?.state;return !!(object(v)&&[14,15,16,17,18].includes(v.version)&&object(s)&&!s.sandbox&&(['prep','fight','reward','win','over'].includes(s.phase)||(v.version>=16&&s.phase==='journey'&&s.wave>=2&&s.wave<=10))&&Number.isInteger(s.wave)&&s.wave>=1&&s.wave<=11&&(v.version<18||([5,10].includes(s.campaign?.maxWaves)&&(s.phase==='win'?s.wave===s.campaign.maxWaves+1:s.wave<=s.campaign.maxWaves)))&&['units','enemies','ter','bench','held','wins','seenKinds','shots','hand','deck','offer','grid','queue','nextQueue','fx','floats','parts','zones'].every(k=>Array.isArray(s[k]))&&s.bench.length===3&&s.grid.length===9&&Number.isFinite(s.gold)&&Number.isFinite(s.wallHp)&&Number.isFinite(s.maxUnits)&&(v.version===14||(validId(v.runId)&&s.campaign?.version===1&&s.campaign.id===v.runId)));}
 function decode(v){if(!valid(v))throw Error('Incompatible campaign');const id=runId(v);return {...v,version:CAMPAIGN_SAVE_VERSION,runId:id,state:{...v.state,progression:progressionSnapshotNormalize(v.state.progression,v.state.hero?.classId),runId:id,campaign:metadata(id,{...v.state.campaign,maxWaves:v.version<18?10:v.state.campaign.maxWaves,routeEconomy:v.version<17?0:v.state.campaign.routeEconomy},v.version===14&&terminal(v.state.phase))}};}
 return Object.freeze({metadata,valid,decode,validId,terminal});
})();
/* Keep legacy spell and talent stores authoritative. This store owns the starting
   deck and its receipts together, so a card cannot be granted without its receipt. */
let campaignProfile=null,campaignProfileIssue=false;
function campaignCardId(id){return typeof id==='string'&&Object.hasOwn(CARDS,id);}
function normalizeRegionalRewards(v){const ids=['valley','forest','frozen','ashen','cathedral'];const set=new Set(Array.isArray(v.regionalRewards)?v.regionalRewards.filter(id=>ids.includes(id)):[]);if(v.forestUnlocked||v.frozenUnlocked||v.ashenUnlocked||v.cathedralUnlocked)set.add('valley');if(v.frozenUnlocked||v.ashenUnlocked||v.cathedralUnlocked)set.add('forest');if(v.ashenUnlocked||v.cathedralUnlocked)set.add('frozen');if(v.cathedralUnlocked)set.add('ashen');return ids.filter(id=>set.has(id));}
function campaignProfileNormalize(v){
 if(!v||![1,2].includes(v.version)||!Array.isArray(v.baseDeck)||!Array.isArray(v.claims))throw Error('Invalid permanent profile');
 const baseDeck=v.baseDeck.filter(campaignCardId);if(!baseDeck.length)throw Error('Empty starting deck');
 const claims=new Map();for(const r of v.claims){if(!CampaignSave.validId(r?.runId)||!campaignCardId(r?.cardId))throw Error('Invalid reward receipt');if(!claims.has(r.runId))claims.set(r.runId,{runId:r.runId,cardId:r.cardId});}
 const progression=progressionNormalize(v.progression);
 // A real stored profile predating Skill Mastery also had the original martial kit.
 if(v.progression?.training===undefined)progression.training.tree=treeNormalize(undefined,progression.training,true);
 return emberValidateProfile({version:2,progression,baseDeck,claims:[...claims.values()],emberReceipts:emberMergeReceipts(v.emberReceipts),emberPurchases:emberMergePurchases(v.emberPurchases),forestUnlocked:v.forestUnlocked===true||v.frozenUnlocked===true||v.ashenUnlocked===true||v.cathedralUnlocked===true,frozenUnlocked:v.frozenUnlocked===true||v.ashenUnlocked===true||v.cathedralUnlocked===true,ashenUnlocked:v.ashenUnlocked===true||v.cathedralUnlocked===true,cathedralUnlocked:v.cathedralUnlocked===true,regionalRewards:normalizeRegionalRewards(v),mastery:normalizeMastery(v),regionalSeals:normalizeRegionalSeals(v)});
}
function campaignProfileDisk(){const raw=localStorage.getItem(CAMPAIGN_PROFILE_KEY);return raw===null?null:campaignProfileNormalize(JSON.parse(raw));}
function campaignProfileMerge(a,b){
 // Legacy decks can contain intentional duplicate cards. Keep the greater count,
 // then derive all new rewards from the union of unique campaign receipts.
 const baseDeck=a.baseDeck.slice(),counts=new Map(),seen=new Map();for(const id of baseDeck)counts.set(id,(counts.get(id)||0)+1);
 for(const id of b.baseDeck){const n=(seen.get(id)||0)+1;seen.set(id,n);if(n>(counts.get(id)||0))baseDeck.push(id);}
 const claims=new Map(a.claims.map(r=>[r.runId,r]));for(const r of b.claims)if(!claims.has(r.runId))claims.set(r.runId,r);
 return emberValidateProfile({version:2,progression:progressionMerge(a.progression,b.progression),baseDeck,claims:[...claims.values()],emberReceipts:emberMergeReceipts(a.emberReceipts,b.emberReceipts),emberPurchases:emberMergePurchases(a.emberPurchases,b.emberPurchases),forestUnlocked:a.forestUnlocked===true||b.forestUnlocked===true||a.frozenUnlocked===true||b.frozenUnlocked===true||a.ashenUnlocked===true||b.ashenUnlocked===true||a.cathedralUnlocked===true||b.cathedralUnlocked===true,frozenUnlocked:a.frozenUnlocked===true||b.frozenUnlocked===true||a.ashenUnlocked===true||b.ashenUnlocked===true||a.cathedralUnlocked===true||b.cathedralUnlocked===true,ashenUnlocked:a.ashenUnlocked===true||b.ashenUnlocked===true||a.cathedralUnlocked===true||b.cathedralUnlocked===true,cathedralUnlocked:a.cathedralUnlocked===true||b.cathedralUnlocked===true,regionalRewards:[...new Set([...normalizeRegionalRewards(a),...normalizeRegionalRewards(b)])],mastery:mergeMastery(a,b),regionalSeals:[...new Set([...normalizeRegionalSeals(a),...normalizeRegionalSeals(b)])]});
}
function campaignProfileApply(p){campaignProfile=p;META.deck=[...p.baseDeck,...p.claims.map(r=>r.cardId),...emberMergePurchases(p.emberPurchases).map(raw=>emberPurchaseReceipt(raw).cardId)];}
function campaignProfileInit(){
 if(campaignProfile)return campaignProfile;
 const fallback={version:2,progression:progressionNormalize(undefined),baseDeck:META.deck.slice(),claims:[],emberReceipts:[],emberPurchases:[],forestUnlocked:false,frozenUnlocked:false,ashenUnlocked:false,cathedralUnlocked:false,regionalRewards:[],regionalSeals:[],mastery:{valley:0,forest:0,frozen:0,ashen:0,cathedral:0}};
 try{const p=campaignProfileDisk();if(p)campaignProfileApply(p);else{if(!progressionCanWrite())throw Error('Profile session unavailable');localStorage.setItem(CAMPAIGN_PROFILE_KEY,JSON.stringify(fallback));campaignProfileApply(fallback);}campaignProfileIssue=false;}
 catch(e){campaignProfileIssue=true;campaignProfileApply(fallback);}
 return campaignProfile;
}
function campaignProfileCommit(next){
 if(!progressionCanWrite())return false;
 try{const disk=campaignProfileDisk();const merged=campaignProfileMerge(disk||campaignProfileInit(),next);localStorage.setItem(CAMPAIGN_PROFILE_KEY,JSON.stringify(merged));campaignProfileApply(merged);campaignProfileIssue=false;return true;}
 catch(e){campaignProfileIssue=true;return false;}
}
function campaignEndClaimed(state=S,id=sessionRunId){
 if(state?.campaign?.legacyTerminal)return true;
 let p=campaignProfileInit();try{const disk=campaignProfileDisk();if(disk){p=campaignProfileMerge(disk,p);campaignProfileApply(p);}}catch(e){campaignProfileIssue=true;}
 return p.claims.some(r=>r.runId===id);
}
function campaignClaimEndCard(index){
 if(!S||S.sandbox||!CampaignSave.terminal(S.phase)||!CampaignSave.validId(sessionRunId)||!Number.isInteger(index)||!campaignCardId(S.endOffer?.[index]))return false;
 if(campaignEndClaimed())return false;
 const p=campaignProfileInit();return campaignProfileCommit({...p,claims:[...p.claims,{runId:sessionRunId,cardId:S.endOffer[index]}]});
}
function campaignProfileBackup(){return {version:1,deck:campaignProfileInit(),startingDeck:{version:1,cards:deckSelection()},spellKnowledge:spellKnowledge,warlordTalents:talentInit()};}
function campaignImportProfile(p){
 if(!p||p.version!==1)throw Error('Unsupported profile backup');
 const deck=campaignProfileNormalize(p.deck);const spells=knowledgeNormalize(p.spellKnowledge),talents=talentNormalize(p.warlordTalents);
 if(!campaignProfileCommit(campaignProfileMerge(campaignProfileInit(),deck)))throw Error('Could not save imported deck');
 spellKnowledge=masteryMergeProfiles(spellKnowledge,spells);knowledgeDirty=true;talentProfile=talentMerge(talentInit(),talents);talentDirty=true;
 const kOK=knowledgeFlush(),tOK=talentFlush(),dOK=deckBuilderImport(p.startingDeck);if(!kOK||!tOK||!dOK)throw Error('Profile import incomplete; retry');
}
function campaignWrite(v){
 // Preserve the raw legacy save once, before the first schema upgrade.
 try{const raw=localStorage.getItem(SAVE_KEY);if(raw&&JSON.parse(raw)?.version===14&&localStorage.getItem(CAMPAIGN_LEGACY_BACKUP)===null)localStorage.setItem(CAMPAIGN_LEGACY_BACKUP,raw);}
 catch(e){storageOK=false;$('#saveStatus').textContent='Could not protect the existing save. Export a backup.';return false;}
 return durableWrite(SAVE_KEY,v);
}
