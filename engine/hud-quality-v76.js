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

 /* ---------- V7.81: move live controls, not cloned buttons ---------- */
 const field=q('#battleViewport'), lane=q('#lane');
 const bar=document.createElement('div');bar.id='battleHud81';bar.setAttribute('aria-label','Battlefield controls');
 const slots=[
  ['#tutorialOpen','Guide'],['#tutorialExamples','Animated examples'],['#runePracticeBtn','Grimoire'],
  ['#musBtn','Music'],['#sfxBtn','Sound effects'],['[data-front="home"]','Main menu']
 ];
 const controls=tools&&slots.map(([sel,label])=>[tools.querySelector(sel),label]);
 const legacy=tools&&tools.querySelector('#speedBtn');
 const v81Ready=!!(field&&lane&&tools&&legacy&&controls.every(([el])=>el));
 // V7.82A: expand the battlefield frame into the former full-width top track.
 // The decorative crown is separate from the playable canvas and its pointer geometry.
 const v82Enabled=!!(v81Ready&&brandGroup&&new URLSearchParams(location.search).get('battlefield')!=='classic');
 const crown=document.createElement('div');crown.className='v82-crown';
 crown.setAttribute('role','group');crown.setAttribute('aria-label','Battlefield commands, reserve and incoming invasion');
 function expanded82(){return v82Enabled&&wrap.classList.contains('hud3')&&wrap.classList.contains('v82-field');}
 function size82(){
  if(!expanded82()||!crown.isConnected)return;
  const u=parseFloat(getComputedStyle(root).getPropertyValue('--ui-scale'))||1;
  const w=crown.clientWidth||lane.clientWidth;if(w<=0)return;
  // All three plates fit the actual battlefield width, not the monitor's raw pixel count.
  // V7.82E: one physical box per asset; no CSS zoom on grid children.
  if(wrap.classList.contains('v82-fit')){
   const compact=w<1180;
   const widths=compact?[330,310,510]:[410,350,550];
   const ratios=[1575/248,1057/242,877/190];
   const sum=widths.reduce((a,b)=>a+b,0);
   const maxH=Math.max(...widths.map((n,i)=>n/ratios[i]));
   const hBudget=Math.max(48,Math.min(innerHeight*.125,wrap.clientHeight*.14||innerHeight*.125));
   // The 20px inset and both 10px gaps are in physical CSS pixels.
   const s=Math.max(.05,Math.floor(1000*Math.min(u,(w-40)/sum,(hBudget-10)/maxH))/1000);
   const set=(node,key,val)=>{if(node.style.getPropertyValue(key)===val)return false;node.style.setProperty(key,val);return true;};
   let changed=set(crown,'--v82-scale',String(s));
   const density=compact?'compact':'regular';
   if(crown.dataset.density!==density){crown.dataset.density=density;changed=true;}
   ['--v82-toolbar-w','--v82-reserve-w','--v82-wave-w'].forEach((key,i)=>{changed=set(crown,key,Math.floor(widths[i]*s*100)/100+'px')||changed;});
   changed=set(crown,'--v82-row-h',Math.ceil(maxH*s+10)+'px')||changed;
   changed=set(wrap,'--v82-top-scale',String(s))||changed;
   changed=set(wrap,'--v82-logo-h',Math.round(Math.min(76*s, hBudget-8))+'px')||changed;
   return changed;
  }
  const beta=wrap.classList.contains('v82-beta');
  const compact=beta&&w<1160;
  const widths=compact?[330,290,460]:[440,350,550];
  const total=widths.reduce((a,b)=>a+b,0)+24;
  const s=beta?Math.max(.45,Math.min(u,(w-16)/total)):Math.max(.5,Math.min(u,(w-24)/(wrap.classList.contains('v82-polish')?1280:1210)));
  const value=s.toFixed(3);
  const set=(node,key,val)=>{if(node.style.getPropertyValue(key)!==val)node.style.setProperty(key,val);};
  set(crown,'--v82-scale',value);
  if(beta){
   const density=compact?'compact':'regular';
   if(crown.dataset.density!==density)crown.dataset.density=density;
   ['--v82-toolbar-w','--v82-reserve-w','--v82-wave-w'].forEach((key,i)=>set(crown,key,widths[i]+'px'));
   set(wrap,'--v82-top-scale',value);
  }
 }
 function region82(){
  if(!expanded82()||typeof S==='undefined'||!S)return;
  const region=typeof biomeId==='function'?biomeId(S):'valley';
  if(crown.dataset.region!==region)crown.dataset.region=region;
  if(wrap.dataset.hudRegion!==region)wrap.dataset.hudRegion=region;
 }
 let narrow=matchMedia('(max-width: 600px) and (orientation: portrait)');
 const artwork=[['assets/ui/battle-toolbar-v81b.webp','v81-toolbar-art']];
 // V7.82B uses the approved, cropped source artwork. Each panel falls back independently.
 const remaster82=new URLSearchParams(location.search).get('hudart')!=='classic';
 const polish82=remaster82&&new URLSearchParams(location.search).get('hudpolish')!=='classic';
 if(polish82&&v82Enabled)wrap.classList.add('v82-polish');
 const beta82=polish82&&v82Enabled&&new URLSearchParams(location.search).get('hudbeta')!=='classic';
 if(beta82)wrap.classList.add('v82-beta');
 const fit82=beta82&&new URLSearchParams(location.search).get('hudfit')!=='classic';
 if(fit82)wrap.classList.add('v82-fit');
 // One presentation for every biome; explicit opt-out for visual comparison.
 const arcane82=fit82&&new URLSearchParams(location.search).get('hudfx')!=='classic';
 if(arcane82)wrap.classList.add('v82g');
 let socket82=null;
 function art82(src,w,h,ready){
  const im=new Image();
  im.onload=()=>{if(im.naturalWidth===w&&im.naturalHeight===h)ready(im);};
  im.onerror=()=>{console.warn('[HUD artwork] Unable to load '+src);};
  im.src='assets/ui/'+src+'?release=782m1';
 }
 if(remaster82&&v81Ready){
  art82('battle-toolbar-v82b.webp',1575,248,()=>bar.classList.add('v82-toolbar-art','v81-toolbar-art'));
  let reserveLoaded=false;
  function enableReserve82(){if(reserveLoaded&&socket82)crown.classList.add('v82-reserve-art');}
  art82('reserve-plaque-v82b.webp',1057,242,()=>{reserveLoaded=true;enableReserve82();});
  art82('reserve-socket-v82b.webp',128,115,im=>{socket82=im;enableReserve82();});
  art82('wave-plaque-v82b.webp',1505,255,()=>crown.classList.add('v82-wave-art'));
  if(polish82&&v82Enabled){
   art82('wave-crimson-v82c.webp',877,190,()=>crown.classList.add('v82-wave-crimson'));
   art82('logo-plaque-v82c.webp',298,94,()=>wrap.classList.add('v82-logo-art'));
   let veins=false,corner=false;
   const deckArt=()=>{if(veins&&corner)wrap.classList.add('v82-arcane-art');};
   art82('arcane-veins-v82c.webp',63,142,()=>{veins=true;deckArt();});
   art82('arcane-corner-v82c.webp',63,54,()=>{corner=true;deckArt();});
   if(beta82){
    art82('reserve-plaque-v82d.webp',1057,242,()=>{reserveLoaded=true;enableReserve82();crown.classList.add('v82-reserve-clean');});
    art82('wave-crimson-v82d.webp',877,190,()=>crown.classList.add('v82-wave-crimson','v82-wave-clean'));
    let vectorHalo=false,vectorCorner=false;
    const vectorReady=()=>{if(vectorHalo&&vectorCorner)wrap.classList.add('v82-vector-art');};
    art82('arcane-halo-v82d.svg',600,280,()=>{vectorHalo=true;vectorReady();});
    art82('arcane-corner-v82d.svg',96,96,()=>{vectorCorner=true;vectorReady();});
   }
  }
 }
 const cycle=document.createElement('button');cycle.type='button';cycle.className='btn v81-cycle';cycle.dataset.v81Slot='6';cycle.textContent='» ×1';cycle.title='Battle speed: ×1. Click to change.';
 cycle.addEventListener('click',()=>{
  if(typeof S==='undefined'||!S)return;
  S.speed=([1,2,3,4].includes(S.speed)?S.speed%4:0)+1;
  renderUI();
  syncSpeed();
 });
 function updateAudio81(){
  if(!v81Ready)return;
  for(const [el,label] of controls.slice(3,5)){
   const on=el.classList.contains('on');
   el.setAttribute('aria-pressed',String(on));el.title=label+': '+(on?'on':'off');
   el.setAttribute('aria-label',label+': '+(on?'on':'off'));
  }
 }
 function mount81(){
  if(!v81Ready)return;
  // The compact portrait band is in flow; desktop floats above the canvas.
  // On short landscape screens keep the full-width toolbar in its old header.
  const short=wrap.classList.contains('hud-small')&&!narrow.matches&&innerHeight<650;
  const integrated=expanded82();
  const parent=integrated?crown:short?q('header .title'):narrow.matches?lane:field;
  if(!parent)return;
  const mode=integrated?'integrated':short?'footer':narrow.matches?'band':'overlay';
  if(bar.parentNode!==parent||bar.dataset.mode!==mode){
   bar.dataset.mode=mode;
   parent.insertBefore(bar,integrated?reserve:mode==='band'?field:null);
  }
  if(wrap.classList.contains('v81-footer')!==short)wrap.classList.toggle('v81-footer',short);
  if(!wrap.classList.contains('v81-ready'))wrap.classList.add('v81-ready');
 }
 if(v81Ready){
  controls.forEach(([el,label],i)=>{
   el.dataset.v81Slot=String(i===5?7:i+1);
   el.setAttribute('aria-label',label);
   if(!el.title)el.title=label;
  });
  legacy.hidden=true;legacy.setAttribute('aria-hidden','true');legacy.tabIndex=-1;
  tools.classList.add('v81-tools');tools.setAttribute('role','group');tools.setAttribute('aria-label','Battle commands');
  tools.insertBefore(cycle,controls[5][0]);
  bar.append(tools);
  for(const [src,cls] of artwork){
   const img=new Image();img.onload=()=>bar.classList.add(cls);img.onerror=()=>{if(!bar.classList.contains('v82-toolbar-art'))bar.classList.remove(cls);};img.src=src+'?release=782m1';
  }
  const audioObserver=new MutationObserver(updateAudio81);
  for(const [el] of controls.slice(3,5))audioObserver.observe(el,{attributes:true,attributeFilter:['class']});
  updateAudio81();
  narrow.addEventListener('change',mount81);
 }

 /* ---------- relocation ---------- */
 const homes=new Map();
 function move(el,parent,before=null){if(!homes.has(el))homes.set(el,{parent:el.parentNode,next:el.nextSibling});parent.insertBefore(el,before);}
 function restore(){for(const [el,{parent,next}] of [...homes].reverse())parent.insertBefore(el,next&&next.parentNode===parent?next:null);homes.clear();}
 let placed=false;
 function active(){return wrap.classList.contains('hud3');}
 function place(){
  const want=desktop.matches&&!wrap.classList.contains('hud-small');
  if(want===placed){mount81();region82();return;}
  placed=want;
  if(want){
   if(v82Enabled){
    lane.insertBefore(crown,field);crown.appendChild(reserve);move(wave,crown);
    wrap.classList.add('v82-field');
   }else{
    top.insertBefore(reserve,chips.nextSibling);move(wave,top);
   }
   move(status,table);
   table.insertBefore(build,table.firstChild);
   move(upgrades,build);move(armyGuide,build);
   move(payGuide,caption.parentNode,caption.nextSibling);
   if(!v81Ready)btns.parentNode.insertBefore(speed,btns.nextSibling);
   if(brandGroup&&tools){top.insertBefore(brand,top.firstChild);move(brandGroup,brand);if(!v81Ready)move(tools,brand);}
   if(cabinet)cabinet.appendChild(monsters);
   if(saveLine)move(saveLine,build);
   // The source reserve stays in the backing canvas for the interactive mirror.
   // Clip only its visual strip, even when width is the limiting dimension.
   wrap.style.setProperty('--hud3-reserve-clip',((LOGIC_H-WORLD_H)/LOGIC_H*100)+'%');
   wrap.classList.add('hud3');syncMonsters();
  }else{
   wrap.classList.remove('hud3','v82-field');
   wrap.style.removeProperty('--hud3-player');
   wrap.style.removeProperty('--hud3-reserve-clip');
   restore();
   reserve.remove();crown.remove();if(!v81Ready)speed.remove();build.remove();brand.remove();monsters.remove();
  }
  mount81();size82();region82();syncSpeed();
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
  // Work in physical CSS pixels, not nested zoomed HUD coordinates.
  const style=getComputedStyle(wrap),px=v=>parseFloat(v)||0;
  const rootStyle=getComputedStyle(root),ui=px(rootStyle.getPropertyValue('--ui-scale'))||1;
  const boost=Math.max(1,Math.min(1.10,px(rootStyle.getPropertyValue('--hud84-scale'))||1));
  const main=Math.max(0,wrap.clientHeight-top.getBoundingClientRect().height
   -px(style.paddingTop)-px(style.paddingBottom)-2*px(style.rowGap));
  if(main<1||view.clientWidth<1)return;
  const minP=Math.round(Math.min(Math.max(225,innerHeight*.29),main*.38));
  // Keep the command deck compact; never make it a second battlefield.
  const maxP=Math.max(minP,Math.round(main*.40));
  const chrome=Math.max(0,lane.getBoundingClientRect().height-view.getBoundingClientRect().height);
  const fieldH=view.clientWidth/Math.max(420,worldW())*WORLD_H+chrome;
  // Reclaim the old reserve strip for usable player space when width limits the field.
  // The simulation's logical dimensions and render/pointer scale are unchanged.
  // In expanded layout, the battlefield also occupies the logo row.
  // Keep the approved deck bounds, and account for the crown in field chrome.
  const full=expanded82()?main+top.getBoundingClientRect().height+px(style.rowGap):main;
  const baseWant=Math.max(minP,Math.min(maxP,full-fieldH));
  const want=Math.round(Math.min(maxP,baseWant*boost));
  const now=parseFloat(wrap.style.getPropertyValue('--hud3-player'))||0;
  if(Math.abs(now-want)>2)wrap.style.setProperty('--hud3-player',want+'px');
 }
 if(typeof resize==='function'){
  const baseResize=resize;
  resize=function(){
   // New runs measure the world width with the classic layout: identical battlefield size.
   if(active()&&savedWorldWidth===null){wrap.classList.remove('hud3');try{baseResize();}finally{wrap.classList.add('hud3');}}
   size82();
   const out=baseResize.apply(this,arguments);
   if(active()){
    const crownChanged=size82();
    const before=wrap.style.getPropertyValue('--hud3-player');fitPlayer();
    if(crownChanged||wrap.style.getPropertyValue('--hud3-player')!==before)baseResize.apply(this,arguments);
    const hidden=(LOGIC_H-WORLD_H)*scale+'px';
    if(wrap.style.getPropertyValue('--hud3-hidden-bench-height')!==hidden)wrap.style.setProperty('--hud3-hidden-bench-height',hidden);
   }else if(wrap.style.getPropertyValue('--hud3-hidden-bench-height'))wrap.style.removeProperty('--hud3-hidden-bench-height');
   return out;
  };
 }

 /* ---------- reserve mirror ---------- */
 const STAR_BAND=12;
 function strip(){const x0=benchSlot(0).x-34,x1=benchSlot(2).x+34,y0=WORLD_H+1;return {x0,lw:x1-x0,y0,lh:LOGIC_H-y0,th:LOGIC_H-y0+STAR_BAND};}
 function paintMirror(){
  if(!active()||typeof S==='undefined'||!S)return;
  const r=view.getBoundingClientRect();if(!r.width||!r.height)return;
  // High-density reserve mirror only; cap physical pixels independently of the game canvas.
  const limit=beta82&&expanded82()?3:2;
  const dpr=Math.min(limit,window.devicePixelRatio||1,Math.sqrt(400000/Math.max(1,r.width*r.height))),bw=Math.max(1,Math.round(r.width*dpr)),bh=Math.max(1,Math.round(r.height*dpr));
  if(view.width!==bw)view.width=bw;if(view.height!==bh)view.height=bh;
  const g=view.getContext('2d');if(!g)return;
  const s=strip(),W=worldW(),sx=cv.width/W,sy=cv.height/LOGIC_H,kx=bw/s.lw,ky=bh/s.th;
  g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
  if(expanded82()&&socket82&&crown.classList.contains('v82-reserve-art')){
   // The backing canvas remains authoritative for sprites, slots and drop feedback.
   // Crop individual live interiors and paint the approved bronze frame above them.
   // Coordinates are identical to the original mirror and pointer forwarding.
   g.clearRect(0,0,bw,bh);
   g.setTransform(kx,0,0,ky,0,0);
   for(let i=0;i<3;i++){
    const p=benchSlot(i),x=p.x-s.x0,y=p.y-s.y0+STAR_BAND;
    g.save();g.beginPath();g.moveTo(x-24,y-20);g.lineTo(x-20,y-24);g.lineTo(x+20,y-24);g.lineTo(x+24,y-20);g.lineTo(x+24,y+20);g.lineTo(x+20,y+24);g.lineTo(x-20,y+24);g.lineTo(x-24,y+20);g.closePath();g.clip();
    g.drawImage(cv,(p.x-25)*sx,(p.y-25)*sy,50*sx,50*sy,x-25,y-25,50,50);
    g.restore();
    g.imageSmoothingEnabled=true;g.drawImage(socket82,x-28,y-27,56,54);g.imageSmoothingEnabled=false;
   }
  }else{
   g.fillStyle='#141b25';g.fillRect(0,0,bw,bh);
   g.drawImage(cv,s.x0*sx,s.y0*sy,s.lw*sx,s.lh*sy,0,STAR_BAND*ky,bw,s.lh*ky);
  }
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

 /* ---------- battle speed ×1–×4: preserve the original simulation state ---------- */
 function syncSpeed(){
  const v=typeof S!=='undefined'&&S?S.speed:1;
  for(const b of speed.querySelectorAll('[data-hud3-speed]'))b.setAttribute('aria-pressed',String(+b.dataset.hud3Speed===v));
  const label='» ×'+v;if(cycle.textContent!==label)cycle.textContent=label;
  const next=([1,2,3,4].includes(v)?v%4:0)+1;
  cycle.dataset.speed=String(v);
  cycle.title='Battle speed: ×'+v+'. Click for ×'+next;
  cycle.setAttribute('aria-label',cycle.title);
 }
 speed.addEventListener('click',ev=>{const b=ev.target.closest('[data-hud3-speed]');if(!b||typeof S==='undefined'||!S)return;S.speed=+b.dataset.hud3Speed;renderUI();});

 /* ---------- phase marker + sync on every UI render ---------- */
 function phase(){const p=typeof S!=='undefined'&&S?S.phase:'';if(wrap.dataset.phase!==p)wrap.dataset.phase=p;region82();}
 if(typeof renderUI==='function'){const prev=renderUI;renderUI=function(){const out=prev.apply(this,arguments);phase();syncSpeed();return out;};}

 desktop.addEventListener('change',place);
 window.addEventListener('resize',place);
 // Catch width changes not accompanied by a window resize (fullscreen, panel layout).
 if(fit82&&typeof ResizeObserver==='function'){
  let lastWidth=-1,lastHeight=-1,queued=false;
  const ro=new ResizeObserver(()=>{
   if(!expanded82())return;
   const w=crown.clientWidth,h=wrap.clientHeight;
   if(w===lastWidth&&h===lastHeight)return;
   lastWidth=w;lastHeight=h;
   if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;if(expanded82()&&typeof resize==='function')resize();});}
  });
  ro.observe(lane);ro.observe(wrap);
 }
 new MutationObserver(place).observe(wrap,{attributes:true,attributeFilter:['class']});
 place();mount81();phase();syncSpeed();
 // Explicit opt-in, local-only display diagnostic. No telemetry or device fingerprint upload.
 if(new URLSearchParams(location.search).get('huddebug')==='1'){
  const panel=document.createElement('section');panel.id='hud81Diagnostic';
  const heading=document.createElement('strong');heading.textContent='Display diagnostic — V7.82K';
  const output=document.createElement('pre');output.tabIndex=0;
  const copy=document.createElement('button');copy.type='button';copy.textContent='Copy display info';
  const close=document.createElement('button');close.type='button';close.textContent='Close';
  panel.append(heading,output,copy,close);document.body.appendChild(panel);
  function report(){
   const dim=el=>{const r=el?.getBoundingClientRect();return r?Math.round(r.width)+' × '+Math.round(r.height):'n/a';};
   const [tr,rr,wr,cr,fr,lr,br]=[bar,reserve,wave,crown,field,q('.game-brand'),top].map(el=>el?.getBoundingClientRect());
   const live=wrap.classList.contains('v82f')&&expanded82();
   const clear=live&&tr&&rr&&wr&&cr&&fr&&tr.right<=rr.left+1&&rr.right<=wr.left+1&&wr.right<=cr.right+1&&Math.max(tr.bottom,rr.bottom,wr.bottom)<=fr.top+1;
   const logoHD=wrap.classList.contains('v82k-logo')&&wrap.classList.contains('v82k');
   const logoFit=live&&lr&&br&&lr.width<=br.width+1&&lr.height<=br.height+1&&Math.abs(lr.width/Math.max(1,lr.height)-(logoHD?2.7:298/94))<.08;
   const seam=crown.querySelector('.v82k-terrain')?.getBoundingClientRect(),fieldRect=q('#cv')?.getBoundingClientRect();
   const seamless=crown.classList.contains('v82k-continuous')&&seam&&fieldRect;
   const seamOK=seamless&&Math.abs(seam.bottom-fieldRect.top)<2&&Math.abs(seam.left-fieldRect.left)<2&&Math.abs(seam.width-fieldRect.width)<2;
   output.textContent=[
    'Build: '+document.querySelector('meta[name="game-version"]')?.content,
    'Top HUD module: '+(live?'V7.82F active':'inactive / classic'),
    'Arcane HUD: '+(live&&wrap.classList.contains('v82g')?'V7.82G active':'inactive / classic'),
    'HUD region: '+(wrap.dataset.hudRegion||'n/a'),
    'HD logo: '+(logoHD?'official 1000 × 563':'previous / fallback'),
    'Continuous crown: '+(seamless?(seamOK?'PASS':'FAIL'):'inactive / fallback'),
    'Top HUD overlap check: '+(live?(clear?'PASS':'FAIL'):'n/a'),
    'Logo box check: '+(live?(logoFit?'PASS':'FAIL'):'n/a'),
    'Screen (CSS pixels): '+screen.width+' × '+screen.height,
    'Available screen: '+screen.availWidth+' × '+screen.availHeight,
    'Browser viewport: '+innerWidth+' × '+innerHeight,
    'Device pixel ratio: '+(devicePixelRatio||1).toFixed(2),
    'HUD scale: '+getComputedStyle(root).getPropertyValue('--ui-scale').trim(),
    'Battlefield viewport: '+dim(q('#battleViewport')),
    'Command deck: '+dim(table),
    'Battlefield crown: '+dim(crown.isConnected?crown:null),
    'Top HUD scale: '+(crown.style.getPropertyValue('--v82-scale')||'n/a'),
    'Toolbar / reserve / wave: '+[bar,reserve,wave].map(dim).join(' | '),
    'Logo: '+dim(q('.game-brand')),
    'Layout: '+(expanded82()?'expanded battlefield':active()?'desktop HUD3':'compact')
   ].join('\n');
  }
  const refresh=()=>requestAnimationFrame(report);
  window.addEventListener('resize',refresh);
  const diagnosticObserver=typeof ResizeObserver==='function'?new ResizeObserver(refresh):null;
  if(diagnosticObserver){diagnosticObserver.observe(crown);diagnosticObserver.observe(top);}
  copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(output.textContent);copy.textContent='Copied';}catch(e){const range=document.createRange();range.selectNodeContents(output);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);copy.textContent='Select / Ctrl+C';}});
  close.addEventListener('click',()=>{window.removeEventListener('resize',refresh);diagnosticObserver?.disconnect();panel.remove();});
  report();refresh();
 }
})();
