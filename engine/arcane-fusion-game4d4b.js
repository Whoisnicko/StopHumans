/* GAME.4D.4B — Fusion uses existing Cataclysm definitions. No additional spell damage. */
const ArcaneFusion=(()=>{
'use strict';
const aimMs=4000;
function recipe(a,b,combos){return a!==b?combos.find(c=>(c.mark===a&&c.attack===b)||(c.mark===b&&c.attack===a))||null:null;}
function cost(c,spells){return spells[c.mark].mana+spells[c.attack].mana;}
function eligible(c,api){if(!c||!api.enabled)return 'Fusion unavailable';if(!api.allowed(c.mark)||!api.allowed(c.attack))return 'Equip both spells';if(api.procs>=api.max)return 'Wave resonance limit';if(api.lockUntil>api.now)return 'Resonance recovering';if(!api.available(c.mark)||!api.available(c.attack))return 'Spell unavailable';if(!api.infinite&&api.mana+1e-6<cost(c,api.spells))return 'Need '+cost(c,api.spells)+' MP';return '';}
return Object.freeze({aimMs,recipe,cost,eligible});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ArcaneFusion;
function fusionEnabled(){return !!S&&dualEnabled(S)&&resonanceEnabled(S)&&!academyActive()&&S.phase==='fight';}
function fusionRecipe(a,b){return ArcaneFusion.recipe(a,b,CataclysmRules.combos);}
function fusionReason(c){if(!fusionEnabled())return 'Fusion unavailable';const m=magicData(),now=S.fightT,r=ArcaneResonance.normalize(S.resonance,now);return ArcaneFusion.eligible(c,{enabled:true,allowed:magicAllowed,available:id=>magicAvailable(id,'quick'),procs:r.procs,max:CataclysmRules.max,lockUntil:r.lockUntil,now,infinite:m.infinite,mana:m.mana,spells:SPELL_DATA});}
function fusionKey(id){const i=S.spellLoadout?.indexOf(id)??-1;return i>=0?String(i+1):'?';}
function fusionOptions(id){if(!fusionEnabled())return [];return (S.spellLoadout||[]).slice(0,DualCasting.max).filter(x=>x!==id).map(x=>({id:x,recipe:fusionRecipe(id,x)})).filter(x=>x.recipe);}
function fusionPlan(c,p){if(!c||!p||!magicInField(p))return null;const d=CataclysmRules.defs[c.id],target=cataclysmPlacement(c.id,p,true);return {target,d,hits:d.scope==='map'?S.enemies.filter(e=>e.hp>0):d.radius?S.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-target.x,e.y-target.y)<=d.radius):[]};}
function fusionConfirm(p,now){const c=magicFusion,reason=fusionReason(c);if(reason||!magicCanInteract()){magicCancel(reason||'Fusion interrupted.');return false;}const plan=fusionPlan(c,p);if(!plan){magicSetMessage('Aim inside the battlefield.');return false;}
 const m=magicData(),cost=ArcaneFusion.cost(c,SPELL_DATA),r=ArcaneResonance.normalize(S.resonance,S.fightT);if(!m.infinite)m.mana=Math.max(0,m.mana-cost);for(const id of [c.mark,c.attack])m.cooldowns[id]=m.noCooldown?0:SPELL_DATA[id].cd;
 S.resonance=r;r.procs++;r.lockUntil=S.fightT+CataclysmRules.lock;r.last=c.id;
 const outcome=cataclysmTrigger(c.id,[],plan.target,{direct:true});magicCancel('Fusion · '+CataclysmRules.defs[c.id].name+' · '+cost+' MP'+outcome);persist();return true;
}
function fusionGuideLines(){if(!fusionEnabled()||!magicCanInteract())return null;
 if(magicActive()&&magicMode==='aim'){
  if(magicFusion){const c=magicFusion,d=CataclysmRules.defs[c.id],reason=fusionReason(c);return {color:d.color,title:'FUSION · '+d.name,lines:[fusionKey(c.mark)+' + '+fusionKey(c.attack)+' · '+ArcaneFusion.cost(c,SPELL_DATA)+' MP · '+(d.scope==='map'?'GLOBAL':c.id==='citadel'?'PLACE ICE WALL':'AREA'),reason||'Click to cast · Esc cancel']};}
  const id=magicRune,d=magicDef(id),opts=magicCastStyle==='quick'?fusionOptions(id):[],lines=['Click to cast · Esc cancel'];for(const o of opts){const reason=fusionReason(o.recipe);lines.push('['+fusionKey(o.id)+'] '+magicDef(o.id).name+' → '+CataclysmRules.defs[o.recipe.id].name+(reason?' ('+reason+')':''));}return {color:d?.color||'#bdefff',title:'SELECTED · '+(d?.name||''),lines};
 }
 if(magicActive())return null;const ready=(S.spellLoadout||[]).flatMap(id=>loadoutComboReady(id)?loadoutComboOptions(id).map(c=>({id,c})):[]);if(!ready.length)return null;
 return {color:'#d5f4ff',title:'REACTIVE COMBO',lines:ready.slice(0,2).map(({id,c})=>'['+fusionKey(id)+'] '+magicDef(id).name+' → '+c.name+' · '+Math.ceil(c.left)+'s')};
}
function fusionGuideDraw(){const g=fusionGuideLines();if(!g)return;ctx.save();const width=worldW(),cx=width/2,yy=12;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 12px system-ui';let w=ctx.measureText(g.title).width;ctx.font='10px system-ui';for(const l of g.lines)w=Math.max(w,ctx.measureText(l).width);w=Math.min(width-12,Math.max(156,w+22));const height=25+g.lines.length*14;ctx.fillStyle='#101724e8';ctx.fillRect(cx-w/2,yy,w,height);ctx.strokeStyle=g.color;ctx.lineWidth=1;ctx.strokeRect(cx-w/2,yy,w,height);ctx.fillStyle=g.color;ctx.font='bold 12px system-ui';ctx.fillText(g.title,cx,yy+12,w-12);ctx.fillStyle='#e4efff';ctx.font='10px system-ui';g.lines.forEach((l,i)=>ctx.fillText(l,cx,yy+28+i*14,w-12));ctx.restore();}
function fusionDrawAim(p){if(!magicFusion)return;const d=CataclysmRules.defs[magicFusion.id],plan=fusionPlan(magicFusion,p),camera=feelCamera();ctx.save();ctx.translate(camera.x,camera.y);ctx.strokeStyle=plan?d.color:'#ec9d90';ctx.fillStyle=plan?d.color:'#ec9d90';ctx.lineWidth=2;ctx.setLineDash([6,4]);if(d.scope==='map'){ctx.globalAlpha=.10;ctx.fillRect(WALL_X,0,worldW()-WALL_X,WORLD_H);ctx.globalAlpha=.85;ctx.strokeRect(WALL_X+2,2,worldW()-WALL_X-4,WORLD_H-4);}else if(plan){const {x,y}=plan.target;if(magicFusion.id==='citadel'){ctx.globalAlpha=.20;ctx.fillRect(x-15,y-d.halfHeight,30,2*d.halfHeight);ctx.globalAlpha=.9;ctx.strokeRect(x-15,y-d.halfHeight,30,2*d.halfHeight);}else{ctx.beginPath();ctx.arc(x,y,d.radius,0,Math.PI*2);ctx.globalAlpha=.12;ctx.fill();ctx.globalAlpha=.85;ctx.stroke();}}
 ctx.setLineDash([]);if(plan){ctx.globalAlpha=1;for(const e of plan.hits){ctx.beginPath();ctx.ellipse(e.x,e.y+e.r*.6,e.r+4,Math.max(4,e.r*.4),0,0,Math.PI*2);ctx.stroke();}}ctx.restore();}
