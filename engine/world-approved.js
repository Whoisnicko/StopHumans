/* The approved artwork is decorative; the native game buttons keep their real event handlers. */
(()=>{const home=document.getElementById('homeView'),slot=document.getElementById('worldTestSlot'),toggle=document.getElementById('testModeToggle'),details=document.getElementById('worldDevTools');if(!home||!slot||!toggle||!details)return;
const art=new Image();art.onload=()=>home.classList.add('world-art-ready');art.onerror=()=>home.classList.remove('world-art-ready');art.src='assets/ui/world-approved-menu.png';
const anchor=document.createComment('test mode original location');toggle.before(anchor);
const sync=()=>{if(!home.hidden){if(toggle.parentElement!==slot)slot.append(toggle);}else{details.open=false;if(toggle.parentElement===slot)anchor.after(toggle);}};
new MutationObserver(sync).observe(home,{attributes:true,attributeFilter:['hidden']});sync();
document.addEventListener('pointerdown',e=>{if(details.open&&!details.contains(e.target))details.open=false;});
details.addEventListener('keydown',e=>{if(e.key==='Escape'){details.open=false;details.querySelector('summary').focus();}});
})();

/* WORLD.UI.LIVE.1 — production-only viewport controls; no demo state or routes. */
(()=>{
 const home=document.getElementById('homeView'),front=document.getElementById('front'),dev=home?.querySelector('.world-dev');
 if(!home||!front||!dev||document.getElementById('labToolbar'))return;
 document.body.classList.add('world-live-menu','world-live-immersive');
 const make=(id,label)=>{const b=document.createElement('button');b.id=id;b.type='button';b.textContent=label;return b};
 const full=make('worldLiveFullscreen','Fullscreen'),frame=make('worldLiveFrame','Frame: Immersive');
 const offer=document.createElement('div');offer.id='worldLiveFullscreenOffer';offer.hidden=true;offer.setAttribute('aria-label','Display mode');
 const enter=make('worldLiveEnterFullscreen','Enter fullscreen'),windowed=make('worldLiveWindowed','Continue in window');
 offer.append(enter,windowed);document.body.append(offer);dev.append(full,frame);
 const desktop=matchMedia('(min-width:851px) and (min-aspect-ratio:5/4)');let dismissed=false;
 function sync(){const active=Boolean(document.fullscreenElement),immersive=document.body.classList.contains('world-live-immersive');
 full.hidden=!document.fullscreenEnabled;full.textContent=active?'⛶ Exit fullscreen':'⛶ Fullscreen';full.setAttribute('aria-pressed',String(active));
 frame.hidden=!desktop.matches;frame.textContent=immersive?'Frame: Immersive':'Frame: Cinema';frame.setAttribute('aria-pressed',String(immersive));
 offer.hidden=dismissed||!desktop.matches||!document.fullscreenEnabled||active||home.hidden||front.hidden;
 }
 async function toggle(){dismissed=true;try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){full.title='Fullscreen unavailable; use browser fullscreen.'}finally{sync()}}
 windowed.addEventListener('click',()=>{dismissed=true;sync()});enter.addEventListener('click',toggle);full.addEventListener('click',toggle);
 frame.addEventListener('click',()=>{document.body.classList.toggle('world-live-immersive');sync()});
 desktop.addEventListener('change',sync);document.addEventListener('fullscreenchange',sync);
 const observer=new MutationObserver(sync);observer.observe(home,{attributes:true,attributeFilter:['hidden']});observer.observe(front,{attributes:true,attributeFilter:['hidden']});sync();
})();
