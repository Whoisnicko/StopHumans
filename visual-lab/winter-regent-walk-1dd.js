/* VIS.UI.1D.D — isolated locomotion comparison. Same approved R3.1 anchor and scale. */
const WalkStudy=(()=>{
'use strict';
const data=Object.freeze({cellW:384,cellH:256,cols:4,count:12,anchorX:192,anchorY:224,scale:.30,defaultCycle:.96});
const attackTimes=Object.freeze([0,.012,.024,.036,.048,.060,.072,.096,.122,.154,.192,.232]);
function walkFrame(t,cycle=data.defaultCycle){return Math.floor(((t%cycle+cycle)%cycle)/cycle*data.count)%data.count;}
function attackFrame(t){if(t<0||t>=.28)return 0;let f=0;for(let j=1;j<attackTimes.length;j++)if(t>=attackTimes[j])f=j;return f;}
function state(t,mode,cycle,side){const move=mode==='walk'||(mode==='sequence'&&t>=.35&&t<.35+2*cycle),a=.35+2*cycle+.18;
 if(mode==='sequence'&&t>=a&&t<a+.28)return {type:'attack',frame:attackFrame(t-a),bob:0};
 if(move){let dt=mode==='sequence'?t-.35:t;return {type:side==='b'?'walk':'guard',frame:side==='b'?walkFrame(dt,cycle):0,bob:side==='a'?-Math.abs(Math.sin(dt*12))*.8:0};}
 return {type:'guard',frame:0,bob:0};}
return Object.freeze({data,walkFrame,attackFrame,state});
})();
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{
'use strict';
const $=id=>document.getElementById(id),S=WalkStudy,canvases=[$('a'),$('b')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
let walk=null,guard=null,t=0,last=0,playing=false,raf=0,walkSource='',guardSource='';
const cadence=()=>Number($('cadence').value),limit=()=> $('mode').value==='sequence'?(.35+2*cadence()+.18+.28+.4):cadence();
function status(){ $('status').textContent='R3.1 ataque: '+(guard?guardSource:'pendiente')+' · marcha nueva: '+(walk?walkSource:'importar PNG 1536 × 768');for(const id of ['play','step','restart'])$(id).disabled=!(walk&&guard);}
async function decode(blob){const url=URL.createObjectURL(blob);try{const im=new Image();await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=()=>reject(Error('PNG inválido'));im.src=url;});if(im.naturalWidth!==1536||im.naturalHeight!==768)throw Error('Dimensiones esperadas: 1536 × 768');return im;}finally{URL.revokeObjectURL(url);}}
async function localDB(name,write,key,blob){return new Promise((resolve,reject)=>{const req=indexedDB.open(name,1);req.onupgradeneeded=()=>req.result.createObjectStore('assets');req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,tx=db.transaction('assets',write?'readwrite':'readonly'),r=write?tx.objectStore('assets').put(blob,key):tx.objectStore('assets').get(key);tx.oncomplete=()=>{db.close();resolve(r.result);};tx.onerror=tx.onabort=()=>{db.close();reject(tx.error);};};});}
async function adopt(blob,kind,source){const im=await decode(blob);if(kind==='walk'){walk=im;walkSource=source;}else{guard=im;guardSource=source;}status();render();}
const manual={walk:false,guard:false};
for(const kind of ['walk','guard'])$('upload-'+kind).onchange=async()=>{const b=$('upload-'+kind).files[0];if(!b)return;manual[kind]=true;stop();try{await adopt(b,kind,'PNG importado');if(kind==='walk')try{await localDB('stophumans-visual-walk',true,'atlas',b);}catch(_){} }catch(e){$('status').textContent=e.message;}};
async function load(kind){try{const b=await localDB(kind==='walk'?'stophumans-visual-walk':'stophumans-visual-r31',false,'atlas');if(b&&!manual[kind]){await adopt(b,kind,'guardado en el navegador');return;}}catch(_){}if(manual[kind])return;try{const r=await fetch('assets/'+(kind==='walk'?'winter-regent-r31-walk-atlas.png':'winter-regent-r31-atlas.png'));if(!manual[kind]&&r.ok&&r.headers.get('content-type')?.includes('image/'))await adopt(await r.blob(),kind,'servidor');}catch(_){}status();}
function render(){const mode=$('mode').value,cycle=cadence(),zoom=Number($('zoom').value),dir=Number($('facing').value),k=S.data.scale*zoom;
 $('time').max=Math.round(limit()*1000);$('time').value=Math.round(t*1000);$('clock').textContent=Math.round(t*1000)+' ms';$('cadenceLabel').textContent=Math.round(cycle*1000)+' ms / ciclo';
 for(let j=0;j<2;j++){const canvas=canvases[j],c=canvas.getContext('2d'),W=canvas.width,H=canvas.height,s=S.state(t,mode,cycle,j?'b':'a'),im=s.type==='walk'?walk:guard;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.fillStyle='#202c38';c.fillRect(0,0,W,H);c.fillStyle='#2c3d43';c.fillRect(0,H*.70,W,H*.30);
 if($('grid').checked){c.strokeStyle='#52656f';c.lineWidth=1;c.setLineDash([4,6]);c.beginPath();c.moveTo(0,H*.70);c.lineTo(W,H*.70);c.moveTo(W/2,20);c.lineTo(W/2,H-20);c.stroke();c.setLineDash([]);}
 c.save();c.translate(W*.5,H*.70);c.scale(k*dir,k);c.fillStyle='rgba(8,12,18,.45)';c.beginPath();c.ellipse(0,0,42,10,0,0,Math.PI*2);c.fill();c.translate(-192,-224+s.bob/k);
 c.imageSmoothingEnabled=false;if(im)c.drawImage(im,(s.frame%4)*384,Math.floor(s.frame/4)*256,384,256,0,0,384,256);else{c.fillStyle='#8298a4';c.fillRect(166,80,45,144);c.fillStyle='#bac6d0';c.fillRect(40,132,160,9);}
 c.restore();$(j?'frameB':'frameA').textContent=s.type==='walk'?'Marcha '+(s.frame+1)+'/12':s.type==='attack'?'Ataque R3.1 '+(s.frame+1)+'/12':'Guardia R3.1'+(s.bob?' · movimiento simulado':'');}
}
function stop(){playing=false;cancelAnimationFrame(raf);$('play').textContent='Reproducir';}
function tick(now){if(!playing)return;t+=(now-last)/1000*Number($('speed').value);last=now;if(t>=limit()){if($('loop').checked)t%=limit();else{t=limit();stop();render();return;}}render();raf=requestAnimationFrame(tick);}
function play(reset){if(!walk||!guard)return;stop();if(reset||t>=limit())t=0;playing=true;last=performance.now();$('play').textContent='Pausar';raf=requestAnimationFrame(tick);}
$('play').onclick=()=>playing?stop():play(false);$('restart').onclick=()=>play(true);
$('step').onclick=()=>{stop();t=(t+cadence()/12)%limit();render();};$('time').oninput=()=>{stop();t=Number($('time').value)/1000;render();};
for(const id of ['zoom','facing','grid'])$(id).oninput=render;for(const id of ['mode','cadence'])$(id).oninput=()=>{stop();t=0;render();};
if(reduced.matches){$('loop').checked=false;$('speed').value='.25';}
function review(){return JSON.stringify({project:'Stop Humans!',phase:'VIS.UI.1D.D',revision:'R3.1-walk',variant:'b',decision:$('decision').value,notes:$('notes').value,cycleMs:Math.round(cadence()*1000),frames:12,mode:$('mode').value,walkSource,guardSource},null,2);}
$('copy').onclick=async()=>{const v=review();$('result').value=v;try{await navigator.clipboard.writeText(v);$('reviewStatus').textContent='Copiado.';}catch(_){$('reviewStatus').textContent='Copiá el JSON del cuadro.';}};
$('export').onclick=()=>{const u=URL.createObjectURL(new Blob([review()],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='winter-regent-1dd-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
status();render();load('guard');load('walk');
});
