/* VIS.UI.1C: approved R3, visual-only. Original Warlord fallback. */
const WINTER_REGENT=(()=>{
'use strict';
const data=Object.freeze({atlas:'assets/visual-lab/winter-regent-r3/atlas.png',cell:256,cols:4,pivotX:128,pivotY:208,width:86});
let enabled=true,ready=false,lastError=null;try{enabled=new URLSearchParams(location.search).get('warlord')!=='legacy';}catch(_){}
const image=new Image(),memory=new WeakMap();
image.onload=()=>{ready=image.naturalWidth===1024&&image.naturalHeight===512;};
image.onerror=()=>{ready=false;};if(enabled)image.src=data.atlas;
const canDraw=()=>enabled&&ready;
function motion(h,t,reduced,descending,preview,effects,r){
 if(reduced||preview&&!descending)return 0;
 if(descending)return h.descentProgress>=.34?4:2;
 if(h.martial?.charge)return 4;
 if(h.lunge>0)return h.lunge>.13?(effects?5:6):h.lunge>.05?6:7;
 if(h.martial?.storm&&r){const age=t-r.stormAt;if(age<.10)return effects?5:6;if(age<.20)return 6;if(age<.30)return 7;return 4;}
 if(r&&t-r.castAt<.22)return 4;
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
function renderUnsafe(h,t,air,descending,c,preview){
 if(!canDraw())return false;
 const reduced=!preview&&(feelReduced()||frostFrozen(h)),p=preview?{branch:null}:championHeroPose(h,t,descending);
 const effects=typeof prefs==='undefined'||prefs.effects!=='off',r=preview||descending?null:sample(h,t);
 const z=reduced||preview&&!descending?0:Math.max(0,air||0),frame=motion(h,t,reduced,descending,preview,effects,r);
 c.save();try{
 c.translate(Math.round(h.x),Math.round(h.y));c.fillStyle='#0a1017';c.globalAlpha=descending?.25:.55;c.beginPath();c.ellipse(0,17,Math.max(9,19-z*.11),5,0,0,Math.PI*2);c.fill();c.globalAlpha=1;
 c.strokeStyle=p.branch||'#e4b675';c.lineWidth=1.3;c.beginPath();c.ellipse(0,14,20,7,0,Math.PI*2);c.stroke();
 c.translate(0,-z);c.save();try{c.scale(h.facing===-1?-1:1,1);tile(c,frame);if(effects&&!reduced&&(h.flash>0||(r&&t-r.hitAt<.12))){c.globalAlpha=.45;tile(c,frame);}}finally{c.restore();}
 if(!descending&&!preview){const d=talentHeroStats(h);c.fillStyle='#15191f';c.fillRect(-22,-48,44,5);c.fillStyle='#cf624d';c.fillRect(-21,-47,42*Math.max(0,Math.min(1,h.hp/d.maxHp)),3);c.font='700 9px Georgia,serif';c.textAlign='center';c.textBaseline='bottom';c.fillStyle='#f3d6a2';c.fillText('WARLORD',0,-50);}
 }finally{c.restore();}return true;
}
function fallenUnsafe(h,t,c){
 if(!canDraw()||h?.status!=='fallen'||feelReduced()||prefs.effects==='off')return false;
 const r=memory.get(h);if(!r)return false;
 if(r.deadAt===null)r.deadAt=t;const q=Math.max(0,(t-r.deadAt)/.48);if(q>=1)return false;
 c.save();try{c.translate(Math.round(h.x),Math.round(h.y)+17);c.globalAlpha=1-q;c.scale(h.facing===-1?-1:1,1);c.rotate(q*1.2);c.translate(0,-17);tile(c,7);}finally{c.restore();}return true;
}
function fail(e,stage){enabled=false;lastError={stage,message:String(e?.message||e)};console.warn('[Winter Regent] Original renderer restored:',lastError);}
function render(...args){if(!canDraw())return false;try{return renderUnsafe(...args);}catch(e){fail(e,'render');return false;}}
function fallen(...args){if(!canDraw())return false;try{return fallenUnsafe(...args);}catch(e){fail(e,'fallen');return false;}}
function status(){return {enabled,ready,lastError};}
return Object.freeze({render,fallen,canDraw,motion,status});
})();
