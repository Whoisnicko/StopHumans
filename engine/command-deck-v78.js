/* V7.78C — measured decorative canvas. One redraw per layout change; no game loop. */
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
   const s=H/330, dpr=Math.min(2,window.devicePixelRatio||1);
   const props={'--cd-top-space':Math.ceil(35*s+3),'--cd-bottom-space':Math.ceil(52*s+2),'--cd-joint-space':Math.ceil(33*s+4),'--cd-side-space':Math.ceil(25*s+4)};
   for(const [name,n] of Object.entries(props)){const val=n+'px';if(table.style.getPropertyValue(name)!==val)table.style.setProperty(name,val);}
   const key=[W,H,L.toFixed(2),R.toFixed(2),dpr].join(':');if(key===lastKey)return;lastKey=key;
   canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
   ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.clearRect(0,0,W,H);
   ctx.imageSmoothingEnabled=true;
   function draw(sx,sy,sw,sh,x,y,w,h){if(w>0&&h>0)ctx.drawImage(atlas,sx,sy,sw,sh,x,y,w,h);}
   // Long rails span the three bays; the full joints cover their ends.
   const xs=[0,L,R,W];
   for(let i=0;i<3;i++){
    const x=xs[i],w=xs[i+1]-x;
    draw(176,0,197,17,x,0,w,17*s);
    draw(176,24,196,34,x,H-34*s,w,34*s);
   }
   // Four complete columns at the actual visual boundaries; never grid-relative.
   draw(0,0,75,330,0,0,75*s,H);
   ctx.save();ctx.translate(W,0);ctx.scale(-1,1);draw(0,0,75,330,0,0,75*s,H);ctx.restore();
   draw(80,0,92,330,L-46*s,0,92*s,H);
   draw(80,0,92,330,R-46*s,0,92*s,H);
   const center=(L+R)/2;
   draw(176,64,119,35,center-59.5*s,0,119*s,35*s);
   draw(176,104,117,52,center-58.5*s,H-52*s,117*s,52*s);
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(paint);}}
  if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(schedule);ro.observe(table);ro.observe(hand);}
  const mo=new MutationObserver(schedule);mo.observe(wrap,{attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',schedule);schedule();
  if(typeof resize==='function'){try{resize();}catch(e){}}
 }).catch(()=>{/* The original layout remains when art cannot load. */});
})();
