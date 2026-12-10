/* GAME.4D.4C.1 — Arcane Nexus: input adapter and data-driven HUD. No damage or resource mutation. */
const ArcaneNexus=(()=>{
'use strict';
function equipped(recipes,slots){return recipes.filter(c=>slots.includes(c.mark)&&slots.includes(c.attack));}
function partner(recipes,id){return recipes.filter(c=>c.mark===id||c.attack===id).map(c=>({recipe:c,id:c.mark===id?c.attack:c.mark}));}
function state(c,selected,fusion,reason){return fusion===c.id?'selected':reason?'blocked':selected&&(c.mark===selected||c.attack===selected)?'compatible':'available';}
return Object.freeze({equipped,partner,state});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ArcaneNexus;
let nexusCatalogKey='';
const NEXUS_SHORT=Object.freeze({fire:'Fire',barrier:'Barrier',lightning:'Lightning',grasp:'Grasp',frost:'Frost',harvest:'Harvest'});
function nexusScope(c){const d=CataclysmRules.defs[c.id];return d.scope==='map'?'Global':c.id==='citadel'?'Ice wall':'Area';}
function nexusReason(c,now=performance.now()){if(S.phase!=='fight')return 'During battle';if(!magicCanInteract())return 'Unavailable';if(now<magicReadyAt)return 'Recovery';return fusionReason(c);}
function nexusSelect(id,now=performance.now()){
 magicSync();const c=CataclysmRules.combos.find(r=>r.id===id);
 if(!c||!fusionEnabled()||!magicCanInteract()||now<magicReadyAt)return false;
 if(magicMode==='aim'&&magicFusion?.id===id){magicCancel('Fusion cleared.',true);return true;}
 const reason=fusionReason(c);if(reason){magicSetMessage(reason);return false;}
 // Both routes go through the original quickcast selection and original fusion confirmation.
 audioInit();if(S.aim!==null){S.aim=null;renderHand();}S.aimP=null;S.sel=null;tacticalClearEnemy();tacticalHide();cv.style.cursor='crosshair';
 const aim=magicMode==='aim'?magicAim:null;
 magicCastStyle='quick';magicRelease();magicStroke=[];magicRune=c.mark;magicFusion=c;magicMode='aim';magicDeadline=now+ArcaneFusion.aimMs;magicAim=aim;magicAimExact=false;
 magicSetMessage('FUSION · '+CataclysmRules.defs[id].name+' · Click to cast · Esc cancel');return true;
}
function nexusRender(now=performance.now()){
 const root=magicEl('arcaneNexus');if(!root)return;
 const show=!!S&&heroUsesMagic(S)&&!menuOpen&&dualEnabled(S)&&resonanceEnabled(S)&&!academyActive()&&['prep','fight'].includes(S.phase);
 const changed=root.hidden===show;root.hidden=!show;magicEl('magicSpells').dataset.nexus=String(show);if(changed)requestAnimationFrame(()=>{if(typeof resize==='function')resize();});if(!show)return;
 const slots=(S.spellLoadout||[]).slice(0,DualCasting.max),recipes=ArcaneNexus.equipped(CataclysmRules.combos,slots),active=magicActive()&&magicMode==='aim',selected=active&&!magicFusion?magicRune:null,fusion=active?magicFusion?.id:null,list=magicEl('nexusList');
 const key=slots.join(',');if(nexusCatalogKey!==key||list.children.length!==recipes.length){nexusCatalogKey=key;list.innerHTML=recipes.map(c=>{const d=CataclysmRules.defs[c.id];return '<button type="button" class="nexus-recipe" data-nexus-fusion="'+c.id+'" style="--nexus-color:'+d.color+'"><span class="nexus-pair" aria-hidden="true"><span class="nexus-glyph">'+runeGlyph(magicDef(c.mark))+'</span><i>+</i><span class="nexus-glyph">'+runeGlyph(magicDef(c.attack))+'</span></span><span class="nexus-copy"><b>'+d.name+'</b><small class="nexus-status"></small></span><span class="nexus-keypair"><kbd>'+fusionKey(c.mark)+'</kbd><i>+</i><kbd>'+fusionKey(c.attack)+'</kbd></span></button>';}).join('');}
 const hint=magicEl('nexusHint');const label=!recipes.length?'Equip a compatible pair in the Grimoire':fusion?'Click map · click again to cancel':selected?'Choose a glowing partner · press again to cancel':'Click fusion · or press both keys';
 if(hint.textContent!==label)hint.textContent=label;
 const partners=selected&&magicCastStyle==='quick'?ArcaneNexus.partner(recipes,selected):[];
 for(const el of magicEl('magicSpells').children){const id=el.dataset.magicId,c=partners.find(x=>x.id===id)?.recipe,chosen=active&&(magicRune===id||magicFusion?.mark===id||magicFusion?.attack===id),compatible=!!c&&!nexusReason(c,now);el.dataset.nexusSelected=String(chosen);el.dataset.nexusPartner=String(compatible);let tag=el.querySelector('.nexus-key-label');if(!tag){tag=document.createElement('div');tag.className='nexus-key-label';el.append(tag);}tag.textContent=NEXUS_SHORT[id]||id;}
 for(const b of list.children){const c=recipes.find(r=>r.id===b.dataset.nexusFusion),reason=nexusReason(c,now),d=CataclysmRules.defs[c.id],st=ArcaneNexus.state(c,selected,fusion,reason);b.dataset.state=st;b.disabled=!!reason&&fusion!==c.id;b.setAttribute('aria-pressed',String(fusion===c.id));b.setAttribute('aria-label',d.name+' · '+fusionKey(c.mark)+' plus '+fusionKey(c.attack)+' · '+ArcaneFusion.cost(c,SPELL_DATA)+' MP · '+(reason||nexusScope(c)));const status=(reason||nexusScope(c))+' · '+ArcaneFusion.cost(c,SPELL_DATA)+' MP';if(b.querySelector('.nexus-status').textContent!==status)b.querySelector('.nexus-status').textContent=status;}
 root.dataset.hasRecipes=String(!!recipes.length);
}
function nexusInit(){const el=magicEl('arcaneNexus');if(!el)return;el.addEventListener('click',e=>{const b=e.target.closest('[data-nexus-fusion]');if(b&&!b.disabled)nexusSelect(b.dataset.nexusFusion);});}

/* Local battlefield callouts, transient only. One mark/cast event per location, max two. */
let nexusEventOwner=null,nexusEvents=[];
function nexusFieldEvent(kind,title,p,color,detail=''){
 if(!S||!heroUsesMagic(S)||S.phase!=='fight'||!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;
 if(nexusEventOwner!==S){nexusEventOwner=S;nexusEvents=[];}
 const now=performance.now();nexusEvents=nexusEvents.filter(e=>e.end>now&&Math.hypot(e.x-p.x,e.y-p.y)>75).slice(-1);
 nexusEvents.push({kind,title,detail:String(detail).slice(0,72),x:p.x,y:p.y,color,start:now,end:now+(kind==='reaction'?2000:kind==='mark'?1750:1150)});
}
function nexusHasRecentEvent(p){return nexusEventOwner===S&&nexusEvents.some(e=>performance.now()-e.start<90&&Math.hypot(e.x-p.x,e.y-p.y)<100);}
function nexusFieldDraw(now){
 if(nexusEventOwner!==S||!S||S.phase!=='fight'||menuOpen){nexusEvents=[];return;}
 nexusEvents=nexusEvents.filter(e=>e.end>now);if(!nexusEvents.length)return;const camera=feelCamera();ctx.save();ctx.beginPath();ctx.rect(0,0,worldW(),WORLD_H);ctx.clip();ctx.textAlign='center';ctx.textBaseline='middle';
 for(const e of nexusEvents){const alpha=Math.min(1,(now-e.start)/90,(e.end-now)/250);if(alpha<=0)continue;ctx.globalAlpha=alpha;ctx.font='bold 12px system-ui';const tw=ctx.measureText(e.title).width;ctx.font='10px system-ui';const w=Math.min(worldW()-12,Math.max(112,tw+18,ctx.measureText(e.detail).width+18)),x=clamp(e.x+camera.x,w/2+5,worldW()-w/2-5),y=clamp(e.y+camera.y-55,100,WORLD_H-42);
 ctx.strokeStyle=e.color;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,y+17);ctx.lineTo(e.x+camera.x,e.y+camera.y);ctx.stroke();ctx.fillStyle='#101724ec';ctx.fillRect(x-w/2,y-16,w,34);ctx.strokeRect(x-w/2,y-16,w,34);ctx.fillStyle=e.color;ctx.font='bold 12px system-ui';ctx.fillText(e.title,x,y-5,w-10);ctx.fillStyle='#e7f1fd';ctx.font='10px system-ui';ctx.fillText(e.detail,x,y+8,w-10);}
 ctx.restore();
}
