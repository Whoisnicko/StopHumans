/* Optional Soul Gacha foreground glow, dependent on V7.84F. */
(()=>{'use strict';
 const root=document.documentElement;
 if(new URLSearchParams(location.search).get('gachaglow')==='off'||!root.classList.contains('ui-foreground-v84f'))return;
 root.classList.add('ui-gacha-glow-v84h');
})();
