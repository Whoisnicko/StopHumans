/* VIS.UI.1D.C — experimental visual-only slash study. Coordinates measured in the approved R3.1 atlas. */
const SlashStudy=(()=>{
'use strict';
const timings=Object.freeze([0,.012,.024,.036,.048,.060,.072,.096,.122,.154,.192,.232]),duration=.28;
const variants=Object.freeze([
 {id:'a',name:'Acero frío',rgb:'160,211,235',core:'236,249,255',width:9,life:.065,opacity:.72,shards:0},
 {id:'b',name:'Frost Cleave',rgb:'43,173,231',core:'210,247,255',width:18,life:.105,opacity:.78,shards:8},
 {id:'c',name:'Winter Rupture',rgb:'50,126,215',core:'230,250,255',width:28,life:.15,opacity:.9,shards:15}
]);
// [time, blade tip x, tip y, inner blade x, inner blade y] in 384x256 atlas cells.
// Intermediate positions describe the projected horizontal sweep, not new body poses.
const track=Object.freeze([[.036,28,126,145,127],[.048,80,144,179,132],[.060,150,140,235,126],[.066,235,149,248,130],[.072,338,119,259,119],[.096,366,98,273,106],[.122,324,112,254,127]]);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function frameAt(t){if(t<0||t>=duration)return 0;let f=0;for(let j=1;j<timings.length;j++)if(t>=timings[j])f=j;return f;}
function point(t){if(t<=track[0][0])return track[0].slice(1);for(let i=1;i<track.length;i++){const a=track[i-1],b=track[i];if(t<=b[0]){const q=(t-a[0])/(b[0]-a[0]);return a.slice(1).map((v,j)=>v+(b[j+1]-v)*q);}}return track.at(-1).slice(1);}
function alphaAt(t,age,life){return clamp(1-(t-age)/life,0,1);}
function trail(c,t,v,intensity=1,particles=true){
 if(t<.048||t>.122+v.life||!v||intensity<=0)return;
 const end=Math.min(t,.122),start=Math.max(.036,t-v.life),count=28;
 if(end<=start)return;
 c.save();try{c.lineCap='round';c.lineJoin='round';
 for(let i=1;i<=count;i++){
  const a=start+(end-start)*(i-1)/count,b=start+(end-start)*i/count,p=point(a),q=point(b),alpha=alphaAt(t,(a+b)*.5,v.life)*v.opacity*intensity;
  const inner=(pt)=>[pt[0]+(pt[2]-pt[0])*.24,pt[1]+(pt[3]-pt[1])*.24];
  const ip=inner(p),iq=inner(q);
  c.fillStyle='rgba('+v.rgb+','+(alpha*.44)+')';c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.lineTo(iq[0],iq[1]+v.width*.65);c.lineTo(ip[0],ip[1]+v.width*.65);c.closePath();c.fill();
  c.strokeStyle='rgba('+v.rgb+','+(alpha*.30)+')';c.lineWidth=v.width;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke();
  c.strokeStyle='rgba('+v.core+','+(alpha*.8)+')';c.lineWidth=v.id==='a'?2:3;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke();
 }
 if(particles&&v.shards&&t>=.072){for(let i=0;i<v.shards;i++){
  const born=.072+(i%5)*.009,age=t-born;if(age<0||age>v.life)continue;
  const p=point(born),direction=((i*47)%17-8)/8,x=p[0]+(25+((i*19)%53))*age*5,y=p[1]+direction*age*100,sz=2+(i%3),a=(1-age/v.life)*intensity*.85;
  c.fillStyle='rgba('+v.core+','+a+')';c.beginPath();c.moveTo(x,y-sz);c.lineTo(x+sz*.7,y);c.lineTo(x,y+sz);c.lineTo(x-sz*.7,y);c.closePath();c.fill();
 }}
 }finally{c.restore();}
}
return Object.freeze({timings,duration,variants,track,frameAt,point,trail});
})();
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{
'use strict';
const $=id=>document.getElementById(id),S=SlashStudy,panels=[...document.querySelectorAll('canvas[data-variant]')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
let atlas=null,raf=0,playing=false,t=0,prev=0,source='';const cycle=.76;
function render(){const facing=Number($('facing').value),zoom=Number($('zoom').value),intensity=Number($('intensity').value),fx=$('fx').checked,particles=$('particles').checked;
 $('time').value=Math.round(t*1000);$('clock').textContent=Math.round(t*1000)+' ms · pose '+(S.frameAt(t)+1)+'/12';$('strength').textContent=Math.round(intensity*100)+'%';
 for(const canvas of panels){const c=canvas.getContext('2d'),variant=S.variants.find(v=>v.id===canvas.dataset.variant),k=.30*zoom,W=canvas.width,H=canvas.height;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.fillStyle='#202d38';c.fillRect(0,0,W,H);c.fillStyle='#293b44';c.fillRect(0,H*.72,W,H*.28);
 c.save();c.translate(W*.5,H*.72);c.scale(k*facing,k);c.fillStyle='rgba(7,13,22,.55)';c.beginPath();c.ellipse(0,0,48,13,0,0,Math.PI*2);c.fill();c.translate(-192,-224);c.imageSmoothingEnabled=false;
 if(fx&&atlas)S.trail(c,t,variant,intensity,particles);
 if(atlas){const f=S.frameAt(t);c.drawImage(atlas,(f%4)*384,Math.floor(f/4)*256,384,256,0,0,384,256);}else{c.fillStyle='#70889a';c.fillRect(170,90,42,134);c.fillStyle='#bed1e0';c.fillRect(40,145,155,7);}
 c.restore();
 }
}
function stop(){playing=false;cancelAnimationFrame(raf);$('play').textContent='Reproducir';}
function tick(now){if(!playing)return;t+=(now-prev)/1000*Number($('speed').value);prev=now;if(t>=cycle){if($('loop').checked)t%=cycle;else{t=cycle;stop();render();return;}}render();raf=requestAnimationFrame(tick);}
function play(reset=false){if(!atlas)return;if(reset||t>=cycle)t=0;stop();playing=true;prev=performance.now();$('play').textContent='Pausar';raf=requestAnimationFrame(tick);}
$('play').onclick=()=>playing?stop():play();$('attack').onclick=()=>play(true);$('step').onclick=()=>{stop();t=[...S.timings,S.duration,.35,.45,cycle].find(x=>x>t+.0001)??0;render();};
$('time').oninput=()=>{stop();t=Number($('time').value)/1000;render();};$('reset').onclick=()=>{stop();t=0;render();};
for(const id of ['zoom','facing','intensity','fx','particles'])$(id).oninput=render;
if(reduced.matches){$('loop').checked=false;$('speed').value='.25';}
async function adopt(blob,from){const url=URL.createObjectURL(blob);try{const im=new Image();await new Promise((res,rej)=>{im.onload=res;im.onerror=()=>rej(Error('PNG inválido'));im.src=url;});if(im.naturalWidth!==1536||im.naturalHeight!==768)throw Error('El atlas debe medir 1536 × 768');atlas=im;source=from;$('status').textContent='R3.1 cargado · '+from+' · 12 poses reales';for(const id of ['play','attack','step'])$(id).disabled=false;render();return true;}finally{URL.revokeObjectURL(url);}}
async function cached(){if(!window.indexedDB)return null;return new Promise((resolve,reject)=>{const q=indexedDB.open('stophumans-visual-r31',1);q.onupgradeneeded=()=>q.result.createObjectStore('assets');q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('assets','readonly'),r=tx.objectStore('assets').get('atlas');tx.oncomplete=()=>{db.close();resolve(r.result);};tx.onabort=tx.onerror=()=>{db.close();reject(tx.error);};};});}
let manual=false;
$('upload').onchange=async()=>{const b=$('upload').files[0];if(!b)return;manual=true;stop();try{await adopt(b,'PNG importado');}catch(e){$('status').textContent=e.message;}};
(async()=>{try{const b=await cached();if(b&&!manual){await adopt(b,'atlas guardado en el navegador');return;}}catch(_){}try{const r=await fetch('assets/winter-regent-r31-atlas.png');if(!manual&&r.ok&&r.headers.get('content-type')?.includes('image/')){await adopt(await r.blob(),'servidor');return;}}catch(_){}if(!manual)$('status').textContent='Importá el PNG R3.1 aprobado. El marcador gris no es el personaje final.';})();
function review(){return JSON.stringify({project:'Stop Humans!',phase:'VIS.UI.1D.C',revision:'R3.1',variant:$('variant').value,decision:$('decision').value,notes:$('notes').value,intensity:Number($('intensity').value),particles:$('particles').checked,atlasSource:source,frame:S.frameAt(t)+1,timeMs:Math.round(t*1000)},null,2);}
$('copy').onclick=async()=>{const v=review();$('result').value=v;try{await navigator.clipboard.writeText(v);$('reviewStatus').textContent='Copiado.';}catch(_){$('reviewStatus').textContent='Copiá el JSON del cuadro.';}};
$('export').onclick=()=>{const u=URL.createObjectURL(new Blob([review()],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='winter-regent-1dc-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};render();
});
