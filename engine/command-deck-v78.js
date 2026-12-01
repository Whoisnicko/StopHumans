/* V7.78B: progressively enhance the original responsive HUD with source-art ornaments.
   All sprites are inert and never modify card data, economy or input handlers. */
(()=>{'use strict';
 const root=document.documentElement;
 if(new URLSearchParams(location.search).get('commanddeck')==='classic'||!root.classList.contains('hudq'))return;
 const assets=[['panel-frame.png',120,120],['card-frame.png',60,60],['button-frame.png',48,48],['divider.png',39,330],['crest.png',113,64],['ornaments-v78b.png',512,384],['bronze-v78b.png',275,80]];
 const load=([name,w,h])=>new Promise((resolve,reject)=>{
  const img=new Image();const timer=setTimeout(()=>finish(false),10000);
  function finish(ok){clearTimeout(timer);img.onload=img.onerror=null;ok?resolve():reject(new Error(name));}
  img.onload=()=>finish(img.naturalWidth===w&&img.naturalHeight===h);
  img.onerror=()=>finish(false);img.src='assets/ui/command-deck/'+name;
 });
 Promise.all(assets.map(load)).then(()=>{
  const table=document.querySelector('.command-dock>.table');if(!table)return;
  const parts=[['side','cd-side-l'],['side','cd-side-r'],['top','cd-top'],['bottom','cd-bottom cd-bottom-l'],['bottom','cd-bottom cd-bottom-ml'],['bottom','cd-bottom cd-bottom-mr'],['bottom','cd-bottom cd-bottom-r'],['divider','cd-divider-l'],['divider','cd-divider-r'],['crestTop','cd-crest-t'],['crestBottom','cd-crest-b']];
  const frag=document.createDocumentFragment();
  for(const [name,cls] of parts){const el=document.createElement('span');el.className='cd-sprite '+cls;el.dataset.cdSprite=name;el.setAttribute('aria-hidden','true');frag.appendChild(el);}
  table.appendChild(frag);root.classList.add('command-deck-ready','command-deck-ornate');
  if(typeof resize==='function'){try{resize();}catch(e){}}
 }).catch(()=>{/* Missing or malformed assets: use the original HUD. */});
})();
