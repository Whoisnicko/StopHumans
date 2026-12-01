/* V7.79B — separate card art, icon tooltips, and no new game rules. */
(()=>{
 'use strict';
 const root=document.documentElement,p=new URLSearchParams(location.search);
 if(p.get('interior')==='classic'||p.get('commanddeck')==='classic'||p.get('art')==='classic')return;
 const img=new Image();img.onload=()=>{if(img.naturalWidth===1448&&img.naturalHeight===1086)root.classList.add('infernal-art-ready')};img.src='assets/ui/command-deck/card-art-v79b.webp';
 const tip=document.createElement('div');tip.id='infernalHudTip';tip.hidden=true;tip.setAttribute('role','tooltip');document.body.appendChild(tip);
 root.classList.add('compact-art-ready');
 if(p.get('build')!=='classic')root.classList.add('build-sanctuary');
 const selector='.hud3 [data-hud-info],.hud3 #heroHud .hero-run-symbol,.hud3 #heroHud .hero-skill,.hud3 #magicHud .magic-crystal,.hud3 #magicHud .magic-spell';
 let owner=null;
 function hide(){tip.hidden=true;owner=null}
 const text=(el,sel)=>el?.querySelector(sel)?.textContent?.trim()||'';
 function describe(el){
  if(el.dataset.hudInfo==='relic'&&S?.relic)return [S.relic.n,S.relic.d,'Relic'];
  if(el.dataset.hudInfo==='artifact'){const a=SHOP_ARTIFACTS[el.dataset.artifactId];return a?[a.name,a.desc,'Artifact']:null;}
  if(el.matches('.hero-run-symbol'))return [document.getElementById('heroHudName').textContent,document.getElementById('heroPower').textContent,document.getElementById('heroHudStatus').textContent];
  if(el.matches('.hero-skill'))return [text(el,'b'),el.title,text(el,'small')+' · '+text(el,'.hero-skill-state')+' · '+text(el,'kbd')];
  if(el.matches('.magic-crystal'))return ['The Sorcerer','Draw learned runes to cast magic.',document.getElementById('magicManaText').textContent+' MANA'];
  if(el.matches('.magic-spell')){const d=RUNE_DEFS.find(r=>r.id===el.dataset.magicId);return [text(el,'b')||d?.name||'Spell',d?.hint||'Draw the rune in combat.',text(el,'small')];}
  return null;
 }
 function show(el){
  if(!root.classList.contains('interior-ready')||window.infernalCardInspector?.isOpen()||!el||!el.isConnected)return;
  const v=describe(el);if(!v)return;
  tip.replaceChildren();const b=document.createElement('strong'),t=document.createElement('span'),m=document.createElement('small');
  b.textContent=v[0];t.textContent=v[1];m.textContent=v[2];
  if(root.classList.contains('build-sanctuary')&&el.dataset.hudInfo==='artifact'){
   const art=el.querySelector('.artifact-thumb')?.cloneNode(true);
   if(art){art.classList.add('build-tip-art');tip.appendChild(art);}
  }
  tip.append(b,t,m);tip.hidden=false;owner=el;
  const r=el.getBoundingClientRect();tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-6,r.left+(r.width-tip.offsetWidth)/2))+'px';
  tip.style.top=Math.max(6,r.top-tip.offsetHeight-8)+'px';
 }
 document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const el=e.target.closest?.(selector);if(el&&el!==owner)show(el)});
 document.addEventListener('pointerout',e=>{if(owner&&!owner.contains(e.relatedTarget))hide()});
 document.addEventListener('focusin',e=>{const el=e.target.closest?.(selector);if(el)show(el)});
 document.addEventListener('focusout',e=>{if(owner&&!owner.contains(e.relatedTarget))hide()});
 document.addEventListener('click',e=>{const el=e.target.closest?.('[data-hud-info],.hero-run-symbol,.magic-crystal,.magic-spell:not(button)');if(el?.closest('.hud3')){if(owner===el&&!tip.hidden&&e.pointerType==='touch')hide();else show(el)}else hide()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
 window.addEventListener('resize',hide);window.addEventListener('scroll',hide,true);
 const avatar=document.querySelector('#heroHud>.hero-run-symbol'),crystal=document.querySelector('#magicHud .magic-crystal');
 for(const [el,name] of [[avatar,'Warlord details'],[crystal,'Sorcerer details']])if(el){el.tabIndex=0;el.removeAttribute('aria-hidden');el.setAttribute('aria-label',name)}
 const shelf=document.querySelector('.command-dock');if(shelf)new MutationObserver(()=>{if(owner&&!owner.isConnected)hide();}).observe(shelf,{childList:true,subtree:true});
})();
