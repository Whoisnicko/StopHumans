/* VIS.UI.1D.G.5 — approved G.3.4 weighted choreography, production adapter.
   Gameplay keeps the existing per-hit damage and cycle budget. */
const WR31_COMBO_LIVE=(()=>{
'use strict';
const F=WR31_FLOW,P=WR31_COMBO_POLISH,I=WR31_SERIOUS_ICE,Q=WR31_QUICK_COMBO;
let enabled=true;try{enabled=new URLSearchParams(location.search).get('wr31flow')!=='off';}catch(_){}
const images={},failed={};let started=false,cache=null;
function active(h){return enabled&&typeof WR31_COMBO!=='undefined'&&WR31_COMBO.active(h)&&!(typeof S!=='undefined'&&S?.momentumLab);}
function timing(stage,interval){
 const factor=Math.max(.001,Number(interval)||.8)/.8;
 return {flow:true,stage,contact:F.contacts[stage-1]*factor,hold:0,heavy:stage===3,duration:F.step*factor,cooldown:(stage===3?F.step+F.recovery:F.step)*factor,factor};
}
function prepare(){
 if(started||!enabled||typeof Image==='undefined'||typeof document==='undefined')return;
 started=true;const sheet={...WR31_CHOREOGRAPHY.sheet,...WR31_GROUND_SLAM.sheet,...P.sheet,...I.sheet};
 Promise.all(Object.entries(sheet).map(([key,d])=>new Promise(resolve=>{const im=new Image();im.onload=()=>{if(im.naturalWidth===d.w&&im.naturalHeight===d.h)images[key]=im;else failed[key]='dimensions';resolve();};im.onerror=()=>{failed[key]='load';resolve();};im.src=d.url;}))).then(()=>{
  if(!images.guard||!images.rend||!images.counter)return;
  const create=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  const schedule=f=>typeof requestIdleCallback==='function'?requestIdleCallback(f,{timeout:120}):setTimeout(f,16);
  return P.build(images,create,()=>{},schedule).then(v=>{cache=v;});
 }).catch(e=>{failed.bake=String(e?.message||e);});
}
function ready(){return !!cache&&!!images.guard&&!!images.rend&&!!images.counter;}
function status(){return {enabled,started,ready:ready(),cells:cache?.total||0,failed:{...failed},particles:Q.denseCount};}
function drawBody(c,h,preview=false,still=false,descending=false){
 if(!active(h)||preview||still||descending||h.martial?.charge||h.martial?.storm)return false;
 prepare();const v=WarlordPrecision.visual(h);if(!v||!v.timing.flow||!ready())return false;
 const age=F.map(v.timing.stage,v.age/v.timing.factor,true);
 c.save();try{if(prefs.effects!=='off'){c.globalAlpha*=prefs.effects==='soft'?.55:1;P.ribbon(c,v.timing.stage,age);c.globalAlpha=prefs.effects==='soft'?c.globalAlpha/.55:c.globalAlpha;}P.body(c,images,v.timing.stage,age,cache);return true;}finally{c.restore();}
}
function impactEvent(h,stage){
 const v=WarlordPrecision.visual(h);if(!active(h)||!ready()||!v?.timing.flow||v.timing.stage!==stage||typeof feelReduced==='function'&&feelReduced())return null;
 return {stage,factor:v.timing.factor,facing:h.facing===-1?-1:1};
}
function drawImpact(c,f,elapsed){
 if(!f.flowVisual||!ready())return false;
 if(f.stage!==3||prefs.effects==='off')return true;
 const v=f.flowVisual,t=elapsed/v.factor+F.contacts[2],age=F.map(3,t,true),frostTime=elapsed+Q.contacts[2],density=prefs.effects==='soft'?Q.originalCount:Q.denseCount;
 c.save();try{c.translate(f.x,f.y);c.scale(v.facing,1);if(prefs.effects==='soft')c.globalAlpha*=.55;
 Q.frost(c,frostTime,false,density);P.impactLayer(c,images,age,I.style,false);P.impactLayer(c,images,age,I.style,true);Q.frost(c,frostTime,true,density);
 }finally{c.restore();}return true;
}
return Object.freeze({active,timing,prepare,ready,status,drawBody,impactEvent,drawImpact});
})();