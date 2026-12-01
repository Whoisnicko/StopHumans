/* V7.78D — aligned rail and isolated lower crest. Redraw only on layout changes. */
(()=>{'use strict';
 const root=document.documentElement;
 if(new URLSearchParams(location.search).get('commanddeck')==='classic'||!root.classList.contains('hudq'))return;
 const assets=[['panel-frame.png',120,120],['card-frame.png',60,60],['button-frame.png',48,48],['divider.png',39,330],['crest.png',113,64],['ornaments-v78b.png',512,384],['bronze-v78b.png',275,80]];
 const load=([name,w,h])=>new Promise((resolve,reject)=>{
  const img=new Image();const timer=setTimeout(()=>finish(false),10000);
  function finish(ok){clearTimeout(timer);img.onload=img.onerror=null;ok?resolve(img):reject(new Error(name));}
  img.onload=()=>finish(img.naturalWidth===w&&img.naturalHeight===h);
  img.onerror=()=>finish(false);img.src='assets/ui/command-deck/'+name;
 });
 Promise.all(assets.map(load)).then(images=>{
  const table=document.querySelector('.command-dock>.table'),wrap=table?.closest('.wrap');
  const hand=table?.querySelector('.hand-col');if(!table||!wrap||!hand)return;
  const atlas=images[5],canvas=document.createElement('canvas');
  canvas.className='cd-ornament-layer';canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');if(!ctx)return;
  table.appendChild(canvas);root.classList.add('command-deck-ready','command-deck-ornate');
  let queued=false,lastKey='';
  function paint(){
   queued=false;if(!wrap.classList.contains('hud3')){lastKey='';return;}
   const tr=table.getBoundingClientRect(),hr=hand.getBoundingClientRect();
   const W=table.clientWidth,H=table.clientHeight;if(!W||!H||!tr.width||!tr.height)return;
   const k=W/tr.width,L=(hr.left-tr.left)*k,R=(hr.right-tr.left)*k;
   if(!(L>0&&R>L&&R<W))return;
   const s=H/330;
   // A sharper presentation layer on HiDPI displays, with a 3.5 MP memory ceiling.
   const modern=wrap.classList.contains('v82-beta')&&wrap.classList.contains('v82-field');
   const dpr=modern?Math.min(3,window.devicePixelRatio||1,Math.sqrt(3500000/Math.max(1,W*H))):Math.min(2,window.devicePixelRatio||1);
   const props={'--cd-top-space':Math.ceil(27*s+3),'--cd-bottom-space':Math.ceil(33*s+3),'--cd-joint-space':Math.ceil(33*s+4),'--cd-side-space':Math.ceil(25*s+4)};
   for(const [name,n] of Object.entries(props)){const val=n+'px';if(table.style.getPropertyValue(name)!==val)table.style.setProperty(name,val);}
   const key=[W,H,L.toFixed(2),R.toFixed(2),dpr].join(':');if(key===lastKey)return;lastKey=key;
   canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
   ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.clearRect(0,0,W,H);
   ctx.imageSmoothingEnabled=true;
   function draw(sx,sy,sw,sh,x,y,w,h){if(w>0&&h>0)ctx.drawImage(atlas,sx,sy,sw,sh,x,y,w,h);}
   // Join the rails under the opaque column sockets, not across their outer feet.
   // Crop unused dark top/bottom rows from the lower rail and align its base to
   // the actual pillar base. One continuous baseline for all three bays.
   const spans=[[24*s,L-15*s],[L+15*s,R-15*s],[R+15*s,W-24*s]];
   for(const [a,b] of spans){
    const w=b-a;if(w<=0)continue;
    draw(176,0,197,17,a,0,w,17*s);
    draw(176,29,196,28,a,H-32*s,w,28*s);
   }
   // Four complete columns at the actual visual boundaries; never grid-relative.
   draw(0,0,75,330,0,0,75*s,H);
   ctx.save();ctx.translate(W,0);ctx.scale(-1,1);draw(0,0,75,330,0,0,75*s,H);ctx.restore();
   draw(80,0,92,330,L-46*s,0,92*s,H);
   draw(80,0,92,330,R-46*s,0,92*s,H);
   const center=(L+R)/2;
   draw(176,64,119,35,center-59.5*s,0,119*s,35*s);
   // The source lower crest is asymmetric and includes a second rail to its right.
   // Isolate the actual medallion and wings with a silhouette clip. Its real
   // center is source x=44, not the midpoint of the old 117px crop.
   const m=.80*s, ox=center-44*m, oy=H-51*m;
   const silhouette=[[40,3],[49,3],[52,9],[59,11],[64,17],[71,13],[84,25],[76,33],[66,35],[61,43],[52,47],[44,51],[35,47],[28,42],[23,35],[12,33],[3,25],[14,16],[22,18],[29,12],[36,10]];
   ctx.save();ctx.beginPath();
   silhouette.forEach(([x,y],i)=>i?ctx.lineTo(ox+x*m,oy+y*m):ctx.moveTo(ox+x*m,oy+y*m));
   ctx.closePath();ctx.clip();
   draw(176,104,88,51,ox,oy,88*m,51*m);ctx.restore();
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(paint);}}
  if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(schedule);ro.observe(table);ro.observe(hand);}
  const mo=new MutationObserver(schedule);mo.observe(wrap,{attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',schedule);schedule();
  if(typeof resize==='function'){try{resize();}catch(e){}}
 }).catch(()=>{/* The original layout remains when art cannot load. */});
})();
