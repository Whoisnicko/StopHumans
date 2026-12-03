/* VIS.UI.1D.B — 12-frame experimental R3.1; visual only. */
const WINTER_REGENT_R31=(()=>{
'use strict';
const config=Object.freeze({cols:4,rows:3,w:384,h:256,pivotX:192,pivotY:224,scale:.30,attackDuration:.28,asset:'assets/winter-regent-r31-atlas.png'});
const mem=new WeakMap();let atlas=null,source='',error='',drawn=false;let generation=0;
let enabled=true;try{enabled=new URLSearchParams(location.search).get('stance')!=='original'&&new URLSearchParams(location.search).get('warlord')!=='legacy';}catch(_){}
const status=()=>({enabled,ready:!!atlas,source,error,drawn});
function update(){const el=document.getElementById('r31Status');if(el)el.textContent='R3.1 · '+(!enabled?'desactivado':atlas?(drawn?'12 poses activas':'Atlas listo · invocá con Q'):(error||'Importá el atlas PNG · R3 de respaldo'));}
function decode(blob){return new Promise((resolve,reject)=>{const url=URL.createObjectURL(blob),im=new Image();im.onload=()=>{URL.revokeObjectURL(url);if(im.naturalWidth!==config.cols*config.w||im.naturalHeight!==config.rows*config.h)reject(new Error('Atlas debe medir 1536 × 768'));else resolve(im);};im.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('PNG inválido'));};im.src=url;});}
async function adopt(blob,from){const ticket=++generation;try{const im=await decode(blob);if(ticket!==generation)return false;atlas=im;source=from;drawn=false;error='';update();return true;}catch(e){if(ticket===generation){error=String(e.message||e);update();}return false;}}
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open('stophumans-visual-r31',1);req.onupgradeneeded=()=>req.result.createObjectStore('assets');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function stored(write,blob){const db=await openDB();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('assets',write?'readwrite':'readonly'),store=tx.objectStore('assets'),r=write?store.put(blob,'atlas'):store.get('atlas');tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{db.close();}}
async function init(){if(!enabled){update();return;}const ticket=generation;try{const b=await stored(false);if(b&&ticket===generation){if(await adopt(b,'local'))return;}}catch(_){}if(ticket!==generation)return;try{const r=await fetch(config.asset,{cache:'no-cache'});if(r.ok&&r.headers.get('content-type')?.includes('image/')&&ticket===generation)await adopt(await r.blob(),'server');}catch(_){}update();}
function ui(){const input=document.getElementById('r31Upload'),reset=document.getElementById('r31Reset');if(!input)return;input.disabled=!enabled;input.onchange=async()=>{const b=input.files[0];if(!b)return;if(await adopt(b,'local')){try{await stored(true,b);}catch(_){error='Atlas activo, no se pudo guardar localmente';update();}}input.value='';};reset.onclick=async()=>{generation++;atlas=null;drawn=false;source='';error='';try{await stored(true,null);}catch(_){}update();};init();}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ui);else ui();}
function frameAt(age){if(age<0||age>=config.attackDuration)return 0;const boundaries=[0,.012,.024,.036,.048,.060,.072,.096,.122,.154,.192,.232];let idx=0;for(let j=1;j<boundaries.length;j++)if(age>=boundaries[j])idx=j;return idx;}
function choose(h,t,descending,preview,reduced){
 if(descending||preview||reduced)return 0;
 let r=mem.get(h);if(!r){r={lunge:0,pulses:undefined,started:-Infinity};mem.set(h,r);}
 const l=Number(h.lunge)||0,p=h.martial?.storm?.pulses;
 if(l>0&&(r.lunge<=0||l>r.lunge+.015))r.started=t-Math.max(0,.20-l);
 else if(p!==undefined&&p!==r.pulses)r.started=t;
 r.lunge=l;r.pulses=p;return frameAt(t-r.started);
}
function draw(h,t,descending,c,preview,reduced){
 if(!enabled||!atlas)return false;
 try{const k=config.scale,f=choose(h,t,descending,preview,reduced);c.save();try{c.imageSmoothingEnabled=false;if(h.moving&&!preview&&!descending&&!reduced&&f===0)c.translate(0,-Math.abs(Math.sin(t*12))*.8);c.drawImage(atlas,(f%4)*config.w,Math.floor(f/4)*config.h,config.w,config.h,-config.pivotX*k,24-config.pivotY*k,config.w*k,config.h*k);}finally{c.restore();}
 if(!drawn){drawn=true;update();}return true;}catch(e){atlas=null;error='Error de dibujo: '+String(e.message||e);update();return false;}
}
return Object.freeze({draw,choose,frameAt,status});
})();
