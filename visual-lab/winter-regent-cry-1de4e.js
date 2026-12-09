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

/* VIS.UI.1D.E.4E — War Cry visual study, isolated from game logic. */
const CryBody=(()=>{
 const times=Object.freeze([0,.045,.09,.14,.19,.24,.30,.42,.51,.59,.66,.73]),duration=.82,buff=6;
 function sample(t){if(!Number.isFinite(t)||t<0||t>=duration)return {active:false,frame:0,buff:Number.isFinite(t)&&t>=0&&t<buff};let frame=0;for(let i=1;i<times.length;i++)if(t>=times[i])frame=i;return {active:true,frame,buff:t<buff};}
 return Object.freeze({times,duration,buff,sample});
})();
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{
 const $=id=>document.getElementById(id),assets={guard:null,cry:null,fx:null},fail=new Set(),canvases=[$('a'),$('b')];let t=-.25,playing=false,last=0,raf=0;const end=6.3;
 function ready(){return !!(assets.guard&&assets.cry&&assets.fx);}
 function status(){$('status').textContent=(ready()?'3/3 recursos cargados · comparación real':'Recursos '+Object.values(assets).filter(Boolean).length+'/3'+(fail.size?' · error: '+[...fail].join(', ')+' · respaldo activo':' · cargando'));$('save').disabled=!ready();$('play').disabled=!assets.guard;$('cast').disabled=!assets.guard;}
 function load(key,url,w,h){const im=new Image();im.onload=()=>{if(im.naturalWidth===w&&im.naturalHeight===h)assets[key]=im;else fail.add(key);status();render();};im.onerror=()=>{fail.add(key);status();render();};im.src=url;}
 function ally(c,x,y,buff){c.save();c.translate(x,y);c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(0,5,11,5,0,0,Math.PI*2);c.fill();c.fillStyle='#769d8b';c.fillRect(-7,-22,14,23);c.fillStyle='#bdc3c1';c.fillRect(-5,-29,10,8);if(buff){c.strokeStyle='#e9a956';c.lineWidth=1.5;c.beginPath();c.ellipse(0,5,15,5,0,0,Math.PI*2);c.stroke();c.fillStyle='#f5d38e';c.font='bold 9px system-ui';c.textAlign='center';c.fillText('+25% · +20%',0,-35);}c.restore();}
 function fallback(c,t,s){if(t<0||t>=.8)return;c.save();c.globalAlpha=(1-t/.8)*s;c.strokeStyle='#f2c579';c.lineWidth=3;c.beginPath();c.arc(0,0,100*(.35+.65*t/.8),0,Math.PI*2);c.stroke();c.restore();}
 function render(){const p=CryBody.sample(t),z=Number($('zoom').value),dir=Number($('facing').value),strength=Number($('intensity').value);
 for(let i=0;i<2;i++){const cv=canvases[i],c=cv.getContext('2d'),modern=i===1&&p.active&&!!assets.cry,im=modern?assets.cry:assets.guard,frame=modern?p.frame:0,cellH=modern?320:256,pivotY=modern?288:224;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.fillStyle='#1a2935';c.fillRect(0,0,cv.width,cv.height);c.save();c.translate(cv.width/2,cv.height*.57);c.scale(z*dir,z);
 if($('grid').checked){c.strokeStyle='#526977';c.setLineDash([3,4]);c.beginPath();c.arc(0,0,100,0,Math.PI*2);c.moveTo(-105,24);c.lineTo(105,24);c.stroke();c.setLineDash([]);}
 if($('fx').checked){if(assets.fx)AbilityArt.draw(c,assets.fx,'cry',t,strength,'back');else fallback(c,t,strength);}
 if($('targets').checked){for(const [x,y] of [[48,-28],[-48,24],[80,38],[112,-25]])ally(c,x,y,p.buff&&Math.hypot(x,y)<=100);}
 c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.ellipse(0,17,20,5,0,0,Math.PI*2);c.fill();
 c.save();c.imageSmoothingEnabled=false;if(im)c.drawImage(im,(frame%4)*384,Math.floor(frame/4)*cellH,384,cellH,-57.6,24-pivotY*.3,115.2,cellH*.3);else{c.fillStyle='#7893a8';c.fillRect(-10,-34,20,58);c.fillStyle='#c0cdd8';c.fillRect(-48,0,40,6);}c.restore();c.restore();
 $(i?'frameB':'frameA').textContent=modern?'4E · pose '+(frame+1)+'/12':i===1&&p.active?'Respaldo R3.1':'Guardia R3.1';
 }
 $('time').value=Math.round(t*1000);$('clock').textContent=Math.round(t*1000)+' ms · '+(t<0?'guardia':p.active?'gesto de mando':'guardia recuperada')+' · beneficio '+(p.buff?(6-t).toFixed(2)+' s':'inactivo');$('strength').textContent=Math.round(strength*100)+'%';}
 function stop(){playing=false;cancelAnimationFrame(raf);$('play').textContent='Reproducir';}
 function tick(now){if(!playing)return;t+=Math.max(0,now-last)/1000*Number($('speed').value);last=now;if(t>=end){if($('loop').checked)t=-.25;else{t=end;stop();render();return;}}render();raf=requestAnimationFrame(tick);}
 function play(reset){if(!assets.guard)return;stop();if(reset||t>=end)t=-.25;playing=true;last=performance.now();$('play').textContent='Pausar';raf=requestAnimationFrame(tick);}
 $('play').onclick=()=>playing?stop():play(false);$('cast').onclick=()=>play(true);$('step').onclick=()=>{stop();t=[...CryBody.times,CryBody.duration,1,3,6,end].find(v=>v>t+.00001)??-.25;render();};$('reset').onclick=()=>{stop();t=-.25;render();};$('time').oninput=()=>{stop();t=Number($('time').value)/1000;render();};
 for(const id of ['zoom','facing','grid','fx','targets','intensity'])$(id).oninput=render;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){$('loop').checked=false;$('speed').value='.25';}
 $('save').onclick=async()=>{if(!ready())return;const v=JSON.stringify({project:'Stop Humans!',phase:'VIS.UI.1D.E.4E',revision:'R3.1-warcry',variant:'b',decision:$('decision').value,notes:$('notes').value,frames:12,visualMs:820,buffMs:6000,intensity:Number($('intensity').value),assetsReady:ready()},null,2);$('result').value=v;try{localStorage.setItem('stophumans-warcry-4e',v);await navigator.clipboard.writeText(v);$('reviewStatus').textContent='Evaluación guardada y copiada.';}catch(_){$('reviewStatus').textContent='Copiá el informe del cuadro.';}};
 try{const r=JSON.parse(localStorage.getItem('stophumans-warcry-4e')||'null');if(r){$('decision').value=r.decision;$('notes').value=r.notes;$('intensity').value=r.intensity;}}catch(_){}
 status();render();load('guard','assets/visual-lab/winter-regent-r31-guard.png?v=wr31-release1',1536,768);load('cry','assets/visual-lab/winter-regent-r31-cry-atlas.webp?v=1de4e',1536,960);load('fx','assets/visual-lab/warlord-vfx-r31-lab.webp?v=1de3',2304,1728);
});
