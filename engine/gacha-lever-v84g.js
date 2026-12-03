/* V7.84G — atomic asset switch; fallback to the existing art if either fails. */
(()=>{'use strict';
 const root=document.documentElement;
 if(new URLSearchParams(location.search).get('leverfix')==='off')return;
 const sources=[['frame-clean-v84g.svg',357,468],['pivot-clean-v84g.svg',74,77]];
 Promise.all(sources.map(([name,w,h])=>new Promise((resolve,reject)=>{
  const img=new Image();img.onload=()=>img.naturalWidth===w&&img.naturalHeight===h?resolve():reject(Error(name));
  img.onerror=()=>reject(Error(name));img.src='assets/ui/infernal-engine/'+name;
 }))).then(()=>root.classList.add('lever-clean-v84g')).catch(()=>{});
})();
