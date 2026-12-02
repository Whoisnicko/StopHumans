/* V7.83B.3 — class-scoped, preloaded top artwork. Original artwork remains fallback. */
(()=>{
 'use strict';
 const root=document.documentElement,wrap=document.querySelector('.wrap'),p=new URLSearchParams(location.search);
 if(!wrap||['classic','previous','b2'].includes(p.get('warlordtop'))||p.get('warlordfx')==='classic')return;
 const art=[['toolbar',1575,248],['reserve',1057,242],['invasion',877,190],['logo',810,300]];
 const load=([name,w,h])=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im.naturalWidth===w&&im.naturalHeight===h);im.onerror=()=>resolve(false);im.src='assets/ui/frozen/'+name+'-bloodfrost-v83b3.webp';});
 Promise.all(art.map(load)).then(ok=>{
  if(!ok.every(Boolean))return;
  const sync=()=>{const active=root.classList.contains('warlord-frozen-v83a');if(wrap.classList.contains('v83b3-top')!==active)wrap.classList.toggle('v83b3-top',active);};
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});sync();
 }).catch(()=>{/* v83a art remains available. */});
})();
