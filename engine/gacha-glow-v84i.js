/* V7.84I — additional glow, only when the H module is active. */
(()=>{'use strict';
 const root=document.documentElement;
 if(new URLSearchParams(location.search).get('gachaboost')==='off'||!root.classList.contains('ui-gacha-glow-v84h'))return;
 root.classList.add('ui-gacha-glow-v84i');
})();
