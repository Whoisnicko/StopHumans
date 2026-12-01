/* Visual-only progressive enhancement. No game state or event handlers modified. */
(()=>{"use strict";
 if(new URLSearchParams(location.search).get("infernal")==="classic")return;
 const assets=[["frame.png",357,468],["arm.png",84,139],["pivot.png",74,77]];
 Promise.all(assets.map(([name,w,h])=>new Promise((resolve,reject)=>{
  const im=new Image();let timer=setTimeout(()=>done(false),10000);
  function done(ok){clearTimeout(timer);im.onload=im.onerror=null;ok?resolve(im):reject(Error(name));}
  im.onload=()=>done(im.naturalWidth===w&&im.naturalHeight===h);im.onerror=()=>done(false);
  im.src="assets/ui/infernal-engine/"+name;
 }))).then(()=>{if(document.getElementById("reels")&&document.getElementById("summonLever"))document.documentElement.classList.add("infernal-ready");}).catch(()=>{/* Existing lever and CSS remain available. */});
})();