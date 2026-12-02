/* V7.83C.6 — Dendritic frost. Visual-only; C.5/C.4 comparison retained. */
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
 const level=p.get('frostpower');const power=level===null||!Number.isFinite(Number(level))?(old?1.8:1.45):clamp(Number(level),.3,2.5);
 root.style.setProperty('--bloodfrost-power',String(power));
 let atlas,deck,dc,fx,fc,ready=false,queued=false,lastKey='',raf=0,lastFrame=-Infinity,lastState='',burstAt=-Infinity,burstType=0;
 const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const reduced=()=>!!(motion?.matches||root.classList.contains('reduce-motion')||document.body.classList.contains('reduce-motion'));
 function canvas(el,cls){const c=document.createElement('canvas');c.className=cls;c.setAttribute('aria-hidden','true');el.appendChild(c);return c;}
 function resizeCanvas(c,ctx,W,H,limit,cap){const dpr=Math.min(cap,window.devicePixelRatio||1,Math.sqrt(limit/(W*H)));const w=Math.max(1,Math.round(W*dpr)),h=Math.max(1,Math.round(H*dpr));if(c.width!==w||c.height!==h){c.width=w;c.height=h;}ctx.setTransform(w/W,0,0,h/H,0,0);return dpr;}
 function drawDeck(){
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
 // C.6 — faceted dendritic frost. Geometry is seeded once per size, not randomized each frame.
 // Each crystal grows from nucleus to six arms, then branches and secondary needles.
 const seeds=[
  [0.03,.10,.31,0.18,0],[.25,.045,.26,0.52,1],[.76,.055,.31,0.08,2],[.99,.16,.37,0.32,0],
  [.015,.29,.30,.75,2],[.98,.36,.34,.37,1],[.04,.49,.34,.16,0],[.97,.58,.31,.62,2],
  [.015,.72,.36,.40,1],[.98,.79,.34,.14,0],[.19,.97,.32,.27,2],[.82,.96,.32,.54,1],
  [.02,.91,.20,.66,0],[.98,.93,.19,.20,1],[.46,.012,.18,.32,2]
 ];
 let frostLayer,frostCtx,frostReady=false,frostKey='',colonies=[],frostClock=0,frostLast=0;
 function crystal(x,y,r,angle,seed,type){
  const lines=[];const tau=Math.PI/3;
  function add(ax,ay,bx,by,start,end,level){if(end>start)lines.push({ax,ay,bx,by,start,end,level});}
  function branch(ax,ay,ang,len,start,duration,level){const bx=ax+Math.cos(ang)*len,by=ay+Math.sin(ang)*len;add(ax,ay,bx,by,start,start+duration,level);return [bx,by];}
  // Common architecture for each six-sided crystal; slight asymmetric variation in adjacent growth.
  const rings=type===1?[.29,.49,.70,.88]:type===2?[.28,.57,.78]:[.24,.43,.62,.81];
  for(let arm=0;arm<6;arm++){
   const a=angle+arm*tau,reach=r*(.88+.14*rand(seed+arm*3)),ca=Math.cos(a),sa=Math.sin(a);
   const end=branch(x,y,a,reach,.02,.65,0);
   for(let j=0;j<rings.length;j++){
    const at=rings[j],ax=x+ca*reach*at,ay=y+sa*reach*at;
    const bl=reach*(type===2?.36:.30)*(1-at*.66)*(.88+.24*rand(seed+34+j*5));
    const begin=.02+.65*at;
    for(const sign of [-1,1]){
     const ba=a+sign*tau,tip=branch(ax,ay,ba,bl,begin,.19,1);
     // Delicate parallel side needles, rooted on the secondary arm, not detached lines.
     for(const q of (type===1?[.42,.73]:[.57])){
      const px=ax+(tip[0]-ax)*q,py=ay+(tip[1]-ay)*q;
      branch(px,py,ba-sign*tau,bl*(type===2?.38:.30)*(1-q*.25),begin+.19*q,.12,2);
     }
     if(type===0&&j===1){const q=.68,px=ax+(tip[0]-ax)*q,py=ay+(tip[1]-ay)*q;branch(px,py,ba+sign*tau,bl*.23,begin+.19*q,.1,2);}
    }
   }
   // Faceted spearhead and occasional small hexagonal plate at the tip.
   const tipStart=.67;const back=reach*.83;
   for(const sign of [-1,1]){const qx=x+ca*back+Math.cos(a+sign*Math.PI/2)*reach*.045,qy=y+sa*back+Math.sin(a+sign*Math.PI/2)*reach*.045;add(end[0],end[1],qx,qy,tipStart,.83,2);add(qx,qy,x+ca*reach*.69,y+sa*reach*.69,.72,.94,2);}
  }
  for(let i=0;i<6;i++){const a=angle+i*tau,b=a+tau;add(x+Math.cos(a)*r*.065,y+Math.sin(a)*r*.065,x+Math.cos(b)*r*.065,y+Math.sin(b)*r*.065,0,.13,1);}
  return {lines,period:10+rand(seed+405)*7,phase:rand(seed+406)*16,seed};
 }
 function rebuildFrost(W,H){
  const key=W+'x'+H;if(key===frostKey)return;frostKey=key;
  colonies=seeds.map(([x,y,r,a,type],i)=>crystal(x*W,y*H,r*W,a,i*112+1000,type));
 }
 function frostFrame(now){
  raf=0;if(blocked())return;
  const still=reduced();if(!still&&now-lastFrame<32){wake();return;}lastFrame=now;
  const cabinet=machine.parentElement,W=cabinet.clientWidth;
  const y=Number.parseFloat(cabinet.style.getPropertyValue('--bf-stage-y'))||0;
  const H=Math.min(cabinet.clientHeight-y,Number.parseFloat(cabinet.style.getPropertyValue('--bf-stage-h'))||machine.clientHeight);
  if(W<2||H<2){if(!still)wake();return;}
  frostLayer.style.top=y+'px';frostLayer.style.height=H+'px';
  resizeCanvas(frostLayer,frostCtx,W,H,800000,2.5);rebuildFrost(W,H);
  const c=frostCtx,dt=frostLast?Math.min(.08,Math.max(0,(now-frostLast)/1000)):0;frostLast=now;
  const state=lever?.dataset.leverState==='win'?'win':lever?.classList.contains('is-pulling')?'spin':'idle';
  if(state!==lastState){if(state==='win'||state==='spin'){burstAt=now;burstType=state==='win'?2:1;}lastState=state;}
  const burst=still?0:Math.max(0,1-(now-burstAt)/1500),speed=state==='spin'?1.65:1;
  if(!still)frostClock+=dt*speed;
  const t=still?6.7:frostClock,unit=W/280,strength=clamp(power/1.45,.22,1.72);
  c.clearRect(0,0,W,H);c.lineCap='round';c.lineJoin='round';c.globalCompositeOperation='screen';
  // Cool ambient light, intentionally restrained so the microscopic edges remain crisp.
  for(let i=0;i<5;i++){
   const x=(i%2?.95:.05)*W,y=(i+.5)/5*H,r=W*.38,g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,`rgba(22,160,240,${clamp((.12+.035*Math.sin(t*.8+i)+burst*.07)*strength,0,.32)})`);g.addColorStop(1,'rgba(0,95,200,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  for(const colony of colonies){
   const phase=(t+colony.phase)%colony.period,age=phase/colony.period;
   // Grow over about half the cycle, remain on the glass, then melt gradually.
   const growth=still?.88:Math.min(1,age/.47),fade=still?1:Math.min(1,age/.065,(1-age)/.23),alpha=clamp(fade*strength,0,1);
   const paths=[new Path2D(),new Path2D(),new Path2D()];
   for(const l of colony.lines){const f=clamp((growth-l.start)/(l.end-l.start),0,1);if(f<=0)continue;const q=paths[l.level];q.moveTo(l.ax,l.ay);q.lineTo(l.ax+(l.bx-l.ax)*f,l.ay+(l.by-l.ay)*f);}
   for(let n=0;n<3;n++){
    const w=Math.max(.55,unit*[2.05,1.35,.73][n]);
    // Three optical layers: blue scattering, clear body, then a sharp ice-white facet.
    c.lineWidth=w*3.1;c.strokeStyle=`rgba(21,130,214,${alpha*.13})`;c.stroke(paths[n]);
    c.lineWidth=w*1.42;c.strokeStyle=`rgba(71,192,242,${alpha*.48})`;c.stroke(paths[n]);
    c.lineWidth=Math.max(.38,w*.48);c.strokeStyle=`rgba(216,249,255,${alpha*(n===2?.72:.89)})`;c.stroke(paths[n]);
   }
  }
  // Tiny drifting ice dust, with no broad flashes or obscuring overlays.
  const count=still?18:Math.round(36*strength);
  for(let i=0;i<count;i++){const life=4+rand(i+121)*7,a=still?rand(i+541):(t/life+rand(i+800))%1,x=rand(i+222)*W+Math.sin(t*.4+i)*W*.014,y=H*(1-a),z=Math.max(.42,unit*(.35+rand(i+85)*.85));c.fillStyle=`rgba(194,238,255,${Math.sin(a*Math.PI)*.45})`;c.fillRect(x,y,z,z);}
  c.globalCompositeOperation='source-over';if(!still)wake();
 }
 function frame(now){if(frostReady){try{frostFrame(now);return;}catch(e){frostReady=false;set('v83c6-frost',false);}}legacyFrame(now);}

 function wake(){if(!raf&&!document.hidden&&!blocked())raf=requestAnimationFrame(frame);}
 function sync(){queued=false;const on=!!(active()&&ready&&root.classList.contains('v83c4-machine'));set('v83c5-machine',on);set('v83c6-frost',on&&frostReady);drawDeck();if(on){const cabinet=machine.parentElement,cr=cabinet.getBoundingClientRect(),mr=machine.getBoundingClientRect(),k=cr.height?cabinet.clientHeight/cr.height:1;const pad=machine.clientWidth*.065;cabinet.style.setProperty('--bf-stage-y',Math.max(0,(mr.top-cr.top)*k-pad)+'px');cabinet.style.setProperty('--bf-stage-h',(machine.clientHeight+pad*2)+'px');lastFrame=-Infinity;wake();}else if(raf){cancelAnimationFrame(raf);raf=0;}}
 function schedule(){if(!queued){queued=true;requestAnimationFrame(sync);}}
 if(table&&hand)load('bloodfrost-deck-v83c4.webp',2172,499).then(im=>{atlas=im;deck=canvas(table,'bloodfrost-deck-v83c5');dc=deck.getContext('2d');schedule();}).catch(()=>{});
 if(machine)load('bloodfrost-overdrive-v83c5.webp',748,946).then(()=>{fx=canvas(machine,'bloodfrost-fx-v83c5');fc=fx.getContext('2d');ready=!!fc;if(ready&&!old&&typeof Path2D==='function'){try{frostLayer=canvas(machine.parentElement,'bloodfrost-dendrites-v83c6');frostCtx=frostLayer.getContext('2d',{alpha:true});frostReady=!!frostCtx;}catch(e){frostReady=false;}}schedule();}).catch(()=>{});
 const ro=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;for(const el of [table,hand,machine])if(el)ro?.observe(el);
 const mo=new MutationObserver(schedule);mo.observe(root,{attributes:true,attributeFilter:['class']});mo.observe(wrap,{attributes:true,attributeFilter:['class','inert']});if(lever)mo.observe(lever,{attributes:true,attributeFilter:['class','data-lever-state']});for(const id of ['front','ov','ov2']){const el=document.getElementById(id);if(el)mo.observe(el,{attributes:true,attributeFilter:['hidden','inert','class']});}
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0;}else schedule();});motion?.addEventListener?.('change',schedule);window.addEventListener('resize',schedule,{passive:true});document.addEventListener('click',schedule,true);schedule();
})();
