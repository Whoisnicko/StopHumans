/* GAME.4D.4C.1 — Arcane Nexus: input adapter and data-driven HUD. No damage or resource mutation. */
const ArcaneNexus=(()=>{
'use strict';
function equipped(recipes,slots){return recipes.filter(c=>slots.includes(c.mark)&&slots.includes(c.attack));}
function partner(recipes,id){return recipes.filter(c=>c.mark===id||c.attack===id).map(c=>({recipe:c,id:c.mark===id?c.attack:c.mark}));}
function state(c,selected,fusion,reason){return fusion===c.id?'selected':reason?'blocked':selected&&(c.mark===selected||c.attack===selected)?'compatible':'available';}
return Object.freeze({equipped,partner,state});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ArcaneNexus;
let nexusCatalogKey='',nexusMorph=null;
const NEXUS_MORPH_MS=620;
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
 nexusMorph={owner:S,id:c.id,start:now,end:now+NEXUS_MORPH_MS};
 magicSetMessage('FUSION · '+CataclysmRules.defs[id].name+' · Click to cast · Esc cancel');return true;
}
function nexusRender(now=performance.now()){
 const root=magicEl('arcaneNexus');if(!root)return;
 const show=!!S&&heroUsesMagic(S)&&!menuOpen&&dualEnabled(S)&&resonanceEnabled(S)&&!academyActive()&&['prep','fight'].includes(S.phase);
 root.hidden=!show;magicEl('magicSpells').dataset.nexus=String(show);if(!show){nexusMorph=null;nexusMorphRender(now,null);return;}
 const slots=(S.spellLoadout||[]).slice(0,DualCasting.max),recipes=ArcaneNexus.equipped(CataclysmRules.combos,slots),active=magicActive()&&magicMode==='aim',selected=active&&!magicFusion?magicRune:null,fusion=active?magicFusion?.id:null,list=magicEl('nexusList');
 const key=slots.join(',');if(nexusCatalogKey!==key||list.children.length!==recipes.length){nexusCatalogKey=key;list.innerHTML=recipes.map(c=>{const d=CataclysmRules.defs[c.id];return '<button type="button" class="nexus-recipe" data-nexus-fusion="'+c.id+'" style="--nexus-color:'+d.color+'"><span class="nexus-pair" aria-hidden="true"><span class="nexus-glyph">'+runeGlyph(magicDef(c.mark))+'</span><i>+</i><span class="nexus-glyph">'+runeGlyph(magicDef(c.attack))+'</span></span><span class="nexus-copy"><b>'+d.name+'</b><small class="nexus-status"></small></span><span class="nexus-keypair"><kbd>'+fusionKey(c.mark)+'</kbd><i>+</i><kbd>'+fusionKey(c.attack)+'</kbd></span></button>';}).join('');}
 const hint=magicEl('nexusHint');const label=!recipes.length?'Equip a compatible pair in the Grimoire':fusion?'Click battlefield to cast · press again to cancel':selected?'Click battlefield to cast · press again to cancel':'Select two runes or click a fusion';
 if(hint.textContent!==label)hint.textContent=label;
 const partners=selected&&magicCastStyle==='quick'?ArcaneNexus.partner(recipes,selected):[];
 for(const el of magicEl('magicSpells').children){const id=el.dataset.magicId,c=partners.find(x=>x.id===id)?.recipe,chosen=active&&(magicRune===id||magicFusion?.mark===id||magicFusion?.attack===id),compatible=!!c&&!nexusReason(c,now);el.dataset.nexusSelected=String(chosen);el.dataset.nexusPartner=String(compatible);let tag=el.querySelector('.nexus-key-label');if(!tag){tag=document.createElement('div');tag.className='nexus-key-label';el.append(tag);}tag.textContent=NEXUS_SHORT[id]||id;}
 for(const b of list.children){const c=recipes.find(r=>r.id===b.dataset.nexusFusion),reason=nexusReason(c,now),d=CataclysmRules.defs[c.id],st=ArcaneNexus.state(c,selected,fusion,reason);b.dataset.state=st;b.disabled=!!reason&&fusion!==c.id;b.setAttribute('aria-pressed',String(fusion===c.id));b.setAttribute('aria-label',d.name+' · '+fusionKey(c.mark)+' plus '+fusionKey(c.attack)+' · '+ArcaneFusion.cost(c,SPELL_DATA)+' MP · '+(reason||nexusScope(c)));const status=(reason||nexusScope(c))+' · '+ArcaneFusion.cost(c,SPELL_DATA)+' MP';if(b.querySelector('.nexus-status').textContent!==status)b.querySelector('.nexus-status').textContent=status;}
 root.dataset.hasRecipes=String(!!recipes.length);root.dataset.mode=fusion?'fusion':selected?'spell':'idle';nexusBanner(now,slots,recipes,selected,fusion);nexusMorphRender(now,fusion);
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
/* All event text remains inside the scrollable magic HUD. */
let nexusBannerKey='';
function nexusBanner(now,slots,recipes,selected,fusion){
 const el=magicEl('arcaneNexus'),row=magicEl('nexusRunes'),msg=magicEl('nexusInstruction'),event=magicEl('nexusEvent'),active=magicActive()&&magicMode==='aim',c=recipes.find(r=>r.id===fusion);
 const picks=c?[c.mark,c.attack]:selected?[selected]:[];
 const reactive=!active&&S.phase==='fight'?slots.flatMap(id=>loadoutComboReady(id)?loadoutComboOptions(id).map(o=>({id,...o})):[]):[];
 const options=selected&&magicCastStyle==='quick'?ArcaneNexus.partner(recipes,selected).filter(o=>!nexusReason(o.recipe,now)):[];
 const glyphs=picks.length?picks:reactive.length?[reactive[0].id]:[];
 const key=glyphs.join(',')+'|'+slots.join(',');if(nexusBannerKey!==key){nexusBannerKey=key;row.innerHTML=glyphs.map((id,i)=>(i?'<span class="nexus-plus">+</span>':'')+'<span class="nexus-banner-rune" style="--rune-color:'+magicDef(id).color+'">'+runeGlyph(magicDef(id))+'<kbd>'+fusionKey(id)+'</kbd></span>').join('');}
 const title=magicEl('nexusTitle'),heading=c?'FUSION SELECTED':selected?magicDef(selected).name.toUpperCase()+' SELECTED':reactive.length?'RESONANCE AVAILABLE':'ARCANE FUSIONS';if(title.textContent!==heading)title.textContent=heading;
 let label='';if(c){label=CataclysmRules.defs[c.id].name+' · '+ArcaneFusion.cost(c,SPELL_DATA)+' MP · '+nexusScope(c)+' · Click battlefield to cast';}else if(selected){label=options.length?options.map(o=>'Activate '+NEXUS_SHORT[o.id]+' ('+fusionKey(o.id)+') for magic fusion — '+CataclysmRules.defs[o.recipe.id].name).join('  |  '):magicDef(selected).name+' · Click battlefield to cast';}else if(reactive.length){label=reactive.slice(0,2).map(o=>'Activate '+NEXUS_SHORT[o.id]+' ('+fusionKey(o.id)+') on marked enemies — '+o.name+' · '+Math.ceil(o.left)+'s').join('  |  ');}
 if(msg.textContent!==label)msg.textContent=label;msg.hidden=!label;row.hidden=!glyphs.length;el.dataset.guiding=String(!!label);
 if(nexusEventOwner!==S||S.phase!=='fight'||menuOpen)nexusEvents=[];nexusEvents=nexusEvents.filter(e=>e.end>now);const e=nexusEvents[nexusEvents.length-1];const eventLabel=e&&e.kind!=='mark'?e.title+' · '+e.detail:'';if(event.textContent!==eventLabel)event.textContent=eventLabel;event.hidden=!eventLabel;if(e)event.style.color=e.color;
}
function nexusFieldDraw(now){/* Legacy call site retained; no map-space text boxes. */}

/* C.2 presentation only: one bounded animation per accepted fusion, no timers or input locks. */
function nexusMorphRender(now,fusion){
 const list=magicEl('magicSpells'),root=magicEl('arcaneNexus'),row=magicEl('nexusRunes');if(!list||!root||!row)return;
 if(nexusMorph&&(nexusMorph.owner!==S||fusion!==nexusMorph.id||now>=nexusMorph.end))nexusMorph=null;
 const active=!!nexusMorph,c=active?CataclysmRules.combos.find(x=>x.id===nexusMorph.id):null,key=active?String(nexusMorph.start):'';
 for(const el of list.children){const id=el.dataset.magicId,side=c?(id===c.mark?'left':id===c.attack?'right':''):'';let fx=el.querySelector(':scope > .nexus-morph-fx');
  if(!side){if(fx)fx.remove();delete el.dataset.morphSide;continue;}
  if(fx?.dataset.morphKey!==key){if(fx)fx.remove();fx=document.createElement('div');fx.className='nexus-morph-fx';fx.dataset.morphKey=key;fx.setAttribute('aria-hidden','true');el.append(fx);}
  el.dataset.morphSide=side;
 }
 if(row.dataset.morphKey!==key){row.classList.remove('nexus-morphing');row.dataset.morphKey=key;if(active){void row.offsetWidth;row.classList.add('nexus-morphing');}}
 const title=magicEl('nexusTitle');if(title){if(title.dataset.morphKey!==key){title.classList.remove('nexus-morph-title');title.dataset.morphKey=key;if(active){void title.offsetWidth;title.classList.add('nexus-morph-title');}}}
 for(const b of magicEl('nexusList').children){const k=active&&b.dataset.nexusFusion===fusion?key:'';if(b.dataset.morphKey!==k){b.classList.remove('nexus-morph-card');b.dataset.morphKey=k;if(k){void b.offsetWidth;b.classList.add('nexus-morph-card');}}}
}
