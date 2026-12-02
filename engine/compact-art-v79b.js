/* V7.79B — separate card art, icon tooltips, and no new game rules. */
(()=>{
 'use strict';
 const root=document.documentElement,p=new URLSearchParams(location.search);
 if(p.get('interior')==='classic'||p.get('commanddeck')==='classic'||p.get('art')==='classic')return;
 const img=new Image();img.onload=()=>{if(img.naturalWidth===1448&&img.naturalHeight===1086)root.classList.add('infernal-art-ready')};img.src='assets/ui/command-deck/card-art-v79b.webp';
 const tip=document.createElement('div');tip.id='infernalHudTip';tip.hidden=true;tip.setAttribute('role','tooltip');document.body.appendChild(tip);
 root.classList.add('compact-art-ready');
 if(p.get('build')!=='classic'){
  const upgrades=document.querySelector('.owned-upgrades'),wrap=document.querySelector('.wrap'),table=wrap?.querySelector('.command-dock>.table');
  if(upgrades&&wrap&&table){
   let panel=null,queued=false;
   const ro=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;
   function fit(){
    queued=false;const next=upgrades.closest('.hud3-build')||upgrades.parentElement;
    if(next!==panel){if(panel)ro?.unobserve(panel);panel=next;if(panel)ro?.observe(panel);}
    if(!panel||!root.classList.contains('interior-ready'))return;
    const num=x=>parseFloat(x)||0,st=getComputedStyle(panel);
    const w=Math.max(0,panel.clientWidth-num(st.paddingLeft)-num(st.paddingRight));
    if(!w)return;
    // The same radial composition is retained at every size. Non-desktop
    // containers follow width and their natural document flow.
    let available=w*227/280;
    if(wrap.classList.contains('hud3')){
     const save=panel.querySelector('.save-line'),count=upgrades.querySelector('.bs-count'),collection=upgrades.querySelector('.bs-collection');
     const reserve=(el)=>el&&getComputedStyle(el).display!=='none'?el.offsetHeight:0;
     const gap=num(st.rowGap),innerGap=collection?num(getComputedStyle(collection).rowGap):3;
     // Only the counter and the save status remain outside the radial artwork.
     // Use their actual rendered sizes, not a hardcoded title reservation.
     available=panel.clientHeight-num(st.paddingTop)-num(st.paddingBottom)-reserve(save)-(reserve(count)||19)-innerGap-(reserve(save)?gap:0)-3;
    }
    // A small scroll is preferable to silently switching the approved art.
    // Minimum 132px only if the actual panel is wide enough.
    const ui=wrap.classList.contains('hud3')?(num(getComputedStyle(root).getPropertyValue('--ui-scale'))||1):1;
    const artWidth=Math.floor(Math.min(w,280*ui,Math.max(132,available*280/227)));
    const value=artWidth+'px';
    if(upgrades.style.getPropertyValue('--bs-width')!==value)upgrades.style.setProperty('--bs-width',value);
    if(upgrades.dataset.bsMode!=='radial')upgrades.dataset.bsMode='radial';
   }
   function schedule(){if(!queued){queued=true;requestAnimationFrame(fit);}}
   root.classList.add('build-sanctuary');
   ro?.observe(table);
   if(typeof MutationObserver==='function'){
    new MutationObserver(schedule).observe(wrap,{attributes:true,attributeFilter:['class']});
    new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['class']});
   }
   window.addEventListener('resize',schedule);
   // V7.82P: remove only the baked dark backdrop from the approved 280x227 board.
   // Coordinates, sockets, tooltip targets and source artwork remain unchanged.
   function sanctuaryAlpha(data,w,h){
    const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
    const sockets=[[76,35],[208,35],[35,115],[247,115],[76,194],[208,194]];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const k=(y*w+x)*4,r=data[k],g=data[k+1],b=data[k+2];
     const high=Math.max(r,g,b),low=Math.min(r,g,b);
     // Preserve the bronze and cyan detail, fading only low-contrast background.
     const detail=Math.max(smooth(27,64,high),smooth(11,32,high-low));
     // Preserve the solid socket wells and the center of the relic housing.
     let keep=1-smooth(43,47,Math.hypot(x-142,y-118));
     for(const [sx,sy] of sockets){
      const dx=Math.abs(x-sx),dy=Math.abs(y-sy);
      const d=Math.max(dx,dy,(dx+dy+7)*.5);
      keep=Math.max(keep,1-smooth(24,28,d));
     }
     const edge=smooth(0,3,Math.min(x,y,w-1-x,h-1-y));
     data[k+3]=Math.round(data[k+3]*Math.max(keep,detail*edge));
    }
    return data;
   }
   function integrateSanctuary(frame){
    if(p.get('artifactblend')==='classic')return;
    try{
     const canvas=document.createElement('canvas');canvas.width=280;canvas.height=227;
     const cx=canvas.getContext('2d',{willReadFrequently:true});if(!cx)return;
     cx.drawImage(frame,0,0);
     const pixels=cx.getImageData(0,0,280,227);
     sanctuaryAlpha(pixels.data,280,227);cx.putImageData(pixels,0,0);
     const url=canvas.toDataURL('image/png'),test=new Image();
     test.onload=()=>{
      if(test.naturalWidth!==280||test.naturalHeight!==227)return;
      root.style.setProperty('--sanctuary-integrated-art','url("'+url+'")');
      root.classList.add('sanctuary-integrated-v82p');
     };
     test.src=url;
    }catch(e){console.warn('[Sanctuary] Transparent artwork unavailable; original retained.',e);}
   }
   const frame=new Image();
   frame.onload=()=>{if(frame.naturalWidth===280&&frame.naturalHeight===227){root.classList.add('build-sanctuary-art');integrateSanctuary(frame);schedule();}};
   frame.onerror=()=>{/* Keep the radial CSS fallback, not the old flat grid. */};
   frame.src='assets/ui/command-deck/sanctuary-frame-v79d.webp';
   schedule();
  }
 }
 const selector='.bs-collection [data-hud-info],.hud3 [data-hud-info],.hud3 #heroHud .hero-run-symbol,.hud3 #heroHud .hero-skill,.hud3 #magicHud .magic-crystal,.hud3 #magicHud .magic-spell';
 let owner=null;
 function hide(){tip.hidden=true;owner=null}
 const text=(el,sel)=>el?.querySelector(sel)?.textContent?.trim()||'';
 function describe(el){
  if(el.dataset.hudInfo==='relic'&&S?.relic)return [S.relic.n,S.relic.d,'Relic'];
  if(el.dataset.hudInfo==='artifact'){const a=SHOP_ARTIFACTS[el.dataset.artifactId];return a?[a.name,a.desc,'Artifact']:null;}
  if(el.matches('.hero-run-symbol'))return [document.getElementById('heroHudName').textContent,document.getElementById('heroPower').textContent,document.getElementById('heroHudStatus').textContent];
  if(el.matches('.hero-skill'))return [text(el,'b'),el.title,text(el,'small')+' · '+text(el,'.hero-skill-state')+' · '+text(el,'kbd')];
  if(el.matches('.magic-crystal'))return ['The Sorcerer','Draw learned runes to cast magic.',document.getElementById('magicManaText').textContent+' MANA'];
  if(el.matches('.magic-spell')){const d=RUNE_DEFS.find(r=>r.id===el.dataset.magicId);return [text(el,'b')||d?.name||'Spell',d?.hint||'Draw the rune in combat.',text(el,'small')];}
  return null;
 }
 function show(el){
  if(!root.classList.contains('interior-ready')||window.infernalCardInspector?.isOpen()||!el||!el.isConnected)return;
  const v=describe(el);if(!v)return;
  tip.replaceChildren();const b=document.createElement('strong'),t=document.createElement('span'),m=document.createElement('small');
  b.textContent=v[0];t.textContent=v[1];m.textContent=v[2];
  if(root.classList.contains('build-sanctuary')){
   const artifact=el.dataset.hudInfo==='artifact';
   const art=artifact?el.querySelector('.artifact-thumb')?.cloneNode(true):el.dataset.hudInfo==='relic'?el.querySelector('.bs-relic-art')?.cloneNode(true):null;
   if(art){art.classList.add(artifact?'build-tip-art':'build-tip-relic');tip.appendChild(art);}
  }
  tip.append(b,t,m);tip.hidden=false;owner=el;
  const r=el.getBoundingClientRect();tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-6,r.left+(r.width-tip.offsetWidth)/2))+'px';
  tip.style.top=Math.max(6,r.top-tip.offsetHeight-8)+'px';
 }
 document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const el=e.target.closest?.(selector);if(el&&el!==owner)show(el)});
 document.addEventListener('pointerout',e=>{if(owner&&!owner.contains(e.relatedTarget))hide()});
 document.addEventListener('focusin',e=>{const el=e.target.closest?.(selector);if(el)show(el)});
 document.addEventListener('focusout',e=>{if(owner&&!owner.contains(e.relatedTarget))hide()});
 document.addEventListener('click',e=>{const el=e.target.closest?.('[data-hud-info],.hero-run-symbol,.magic-crystal,.magic-spell:not(button)');if(el?.closest('.hud3,.bs-collection')){if(owner===el&&!tip.hidden&&e.pointerType==='touch')hide();else show(el)}else hide()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
 window.addEventListener('resize',hide);window.addEventListener('scroll',hide,true);
 const avatar=document.querySelector('#heroHud>.hero-run-symbol'),crystal=document.querySelector('#magicHud .magic-crystal');
 for(const [el,name] of [[avatar,'Warlord details'],[crystal,'Sorcerer details']])if(el){el.tabIndex=0;el.removeAttribute('aria-hidden');el.setAttribute('aria-label',name)}
 const shelf=document.querySelector('.command-dock');if(shelf)new MutationObserver(()=>{if(owner&&!owner.isConnected)hide();}).observe(shelf,{childList:true,subtree:true});
})();
