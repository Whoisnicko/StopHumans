/* V8D.2.3: measure the actual desktop panel, not the screen resolution.
   Existing compact art, keyboard bindings and panel dimensions remain intact. */
function warlordHudFitZoom(base,available,natural){
 if(!Number.isFinite(base)||base<=0)return 1;
 if(!Number.isFinite(available)||!Number.isFinite(natural)||available<=0||natural<=0)return base;
 return Math.max(base*.72,Math.min(base,Math.floor(base*available/natural*1000)/1000));
}
let warlordHudFitSchedule=()=>{};
(()=>{
 const hero=document.getElementById('heroHud'),xp=document.getElementById('heroXpHud'),wrap=document.querySelector('.wrap'),root=document.documentElement;
 if(!hero||!xp||!wrap)return;
 let queued=false,panel=null,lastSignature='',observer=null;
 const num=v=>parseFloat(v)||0;
 function reset(){
  hero.style.removeProperty('--warlord-fit-zoom');
  if(panel)delete panel.dataset.warlordFit;
  lastSignature='';
 }
 function fit(){
  queued=false;
  const next=hero.closest('.hud-class-status');
  if(next!==panel){if(panel){observer?.unobserve(panel);delete panel.dataset.warlordFit;}panel=next;if(panel)observer?.observe(panel);lastSignature='';}
  if(!panel||!wrap.classList.contains('hud3')||hero.hidden||xp.hidden){reset();return;}
  const cs=getComputedStyle(panel),base=num(getComputedStyle(root).getPropertyValue('--ui-scale'))||1;
  const available=panel.clientHeight-num(cs.paddingTop)-num(cs.paddingBottom)-2;
  const signature=[panel.clientWidth,panel.clientHeight,available,base,root.className,hero.getBoundingClientRect().height,document.getElementById('heroRetaliation')?.hidden,document.getElementById('heroSkill-skin')?.hidden].join('|');
  if(signature===lastSignature)return;
  if(available<=0){reset();return;}
  hero.style.setProperty('--warlord-fit-zoom',String(base));
  const natural=hero.getBoundingClientRect().height;
  let zoom=warlordHudFitZoom(base,available,natural);
  hero.style.setProperty('--warlord-fit-zoom',String(zoom));
  for(let i=0;i<3&&hero.getBoundingClientRect().height>available+.5&&zoom>base*.72;i++){
   zoom=Math.max(base*.72,warlordHudFitZoom(zoom,available,hero.getBoundingClientRect().height));
   hero.style.setProperty('--warlord-fit-zoom',String(zoom));
  }
  const fits=hero.getBoundingClientRect().height<=available+.5;
  if(fits){panel.dataset.warlordFit='yes';panel.scrollTop=0;}else delete panel.dataset.warlordFit;
  lastSignature=[panel.clientWidth,panel.clientHeight,available,base,root.className,hero.getBoundingClientRect().height,document.getElementById('heroRetaliation')?.hidden,document.getElementById('heroSkill-skin')?.hidden].join('|');
 }
 warlordHudFitSchedule=()=>{if(!queued){queued=true;requestAnimationFrame(fit);}};
 if(typeof ResizeObserver==='function'){observer=new ResizeObserver(warlordHudFitSchedule);observer.observe(hero);}
 if(typeof MutationObserver==='function'){
  const mo=new MutationObserver(warlordHudFitSchedule);
  mo.observe(root,{attributes:true,attributeFilter:['class']});mo.observe(wrap,{attributes:true,attributeFilter:['class']});mo.observe(hero,{attributes:true,attributeFilter:['hidden'],subtree:true});
 }
 window.addEventListener('resize',warlordHudFitSchedule);
 warlordHudFitSchedule();
})();
