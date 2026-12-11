/* The approved artwork is decorative; the native game buttons keep their real event handlers. */
(()=>{const home=document.getElementById('homeView'),slot=document.getElementById('worldTestSlot'),toggle=document.getElementById('testModeToggle'),details=document.getElementById('worldDevTools');if(!home||!slot||!toggle||!details)return;
const art=new Image();art.onload=()=>home.classList.add('world-art-ready');art.onerror=()=>home.classList.remove('world-art-ready');art.src='assets/ui/world-approved-menu.png';
const anchor=document.createComment('test mode original location');toggle.before(anchor);
const sync=()=>{if(!home.hidden){if(toggle.parentElement!==slot)slot.append(toggle);}else{details.open=false;if(toggle.parentElement===slot)anchor.after(toggle);}};
new MutationObserver(sync).observe(home,{attributes:true,attributeFilter:['hidden']});sync();
document.addEventListener('pointerdown',e=>{if(details.open&&!details.contains(e.target))details.open=false;});
details.addEventListener('keydown',e=>{if(e.key==='Escape'){details.open=false;details.querySelector('summary').focus();}});
})();
