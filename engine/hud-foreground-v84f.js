/* V7.84F: optional additive refinement. No state or layout changes. */
(()=>{'use strict';
 const root=document.documentElement;
 if(new URLSearchParams(location.search).get('fgboost')==='off'||!root.classList.contains('ui-foreground-v84e'))return;
 root.classList.add('ui-foreground-v84f');
})();
