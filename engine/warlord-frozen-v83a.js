/* V7.83A — Warlord class theme, cosmetic only. */
(()=>{
 'use strict';
 const root=document.documentElement,p=new URLSearchParams(location.search);
 if(p.get('warlordfx')==='classic')return;
 const marker=document.getElementById('hudHeroClass'),wrap=document.querySelector('.wrap');
 if(!marker||!wrap)return;
 const names=['frost-rail-top','frost-rail-bottom','frost-corner-left','frost-corner-right'];
 const preload=name=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im.naturalWidth>0);im.onerror=()=>resolve(false);im.src='assets/ui/frozen/'+name+'.webp';});
 Promise.all(names.map(preload)).then(results=>{
  if(!results.every(Boolean))return; // approved arcane HUD remains intact if new art fails
  const slots=[['.command-dock>.table','deck'],['.cabinet>.summon-machine','machine'],['.game-brand','logo'],['#battleHud81','plaque'],['.hud3-reserve','plaque']];
  function mount(){
   for(const [selector,kind] of slots){
    const el=wrap.querySelector(selector);if(!el||el.querySelector(':scope>.frozen-trim-v83a'))continue;
    const t=document.createElement('span');t.className='frozen-trim-v83a';t.dataset.kind=kind;t.setAttribute('aria-hidden','true');el.appendChild(t);
   }
  }
  function sync(){
   const active=marker.dataset.class==='warlord';
   root.classList.toggle('warlord-frozen-v83a',active);
   if(active)mount();
  }
  // Existing live hero class marker updates on new game, continue and class changes.
  const observer=new MutationObserver(sync);observer.observe(marker,{attributes:true,attributeFilter:['data-class']});
  const layoutObserver=new MutationObserver(()=>{if(root.classList.contains('warlord-frozen-v83a'))mount();});
  layoutObserver.observe(wrap,{attributes:true,attributeFilter:['class']});
  sync();
 }).catch(()=>{/* Existing HUD is the fallback. */});
})();