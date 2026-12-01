/* Pure presentation: no writes to gameplay, no event handlers, no render loop. */
(()=>{'use strict';
 if(new URLSearchParams(location.search).get('commanddeck')==='classic'||!document.documentElement.classList.contains('hudq'))return;
 const assets=Object.freeze([['panel-frame.png',120,120],['card-frame.png',60,60],['button-frame.png',48,48],['divider.png',39,330],['crest.png',113,64]]);
 Promise.all(assets.map(([name,w,h])=>new Promise((resolve,reject)=>{
  const img=new Image();const timer=setTimeout(()=>finish(false),10000);
  function finish(ok){clearTimeout(timer);img.onload=img.onerror=null;ok?resolve():reject(new Error(name));}
  img.onload=()=>finish(img.naturalWidth===w&&img.naturalHeight===h);
  img.onerror=()=>finish(false);img.src='assets/ui/command-deck/'+name;
 }))).then(()=>{if(document.querySelector('.command-dock>.table'))document.documentElement.classList.add('command-deck-ready');}).catch(()=>{/* Preserve the approved original HUD. */});
})();
