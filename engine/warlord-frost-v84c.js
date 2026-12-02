/* V7.84C — class-only switch and optional background tone comparison. */
(()=>{'use strict';
 const root=document.documentElement,marker=document.getElementById('hudHeroClass'),p=new URLSearchParams(location.search);
 if(!marker||p.get('frostfx')==='off')return;
 const tone=p.get('frosttone');root.dataset.frostTone=['original','subtle'].includes(tone)?tone:'balanced';
 function sync(){root.classList.toggle('warlord-frost-v84b',marker.dataset.class==='warlord');}
 new MutationObserver(sync).observe(marker,{attributes:true,attributeFilter:['data-class']});sync();
 const mask=new Image();mask.onload=()=>{if(mask.naturalWidth===357&&mask.naturalHeight===468)root.classList.add('v84b-mask-ready');};mask.src='assets/ui/effects/gacha-background-mask-v84b.svg';
})();
