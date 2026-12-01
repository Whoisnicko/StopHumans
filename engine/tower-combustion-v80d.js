/* V7.80D — persistent cabinet-only combustion and action cues.
 No changes to game rules, controls, RNG, reward canvas or geometry. */
(()=>{
 'use strict';
 const root=document.documentElement,params=new URLSearchParams(location.search);
 if(params.get('tower')==='classic'||params.get('infernal')==='classic'||params.get('ambient')==='classic')return;
 const cabinet=document.querySelector('.wrap>.cabinet'),wrap=cabinet?.closest('.wrap');
 if(!cabinet||!wrap||!window.requestAnimationFrame)return;
 const canvas=document.createElement('canvas');canvas.id='towerAmbientCanvas';canvas.hidden=true;canvas.setAttribute('aria-hidden','true');
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;document.body.appendChild(canvas);
 const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 let raf=0,last=-Infinity,geometry='',origin={left:0,top:0},W=0,H=0;
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const phase=(t,period)=>.5-.5*Math.cos(t*Math.PI*2/period);
 const rand=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
 function reduced(){return !!(motion?.matches||root.classList.contains('reduce-motion')||document.body.classList.contains('reduce-motion'));}
 function blocked(){
  return document.hidden||!root.classList.contains('tower-ready')||wrap.inert||['front','ov','ov2'].some(id=>{const e=document.getElementById(id);return e&&!e.hidden;})||!!window.infernalCardInspector?.isOpen();
 }
 function bounds(){
  const r=cabinet.getBoundingClientRect();
  const left=Math.max(0,r.left),top=Math.max(0,r.top),right=Math.min(innerWidth,r.right),bottom=Math.min(innerHeight,r.bottom);
  const w=Math.max(0,right-left),h=Math.max(0,bottom-top);
  if(w<2||h<2)return false;
  const dpr=Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(800000/(w*h)));
  const key=[left,top,w,h,dpr].join('/');
  if(key!==geometry){
   geometry=key;origin={left,top};W=w;H=h;
   Object.assign(canvas.style,{left:left+'px',top:top+'px',width:w+'px',height:h+'px'});
   canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));
  }
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);return true;
 }
 function rect(el){
  if(!el||el.hidden)return null;const b=el.getBoundingClientRect();
  if(b.width<2||b.height<2||b.right<=origin.left||b.bottom<=origin.top||b.left>=origin.left+W||b.top>=origin.top+H)return null;
  return {x:b.left-origin.left,y:b.top-origin.top,w:b.width,h:b.height};
 }
 function halo(x,y,r,alpha,color='65,222,255'){
  if(r<=0)return;const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba('+color+','+alpha+')');g.addColorStop(.35,'rgba('+color+','+(alpha*.48)+')');g.addColorStop(1,'rgba('+color+',0)');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
 }
 function outline(r,inset=1){
  const x=r.x+inset,y=r.y+inset,w=Math.max(1,r.w-2*inset),h=Math.max(1,r.h-2*inset),c=Math.min(5,w/4,h/4);
  ctx.beginPath();ctx.moveTo(x+c,y);ctx.lineTo(x+w-c,y);ctx.lineTo(x+w,y+c);ctx.lineTo(x+w,y+h-c);ctx.lineTo(x+w-c,y+h);ctx.lineTo(x+c,y+h);ctx.lineTo(x,y+h-c);ctx.lineTo(x,y+c);ctx.closePath();
 }
 function pulseButton(r,p,warm=false,extra=false){
  if(!r)return;
  const c=warm?'255,151,74':'73,241,235', rim=warm?'255,212,146':'183,255,255';
  // Broad interior luminance, independent of any opaque CSS border-image.
  const g=ctx.createLinearGradient(0,r.y,0,r.y+r.h);
  g.addColorStop(0,'rgba('+c+','+(.09+.39*p)+')');g.addColorStop(.48,'rgba('+c+','+(.025+.13*p)+')');g.addColorStop(1,'rgba('+c+','+(.10+.40*p)+')');
  outline(r,3);ctx.fillStyle=g;ctx.fill();
  outline(r,2);ctx.strokeStyle='rgba('+c+','+(.28+.70*p)+')';ctx.lineWidth=1.4+1.2*p;ctx.stroke();
  outline(r,4);ctx.strokeStyle='rgba('+rim+','+(.12+.60*p)+')';ctx.lineWidth=1;ctx.stroke();
  for(const x of [r.x+9,r.x+r.w-9])halo(x,r.y+r.h/2,Math.min(17,r.h*.47),.16+.52*p,c);
  if(extra)halo(r.x+r.w*.19,r.y+r.h/2,Math.min(23,r.h*.65),.19+.45*p);
 }
 function flame(x,y,dx,dy,h,w,t,seed,strength){
  const sway=(Math.sin(t*11+seed*2.31)+.55*Math.sin(t*19+seed*.63))*w*.46;
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dx,-dy));
  const g=ctx.createLinearGradient(0,0,0,-h);
  g.addColorStop(0,'rgba(205,255,255,'+(.72*strength)+')');g.addColorStop(.24,'rgba(59,240,255,'+(.91*strength)+')');g.addColorStop(.69,'rgba(19,143,240,'+(.72*strength)+')');g.addColorStop(1,'rgba(11,96,233,0)');
  ctx.beginPath();ctx.moveTo(-w,0);ctx.bezierCurveTo(-w*1.15,-h*.38,sway-w*.6,-h*.57,sway,-h);ctx.bezierCurveTo(sway+w*.40,-h*.57,w*1.15,-h*.32,w,0);ctx.closePath();ctx.fillStyle=g;ctx.fill();
  ctx.restore();
 }
 function hades(r,t,active,still){
  if(!r)return;const s=active?1:.27,scale=clamp(r.h/48,.70,1.35);
  const n=clamp(Math.round(r.w/8),12,44);
  outline(r,2);ctx.strokeStyle='rgba(45,211,255,'+(.30+.40*phase(t,1.7))*s+')';ctx.lineWidth=2;ctx.stroke();
  // Independent tongues across top, bottom and both vertical edges. Bottom points
  // burn inward along the rim; side tips and top are allowed a small outer bleed.
  for(let i=0;i<n;i++){
   const x=r.x+5+(r.w-10)*(i+.5)/n;
   for(let e=0;e<2;e++){
    const k=i+e*71,f=.5+.5*Math.sin(t*(7+rand(k)*9)+k*2.4),noise=.5+.5*Math.sin(t*19+k*.91);
    const h=(5+12*f+4*noise)*scale;
    flame(x,r.y+(e?r.h-2:3),0,-1,h*(e?.72:1),3.1*scale,t,k,s*(.65+.35*f));
   }
  }
  for(let i=0;i<5;i++)for(let e=0;e<2;e++){
   const k=150+i+e*9,y=r.y+5+(r.h-10)*(i+.5)/5;
   flame(r.x+(e?r.w-2:2),y,e?1:-1,0,(4+5*phase(t+k,1.1))*scale,2.8*scale,t,k,s*.85);
  }
  if(!active||still)return;
  // Deterministic visual-only combustion particles, different paths and lifetimes.
  for(let i=0;i<38;i++){
   const k=i+350,life=.55+rand(k)*1.1,u=((t/life+rand(k+80))%1+1)%1;
   const x=r.x+4+rand(k+160)*(r.w-8)+Math.sin(t*7+i)*3*u;
   const y=r.y+(i%3===0?r.h-2:3)-u*(10+rand(k+240)*19)*scale;
   const a=Math.sin(u*Math.PI)*(.46+.50*rand(k+300)),z=.65+rand(k+400)*1.15;
   ctx.fillStyle='rgba(143,248,255,'+a+')';ctx.fillRect(x,y,z,z*1.8);
   if(i%5===0)halo(x,y,3.5,a*.35);
  }
 }
 function leverEffect(r,t,still){
  if(!r)return;
  // Arm asset: native 84x139, knob centered at (56,28), pivot at (7,142).
  // The existing CSS positions the arm at 50.894737% / 51.18055% and rotates -24°.
  const aw=r.w*.84, k=aw/84,angle=-24*Math.PI/180;
  const x=r.x+r.w*.50894737+k*(7+49*Math.cos(angle)+114*Math.sin(angle));
  const y=r.y+r.h*.5118055+k*(142+49*Math.sin(angle)-114*Math.cos(angle));
  const radius=clamp(29*k,8,24),p=phase(t,1.7);
  halo(x,y,radius*2.1,.28+.47*p);halo(x,y,radius*1.15,.18+.26*p,'172,250,255');
  ctx.beginPath();ctx.arc(x,y,radius*(1.04+.20*p),0,Math.PI*2);ctx.strokeStyle='rgba(100,234,255,'+(.28+.58*p)+')';ctx.lineWidth=1.2+1.1*p;ctx.stroke();
  const u=still?.5:(t%1.7)/1.7;
  ctx.beginPath();ctx.arc(x,y,radius*(1.2+.68*u),0,Math.PI*2);ctx.strokeStyle='rgba(78,215,255,'+(.67*(1-u))+')';ctx.lineWidth=1.5;ctx.stroke();
  if(still)return;
  for(let i=0;i<16;i++){
   const a=i*Math.PI*2/16+t*(i%2?1.5:-1.2),rad=radius*(1.08+.55*phase(t+i*.13,1.35));
   const px=x+Math.cos(a)*rad,py=y+Math.sin(a)*rad,sz=1+rand(i+600)*1.5;
   ctx.fillStyle='rgba(177,250,255,'+(.25+.68*phase(t+i*.19,1.3))+')';ctx.fillRect(px,py,sz,sz);
   if(i%4===0)halo(px,py,4,.32);
  }
 }
 function paint(now){
  raf=0;
  if(blocked()){canvas.hidden=true;return;}
  const still=reduced();
  if(!still&&now-last<32){schedule();return;}last=now;
  if(!bounds()){canvas.hidden=true;return;}
  const lever=document.getElementById('summonLever'),machine=lever?.parentElement,shop=document.getElementById('hadesRoom');
  const defend=cabinet.querySelector('#btns>[data-act="fight"]'),buy=cabinet.querySelector('#btns>[data-act="buy"]');
  const busy=!!lever?.classList.contains('is-pulling'),reward=!!machine?.querySelector('canvas.tower-vfx:not([hidden])')||lever?.dataset.leverState==='win';
  const canSpin=!!lever&&!lever.disabled&&!busy,canBuy=!!buy&&!buy.disabled&&!!lever&&lever.disabled&&!busy;
  const t=still?.82:now/1000;
  ctx.clearRect(0,0,W,H);canvas.hidden=false;
  // Screen blend adds light without obscuring lettering; never paint over the reel grid.
  ctx.globalCompositeOperation='screen';
  hades(rect(shop),t,!!shop&&!shop.disabled,still);
  if(defend&&!defend.disabled)pulseButton(rect(defend),still?.58:phase(t,2.35)*(canSpin?.72:1),defend.classList.contains('warn'));
  if(canBuy)pulseButton(rect(buy),still?.68:phase(t+.28,1.85),false,true);
  if(canSpin&&!reward&&root.classList.contains('infernal-ready'))leverEffect(rect(lever),t,still);
  ctx.globalCompositeOperation='source-over';
  if(!still)schedule();
 }
 function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(paint);}
 function wake(){last=-Infinity;schedule();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;canvas.hidden=true;}else wake();});
 window.addEventListener('resize',wake);window.addEventListener('scroll',wake,{capture:true,passive:true});
 motion?.addEventListener?.('change',wake);
 if(typeof MutationObserver==='function'){
  const obs=new MutationObserver(()=>{if(blocked()){canvas.hidden=true;}wake();});
  obs.observe(root,{attributes:true,attributeFilter:['class']});obs.observe(document.body,{attributes:true,attributeFilter:['class']});
  obs.observe(wrap,{attributes:true,attributeFilter:['inert']});
  obs.observe(cabinet,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled','hidden','class','data-lever-state']});
  for(const id of ['front','ov','ov2']){const el=document.getElementById(id);if(el)obs.observe(el,{attributes:true,attributeFilter:['hidden','inert']});}
 }
 // Dialog open/close can be independent of the cabinet; native events wake the
 // paint cycle when the card inspector closes, even with reduced motion.
 document.addEventListener('close',wake,true);document.addEventListener('click',wake,true);document.addEventListener('keydown',wake,true);
 wake();
})();
