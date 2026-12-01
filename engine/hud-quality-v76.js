/* HUD III (v7.76 candidate): desktop battle layout. Presentation only.
   Zones: top = battle state (altar, monsters, reserve, incoming wave); left = Altar actions
   (gacha, DEFEND!, speed); bottom = the player (hero, hand, build). No right column.
   - Every moved node keeps its id, listeners and delegated data-act; compact layouts and
     ?hud=classic get every node back in its original place.
   - The logical world width is measured with the classic layout, so new runs keep the exact
     same battlefield size as before; only the on-screen scale changes.
   - The reserve stays in the engine (canvas strip below the field, now clipped); a mirror
     canvas in the top bar shows it and forwards pointer input to the engine coordinates, so
     drag, merge, sell, training and undo run the unchanged engine code. */
(function(){
 const root=document.documentElement;
 if(!root.classList.contains('hudq'))return;
 const wrap=document.querySelector('.wrap');
 if(!wrap||typeof cv==='undefined')return;
 const q=s=>wrap.querySelector(s);
 const top=q('.hud-top'),chips=q('#chips'),status=q('.hud-class-status'),wave=q('#waveDetails'),
  table=q('.command-dock>.table'),upgrades=q('.owned-upgrades'),caption=q('#summonCaption'),btns=q('#btns');
 const guides=[...wrap.querySelectorAll('.cabinet .altar-details')],payGuide=guides[0],armyGuide=guides[1];
 if(!top||!chips||!status||!wave||!table||!upgrades||!caption||!btns||!payGuide||!armyGuide)return;
 const desktop=matchMedia('(min-width:1100px) and (min-height:650px)');

 /* ---------- created nodes ---------- */
 const reserve=document.createElement('div');reserve.className='hud3-reserve';
 reserve.innerHTML='<div class="hud3-reserve-copy"><b>Reserve</b><span>+50% per wave · max +150% · no combat</span></div>';
 const view=document.createElement('canvas');view.className='hud3-reserve-view';
 view.setAttribute('aria-label','Reserve slots. Drag guardians here during preparation.');
 reserve.appendChild(view);
 const speed=document.createElement('div');speed.className='hud3-speed';speed.setAttribute('role','group');speed.setAttribute('aria-label','Battle speed');
 speed.innerHTML='<span class="hud3-speed-icon" aria-hidden="true"><svg width="22" height="16" viewBox="0 0 22 16"><path d="M1 1l9 7-9 7zM11 1l9 7-9 7z" fill="currentColor"/></svg></span>'+
  [1,2,3,4].map(n=>'<button type="button" class="btn" data-hud3-speed="'+n+'" aria-pressed="false">×'+n+'</button>').join('');
 const build=document.createElement('div');build.className='hud3-build';build.innerHTML='<h3 class="hud3-build-title">Your build</h3>';
 // Logo with the command buttons under it (the footer row is no longer needed).
 const brand=document.createElement('div');brand.className='hud3-brand';
 const brandGroup=q('.hud-top>.hud-brand-group'),tools=q('.command-tools'),saveLine=q('.save-line'),cabinet=q('.cabinet');
 // Field capacity next to the souls that buy it (+1 slot sits right under it).
 const monsters=document.createElement('div');monsters.className='hud3-monsters';
 monsters.innerHTML='<span class="hud3-monsters-label">Monsters</span><b class="hud3-monsters-value">0/0</b><span class="hud3-monsters-bar" aria-hidden="true"><i></i></span><span class="hud3-monsters-wolves" hidden></span>';
 function syncMonsters(){
  if(typeof S==='undefined'||!S||!monsters.isConnected)return;
  const n=typeof fieldCount==='function'?fieldCount():S.units.length,max=S.maxUnits||1,w=typeof wolfCount==='function'?wolfCount():0;
  const text=n+'/'+max,val=monsters.querySelector('.hud3-monsters-value');if(val.textContent!==text)val.textContent=text;
  monsters.querySelector('.hud3-monsters-bar i').style.width=Math.min(100,100*n/max)+'%';
  const wolves=monsters.querySelector('.hud3-monsters-wolves');wolves.hidden=!w;if(w&&wolves.textContent!=='+ '+w+' wolves')wolves.textContent='+ '+w+' wolves';
  monsters.classList.toggle('full',n>=max);
  monsters.classList.toggle('over-capacity',n>max);
 }
 if(typeof renderChips==='function'){const prevChips=renderChips;renderChips=function(){const out=prevChips.apply(this,arguments);syncMonsters();return out;};}

 /* ---------- relocation ---------- */
 const homes=new Map();
 function move(el,parent,before=null){if(!homes.has(el))homes.set(el,{parent:el.parentNode,next:el.nextSibling});parent.insertBefore(el,before);}
 function restore(){for(const [el,{parent,next}] of [...homes].reverse())parent.insertBefore(el,next&&next.parentNode===parent?next:null);homes.clear();}
 let placed=false;
 function active(){return wrap.classList.contains('hud3');}
 function place(){
  const want=desktop.matches&&!wrap.classList.contains('hud-small');
  if(want===placed)return;
  placed=want;
  if(want){
   top.insertBefore(reserve,chips.nextSibling);
   move(wave,top);
   move(status,table);
   table.insertBefore(build,table.firstChild);
   move(upgrades,build);move(armyGuide,build);
   move(payGuide,caption.parentNode,caption.nextSibling);
   btns.parentNode.insertBefore(speed,btns.nextSibling);
   if(brandGroup&&tools){top.insertBefore(brand,top.firstChild);move(brandGroup,brand);move(tools,brand);}
   if(cabinet)cabinet.appendChild(monsters);
   if(saveLine)move(saveLine,build);
   wrap.classList.add('hud3');syncMonsters();
  }else{
   wrap.classList.remove('hud3');
   wrap.style.removeProperty('--hud3-player');
   restore();
   reserve.remove();speed.remove();build.remove();brand.remove();monsters.remove();
  }
  syncSpeed();
  if(typeof resize==='function'){try{resize();if(typeof S!=='undefined'&&S&&typeof renderFrame==='function')renderFrame();}catch(e){}}
 }

 /* ---------- battlefield fit: the field (not the reserve strip) fills the stage ---------- */
 if(typeof fitBattlefield==='function'){
  const baseFit=fitBattlefield;
  fitBattlefield=function(availW,availH,logicalW){
   if(!active())return baseFit(availW,availH,logicalW);
   const k=Math.min(availW/logicalW,availH/WORLD_H);return {scale:k,w:logicalW*k,h:LOGIC_H*k};
  };
 }
 // The player zone takes whatever height the battlefield does not need at full width,
 // so the field never leaves an empty band under it.
 function fitPlayer(){
  if(!active())return;
  const lane=q('.lane'),view=q('#battleViewport');if(!lane||!view)return;
  const ornate=root.classList.contains('command-deck-ornate');
  const vh=window.innerHeight;
  const minP=ornate?Math.round(Math.min(260,Math.max(210,vh*.27))):(vh>=900?250:230);
  const maxP=ornate?Math.max(minP,Math.min(290,Math.round(vh*.32))):Math.round(vh*.42);
  const main=wrap.clientHeight-top.getBoundingClientRect().height-20;
  const fieldH=view.clientWidth/Math.max(420,worldW())*WORLD_H+(lane.clientHeight-view.clientHeight)+6;
  const want=Math.round(Math.max(minP,Math.min(maxP,main-fieldH)));
  const now=parseFloat(wrap.style.getPropertyValue('--hud3-player'))||0;
  if(Math.abs(now-want)>2)wrap.style.setProperty('--hud3-player',want+'px');
 }
 if(typeof resize==='function'){
  const baseResize=resize;
  resize=function(){
   // New runs measure the world width with the classic layout: identical battlefield size.
   if(active()&&savedWorldWidth===null){wrap.classList.remove('hud3');try{baseResize();}finally{wrap.classList.add('hud3');}}
   const out=baseResize.apply(this,arguments);
   if(active()){const before=wrap.style.getPropertyValue('--hud3-player');fitPlayer();if(wrap.style.getPropertyValue('--hud3-player')!==before)baseResize.apply(this,arguments);}
   return out;
  };
 }

 /* ---------- reserve mirror ---------- */
 const STAR_BAND=12;
 function strip(){const x0=benchSlot(0).x-34,x1=benchSlot(2).x+34,y0=WORLD_H+1;return {x0,lw:x1-x0,y0,lh:LOGIC_H-y0,th:LOGIC_H-y0+STAR_BAND};}
 function paintMirror(){
  if(!active()||typeof S==='undefined'||!S)return;
  const r=view.getBoundingClientRect();if(!r.width||!r.height)return;
  const dpr=Math.min(2,window.devicePixelRatio||1),bw=Math.max(1,Math.round(r.width*dpr)),bh=Math.max(1,Math.round(r.height*dpr));
  if(view.width!==bw)view.width=bw;if(view.height!==bh)view.height=bh;
  const g=view.getContext('2d');if(!g)return;
  const s=strip(),W=worldW(),sx=cv.width/W,sy=cv.height/LOGIC_H,kx=bw/s.lw,ky=bh/s.th;
  g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.fillStyle='#141b25';g.fillRect(0,0,bw,bh);
  g.drawImage(cv,s.x0*sx,s.y0*sy,s.lw*sx,s.lh*sy,0,STAR_BAND*ky,bw,s.lh*ky);
  g.setTransform(kx,0,0,ky,0,0);g.textAlign='center';g.textBaseline='middle';g.font='600 10px Rubik, sans-serif';g.fillStyle='#e6c068';
  for(const u of S.bench){if(!u||u.lvl<=1||u.temp||(S.drag&&S.drag.u===u))continue;g.fillText('★'.repeat(u.lvl),u.x-s.x0,STAR_BAND/2+1);}
 }
 if(typeof renderFrame==='function'){
  const baseRender=renderFrame;
  renderFrame=function(){const out=baseRender.apply(this,arguments);try{paintMirror();}catch(e){}return out;};
 }
 function engineClient(ev){
  const m=view.getBoundingClientRect(),c=cv.getBoundingClientRect(),s=strip();
  const lx=s.x0+(ev.clientX-m.left)/m.width*s.lw,ly=s.y0-STAR_BAND+(ev.clientY-m.top)/m.height*s.th;
  return {clientX:c.left+lx*scale,clientY:c.top+ly*scale};
 }
 function forward(type,ev){
  const p=engineClient(ev);
  cv.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,composed:true,clientX:p.clientX,clientY:p.clientY,
   pointerId:ev.pointerId,pointerType:ev.pointerType,isPrimary:ev.isPrimary,button:ev.button,buttons:ev.buttons}));
 }
 function overMirror(ev){const m=view.getBoundingClientRect();return ev.clientX>=m.left&&ev.clientX<=m.right&&ev.clientY>=m.top&&ev.clientY<=m.bottom;}
 view.addEventListener('pointerdown',ev=>{if(!active())return;ev.preventDefault();forward('pointerdown',ev);});
 for(const type of ['pointermove','pointerup']){
  window.addEventListener(type,ev=>{
   if(!ev.isTrusted||!active()||typeof S==='undefined'||!S||!S.drag||!overMirror(ev))return;
   ev.stopImmediatePropagation();forward(type,ev);
  },true);
 }

 /* ---------- tutorial spotlight follows the reserve ---------- */
 if(typeof tutorialRect==='function'){
  const baseRect=tutorialRect;
  tutorialRect=function(target){
   if(active()&&(target==='reserve'||target==='transfer')){
    const m=view.getBoundingClientRect();
    if(target==='reserve')return {left:m.left,top:m.top,width:m.width,height:m.height};
    const c=cv.getBoundingClientRect(),bottom=c.top+WORLD_H*scale,l=Math.min(c.left,m.left),t=Math.min(c.top,m.top);
    return {left:l,top:t,width:Math.max(c.right,m.right)-l,height:Math.max(bottom,m.bottom)-t};
   }
   return baseRect.apply(this,arguments);
  };
 }

 /* ---------- battle speed ×1–×4 under DEFEND! ---------- */
 function syncSpeed(){const v=typeof S!=='undefined'&&S?S.speed:1;for(const b of speed.querySelectorAll('[data-hud3-speed]'))b.setAttribute('aria-pressed',String(+b.dataset.hud3Speed===v));}
 speed.addEventListener('click',ev=>{const b=ev.target.closest('[data-hud3-speed]');if(!b||typeof S==='undefined'||!S)return;S.speed=+b.dataset.hud3Speed;renderUI();});

 /* ---------- phase marker + sync on every UI render ---------- */
 function phase(){const p=typeof S!=='undefined'&&S?S.phase:'';if(wrap.dataset.phase!==p)wrap.dataset.phase=p;}
 if(typeof renderUI==='function'){const prev=renderUI;renderUI=function(){const out=prev.apply(this,arguments);phase();syncSpeed();return out;};}

 desktop.addEventListener('change',place);
 window.addEventListener('resize',place);
 new MutationObserver(place).observe(wrap,{attributes:true,attributeFilter:['class']});
 place();phase();
})();
