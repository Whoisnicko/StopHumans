/* GAME.4C.1: presentation only. Uses simulation cooldowns; never changes combat or saves. */
(function(){
 'use strict';
 const prior=new WeakMap();
 function paint(el,id,left,total,ready){
  if(!el)return;
  let layer=el.querySelector(':scope > .ability-cooldown-overlay');
  if(!layer){layer=document.createElement('span');layer.className='ability-cooldown-overlay';layer.setAttribute('aria-hidden','true');layer.innerHTML='<span class="ability-ready-ring"></span><span class="ability-cooldown-shade"></span><span class="ability-cooldown-count"></span>';el.append(layer);}
  const cooling=Number.isFinite(left)&&left>.001&&Number.isFinite(total)&&total>0;
  ready=!!ready&&!cooling;
  const old=prior.get(el);
  if(el.dataset.abilityId!==String(id||''))el.dataset.abilityId=id||'';
  const state=cooling?'cooling':ready?'ready':'idle';
  if(el.dataset.abilityFeedback!==state)el.dataset.abilityFeedback=state;
  const turn=(cooling?Math.max(0,Math.min(1,left/total))*360:0).toFixed(2)+'deg';
  if(layer.style.getPropertyValue('--ability-cooldown-turn')!==turn)layer.style.setProperty('--ability-cooldown-turn',turn);
  const number=cooling?(left>=1?String(Math.ceil(left)):left.toFixed(1)):'';
  const count=layer.lastElementChild;if(count.textContent!==number)count.textContent=number;
  if(old?.id===id&&old.state==='cooling'&&!cooling){
   el.classList.remove('ability-just-ready');void el.offsetWidth;el.classList.add('ability-just-ready');
  }else if(cooling||old?.id!==id)el.classList.remove('ability-just-ready');
  prior.set(el,{id,state});
 }
 document.addEventListener('animationend',e=>{if(e.animationName==='ability-recharged-white')e.target.closest('[data-ability-feedback]')?.classList.remove('ability-just-ready');});
 const oldMagic=magicRender;
 magicRender=function(now){const result=oldMagic.apply(this,arguments);
  if(!S||!heroUsesMagic(S)||!['prep','fight'].includes(S.phase))return result;
  const m=magicData(),list=document.getElementById('magicSpells');if(!m||!list)return result;
  for(const el of list.children){const id=el.dataset.magicId,d=SPELL_DATA[id];if(!d)continue;
   const left=m.noCooldown?0:m.cooldowns[id];
   const ready=magicAvailable(id,'quick')&&magicCanInteract()&&!el.disabled;
   paint(el,id,left,d.cd,ready);
  }
  return result;
 };
 const oldMartial=martialRender;
 martialRender=function(h){const result=oldMartial.apply(this,arguments);
  if(!h?.martial)return result;
  const lab=martialLab();
  for(const slot of ['cleave','storm','charge','cry','skin']){
   const el=document.getElementById('heroSkill-'+slot),id=skillForSlot(h,slot),def=MARTIAL_SKILLS[id];
   if(!el)continue;
   const art={cleave:'cleave',storm:'storm',charge:'charge',cry:'cry',skin:'skin',rend:'cleave',pulse:'storm',provoke:'taunt',retaliation:'storm'}[id];
   const url=art?'url(assets/ui/command-deck/skill-'+art+'.svg)':'none';if(el.style.getPropertyValue('--skill-art')!==url)el.style.setProperty('--skill-art',url);
   if(!def||el.hidden||el.dataset.passive||el.dataset.treeLocked){paint(el,id,0,0,false);continue;}
   paint(el,id,lab?.noCooldown?0:h.martial.cooldowns[id],talentSkill(id,h).cd,!el.disabled);
   const name=talentSkill(id,h).name;el.setAttribute('aria-label',name+' · '+(document.getElementById('heroSkillState-'+slot).textContent||(!el.disabled?'Available':'Unavailable')));
  }
  return result;
 };
 // Keep native drag semantics; replace only the browser's oversized drag bitmap.
 let ghost=null;
 const clear=()=>{ghost?.remove();ghost=null;};
 document.addEventListener('dragstart',e=>{
  const source=e.target.closest?.('[data-drag-spell],[data-drag-skill]');
  if(!source||!e.dataTransfer||!menuOpen)return;
  const icon=source.querySelector('svg,.tree-ux-icon');
  if(!icon)return;
  clear();
  ghost=document.createElement('div');ghost.className='ability-drag-ghost';ghost.setAttribute('aria-hidden','true');
  const clone=icon.cloneNode(true);clone.removeAttribute('id');
  for(const child of clone.querySelectorAll('[id]'))child.removeAttribute('id');
  ghost.append(clone);document.body.append(ghost);
  e.dataTransfer.setDragImage(ghost,23,23);
 },true);
 document.addEventListener('dragend',clear);
 document.addEventListener('drop',clear);
 window.addEventListener('pagehide',clear);
})();
