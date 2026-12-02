/* V7.83C.9 — Frost Current. Ambient line work only, no solid ice art. */
(()=>{
 'use strict';
 const root=document.documentElement,p=new URLSearchParams(location.search);
 // Keep comparison isolated; load old art only when explicitly requested.
 if(['previous','c','c2','c4','c5','c7','c8'].includes(p.get('warlordlower'))){
  const load=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.body.appendChild(s);});
  load('engine/warlord-bloodfrost-v83c4.js?release=783c4').then(()=>load('engine/warlord-neon-v83c8.js?release=783c8')).catch(()=>{});return;
 }
 if(p.get('warlordfx')==='classic')return;
 root.classList.add('v83c9-clean');
 const wrap=document.querySelector('.wrap'),cabinet=wrap?.querySelector(':scope>.cabinet'),machine=cabinet?.querySelector(':scope>.summon-machine'),table=wrap?.querySelector('.command-dock>.table');
 if(!wrap)return;
 // Never mask the original machine if the mask fails to load.
 if(machine){const im=new Image();im.onload=()=>{if(im.naturalWidth===357&&im.naturalHeight===468)root.classList.add('v83c9-mask-ready');};im.src='assets/ui/frozen/bloodfrost-gacha-mask-v83c4.svg?release=783c4';}
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), TAU=Math.PI*2, rad=Math.PI/3;
 const value=p.get('frostpower'),power=value!==null&&value.trim()!==''&&Number.isFinite(+value)?clamp(+value,.3,2.5):1.45;
 root.style.setProperty('--frost-current-power',String(power));
 const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const reduced=()=>!!(motion?.matches||root.classList.contains('reduce-motion')||document.body.classList.contains('reduce-motion'));
 const active=()=>root.classList.contains('warlord-frozen-v83a');
 const blocked=()=>document.hidden||!active()||wrap.inert||['front','ov','ov2'].some(id=>{const e=document.getElementById(id);return e&&!e.hidden;})||!!window.infernalCardInspector?.isOpen();
 const rand=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
 const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
 const layers=[];
 function mount(el,kind){if(!el)return;const canvas=document.createElement('canvas');canvas.className='frost-current-v83c9 frost-current-'+kind;canvas.setAttribute('aria-hidden','true');canvas.hidden=true;const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;el.appendChild(canvas);layers.push({el,kind,canvas,ctx,key:'',colonies:[]});}
 mount(cabinet,'gacha');if(p.get('frosthud')!=='off')mount(table,'dock');
 function makeColony(x,y,r,k,kind){
  const lines=[], angle=rand(k+1)*TAU, shape=k%5,arms=shape===0?6:shape===1?3:shape===2?5:shape===3?2:4;
  function add(ax,ay,a,len,start,level){const bx=ax+Math.cos(a)*len,by=ay+Math.sin(a)*len,end=start+len/r*.43;const s={ax,ay,bx,by,start,end,level};lines.push(s);return s;}
  function child(s,q,a,len,level,delay=.012){return add(s.ax+(s.bx-s.ax)*q,s.ay+(s.by-s.ay)*q,a,len,s.start+(s.end-s.start)*q+delay,level);}
  for(let i=0;i<arms;i++){
   const seed=k+97*i,a=angle+i*rad+(rand(seed+2)-.5)*.14,len=r*(.55+.45*rand(seed+3)),start=.015+i*.008;
   // Connected sections create crystalline, slightly irregular growth rather than a lightning zigzag.
   const a1=add(x,y,a,len*.47,start,0),a2=add(a1.bx,a1.by,a+(rand(seed+4)-.5)*.12,len*.53,a1.end,0);
   const n=3+Math.floor(rand(seed+5)*4);
   for(let j=0;j<n;j++){
    const q=.17+(j+.25)*.68/n,stem=q<.47?a1:a2,f=q<.47?q/.47:(q-.47)/.53;
    for(const sign of [-1,1]){
     if(shape===1&&sign<0&&j%2===0)continue;
     const ba=a+sign*rad,bl=len*(.13+.21*rand(seed+11+j*13+sign))*(1-q*.57),b=child(stem,f,ba,bl,1);
     const count=shape===2?3:2;
     for(let z=0;z<count;z++){
      const u=.28+(z+1)*.52/(count+1),c=child(b,u,ba-sign*rad,bl*(.22+.18*rand(seed+z+j*7+43)),2);
      if(shape===2||shape===4)child(c,.62,ba,bl*.12,3);
     }
     if(shape===0&&j===1)child(b,.62,ba+sign*rad,bl*.3,2);
    }
   }
  }
  const grow=28+rand(k+80)*24,hold=9+rand(k+81)*14,fade=15+rand(k+82)*13,period=grow+hold+fade;
  return {lines,grow,hold,fade,period,phase:period*(.12+.74*rand(k+83)),seed:k};
 }
 function rebuild(layer,W,H){
  const isDock=layer.kind==='dock',n=isDock?Math.min(26,Math.max(9,Math.ceil(W/(H*.47)))):20,items=[];
  for(let i=0;i<n;i++){
   const k=(isDock?4100:1000)+i*139;
   const x=isDock?(i+.2+.6*rand(k+2))/n*W:(i%4===0?.08:i%4===1?.91:.12+.76*rand(k+2))*W;
   const y=isDock?(i%3===0?.13:i%3===1?.86:.28+.42*rand(k+3))*H:(i+.25+.5*rand(k+3))/n*H;
   const r=(isDock?H:W)*(.31+.42*rand(k+4));items.push(makeColony(x,y,r,k,layer.kind));
  }
  layer.colonies=items;
 }
 function size(layer){const {el,canvas,ctx}=layer,W=el.clientWidth,H=el.clientHeight;if(W<2||H<2)return null;
  const cap=layer.kind==='dock'?1600000:1000000,dpr=Math.min(2.5,Math.max(1,window.devicePixelRatio||1),Math.sqrt(cap/(W*H))),cw=Math.max(1,Math.round(W*dpr)),ch=Math.max(1,Math.round(H*dpr));
  const key=[W,H,cw,ch].join(':');if(key!==layer.key){canvas.width=cw;canvas.height=ch;layer.key=key;rebuild(layer,W,H);}ctx.setTransform(cw/W,0,0,ch/H,0,0);return [W,H];}
 function paint(layer,t,still){
  const sz=size(layer);if(!sz)return;const [W,H]=sz,{ctx:c,kind,colonies}=layer,isDock=kind==='dock',u=clamp((isDock?H:W)/260,.65,1.45),strength=power/1.45;
  c.clearRect(0,0,W,H);c.lineJoin='round';c.lineCap='round';c.globalCompositeOperation='source-over';
  // Slow moving cold light pools, no high-frequency flashes.
  const pools=isDock?6:5;
  for(let i=0;i<pools;i++){
   const x=isDock?(i+.5)/pools*W:(i%2?.8:.2)*W,y=isDock?H*(.3+.35*(i%2)):(i+.5)/pools*H,r=(isDock?H:W)*.83,pulse=still?.72:.6+.4*Math.sin(t*.36+i*1.7),a=clamp(.19*strength*pulse,0,.38);
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(0,177,255,${a})`);g.addColorStop(.45,`rgba(12,100,255,${a*.43})`);g.addColorStop(1,'rgba(0,70,180,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  for(const col of colonies){
   const age=(t+col.phase)%col.period,growth=still?.78:smooth(age/col.grow),fade=still?1:smooth(age/3)*smooth((col.period-age)/col.fade);
   const wave=still?.8:.42+.58*(.5+.5*Math.sin(t*.82+col.seed*.23));
   const a=clamp(fade*strength*(isDock?.78:.94),0,1);if(a<.012)continue;
   const main=new Path2D(),fine=new Path2D(),travel=new Path2D();
   const front=still?.6:((t*.073+rand(col.seed+90))%1);
   for(const l of col.lines){const f=clamp((growth-l.start)/(l.end-l.start),0,1);if(f<=0)continue;
    const dx=l.bx-l.ax,dy=l.by-l.ay,q=l.level<2?main:fine;q.moveTo(l.ax,l.ay);q.lineTo(l.ax+dx*f,l.ay+dy*f);
    // A luminous pulse travels along connected branches; do not draw solid facets or shards.
    const lo=clamp((front-.13-l.start)/(l.end-l.start),0,f),hi=clamp((front+.13-l.start)/(l.end-l.start),0,f);
    if(hi>lo&&l.level<3){travel.moveTo(l.ax+dx*lo,l.ay+dy*lo);travel.lineTo(l.ax+dx*hi,l.ay+dy*hi);}
   }
   c.globalCompositeOperation='screen';
   c.lineWidth=8*u;c.strokeStyle=`rgba(0,103,255,${a*wave*.12})`;c.stroke(main);
   c.lineWidth=3.6*u;c.strokeStyle=`rgba(0,192,255,${a*wave*.34})`;c.stroke(main);
   c.lineWidth=1.05*u;c.strokeStyle=`rgba(130,230,255,${a*(.45+.45*wave)})`;c.stroke(main);
   c.lineWidth=Math.max(.38,.56*u);c.strokeStyle=`rgba(200,247,255,${a*(.32+.40*wave)})`;c.stroke(fine);
   c.lineWidth=4.2*u;c.strokeStyle=`rgba(30,191,255,${a*.29})`;c.stroke(travel);
   c.lineWidth=1.18*u;c.strokeStyle=`rgba(234,254,255,${a*.88})`;c.stroke(travel);
   c.globalCompositeOperation='source-over';
  }
 }
 let raf=0,last=0,clock=0;
 const setVisible=on=>{for(const l of layers)l.canvas.hidden=!on;};
 function wake(){if(!raf&&layers.length&&!blocked())raf=requestAnimationFrame(frame);}
 function frame(now){raf=0;if(blocked()){setVisible(false);last=0;return;}const still=reduced();if(!still&&last&&now-last<48){wake();return;}
  if(!still&&last)clock+=Math.min(.14,(now-last)/1000);last=now;setVisible(true);
  for(const l of layers){try{paint(l,still?18:clock,still);}catch(e){l.canvas.hidden=true;}}
  if(!still)wake();
 }
 function sync(){if(blocked()){if(raf)cancelAnimationFrame(raf);raf=0;last=0;setVisible(false);}else wake();}
 if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(sync);for(const l of layers)ro.observe(l.el);}
 const mo=new MutationObserver(sync);mo.observe(root,{attributes:true,attributeFilter:['class']});mo.observe(wrap,{attributes:true,attributeFilter:['class','inert']});mo.observe(document.body,{attributes:true,attributeFilter:['class']});
 for(const id of ['front','ov','ov2']){const e=document.getElementById(id);if(e)mo.observe(e,{attributes:true,attributeFilter:['hidden','inert','class']});}
 window.addEventListener('resize',sync,{passive:true});document.addEventListener('visibilitychange',sync);motion?.addEventListener?.('change',sync);document.addEventListener('click',sync,true);document.addEventListener('close',sync,true);sync();
})();
