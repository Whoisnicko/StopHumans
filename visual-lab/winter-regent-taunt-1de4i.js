/* VIS.UI.1D.E.3: approved 9x12 VFX art, prepared into a single 2304x1728 texture. */
const AbilityArt=(()=>{
'use strict';
const ids=['cleave','storm','charge','cry','skin','rend','pulse','taunt','counter'],cell=192;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const config=Object.freeze({
 cleave:{w:128,h:81,x:31,y:-4,d:.43,start:.025,layer:'front'},
 storm:{w:110,h:110,x:0,y:0,d:.5,start:0,layer:'back'},
 charge:{w:110,h:55,x:0,y:-5,d:.50,start:0,layer:'back'},
 cry:{w:200,h:200,x:0,y:0,d:.8,start:0,layer:'back'},
 skin:{w:61,h:81,x:0,y:-12,d:5,start:0,layer:'front'},
 rend:{w:118,h:56,x:44,y:-9,d:.43,start:.025,layer:'front'},
 pulse:{w:156,h:156,x:0,y:0,d:.58,start:0,layer:'back'},
 taunt:{w:260,h:260,x:0,y:0,d:.8,start:0,layer:'back'},
 counter:{w:110,h:83,x:0,y:1,d:.40,start:0,layer:'front'}
});
function sample(id,t){
 const v=config[id];if(!v||t<v.start)return null;let age=t-v.start,frame,alpha=1,x=v.x,y=v.y;
 if(id==='storm'){if(t>=2)return null;age=t%.5;frame=Math.min(11,Math.floor(age/.5*12));}
 else if(id==='skin'){if(t>=5)return null;if(t<.32)frame=Math.min(4,Math.floor(t/.32*5));else if(t<4.65)frame=4+Math.floor((t-.32)*8)%4;else{frame=8+Math.min(3,Math.floor((t-4.65)/.35*4));alpha=clamp((5-t)/.35);}}
 else {if(age>=v.d)return null;frame=Math.min(11,Math.floor(age/v.d*12));if(id==='charge'){x=100*clamp(t/.22)-38;alpha=clamp((.5-t)/.22);} }
 const k=ids.indexOf(id);return {frame,sx:((k%3)*4+frame%4)*cell,sy:(Math.floor(k/3)*3+Math.floor(frame/4))*cell,w:v.w,h:v.h,x,y,alpha,layer:v.layer};
}
function draw(c,image,id,t,intensity,layer){const p=sample(id,t);if(!image||!p||p.layer!==layer)return false;c.save();try{c.globalAlpha=clamp(intensity)*p.alpha;c.imageSmoothingEnabled=true;c.drawImage(image,p.sx,p.sy,cell,cell,p.x-p.w/2,p.y-p.h/2,p.w,p.h);}finally{c.restore();}return true;}
return Object.freeze({ids,config,sample,draw});
})();

/* VIS.UI.1D.E.4I — Death's Challenge, visual-only study. */
const ChallengeStudy=(()=>{
 const times=Object.freeze([0,.05,.10,.15,.20,.24,.31,.40,.50,.58,.65,.72]),duration=.80,impact=.24,radius=130,end=4.35;
 const targets=Object.freeze([{x:72,y:-35},{x:87,y:46},{x:-78,y:-39},{x:-91,y:39},{x:0,y:96},{x:12,y:-103,boss:true},{x:155,y:32},{x:-151,y:-44}]);
 function sample(t){if(!Number.isFinite(t)||t<0||t>=duration)return {active:false,frame:0};let frame=0;for(let i=1;i<times.length;i++)if(t>=times[i])frame=i;return {active:true,frame};}
 function enemies(t){return targets.map(p=>{const eligible=Math.hypot(p.x,p.y)<=radius,d=p.boss?2:4,active=eligible&&Number.isFinite(t)&&t>=0&&t<d;return {...p,eligible,active,remaining:active?d-t:0,duration:d};});}
 return Object.freeze({times,duration,impact,radius,end,sample,enemies});
})();
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{
'use strict';
const $=id=>document.getElementById(id),S=ChallengeStudy,assets={},failed=new Set(),cv=[$('a'),$('b')];
let t=-.25,playing=false,last=0,raf=0;
function ready(){return Object.keys(assets).length===3;}
function status(){$('status').textContent=ready()?'3/3 recursos cargados · comparación real':Object.keys(assets).length+'/3 recursos'+(failed.size?' · respaldo: '+[...failed].join(', '):' · cargando');$('save').disabled=!ready();$('play').disabled=false;$('cast').disabled=false;}
function load(key,url,w,h){const im=new Image();im.onload=()=>{if(im.naturalWidth===w&&im.naturalHeight===h)assets[key]=im;else failed.add(key);status();render();};im.onerror=()=>{failed.add(key);status();render();};im.src=url;}
function enemy(c,p,modern,dir,marks){c.save();try{
 c.translate(p.x,p.y);const r=p.boss?13:8;
 c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(0,5,r+2,5,0,0,Math.PI*2);c.fill();
 c.fillStyle=p.boss?'#805e92':p.eligible?'#a66e69':'#65798c';c.fillRect(-r,-r*2.8,r*2,r*2.8+1);c.fillStyle='#bbc2c4';c.fillRect(-r*.7,-r*3.6,r*1.4,r*.9);
 if(marks&&p.active){c.strokeStyle=modern?'#ef8a72':'#eab86d';c.lineWidth=modern?2:1.7;c.beginPath();c.ellipse(0,5,r+5,6,0,0,Math.PI*2);c.stroke();
 c.save();c.scale(dir,1);c.translate(0,-r*3.6-9);
 if(modern){c.fillStyle='#652c37';c.strokeStyle='#f2c579';c.lineWidth=1.2;c.beginPath();c.moveTo(0,-9);c.lineTo(8,-4);c.lineTo(6,6);c.lineTo(0,9);c.lineTo(-6,6);c.lineTo(-8,-4);c.closePath();c.fill();c.stroke();}
 c.fillStyle='#ffe2aa';c.font='bold 11px system-ui';c.textAlign='center';c.fillText('!',0,4);
 if(modern){c.fillStyle='#422b32';c.fillRect(-9,11,18,2);c.fillStyle='#efb36d';c.fillRect(-9,11,18*p.remaining/p.duration,2);}
 c.restore();}
 c.save();c.scale(dir,1);c.font='8px system-ui';c.fillStyle='#d1dbe2';c.textAlign='center';if(p.boss)c.fillText('JEFE',0,16);else if(!p.eligible)c.fillText('FUERA',0,16);c.restore();
 }finally{c.restore();}}
function fallback(c,age,a){if(age<0||age>=.8)return;const u=age/.8;c.save();c.globalAlpha=a*(1-u);c.strokeStyle='#f2c579';c.lineWidth=2;c.beginPath();c.arc(0,0,130*(.35+.65*u),0,Math.PI*2);c.stroke();c.restore();}
function menace(c,age,a){if(age<0||age>=.48)return;const u=age/.48,r=18+112*Math.min(1,u*1.6);c.save();c.globalAlpha=a*(1-u)*.65;c.strokeStyle='#b34b4e';c.lineWidth=4*(1-u)+1;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();c.restore();}
function render(){const z=Number($('zoom').value),dir=Number($('facing').value),strength=Number($('intensity').value),p=S.sample(t);
 for(let i=0;i<2;i++){const c=cv[i].getContext('2d'),modern=i===1&&p.active&&!!assets.taunt,im=modern?assets.taunt:assets.guard,frame=modern?p.frame:0,age=t-(i===1?S.impact:0);
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv[i].width,cv[i].height);c.fillStyle='#1a2935';c.fillRect(0,0,cv[i].width,cv[i].height);c.save();c.translate(cv[i].width/2,cv[i].height*.56);c.scale(z*dir,z);
 if($('grid').checked){c.strokeStyle='#526977';c.setLineDash([3,4]);c.beginPath();c.arc(0,0,S.radius,0,Math.PI*2);c.stroke();c.setLineDash([]);}
 if($('fx').checked){if(i===1)menace(c,age,strength);if(assets.fx)AbilityArt.draw(c,assets.fx,'taunt',age,strength,'back');else fallback(c,age,strength);}
 const targets=$('targets').checked?S.enemies(t):[];for(const e of targets.filter(e=>e.y<0))enemy(c,e,i===1,dir,$('marks').checked);
 c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.ellipse(0,17,20,5,0,0,Math.PI*2);c.fill();
 c.imageSmoothingEnabled=false;if(im)c.drawImage(im,(frame%4)*384,Math.floor(frame/4)*256,384,256,-57.6,-43.2,115.2,76.8);else{c.fillStyle='#7893a8';c.fillRect(-9,-34,18,58);c.fillStyle='#c0cdd8';c.fillRect(-48,0,40,6);}
 for(const e of targets.filter(e=>e.y>=0))enemy(c,e,i===1,dir,$('marks').checked);
 c.restore();$(i?'frameB':'frameA').textContent=modern?'4I · pose '+(frame+1)+'/12':i===1&&p.active?'Respaldo R3.1':'Guardia R3.1';}
 const e=S.enemies(t);$('time').value=Math.round(t*1000);$('clock').textContent=Math.round(t*1000)+' ms · '+(t<0?'guardia':t<S.impact?'preparación':p.active?'desafío / recuperación':'guardia')+' · '+e.filter(q=>q.active).length+' provocados';$('strength').textContent=Math.round(strength*100)+'%';}
function stop(){playing=false;cancelAnimationFrame(raf);$('play').textContent='Reproducir';}
function tick(now){if(!playing)return;t+=Math.max(0,now-last)/1000*Number($('speed').value);last=now;if(t>=S.end){if($('loop').checked)t=-.25;else{t=S.end;stop();render();return;}}render();raf=requestAnimationFrame(tick);}
function play(reset=false){stop();if(reset||t>=S.end)t=-.25;playing=true;last=performance.now();$('play').textContent='Pausar';raf=requestAnimationFrame(tick);}
$('play').onclick=()=>playing?stop():play();$('cast').onclick=()=>play(true);$('step').onclick=()=>{stop();t=[...S.times,S.duration,1.04,2,4,S.end].find(v=>v>t+.00001)??-.25;render();};$('reset').onclick=()=>{stop();t=-.25;render();};$('time').oninput=()=>{stop();t=Number($('time').value)/1000;render();};
for(const id of ['zoom','facing','grid','fx','targets','marks','intensity'])$(id).oninput=render;
if(matchMedia('(prefers-reduced-motion: reduce)').matches){$('loop').checked=false;$('speed').value='.25';}
$('save').onclick=async()=>{if(!ready())return;const v=JSON.stringify({project:'Stop Humans!',phase:'VIS.UI.1D.E.4I',revision:'R3.1-death-challenge',variant:'b',decision:$('decision').value,notes:$('notes').value,frames:12,visualMs:800,visualImpactMs:240,normalMs:4000,bossMs:2000,intensity:Number($('intensity').value),assetsReady:ready()},null,2);$('result').value=v;try{localStorage.setItem('stophumans-taunt-4i',v);await navigator.clipboard.writeText(v);$('reviewStatus').textContent='Evaluación guardada y copiada.';}catch(_){$('reviewStatus').textContent='Copiá el informe del cuadro.';}};
try{const r=JSON.parse(localStorage.getItem('stophumans-taunt-4i')||'null');if(r){$('decision').value=r.decision;$('notes').value=r.notes;$('intensity').value=r.intensity;}}catch(_){}
status();render();load('guard','assets/visual-lab/winter-regent-r31-guard.png?v=wr31-release1',1536,768);load('taunt','assets/visual-lab/winter-regent-r31-taunt-atlas.webp?v=1de4i',1536,768);load('fx','assets/visual-lab/warlord-vfx-r31-lab.webp?v=1de3',2304,1728);
});