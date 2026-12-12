/* CAMPAIGN.UX.1: read-only presentation adapter; stored IDs and battle rules unchanged. */
((root,factory)=>{const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CampaignUXModel=api;})(globalThis,()=>{
'use strict';
const levels=Object.freeze([
 Object.freeze({id:'easy',legacy:'normal',label:'Normal'}),
 Object.freeze({id:'normal',legacy:'veteran',label:'Veteran'}),
 Object.freeze({id:'hard',legacy:'nightmare',label:'Nightmare'})
]);
const formations=Object.freeze([{id:'balanced',label:'Balanced'},{id:'ranged',label:'Ranged & dragons'},{id:'melee',label:'Melee & wolves'}].map(Object.freeze));
function level(id,mode='full'){return levels.find(d=>d[mode==='regional'?'legacy':'id']===id)||null;}
function roster(region,id,mode,baseEnemies,director,definitions){
 if(!level(id,mode))return [];
 if(mode==='full'&&director&&definitions)return director.allowed(region,id).filter(key=>Object.hasOwn(definitions,key)).map(key=>({id:key,kind:definitions[key].kind,name:definitions[key].name,note:director.rules.notes[key]||'',specialist:true}));
 return Object.entries(baseEnemies||{}).filter(([,d])=>d.region===region).map(([key,d])=>({id:key,kind:key,name:d.n,note:d.description||'',specialist:false}));
}
// Preview the source pools without rolling waves, consuming RNG or touching a save.
function catalog(region,id,baseEnemies,director,definitions,kinds,recipes){
 if(!level(id)||!director||!definitions||!kinds||!recipes)return {base:[],specialists:[]};
 const baseIds=new Set(recipes.flatMap(groups=>groups.flatMap(g=>g.kinds)));
 for(const [key,d] of Object.entries(baseEnemies||{}))if(d.region===region&&d.counts?.some(n=>n>0))baseIds.add(key);
 const base=[...baseIds].filter(key=>kinds[key]&&!kinds[key].boss).map(key=>({id:key,kind:key,name:kinds[key].n,note:kinds[key].description||'',specialist:false}));
 const eligible=new Set(director.allowed(region,id));
 const specialists=director.allowed(region,'hard').filter(key=>Object.hasOwn(definitions,key)).map(key=>{
  const d=definitions[key],required=levels.find(l=>director.allowed(region,l.id).includes(key));
  return {id:key,kind:d.kind,name:d.name,note:director.rules.notes[key]||'',specialist:true,eligible:eligible.has(key),required:required?.label||'',cast:d.cast,cooldown:d.cooldown};
 });
 return {base,specialists};
}
function active(checkpoint){return checkpoint?.ok&&checkpoint.value&&!checkpoint.value.run.finished?checkpoint.value:null;}
return Object.freeze({levels,formations,level,roster,catalog,active});
});
