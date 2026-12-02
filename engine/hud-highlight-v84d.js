/* V7.84D: optional presentation layer; class follows the existing live hero marker. */
(()=>{
 'use strict';
 const root=document.documentElement,marker=document.getElementById('hudHeroClass');
 const p=new URLSearchParams(location.search);
 if(!marker||p.get('uipolish')==='off')return;
 if(p.get('frostboost')==='off')root.dataset.frost84Boost='off';
 const sync=()=>{root.dataset.hud84Hero=marker.dataset.class==='warlord'?'warlord':'sorcerer';};
 sync();root.classList.add('ui-highlight-v84d');
 new MutationObserver(sync).observe(marker,{attributes:true,attributeFilter:['data-class']});
})();
