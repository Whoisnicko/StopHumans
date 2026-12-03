/* VIS.UI.1C.3 — raised greatsword guard using approved R3 windup pose. Visual only. */
const WINTER_REGENT=(()=>{
'use strict';
const data=Object.freeze({atlas:'assets/winter-regent-r3.png?v=1c2',cell:256,cols:4,pivotX:128,pivotY:208,width:86});
let enabled=true,ready=false,lastError=null,drawn=false,attempt=0,originalStance=false;try{const params=new URLSearchParams(location.search);enabled=params.get('warlord')!=='legacy';originalStance=params.get('stance')==='original';}catch(_){}
const image=new Image(),memory=new WeakMap();
const urls=[data.atlas,'assets/visual-lab/winter-regent-r3/atlas.png?v=1c2'];
function publish(){if(typeof document==='undefined')return;const el=document.getElementById('winterRegentStatus');if(!el)return;el.textContent='VIS.UI.1C.3 · '+(!enabled?(lastError?'LEGACY · '+lastError.stage+': '+lastError.message:'LEGACY solicitado'):drawn?(originalStance?'R3 · postura original':'R3 · guardia alta'):ready?'R3 listo · invocá con Q':lastError?'Atlas no disponible · '+lastError.message:'Cargando atlas R3');el.title=JSON.stringify(status());}
function retry(message){ready=false;if(++attempt<urls.length){image.src=urls[attempt];return;}lastError={stage:'asset',message};publish();}
image.onload=()=>{if(image.naturalWidth===1024&&image.naturalHeight===512){ready=true;lastError=null;publish();}else retry('Dimensiones inesperadas '+image.naturalWidth+'×'+image.naturalHeight);};
image.onerror=()=>retry('No se pudo cargar '+urls[attempt]);if(enabled)image.src=urls[0];
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',publish);
const canDraw=()=>enabled&&ready;
function motion(h,t,reduced,descending,preview,effects,r){
 const guard=originalStance?0:4;
 if(reduced||preview&&!descending)return guard;
 if(descending)return originalStance?(h.descentProgress>=.34?4:2):4;
 if(h.martial?.charge)return 4;
 if(h.lunge>0)return h.lunge>.13?(effects?5:6):h.lunge>.05?6:(originalStance?7:4);
 if(h.martial?.storm&&r){const age=t-r.stormAt;if(age<.10)return effects?5:6;if(age<.20)return 6;if(age<.30&&originalStance)return 7;return 4;}
 if(r&&t-r.castAt<.22)return 4;
 if(!originalStance)return 4;
 return h.moving?2+(Math.floor(t/.23)%2+2)%2:(Math.floor(t/.58)%2+2)%2;
}
function sample(h,t){
 let r=memory.get(h);const pulses=h.martial?.storm?.pulses,cd=h.martial?.cooldowns||{};
 if(!r){r={hp:h.hp,pulses,cd:{...cd},hitAt:-Infinity,castAt:-Infinity,stormAt:pulses!==undefined?t:-Infinity,deadAt:null};memory.set(h,r);}
 if(h.hp<r.hp&&h.hp>0)r.hitAt=t;
 if(pulses!==undefined&&pulses!==r.pulses)r.stormAt=t;
 if(['cry','skin','pulse'].some(k=>(cd[k]||0)>(r.cd[k]||0)+.01))r.castAt=t;
 r.hp=h.hp;r.pulses=pulses;r.cd={...cd};return r;
}
function tile(c,frame){const k=data.width/data.cell;c.imageSmoothingEnabled=false;c.drawImage(image,(frame%data.cols)*data.cell,Math.floor(frame/data.cols)*data.cell,data.cell,data.cell,-data.pivotX*k,24-data.pivotY*k,data.width,data.width);}
function bodyUnsafe(h,t,descending,c,preview,reduced){
 const effects=typeof prefs==='undefined'||prefs.effects!=='off',r=preview||descending?null:sample(h,t);
 const frame=motion(h,t,reduced,descending,preview,effects,r);
 c.save();try{
  // Small procedural step motion only: R3 has no raised-sword walk frames.
  if(!originalStance&&!reduced&&!preview&&!descending&&h.moving&&frame===4&&!h.martial?.charge&&!h.martial?.storm&&!h.lunge)c.translate(0,-Math.abs(Math.sin(t*13))*1.5);
  tile(c,frame);
 }finally{c.restore();}
 if(!drawn){drawn=true;publish();}return true;
}
function fallenUnsafe(h,t,c){
 if(!canDraw()||h?.status!=='fallen'||feelReduced()||prefs.effects==='off')return false;
 const r=memory.get(h);if(!r)return false;
 if(r.deadAt===null)r.deadAt=t;const q=Math.max(0,(t-r.deadAt)/.48);if(q>=1)return false;
 c.save();try{c.translate(Math.round(h.x),Math.round(h.y)+17);c.globalAlpha=1-q;c.scale(h.facing===-1?-1:1,1);c.rotate(q*1.2);c.translate(0,-17);tile(c,7);}finally{c.restore();}return true;
}
function fail(e,stage){enabled=false;lastError={stage,message:String(e?.message||e)};console.warn('[Winter Regent] Original renderer restored:',lastError);publish();}
function body(...args){if(typeof WINTER_REGENT_R31!=='undefined'&&WINTER_REGENT_R31.draw(...args))return true;if(!canDraw())return false;try{return bodyUnsafe(...args);}catch(e){fail(e,'render');return false;}}
function fallen(...args){if(!canDraw())return false;try{return fallenUnsafe(...args);}catch(e){fail(e,'fallen');return false;}}
function status(){return {enabled,ready,drawn,attempt,lastError,stance:originalStance?'original':'high-guard'};}
return Object.freeze({body,fallen,canDraw,motion,status});
})();
