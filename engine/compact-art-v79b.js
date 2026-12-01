/* V7.79B — separate card art, icon tooltips, and no new game rules. */
(()=>{
 'use strict';
 const root=document.documentElement,p=new URLSearchParams(location.search);
 if(p.get('interior')==='classic'||p.get('commanddeck')==='classic'||p.get('art')==='classic')return;
 const img=new Image();img.onload=()=>{if(img.naturalWidth===1448&&img.naturalHeight===1086)root.classList.add('infernal-art-ready')};img.src='assets/ui/command-deck/card-art-v79b.webp';
 const tip=document.createElement('div');tip.id='infernalHudTip';tip.hidden=true;tip.setAttribute('role','tooltip');document.body.appendChild(tip);
 root.classList.add('compact-art-ready');
 if(p.get('build')!=='classic'){
  const load=(url,w,h)=>new Promise((resolve,reject)=>{
   const im=new Image();im.onload=()=>im.naturalWidth===w&&im.naturalHeight===h?resolve():reject(Error(url));im.onerror=()=>reject(Error(url));im.src=url;
  });
  Promise.all([load('assets/ui/command-deck/sanctuary-frame-v79d.webp',280,227),load('assets/ui/artifact-atlas-v19.webp',660,208)]).then(()=>{
   const upgrades=document.querySelector('.owned-upgrades'),wrap=document.querySelector('.wrap'),table=wrap?.querySelector('.command-dock>.table');
   if(!upgrades||!wrap||!table)return;
   let panel=null,queued=false;
   const ro=new ResizeObserver(schedule);
   function fit(){
    queued=false;const next=upgrades.closest('.hud3-build');
    if(next!==panel){if(panel)ro.unobserve(panel);panel=next;if(panel)ro.observe(panel);}
    if(!panel||!root.classList.contains('interior-ready'))return;
    const st=getComputedStyle(panel),num=x=>parseFloat(x)||0;
    const width=panel.clientWidth-num(st.paddingLeft)-num(st.paddingRight);
    const title=panel.querySelector('.hud3-build-title'),summary=panel.querySelector('details>summary');
    const height=panel.clientHeight-num(st.paddingTop)-num(st.paddingBottom);
    const available=Math.max(0,height-(title?.offsetHeight||22)-(summary?.offsetHeight||24)-24-3*num(st.rowGap)-4);
    const artWidth=Math.floor(Math.min(width,available*280/227));
    const mode=artWidth>=145?'radial':'compact';
    const cell=Math.max(22,Math.min(38,Math.floor((width-21)/4),Math.floor((available-3)/2)));
    const values={'--bs-width':Math.max(0,artWidth)+'px','--bs-cell':cell+'px'};
    for(const [k,v] of Object.entries(values))if(upgrades.style.getPropertyValue(k)!==v)upgrades.style.setProperty(k,v);
    if(upgrades.dataset.bsMode!==mode)upgrades.dataset.bsMode=mode;
   }
   function schedule(){if(!queued){queued=true;requestAnimationFrame(fit);}}
   root.classList.add('build-sanctuary');
   ro.observe(table);
   new MutationObserver(schedule).observe(wrap,{attributes:true,attributeFilter:['class']});
   new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['class']});
   window.addEventListener('resize',schedule);
   schedule();
  }).catch(()=>{/* Keep the V7.79B layout if art or browser support fails. */});
 }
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
  if(root.classList.contains('build-sanctuary')){
   const artifact=el.dataset.hudInfo==='artifact';
   const art=artifact?el.querySelector('.artifact-thumb')?.cloneNode(true):el.dataset.hudInfo==='relic'?el.querySelector('.bs-relic-art')?.cloneNode(true):null;
   if(art){art.classList.add(artifact?'build-tip-art':'build-tip-relic');tip.appendChild(art);}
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
