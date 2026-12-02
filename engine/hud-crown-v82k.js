/* V7.82K: one continuous regional painting; preserve the playable coordinate system. */
(function(){
 'use strict';
 const wrap=document.querySelector('.wrap'), lane=wrap?.querySelector('#lane');
 if(!wrap||!lane||!wrap.classList.contains('v82f')||new URLSearchParams(location.search).get('hudcrown')==='classic'||typeof drawInkBackdrop!=='function')return;
 const viewport=lane.querySelector('#battleViewport');
 const field=viewport?.querySelector('#cv');
 if(!field)return;
 wrap.classList.add('v82k');
 const emblem=wrap.querySelector('.game-brand .official-logo');
 function logoReady(){if(emblem?.naturalWidth>0)wrap.classList.add('v82k-logo');}
 if(emblem){emblem.addEventListener('load',logoReady);emblem.addEventListener('error',()=>wrap.classList.remove('v82k-logo'));if(emblem.complete)logoReady();}
 const ribbon=document.createElement('canvas');ribbon.className='v82k-terrain';ribbon.setAttribute('aria-hidden','true');
 const ribbonCtx=ribbon.getContext('2d');
 const fieldLayer=document.createElement('canvas'), layerCtx=fieldLayer.getContext('2d');
 if(!ribbonCtx||!layerCtx)return;
 let crown=null,dirty=true,geometry=null,cache=null,lastSize='',observed=null;
 const invalidate=()=>{dirty=true;};
 const ro=typeof ResizeObserver==='function'?new ResizeObserver(invalidate):null;
 if(ro){ro.observe(wrap);ro.observe(viewport);ro.observe(field);}
 new MutationObserver(invalidate).observe(wrap,{attributes:true,attributeFilter:['class']});
 new MutationObserver(invalidate).observe(lane,{childList:true});
 window.addEventListener('resize',invalidate);
 const active=()=>wrap.matches('.hud3.v82-field.v82f.v82k');
 function sourceFor(region){
  switch(region){
   case 'forest':return typeof forestBattlefieldArt!=='undefined'?forestBattlefieldArt:null;
   case 'frozen':return typeof frozenBattlefieldArt!=='undefined'?frozenBattlefieldArt:null;
   case 'ashen':return typeof ashenBattlefieldArt!=='undefined'?ashenBattlefieldArt:null;
   case 'cathedral':return typeof cathedralBattlefieldArt!=='undefined'?cathedralBattlefieldArt:null;
   default:return typeof battlefieldArt!=='undefined'?battlefieldArt:null;
  }
 }
 function measure(){
  dirty=false;geometry=null;
  crown=lane.querySelector('.v82-crown');if(!crown)return;
  if(crown!==observed){if(observed)ro?.unobserve(observed);ro?.observe(crown);observed=crown;}
  if(ribbon.parentNode!==crown)crown.insertBefore(ribbon,crown.firstChild);
  const c=crown.getBoundingClientRect(), f=field.getBoundingClientRect();
  // The canvas's backing store includes the hidden reserve; only its visible width is used here.
  if(c.width<1||c.height<1||f.width<1||f.height<1)return;
  const gap=f.top-c.bottom;
  // CSS top-aligns the field; a large gap means layout is not yet settled. Fail safely.
  if(Math.abs(gap)>3)return;
  const left=f.left-c.left, h=f.top-c.top;
  if(h<1||left<-2||left+f.width>c.width+2)return;
  ribbon.style.left=left+'px';ribbon.style.width=f.width+'px';ribbon.style.height=h+'px';
  const dpr=Math.max(1,Math.min(2,devicePixelRatio||1,Math.sqrt(1800000/(f.width*h))));
  const rw=Math.max(1,Math.round(f.width*dpr)),rh=Math.max(1,Math.round(h*dpr));
  if(ribbon.width!==rw)ribbon.width=rw;if(ribbon.height!==rh)ribbon.height=rh;
  geometry={w:f.width,h,fieldHeight:f.height,rw,rh};
 }
 function clear(){if(crown?.classList.contains('v82k-continuous'))crown.classList.remove('v82k-continuous');cache=null;}
 function paint(W){
  if(!active()||typeof S==='undefined'||!S){clear();return false;}
  const sig=field.style.width+'|'+field.style.height+'|'+field.width+'|'+field.height;
  if(sig!==lastSize){lastSize=sig;dirty=true;}
  if(dirty)measure();if(!geometry||!crown?.isConnected){clear();return false;}
  const region=biomeId(S),src=sourceFor(region), sw=src?.naturalWidth||src?.width, sh=src?.naturalHeight||src?.height;
  if(!src||!sw||!sh){clear();return false;}
  const {w,h,fieldHeight,rw,rh}=geometry;
  // Allocate only the upper decorative fifth of the original painting across the rail
  // and the upper fifth of the visible field. The remainder is rendered at its original
  // world coordinates. No repeated source rows, and no terrain mechanic is transformed.
  const cut=WORLD_H*.20, sourceCut=sh*.20;
  const logicalRail=h*LOGIC_H/fieldHeight;
  const split=sourceCut*logicalRail/(logicalRail+cut);
  const key=[region,W,WORLD_H,w,h,fieldHeight,rw,rh].join('|');
  if(!cache||cache.key!==key||cache.source!==src){
   // Preserve native art detail in both axes within the existing static layer budget.
   const fw=Math.min(1600,Math.max(Math.ceil(W),sw)),fh=Math.min(1000,Math.max(Math.ceil(WORLD_H),sh));
   if(fieldLayer.width!==fw)fieldLayer.width=fw;if(fieldLayer.height!==fh)fieldLayer.height=fh;
   layerCtx.setTransform(fw/W,0,0,fh/WORLD_H,0,0);layerCtx.imageSmoothingEnabled=false;
   layerCtx.clearRect(0,0,W,WORLD_H);
   // Clip exactly at the partition to avoid a hairline between the two source regions.
   layerCtx.drawImage(src,0,split,sw,sourceCut-split,0,0,W,cut);
   layerCtx.drawImage(src,0,sourceCut,sw,sh-sourceCut,0,cut,W,WORLD_H-cut);
   // Zone outlines/labels are drawn at original coordinates, not baked into the moved scenery.
   if(region!=='valley')biomeDraw(W,layerCtx);
   ribbonCtx.setTransform(1,0,0,1,0,0);ribbonCtx.imageSmoothingEnabled=false;
   ribbonCtx.clearRect(0,0,rw,rh);ribbonCtx.drawImage(src,0,0,sw,split,0,0,rw,rh);
   cache={key,source:src};crown.classList.add('v82k-continuous');
  }
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(fieldLayer,0,0,W,WORLD_H);ctx.restore();return true;
 }
 const original=drawInkBackdrop;
 drawInkBackdrop=function(W){try{if(paint(W))return;}catch(e){clear();}return original.apply(this,arguments);};
})();
