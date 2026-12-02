/* V7.83C.8 — Neon Glacial: clean original frames, frost-only backgrounds. C.7/C.5 comparisons retained. */
(()=>{
 'use strict';
 const root=document.documentElement,p=new URLSearchParams(location.search);
 if(['previous','c','c2','c4'].includes(p.get('warlordlower'))||p.get('warlordfx')==='classic')return;
 const wrap=document.querySelector('.wrap'),table=wrap?.querySelector('.command-dock>.table'),hand=table?.querySelector('.hand-col'),machine=wrap?.querySelector('.cabinet>.summon-machine'),lever=document.getElementById('summonLever');
 if(!wrap)return;
 const set=(name,value)=>{if(root.classList.contains(name)!==value)root.classList.toggle(name,value);};
 const active=()=>root.classList.contains('warlord-frozen-v83a');
 const load=(name,w,h)=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>im.naturalWidth===w&&im.naturalHeight===h?resolve(im):reject(Error(name+' dimensions'));im.onerror=()=>reject(Error(name));im.src='assets/ui/frozen/'+name+'?release=783c5';});
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const old=p.get('warlordlower')==='c5';
 const neon=!old&&p.get('warlordlower')!=='c7';
 if(neon)root.classList.add('v83c8-clean');
 const level=p.get('frostpower');const power=level===null||!Number.isFinite(Number(level))?(old?1.8:1.45):clamp(Number(level),.3,2.5);
 root.style.setProperty('--bloodfrost-power',String(power));
 let atlas,deck,dc,fx,fc,ready=false,queued=false,lastKey='',raf=0,lastFrame=-Infinity,lastState='',burstAt=-Infinity,burstType=0;
 const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const reduced=()=>!!(motion?.matches||root.classList.contains('reduce-motion')||document.body.classList.contains('reduce-motion'));
 function canvas(el,cls){const c=document.createElement('canvas');c.className=cls;c.setAttribute('aria-hidden','true');el.appendChild(c);return c;}
 function resizeCanvas(c,ctx,W,H,limit,cap){const dpr=Math.min(cap,window.devicePixelRatio||1,Math.sqrt(limit/(W*H)));const w=Math.max(1,Math.round(W*dpr)),h=Math.max(1,Math.round(H*dpr));if(c.width!==w||c.height!==h){c.width=w;c.height=h;}ctx.setTransform(w/W,0,0,h/H,0,0);return dpr;}
 function drawDeck(){
  if(neon){set('v83c5-deck',false);return;}
  if(!active()||!atlas||!dc||!root.classList.contains('v83c4-deck')||!table||!hand||!wrap.classList.contains('hud3')){set('v83c5-deck',false);lastKey='';return;}
  const tr=table.getBoundingClientRect(),hr=hand.getBoundingClientRect(),W=table.clientWidth,H=table.clientHeight;
  if(!W||!H||!tr.width||!tr.height||hr.height<tr.height*.5){set('v83c5-deck',false);lastKey='';return;}
  const k=W/tr.width,L=(hr.left-tr.left)*k,R=(hr.right-tr.left)*k,C=(L+R)/2;
  const s=Math.min(H/440,L/120,(W-R)/120,(R-L)/420);
  const sx=[0,55,365,455,1026,1148,1614,1714,2117,2172];
  const dx=[0,55*s,L-45*s,L+45*s,C-61*s,C+61*s,R-50*s,R+50*s,W-55*s,W];
  if(s<=0||dx.some((v,i)=>i>0&&v<=dx[i-1])){set('v83c5-deck',false);lastKey='';return;}
  const top=-25*s, bottom=H-57*s, topEnd=top+115*s;
  if(bottom<=topEnd){set('v83c5-deck',false);lastKey='';return;}
  const key=[W,H,L,R,window.devicePixelRatio].join(':');
  try{
   if(key!==lastKey){
    resizeCanvas(deck,dc,W,H,3500000,3);dc.clearRect(0,0,W,H);dc.imageSmoothingEnabled=true;dc.imageSmoothingQuality='high';
    function tile(i,sy,sh,y,h){
     const sw=sx[i+1]-sx[i],width=dx[i+1]-dx[i],natural=sw*s;
     // Use multiple cropped, native-ratio rail sections instead of stretching a single long piece.
     const n=Math.max(1,Math.ceil(width/(natural*1.12))),tileWidth=width/n;
     for(let j=0;j<n;j++){const take=Math.min(sw,tileWidth/s),src=sx[i]+(sw-take)/2;dc.drawImage(atlas,src,sy,take,sh,dx[i]+j*tileWidth,y,tileWidth,h);}
    }
    for(let i=0;i<9;i++){
     const sw=sx[i+1]-sx[i],w=dx[i+1]-dx[i],isRail=i%2===1;
     if(isRail){tile(i,0,115,top,115*s);tile(i,409,90,bottom,90*s);}
     else{
      dc.drawImage(atlas,sx[i],0,sw,115,dx[i],top,w,115*s);
      dc.drawImage(atlas,sx[i],115,sw,294,dx[i],topEnd,w,bottom-topEnd);
      dc.drawImage(atlas,sx[i],409,sw,90,dx[i],bottom,w,90*s);
     }
    }
    lastKey=key;
   }
   set('v83c5-deck',true);
  }catch(e){set('v83c5-deck',false);lastKey='';}
 }
 const rand=i=>{const n=Math.sin(i*127.1+311.7)*43758.5453;return n-Math.floor(n);};
 function halo(x,y,r,a){const g=fc.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(86,224,255,${a})`);g.addColorStop(.42,`rgba(17,155,255,${a*.5})`);g.addColorStop(1,'rgba(0,100,240,0)');fc.fillStyle=g;fc.fillRect(x-r,y-r,r*2,r*2);}
 function blocked(){return document.hidden||!active()||!ready||!root.classList.contains('v83c4-machine')||wrap.inert||['front','ov','ov2'].some(id=>{const e=document.getElementById(id);return e&&!e.hidden;})||!machine?.getClientRects().length;}
 function legacyFrame(now){
  raf=0;if(blocked())return;
  const still=reduced();if(!still&&now-lastFrame<32){wake();return;}lastFrame=now;
  const W=machine.clientWidth,H=machine.clientHeight;if(!W||!H)return;
  resizeCanvas(fx,fc,W,H,700000,1.5);fc.clearRect(0,0,W,H);
  const state=lever?.dataset.leverState==='win'?'win':lever?.classList.contains('is-pulling')?'spin':'idle';
  if(state!==lastState){if(state==='win'||state==='spin'){burstAt=now;burstType=state==='win'?2:1;}lastState=state;}
  const t=still?1.2:now/1000,burst=still?0:Math.max(0,1-(now-burstAt)/(burstType===2?1800:1000)),spin=state==='spin'?1:0;
  const strength=clamp(power*(.72+.22*spin+.42*burst),.3,2.5),u=Math.min(W,H);
  fc.globalCompositeOperation='screen';
  for(let i=0;i<8;i++){
   const x=(i%2? .92:.08)*W+Math.sin(t*.55+i*2)*W*.06,y=((i*.143+.1)%1)*H;
   halo(x,y,u*(.21+rand(i+5)*.26),clamp((.13+.10*Math.sin(t*1.25+i))*strength,0,.46));
  }
  halo(W*.5,H*.12,u*.48,clamp((.20+.10*Math.sin(t*1.4)+burst*.16)*strength,0,.65));
  // Multiple paths and irregular facets: fine dust, medium flakes and occasional big shards.
  const count=still?36:Math.round(80+40*strength);
  for(let i=0;i<count;i++){
   const s=rand(i+80),side=i%2?1:0,life=2.4+rand(i+100)*5.8,age=still?rand(i+800):((t*(1+spin*.65)/life+rand(i+900))%1+1)%1;
   const x=side?W*(.83+.17*s):W*.17*s,y=H*(1-age)+Math.sin(t*.8+i)*u*.035;
   const size=(.7+Math.pow(rand(i+120),2)*5.3)*u/260*(1+burst*.5),a=Math.sin(age*Math.PI)*clamp(.35*strength,.18,.9);
   fc.save();fc.translate(x,y);fc.rotate(i*1.71+t*.12);fc.fillStyle=`rgba(${i%11===0?'213,51,70':'166,240,255'},${a})`;fc.beginPath();fc.moveTo(0,-size*1.5);fc.lineTo(size*.6,-size*.1);fc.lineTo(size*.3,size);fc.lineTo(-size*.75,size*.35);fc.closePath();fc.fill();fc.restore();
  }
  if(burst>0){for(let i=0;i<4;i++){const q=1-burst+i*.13;fc.beginPath();fc.ellipse(W*.5,H*.30,u*(.12+.65*q),u*(.16+.9*q),0,0,Math.PI*2);fc.strokeStyle=`rgba(${burstType===2&&i%2?'238,63,89':'120,232,255'},${Math.min(.8,burst*.42*strength)})`;fc.lineWidth=1.4+burst*2;fc.stroke();}}
  fc.globalCompositeOperation='source-over';if(!still)wake();
 }
 // C.7 — growth fronts follow branch distance; faceted ice bodies rather than icon-like strokes.
 const seeds=[[.025,.09,.31],[.23,.035,.26],[.76,.045,.30],[.98,.16,.37],[.02,.29,.29],[.98,.36,.31],[.035,.49,.33],[.97,.58,.29],[.02,.72,.33],[.98,.79,.32],[.17,.97,.30],[.83,.96,.32],[.03,.91,.20],[.98,.94,.23],[.48,.015,.20]];
 const TAU=Math.PI/3;
 let frostLayer,frostCtx,frostReady=false,frostKey='',colonies=[],frostClock=0,frostLast=0,dockLayer,dockCtx,dockKey='',dockColonies=[];
 function crystal(x,y,r,seed,type){
  const segments=[],angle=rand(seed+5)*Math.PI*2;
  function add(ax,ay,a,len,width,start,level,depth=1){
   const bx=ax+Math.cos(a)*len,by=ay+Math.sin(a)*len,end=start+len/r*.46;
   segments.push({ax,ay,bx,by,width,start,end,level,depth,a});return {ax,ay,bx,by,start,end,a,len};
  }
  function off(parent,at,dir,len,width,level,delay=0){return add(parent.ax+(parent.bx-parent.ax)*at,parent.ay+(parent.by-parent.ay)*at,dir,len,width,parent.start+(parent.end-parent.start)*at+delay,level);}
  // Sixfold stars, split stars, asymmetric fern/fan frost, and elongated spear clusters.
  const count=type===2?3:type===3?4:6;
  for(let i=0;i<count;i++){
   const a=angle+i*TAU+(type===2?(i-1)*.10:0),k=seed+113*i;
   const length=r*(.58+.41*rand(k+1))*(type===3&&i%2?.67:1);
   const w=r*(type===1?.044:.028),base=.025+i*.006;
   // A growing crystalline axis has several connected facets and subtle changes in direction.
   const spine=[];let px=x,py=y,clock=base;
   for(let z=0;z<4;z++){const bend=(rand(k+z*19+180)-.5)*(type===2?.25:.10),part=add(px,py,a+bend,length/4,w*(1-z*.13),clock,0);spine.push(part);px=part.bx;py=part.by;clock=part.end;}
   const stem={ax:x,ay:y,bx:px,by:py,start:base,end:clock};
   function rootAt(at){const q=Math.min(3.999,at*4),part=spine[Math.floor(q)],f=q%1;return {part,f};}
   function stemOff(at,ang,len,width,level,delay){const {part,f}=rootAt(at);return off(part,f,ang,len,width,level,delay);}
   // Fine discontinuous striations across the crystal faces.
   for(let j=0;j<9;j++){const at=.12+j*.083,dir=a+(j%2?1:-1)*TAU;stemOff(at,dir,w*(.45+rand(k+j+250)*.45),w*.16,3,.012);}
   const n=type===1?3:type===2?6:4+Math.floor(rand(k+2)*2);
   for(let j=0;j<n;j++){
    const at=.19+j*.64/Math.max(1,n-1)+(.045*(rand(k+j*9)-.5));
    for(const sign of [-1,1]){
     if(type===2&&sign===-1&&j%3===0)continue;
     const l=length*(.18+.20*rand(k+j*17+sign+90))*(1-at*.67),ba=a+sign*TAU;
     const side=stemOff(at,ba,l,r*(type===1?.026:.015),1,.012);
     const needles=type===1?1:type===2?3:2;
     for(let z=0;z<needles;z++){
      const q=.32+.45*(z+1)/(needles+1),na=ba-sign*TAU;
      const small=off(side,q,na,l*(.24+.17*rand(k+z+j*11+65)),r*.0075,2,.009);
      if(type===2&&z===1)off(small,.56,na+sign*TAU,l*.09,r*.004,3,.008);
     }
     if(type===0&&j%2===0)off(side,.7,ba+sign*TAU,l*.22,r*.009,2,.012);
    }
   }
   // Small prismatic plates along some arms; not every branch has the same tip.
   if(type===1||type===3){const q=.82;for(let h=0;h<6;h++){const aa=a+h*TAU;stemOff(q,aa,r*(.035+.035*rand(k+h+9)),r*.012,2,.018);}}
  }
  const duration=37+rand(seed+303)*25,hold=12+rand(seed+404)*10,melt=15+rand(seed+505)*11;
  const period=duration+hold+melt;
  return {segments,duration,hold,melt,period,phase:period*(.21+.57*rand(seed+607)),seed};
 }
 function build(W,H,kind){
  if(kind==='gacha'){
   const origins=neon?seeds.concat([[.36,.22,.25],[.66,.41,.29],[.35,.66,.26],[.62,.83,.24],[.50,.50,.28]]):seeds;
   return origins.map(([x,y,r],i)=>crystal(x*W,y*H,r*W*(neon?1.58:1),1000+i*137,i%4));
  }
  // On the wide HUD use height-based geometry and scattered edge origins, not stretched crystals.
  const n=Math.max(6,Math.min(22,Math.ceil(W/(H*(neon?.38:.43)))));const out=[];
  for(let i=0;i<n;i++){const k=4000+i*173,x=(i+.23+.54*rand(k+3))/n*W,y=(neon?(i%3===0?.18:i%3===1?.82:.48):(i%2?.91:.08))*H,r=H*(neon?(.48+.36*rand(k+7)):(.20+.26*rand(k+7)));out.push(crystal(x,y,r,k,i%4));}
  return out;
 }
 function drawCrystals(c,W,H,items,t,still,strength,kind){
  c.clearRect(0,0,W,H);c.globalCompositeOperation='source-over';c.lineJoin='round';
  const isDock=kind==='dock';
  if(neon){
   // Large, slow, non-flashing cold light pools. No shadows per particle.
   const count=isDock?7:5,unit=isDock?H:W;
   for(let i=0;i<count;i++){
    const k=9000+i*199,x=isDock?(i+.5)*W/count:(i%2?.81:.19)*W,y=isDock?(i%2?.72:.28)*H:(i+.5)*H/count;
    const pulse=still?.78:.78+.22*Math.sin(t*(.42+rand(k)*.18)+i*2.1),r=unit*(isDock?1.0:.72);
    const g=c.createRadialGradient(x,y,0,x,y,r),a=clamp((isDock?.15:.22)*strength*pulse,0,.46);
    g.addColorStop(0,'rgba(0,187,255,'+a+')');g.addColorStop(.38,'rgba(0,105,240,'+(a*.55)+')');g.addColorStop(1,'rgba(0,55,180,0)');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
   }
  }
  for(const col of items){
   const age=(t+col.phase)%col.period;
   const g=still?.78:Math.min(1,age/col.duration),fade=still?1:Math.min(1,age/3,Math.max(0,(col.period-age)/col.melt));
   const alpha=clamp(fade*strength*(neon?(isDock?.91:1.13):(isDock?.61:.94)),0,1);if(alpha<.015)continue;
   // Smooth but nonuniform propagation: parent branches reach junctions before daughters emerge.
   const growth=g*g*(3-2*g)*.91;
   const body=new Path2D(),facet=new Path2D(),edge=new Path2D(),glint=new Path2D(),tips=neon?new Path2D():null;
   for(const l of col.segments){
    const f=clamp((growth-l.start)/(l.end-l.start),0,1);if(f<=0)continue;
    const dx=l.bx-l.ax,dy=l.by-l.ay,len=Math.hypot(dx,dy);if(len<.01)continue;
    const bx=l.ax+dx*f,by=l.ay+dy*f,w=Math.max(.18,l.width*.5*Math.min(1,.35+f));
    const nx=-dy/len*w,ny=dx/len*w,mx=l.ax+(bx-l.ax)*.76,my=l.ay+(by-l.ay)*.76;
    body.moveTo(l.ax+nx*.72,l.ay+ny*.72);body.lineTo(mx+nx,my+ny);body.lineTo(bx,by);body.lineTo(mx-nx,my-ny);body.lineTo(l.ax-nx*.72,l.ay-ny*.72);body.closePath();
    facet.moveTo(l.ax,l.ay);facet.lineTo(mx+nx,my+ny);facet.lineTo(bx,by);facet.closePath();
    edge.moveTo(l.ax-nx*.72,l.ay-ny*.72);edge.lineTo(mx-nx,my-ny);edge.lineTo(bx,by);
    if(l.level<2){glint.moveTo(l.ax,l.ay);glint.lineTo(bx,by);if(tips&&f<.98&&f>.08){const rr=Math.max(.65,Math.min(2.1,l.width*.23));tips.moveTo(bx+rr,by);tips.arc(bx,by,rr,0,Math.PI*2);}}
   }
   if(neon){
    // Layered cyan/blue emissive bloom, separate from sharp crystal edges.
    const pulse=still?1:.84+.16*Math.sin(t*.64+col.seed),g=alpha*pulse,unit=Math.max(.75,(isDock?H:W)/270);
    c.globalCompositeOperation='screen';c.lineCap='round';
    c.lineWidth=10*unit;c.strokeStyle='rgba(0,91,240,'+(g*.095)+')';c.stroke(glint);
    c.lineWidth=5.1*unit;c.strokeStyle='rgba(0,170,255,'+(g*.22)+')';c.stroke(glint);
    c.lineWidth=2.3*unit;c.strokeStyle='rgba(70,224,255,'+(g*.44)+')';c.stroke(glint);
    c.globalCompositeOperation='source-over';
   }
   c.fillStyle=`rgba(35,92,145,${alpha*.67})`;c.fill(body);
   c.fillStyle=`rgba(139,211,242,${alpha*(neon?.79:.58)})`;c.fill(facet);
   c.lineWidth=neon?.60:.43;c.strokeStyle=`rgba(218,250,255,${alpha*(neon?.98:.88)})`;c.stroke(edge);
   c.lineWidth=neon?.65:.32;c.strokeStyle=`rgba(239,253,255,${alpha*(neon?.94:.76)})`;c.stroke(glint);
   if(tips){c.fillStyle='rgba(210,253,255,'+(alpha*.93)+')';c.fill(tips);}
  }
 }
 function frostFrame(now){
  raf=0;if(blocked())return;
  const still=reduced();if(!still&&now-lastFrame<48){wake();return;}lastFrame=now;
  const cabinet=machine.parentElement,W=cabinet.clientWidth,y=Number.parseFloat(cabinet.style.getPropertyValue('--bf-stage-y'))||0,H=Math.min(cabinet.clientHeight-y,Number.parseFloat(cabinet.style.getPropertyValue('--bf-stage-h'))||machine.clientHeight);
  if(W<2||H<2){if(!still)wake();return;}
  frostLayer.style.top=y+'px';frostLayer.style.height=H+'px';resizeCanvas(frostLayer,frostCtx,W,H,1000000,3);
  const key=W+'x'+H;if(key!==frostKey){frostKey=key;colonies=build(W,H,'gacha');}
  const dt=frostLast?Math.min(.12,Math.max(0,(now-frostLast)/1000)):0;frostLast=now;
  if(!still)frostClock+=dt;const t=still?16:frostClock,strength=clamp(power/1.45,.22,1.72);
  drawCrystals(frostCtx,W,H,colonies,t,still,strength,'gacha');
  if(dockCtx&&((neon&&wrap.classList.contains('hud3')&&root.classList.contains('command-deck-ornate'))||(!neon&&root.classList.contains('v83c5-deck')))){
   const DW=table.clientWidth,DH=table.clientHeight;if(DW>2&&DH>2){resizeCanvas(dockLayer,dockCtx,DW,DH,1500000,2.5);const k=DW+'x'+DH;if(k!==dockKey){dockKey=k;dockColonies=build(DW,DH,'dock');}drawCrystals(dockCtx,DW,DH,dockColonies,t,still,strength,'dock');set('v83c7-dock-frost',true);}
  }else set('v83c7-dock-frost',false);
  if(!still)wake();
 }
 function frame(now){if(frostReady){try{frostFrame(now);return;}catch(e){frostReady=false;set('v83c7-frost',false);set('v83c7-dock-frost',false);}}if(!neon)legacyFrame(now);}
 function wake(){if(!raf&&!document.hidden&&!blocked())raf=requestAnimationFrame(frame);}
 function sync(){queued=false;const on=!!(active()&&ready&&root.classList.contains('v83c4-machine'));set('v83c5-machine',on);set('v83c7-frost',on&&frostReady);if(!on||!frostReady)set('v83c7-dock-frost',false);drawDeck();if(on){const cabinet=machine.parentElement,cr=cabinet.getBoundingClientRect(),mr=machine.getBoundingClientRect(),k=cr.height?cabinet.clientHeight/cr.height:1;const pad=machine.clientWidth*.065;cabinet.style.setProperty('--bf-stage-y',Math.max(0,(mr.top-cr.top)*k-pad)+'px');cabinet.style.setProperty('--bf-stage-h',(machine.clientHeight+pad*2)+'px');lastFrame=-Infinity;wake();}else if(raf){cancelAnimationFrame(raf);raf=0;}}
 function schedule(){if(!queued){queued=true;requestAnimationFrame(sync);}}
 if(!neon&&table&&hand)load('bloodfrost-deck-v83c4.webp',2172,499).then(im=>{atlas=im;deck=canvas(table,'bloodfrost-deck-v83c5');dc=deck.getContext('2d');schedule();}).catch(()=>{});
 if(machine)(neon?Promise.resolve():load('bloodfrost-overdrive-v83c5.webp',748,946)).then(()=>{fx=canvas(machine,'bloodfrost-fx-v83c5');fc=fx.getContext('2d');ready=!!fc;if(ready&&!old&&typeof Path2D==='function'){try{frostLayer=canvas(machine.parentElement,'bloodfrost-dendrites-v83c7');frostCtx=frostLayer.getContext('2d',{alpha:true});frostReady=!!frostCtx;if(frostReady&&table&&p.get('frosthud')!=='off'){dockLayer=canvas(table,'bloodfrost-dock-v83c7');dockCtx=dockLayer.getContext('2d',{alpha:true});}}catch(e){frostReady=false;}}schedule();}).catch(()=>{});
 const ro=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;for(const el of [table,hand,machine])if(el)ro?.observe(el);
 const mo=new MutationObserver(schedule);mo.observe(root,{attributes:true,attributeFilter:['class']});mo.observe(wrap,{attributes:true,attributeFilter:['class','inert']});if(lever)mo.observe(lever,{attributes:true,attributeFilter:['class','data-lever-state']});for(const id of ['front','ov','ov2']){const el=document.getElementById(id);if(el)mo.observe(el,{attributes:true,attributeFilter:['hidden','inert','class']});}
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0;}else schedule();});motion?.addEventListener?.('change',schedule);window.addEventListener('resize',schedule,{passive:true});document.addEventListener('click',schedule,true);schedule();
})();
