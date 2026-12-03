/* V7.84J — presentation only; use the original live counter and controls. */
(()=>{'use strict';
 const root=document.documentElement;
 if(new URLSearchParams(location.search).get('gachaclarity')==='off')return;
 const machine=document.querySelector('.wrap>.cabinet>.summon-machine');
 if(!machine)return;
 const halo=document.createElement('span');
 halo.className='gacha84j-halo';halo.setAttribute('aria-hidden','true');
 machine.insertBefore(halo,machine.firstChild);
 root.classList.add('gacha-clarity-v84j');
 if(new URLSearchParams(location.search).get('gachapulse')!=='off')root.classList.add('gacha-pulse-v84k');
})();
