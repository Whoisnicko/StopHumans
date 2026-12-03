/* Independent top HUD sizing; existing engine nodes and event handlers stay in place. */
(function(){
 const wrap=document.querySelector('.wrap');if(!wrap||!wrap.classList.contains('v82-fit')||new URLSearchParams(location.search).get('hudtop')==='classic')return;
 const lane=wrap.querySelector('#lane'),top=wrap.querySelector('.hud-top');if(!lane||!top)return;
 wrap.classList.add('v82f');let queued=false;
 const finish=new URLSearchParams(location.search).get('hudfinish')!=='classic';
 if(finish){
  wrap.classList.add('v82l');
  if(new URLSearchParams(location.search).get('hudtype')!=='classic')wrap.classList.add('v82m');
  const flames=new Image();
  flames.onload=()=>{if(flames.naturalWidth===810&&flames.naturalHeight===300)wrap.classList.add('v82l-flames');};
  flames.src='assets/ui/effects/logo-flames-v82l.svg';
 }
 function layout(){
  queued=false;if(!wrap.matches('.hud3.v82-field'))return;
  const crown=lane.querySelector('.v82-crown');if(!crown)return;
  const w=crown.clientWidth, h=wrap.clientHeight;if(w<100||h<100)return;
  const gap=10, pad=20, widths=finish?[430,390,570]:[430,350,570], total=widths.reduce((a,b)=>a+b,0);
  const naturalH=Math.max(widths[0]*248/1575,widths[1]*242/1057,widths[2]*190/877);
  // V7.84I: grow the three battle controls together, never past the available width.
  // A 15% taller budget permits expansion when height (rather than width) was limiting.
  const widthLimit=(w-pad-gap*2-2)/total;
  const base=Math.max(.05,Math.floor(1000*Math.min(widthLimit,(h*.134-13)/naturalH,2.15))/1000);
  const boost=new URLSearchParams(location.search).get('topboost')==='off'?1:1.15;
  const s=boost===1?base:Math.max(base,Math.floor(1000*Math.min(base*boost,widthLimit,(h*.134*boost-13)/naturalH,2.15*boost))/1000);
  const px=n=>Math.floor(n*100)/100+'px';let changed=false;
  const set=(el,k,v)=>{if(el.style.getPropertyValue(k)!==v){el.style.setProperty(k,v);changed=true;}};
  ['--f-tools','--f-reserve','--f-wave'].forEach((k,i)=>set(crown,k,px(widths[i]*s)));
  set(crown,'--f-gap',gap+'px');set(crown,'--f-row',Math.ceil(naturalH*s+13)+'px');
  const font={speed:13,'res-title':16,'res-text':10,'gem':7,'text-gap':5,'wave-title':18,'wave-sub':12,'wave-small':9,'wave-count':25,enemy:23,details:11};
  for(const [k,v] of Object.entries(font))set(crown,'--f-'+k,px(k==='res-text'?Math.max(7.5,v*s):v*s));
  const copy=crown.querySelector('.hud3-reserve-copy span');
  if(copy&&!copy.dataset.f82){copy.dataset.f82='1';copy.innerHTML='+50% / wave · max +150%<br>no combat';copy.title='+50% per wave · max +150% · no combat';}
  const logoW=Math.max(1,Math.min(top.clientWidth-8,Math.max(1,h*.095)*298/94));
  set(wrap,'--f-logo-w',px(logoW));set(wrap,'--f-logo-h',px(logoW*94/298));set(wrap,'--f-logo-box',Math.ceil(logoW*94/298+8)+'px');
  // The original resize recalculates the canvas, never its world geometry.
  if(changed&&typeof resize==='function')resize();
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(layout);}}
 if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(schedule);ro.observe(lane);ro.observe(top);ro.observe(wrap);}
 new MutationObserver(schedule).observe(wrap,{attributes:true,attributeFilter:['class']});
 window.addEventListener('resize',schedule);schedule();
})();
