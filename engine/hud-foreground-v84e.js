/* Optional foreground refinement, dependent on the already-approved V7.84D. */
(()=>{'use strict';
 const root=document.documentElement;
 if(new URLSearchParams(location.search).get('foreground')==='off'||!root.classList.contains('ui-highlight-v84d'))return;
 root.classList.add('ui-foreground-v84e');
})();
