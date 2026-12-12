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
function active(checkpoint){return checkpoint?.ok&&checkpoint.value&&!checkpoint.value.run.finished?checkpoint.value:null;}
return Object.freeze({levels,formations,level,roster,active});
});
