/* V7.84A — class-only switch, independent of geometry and game state. */
(()=>{
 'use strict';
 const root=document.documentElement,marker=document.getElementById('hudHeroClass');
 if(!marker||new URLSearchParams(location.search).get('frostfx')==='off')return;
 function sync(){root.classList.toggle('warlord-frost-v84a',marker.dataset.class==='warlord');}
 new MutationObserver(sync).observe(marker,{attributes:true,attributeFilter:['data-class']});sync();
})();
