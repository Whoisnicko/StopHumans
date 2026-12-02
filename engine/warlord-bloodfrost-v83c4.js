/* V7.83C.4 — approved artwork segmented to live HUD geometry. Cosmetic only. */
(()=>{
 'use strict';
 const root=document.documentElement,p=new URLSearchParams(location.search);
 if(['previous','c','c2'].includes(p.get('warlordlower'))||p.get('warlordfx')==='classic')return;
 const wrap=document.querySelector('.wrap'), table=wrap?.querySelector('.command-dock>.table'), hand=table?.querySelector('.hand-col'), machine=wrap?.querySelector('.cabinet>.summon-machine');
 if(!wrap)return;
 const path='assets/ui/frozen/', version='?release=783c4';
 const load=(name,w,h)=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>im.naturalWidth===w&&im.naturalHeight===h?resolve(im):reject(new Error(name+' dimensions'));im.onerror=()=>reject(new Error(name));im.src=path+name+version;});
 const set=(name,value)=>{if(root.classList.contains(name)!==value)root.classList.toggle(name,value);};
 let atlas=null, machineReady=false, layer=null, ctx=null, queued=false, lastKey='';
 function sync(){
  queued=false;
  const active=root.classList.contains('warlord-frozen-v83a');
  set('v83c4-machine',!!(active&&machine&&machineReady&&root.classList.contains('infernal-ready')));
  const original=table?.querySelector('.cd-ornament-layer');
  if(!active||!atlas||!ctx||!original||!wrap.classList.contains('hud3')||!root.classList.contains('command-deck-ornate')||p.get('commanddeck')==='classic'){
   set('v83c4-deck',false);lastKey='';return;
  }
  const tr=table.getBoundingClientRect(),hr=hand.getBoundingClientRect(),W=table.clientWidth,H=table.clientHeight;
  if(!W||!H||!tr.width||!tr.height){set('v83c4-deck',false);lastKey='';return;}
  const k=W/tr.width,L=(hr.left-tr.left)*k,R=(hr.right-tr.left)*k,C=(L+R)/2;
  // Source atlas 2172×499: 4 posts and 2 center crests. Keep posts proportional to live height;
  // stretch only continuous rail sections. Do not change panel sizing or hit targets.
  const scale=Math.min(H/499,L/112,(W-R)/112,(R-L)/380);
  const sx=[0,55,365,455,1026,1148,1614,1714,2117,2172];
  const dx=[0,55*scale,L-45*scale,L+45*scale,C-61*scale,C+61*scale,R-50*scale,R+50*scale,W-55*scale,W];
  if(scale<=0||dx.some((v,i)=>i>0&&v<=dx[i-1])||hr.height<tr.height*.5){set('v83c4-deck',false);lastKey='';return;}
  const sy=[0,115,409,499],dy=[0,H*.135,H*.865,H];
  const dpr=Math.min(3,window.devicePixelRatio||1,Math.sqrt(3500000/(W*H)));
  const key=[W,H,L.toFixed(2),R.toFixed(2),dpr].join(':');
  try{
   if(key!==lastKey){
    layer.width=Math.max(1,Math.round(W*dpr));layer.height=Math.max(1,Math.round(H*dpr));
    ctx.setTransform(layer.width/W,0,0,layer.height/H,0,0);ctx.clearRect(0,0,W,H);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    for(let i=0;i<sx.length-1;i++)for(let j=0;j<sy.length-1;j++){
     ctx.drawImage(atlas,sx[i],sy[j],sx[i+1]-sx[i],sy[j+1]-sy[j],dx[i],dy[j],dx[i+1]-dx[i],dy[j+1]-dy[j]);
    }
    lastKey=key;
   }
   set('v83c4-deck',true);
  }catch(e){lastKey='';set('v83c4-deck',false);}
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(sync);}}
 if(table&&hand){
  load('bloodfrost-deck-v83c4.webp',2172,499).then(im=>{atlas=im;layer=document.createElement('canvas');layer.className='bloodfrost-deck-v83c4';layer.setAttribute('aria-hidden','true');ctx=layer.getContext('2d');if(!ctx)return;table.appendChild(layer);schedule();}).catch(()=>{});
  if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(schedule);ro.observe(table);ro.observe(hand);}
 }
 if(machine){Promise.all([load('bloodfrost-gacha-bg-v83c4.webp',748,946),load('bloodfrost-gacha-mask-v83c4.svg',357,468)]).then(()=>{machineReady=true;schedule();}).catch(()=>{});}
 const observer=new MutationObserver(schedule);observer.observe(root,{attributes:true,attributeFilter:['class']});observer.observe(wrap,{attributes:true,attributeFilter:['class']});
 window.addEventListener('resize',schedule,{passive:true});schedule();
})();
