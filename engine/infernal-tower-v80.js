/* V7.80 — visual reward feedback from the actual resolved winning lines.
   Asset failure keeps original controls and audio. No writes to S or reward rules. */
(()=>{
 'use strict';
 const root=document.documentElement,p=new URLSearchParams(location.search);
 if(p.get('tower')==='classic'||p.get('infernal')==='classic')return;
 const load=([n,w,h])=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>im.naturalWidth===w&&im.naturalHeight===h?ok():no(Error(n));im.onerror=()=>no(Error(n));im.src='assets/ui/infernal-tower/tower-'+n+'.webp';});
 Promise.all([['icons',512,128],['secondary',480,89],['status',480,81],['buy-spin',480,89],['defend',480,112]].map(load)).then(()=>{
  const machine=document.querySelector('.wrap>.cabinet>.summon-machine'),reels=document.getElementById('reels'),viewport=document.getElementById('battleViewport'),result=document.getElementById('result');
  if(!machine||!reels)return;
  const canvas=document.createElement('canvas');canvas.className='tower-vfx';canvas.setAttribute('aria-hidden','true');canvas.hidden=true;
  const ctx=canvas.getContext('2d');if(ctx)machine.appendChild(canvas);
  const toast=document.createElement('div');toast.id='towerPlacementNotice';toast.setAttribute('role','status');toast.hidden=true;document.body.appendChild(toast);
  let animation=0,noticeTimer=0;
  const enabled=()=>root.classList.contains('tower-ready')&&root.classList.contains('infernal-ready');
  function clear(){if(animation)cancelAnimationFrame(animation);animation=0;canvas.hidden=true;if(ctx)ctx.clearRect(0,0,canvas.width,canvas.height);}
  function notice(a,b){
   if(!viewport||!result)return;
   clearTimeout(noticeTimer);toast.hidden=true;
   const invalid=a==='Invalid placement';result.classList.toggle('tower-contextual',invalid);
   if(!invalid)return;
   const title=document.createElement('strong'),desc=document.createElement('span');title.textContent=a;desc.textContent=b||'';toast.replaceChildren(title,desc);
   const r=viewport.getBoundingClientRect();if(r.width<1||r.height<1){result.classList.remove('tower-contextual');return;}
   toast.hidden=false;toast.style.left=Math.max(6,Math.min(innerWidth-toast.offsetWidth-6,r.left+(r.width-toast.offsetWidth)/2))+'px';
   toast.style.top=Math.max(6,Math.min(innerHeight-toast.offsetHeight-6,r.top+12))+'px';
   noticeTimer=setTimeout(()=>{toast.hidden=true;},2800);
  }
  const reduce=()=>root.classList.contains('reduce-motion')||document.body.classList.contains('reduce-motion')||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function celebrate(lines,hits){
   if(!enabled()||!hits?.length)return;
   clear();
   const n=hits.length,tier=n===8?4:n>=3?3:n===2||hits.includes('XXX')?2:1;
   sfx(['','line','towerDouble','towerSurge','towerJackpot'][tier]);
   if(!ctx||document.hidden||reduce())return; // preserve original winning cell highlights
   const rect=machine.getBoundingClientRect(),w=machine.clientWidth,h=machine.clientHeight;
   if(w<1||h<1||!rect.width||!rect.height)return;
   const sx=w/rect.width,sy=h/rect.height,dpr=Math.min(2,window.devicePixelRatio||1);
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.hidden=false;
   ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
   const pts=Array.from(reels.querySelectorAll('[data-cell]')).map(c=>{const r=c.getBoundingClientRect();return {x:(r.left+r.width/2-rect.left)*sx,y:(r.top+r.height/2-rect.top)*sy};});
   const duration=[0,650,1050,1500,2100][tier],count=[0,12,24,42,64][tier],start=performance.now();
   const origins=[[.10,.84],[.87,.84],[.32,.94],[.68,.94]];
   // Deterministic visual-only particles: no use of the gameplay PRNG.
   const particles=Array.from({length:count},(_,i)=>{const o=origins[i%4],f=((i*73+19)%101)/101,g=((i*37+11)%97)/97;
    return {x:o[0]*w,y:o[1]*h,dx:(f-.5)*w*.17,dy:h*(.13+g*.27),delay:f*.27,size:1+g*2.8};});
   const color=tier===4?'255,218,126':'86,234,255';
   function glow(x,y,r,alpha,c='86,234,255'){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+c+','+alpha+')');g.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
   }
   function frame(now){
    const t=(now-start)/duration;
    if(t>=1||document.hidden||!machine.isConnected||machine.clientWidth!==w||machine.clientHeight!==h){clear();return;}
    ctx.clearRect(0,0,w,h);
    const strength=Math.sin(Math.PI*Math.min(1,t))*(.27+tier*.115);
    ctx.globalCompositeOperation='screen';
    origins.forEach(([x,y],i)=>{
     glow(x*w,(y-.055)*h,w*(.10+tier*.026),strength);
     // Smooth, transient tongues of spectral fire over the existing braziers.
     // Their base and size are local to the approved artboard, never the reel grid.
     const baseX=x*w,baseY=y*h,fh=h*(.023+tier*.014)*(1+.12*Math.sin(t*19+i*2)),fw=w*(.015+tier*.007);
     const a=strength*.9;
     ctx.beginPath();ctx.moveTo(baseX-fw,baseY);
     ctx.quadraticCurveTo(baseX-fw*1.3,baseY-fh*.45,baseX+Math.sin(t*15+i)*fw*.7,baseY-fh);
     ctx.quadraticCurveTo(baseX+fw*1.25,baseY-fh*.43,baseX+fw,baseY);
     ctx.closePath();
     const flame=ctx.createLinearGradient(baseX,baseY-fh,baseX,baseY);
     flame.addColorStop(0,'rgba(35,170,255,0)');flame.addColorStop(.58,'rgba(49,220,255,'+a+')');
     flame.addColorStop(1,'rgba(210,255,255,'+Math.min(1,a*1.25)+')');
     ctx.fillStyle=flame;ctx.fill();
    });
    glow(.39*w,.13*h,w*(.11+tier*.025),strength*.7,color);
    for(const line of lines){
     const a=pts[line[0]],b=pts[line[2]];if(!a||!b)continue;
     const alpha=(1-t)*(.16+tier*.07);
     ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle='rgba('+color+','+alpha+')';ctx.lineWidth=3+tier;ctx.stroke();
     ctx.lineWidth=1;ctx.strokeStyle='rgba(242,255,255,'+alpha+')';ctx.stroke();
    }
    for(const q of particles){
     const u=(t-q.delay)/(1-q.delay);if(u<0||u>1)continue;
     const x=q.x+q.dx*u,y=q.y-q.dy*u;
     const a=(1-u)*(.45+tier*.1);ctx.fillStyle='rgba('+color+','+a+')';
     ctx.fillRect(x,y,q.size,q.size*1.7);if(tier>=3)glow(x,y,q.size*3,a*.3,color);
    }
    ctx.globalCompositeOperation='source-over';
    animation=requestAnimationFrame(frame);
   }
   animation=requestAnimationFrame(frame);
  }
  root.classList.add('tower-ready');
  // Keep the existing Undo node and handler. Only move the freshly rendered spin
  // counter from #btns; remove the previous counter so there is always exactly one.
  function mountUtilityRow(){
   const btns=document.getElementById('btns'),undo=document.getElementById('prepUndoBar');
   const button=document.getElementById('undoBtn'),status=document.getElementById('undoStatus');
   if(!btns||!undo||!button||!status||!btns.parentNode)return;
   const row=document.createElement('div');row.className='tower-utility-row';row.hidden=true;
   btns.parentNode.insertBefore(row,btns);row.appendChild(undo);
   const count=document.createElement('span');count.className='tower-undo-count';count.setAttribute('aria-hidden','true');
   button.appendChild(count);
   function syncUndo(){
    const n=typeof prepUndoStack!=='undefined'?prepUndoStack.length:0;
    const detail=status.textContent+' · Ctrl+Z';
    count.textContent=n?'×'+n:'';
    undo.title=detail;button.title=detail;
    button.setAttribute('aria-label','Undo last preparation action. '+detail);
    undo.setAttribute('aria-label',detail);
    undo.tabIndex=button.disabled&&!undo.hidden?0:-1;
    row.classList.toggle('tower-no-undo',undo.hidden);
   }
   function sync(){
    const next=btns.querySelector(':scope > .spin-counter'),old=row.querySelector('.spin-counter');
    if(next){if(old)old.remove();row.appendChild(next);}
    row.hidden=!row.querySelector('.spin-counter');
    syncUndo();
   }
   if(typeof renderPrepUndo==='function'){
    const previous=renderPrepUndo;renderPrepUndo=function(){const out=previous.apply(this,arguments);syncUndo();return out;};
   }
   if(typeof renderUI==='function'){
    const previous=renderUI;renderUI=function(){const out=previous.apply(this,arguments);sync();return out;};
   }
   sync();
   root.classList.add('tower-utility-ready');
  }
  try{mountUtilityRow();}catch(e){/* Visual enhancement only. */}
  // New standalone illustrations are optional, independently gated by image load.
  for(const [name,w,h,flag] of [['soul-flame',66,82,'tower-flame-ready'],['hades-gate',127,128,'tower-gate-ready']]){
   const image=new Image();
   image.onload=()=>{if(image.naturalWidth===w&&image.naturalHeight===h)root.classList.add(flag);};
   image.onerror=()=>{};
   image.src='assets/ui/infernal-tower/'+name+'-v80a.webp';
  }
  const shield=new Image();
  shield.onload=()=>{if(shield.naturalWidth===128&&shield.naturalHeight===152)root.classList.add('tower-shield-ready');};
  shield.onerror=()=>{};
  shield.src='assets/ui/infernal-tower/bone-shield-v80b.webp';
  window.infernalTower=Object.freeze({clear,celebrate,enabled,result:notice});
  window.addEventListener('resize',()=>{clear();toast.hidden=true;});
  const syncAmbientVisibility=()=>root.classList.toggle('tower-ambient-paused',document.hidden);
  syncAmbientVisibility();
  document.addEventListener('visibilitychange',()=>{syncAmbientVisibility();if(document.hidden){clear();toast.hidden=true;}});
 }).catch(()=>{/* Original UI, reward audio and placement messages remain available. */});
})();
