/* Infernal Engine 7.77A. Presentation only; preserve the real wallet, buttons and event handlers. */
(()=>{"use strict";
 if(new URLSearchParams(location.search).get("infernal")==="classic")return;
 const assets=[["frame.png",357,468],["arm.png",84,139],["pivot.png",74,77],["gear.png",59,55]];
 Promise.all(assets.map(([name,w,h])=>new Promise((resolve,reject)=>{
  const im=new Image();let timer=setTimeout(()=>done(false),10000);
  function done(ok){clearTimeout(timer);im.onload=im.onerror=null;ok?resolve(im):reject(Error(name));}
  im.onload=()=>done(im.naturalWidth===w&&im.naturalHeight===h);im.onerror=()=>done(false);
  im.src="assets/ui/infernal-engine/"+name;
 }))).then(()=>{
  const cabinet=document.querySelector(".wrap>.cabinet"),machine=cabinet?.querySelector(".summon-machine");
  const heading=cabinet?.querySelector(".gacha-heading"),wallet=heading?.querySelector(".gacha-soul-wallet"),title=heading?.querySelector(".gacha-title");
  if(!machine||!wallet||!title||!document.getElementById("reels")||!document.getElementById("summonLever"))return;
  machine.append(wallet,title);
  document.documentElement.classList.add("infernal-ready");
 }).catch(()=>{/* Original geometry and wallet remain visible if any image is unavailable. */});
})();