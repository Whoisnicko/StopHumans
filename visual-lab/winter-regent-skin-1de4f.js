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

/* VIS.UI.1D.E.4F — independent frost armor layer; lab only. */
const IronSkinStudy=(()=>{
 const times=Object.freeze([0,.035,.075,.125,.18,.24,.32,.39,.45,.51,.57,.63]),cast=.70,buff=5,end=5.45;
 const attackTimes=[0,.012,.024,.036,.048,.060,.072,.096,.122,.154,.192,.232];
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const defs=Object.freeze({guard:['assets/visual-lab/winter-regent-r31-guard.png',1536,768,4],skin:['assets/visual-lab/winter-regent-r31-skin-atlas.webp',1536,768,4],walk:['assets/winter-regent-r31-walk-atlas.png',1536,768,4],storm:['assets/visual-lab/winter-regent-r31-storm-extended.webp',2304,1024,6],charge:['assets/visual-lab/winter-regent-r31-charge-atlas.webp',1536,768,4],fx:['assets/visual-lab/warlord-vfx-r31-lab.webp',2304,1728,12]});
 function indexAt(t,ts){let i=0;for(let j=1;j<ts.length;j++)if(t>=ts[j])i=j;return i;}
 function sample(t,mode='idle',modern=true){if(!Number.isFinite(t))t=-.25;const active=t>=0&&t<buff,ice=active?clamp(t/.32)*clamp((5-t)/.35):0;let key='guard',frame=0,x=0;
 if(t>=0&&t<cast){if(modern){key='skin';frame=indexAt(t,times);}}
 else if(t>=cast&&t<5){const a=t-cast;if(mode==='walk'){key='walk';frame=Math.floor((a%.96)/.96*12);x=Math.sin(a*1.4)*35;}else if(mode==='attack'){const q=a%1;if(q<.28)frame=indexAt(q,attackTimes);}else if(mode==='storm'&&a<2){key='storm';frame=Math.min(23,Math.floor((a%.5)*48));}else if(mode==='charge'){x=100*clamp(a/.22);if(a<.36){key='charge';frame=indexAt(a,[0,.014,.028,.044,.064,.085,.110,.137,.166,.194,.22,.29]);}}}
 else if(t>=5&&mode==='charge')x=100;
 return {key,frame,x,active,ice,shatter:t>=5&&t<5.35?1-(t-5)/.35:0,remaining:active?5-t:0};}
 return Object.freeze({times,cast,buff,end,defs,sample});
})();
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{
'use strict';
const $=id=>document.getElementById(id),S=IronSkinStudy,assets={},failed=new Set(),canvases=[$('a'),$('b')];
const buffer=document.createElement('canvas');buffer.width=384;buffer.height=256;const mask=buffer.getContext('2d');
let t=-.25,playing=false,last=0,raf=0;
function ready(){return Object.keys(assets).length===6;}
function status(){$('status').textContent=ready()?'6/6 recursos cargados · comparación real':Object.keys(assets).length+'/6 recursos'+(failed.size?' · respaldo: '+[...failed].join(', '):' · cargando');$('save').disabled=!ready();$('play').disabled=!assets.guard;$('cast').disabled=!assets.guard;}
function load(key,[url,w,h]){const im=new Image();im.onload=()=>{if(im.naturalWidth===w&&im.naturalHeight===h)assets[key]=im;else failed.add(key);status();render();};im.onerror=()=>{failed.add(key);status();render();};im.src=url+'?v=1de4f';}
function polygon(c,pts,color,stroke){c.fillStyle=color;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.4;c.stroke();}}
const plates=[
 [[155,78],[171,62],[189,80],[183,106],[157,111],[146,94]],
 [[188,85],[207,72],[223,88],[221,110],[199,117]],
 [[169,115],[188,102],[204,116],[199,145],[175,149]],
 [[204,119],[219,106],[230,123],[223,143],[209,147]],
 [[166,153],[184,145],[195,158],[185,177],[170,170]]
];
function overlay(c,im,sx,sy,alpha){if(alpha<=0||!mask)return;mask.setTransform(1,0,0,1,0,0);mask.globalCompositeOperation='source-over';mask.globalAlpha=1;mask.clearRect(0,0,384,256);
 for(const p of plates){polygon(mask,p,'rgba(75,175,224,.52)','rgba(190,239,255,.88)');const a=p[0],b=p[1],d=p[2];polygon(mask,[a,b,d],'rgba(205,246,255,.55)');}
 // Keep crystals attached to opaque pixels of the current frame, not a second hero.
 mask.globalCompositeOperation='destination-in';mask.drawImage(im,sx,sy,384,256,0,0,384,256);mask.globalCompositeOperation='source-over';
 c.save();c.globalAlpha=alpha;c.drawImage(buffer,-57.6,-43.2,115.2,76.8);c.restore();}
function fracture(c,p,strength){if(p.shatter<=0)return;const age=1-p.shatter;c.save();c.globalAlpha=p.shatter*strength;for(let i=0;i<12;i++){const a=i*Math.PI*2/12,r=12+age*(24+(i%3)*6),x=Math.cos(a)*r,y=-10+Math.sin(a)*r*.7;polygon(c,[[x,y-3],[x+2,y],[x,y+4],[x-2,y]],'#bcecff','#e9f9ff');}c.restore();}
function render(){const z=Number($('zoom').value),dir=Number($('facing').value),strength=Number($('intensity').value),mode=$('mode').value;
 for(let j=0;j<2;j++){const cv=canvases[j],c=cv.getContext('2d'),p=S.sample(t,mode,j===1);let key=assets[p.key]?p.key:'guard',im=assets[key],frame=key===p.key?p.frame:0,cols=S.defs[key][3],sx=(frame%cols)*384,sy=Math.floor(frame/cols)*256;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.fillStyle='#1a2935';c.fillRect(0,0,cv.width,cv.height);c.save();c.translate(cv.width/2-(mode==='charge'?50*z*dir:0),cv.height*.58);c.scale(z*dir,z);
 if($('grid').checked){c.strokeStyle='#526977';c.setLineDash([3,4]);c.beginPath();c.moveTo(-90,24);c.lineTo(165,24);c.stroke();c.setLineDash([]);}
 c.translate(p.x,0);c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(0,17,20,5,0,0,Math.PI*2);c.fill();
 if(im){c.imageSmoothingEnabled=false;c.drawImage(im,sx,sy,384,256,-57.6,-43.2,115.2,76.8);if(j===1&&$('plates').checked)overlay(c,im,sx,sy,p.ice*strength);}else{c.fillStyle='#7893a8';c.fillRect(-9,-32,18,56);}
 if($('fx').checked){if(assets.fx)AbilityArt.draw(c,assets.fx,'skin',t,strength,'front');else if(p.active){c.strokeStyle='#a8dff7';c.beginPath();c.ellipse(0,-8,27,36,0,0,Math.PI*2);c.stroke();}}
 if(j===1&&$('plates').checked)fracture(c,p,strength);
 c.restore();$(j?'frameB':'frameA').textContent=key+' · pose '+(frame+1)+(p.active?' · protección activa':' · sin protección');}
 const p=S.sample(t,mode);$('time').value=Math.round(t*1000);$('clock').textContent=Math.round(t*1000)+' ms · '+(p.active?'protección '+p.remaining.toFixed(2)+' s':t<0?'guardia':p.shatter?'desprendimiento visual':'sin protección');$('strength').textContent=Math.round(strength*100)+'%';}
function stop(){playing=false;cancelAnimationFrame(raf);$('play').textContent='Reproducir';}
function tick(now){if(!playing)return;t+=Math.max(0,now-last)/1000*Number($('speed').value);last=now;if(t>=S.end){if($('loop').checked)t=-.25;else{t=S.end;stop();render();return;}}render();raf=requestAnimationFrame(tick);}
function play(reset=false){if(!assets.guard)return;stop();if(reset||t>=S.end)t=-.25;playing=true;last=performance.now();$('play').textContent='Pausar';raf=requestAnimationFrame(tick);}
$('play').onclick=()=>playing?stop():play();$('cast').onclick=()=>play(true);$('step').onclick=()=>{stop();t=Math.min(S.end,t+.025);render();};$('reset').onclick=()=>{stop();t=-.25;render();};$('time').oninput=()=>{stop();t=Number($('time').value)/1000;render();};for(const id of ['mode','zoom','facing','grid','fx','plates','intensity'])$(id).oninput=render;
if(matchMedia('(prefers-reduced-motion: reduce)').matches){$('loop').checked=false;$('speed').value='.25';}
$('save').onclick=async()=>{if(!ready())return;const v=JSON.stringify({project:'Stop Humans!',phase:'VIS.UI.1D.E.4F',revision:'R3.1-iron-skin',variant:'b',decision:$('decision').value,notes:$('notes').value,frames:12,visualMs:700,buffMs:5000,overlay:$('plates').checked,intensity:Number($('intensity').value),mode:$('mode').value,assetsReady:ready()},null,2);$('result').value=v;try{localStorage.setItem('stophumans-ironskin-4f',v);await navigator.clipboard.writeText(v);$('reviewStatus').textContent='Evaluación guardada y copiada.';}catch(_){$('reviewStatus').textContent='Copiá el informe del cuadro.';}};
try{const r=JSON.parse(localStorage.getItem('stophumans-ironskin-4f')||'null');if(r){$('decision').value=r.decision;$('notes').value=r.notes;$('intensity').value=r.intensity;}}catch(_){}
status();render();for(const [key,def] of Object.entries(S.defs))load(key,def);
});
