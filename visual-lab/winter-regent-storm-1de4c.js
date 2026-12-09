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

/* VIS.UI.1D.E.1: isolated VFX and provisional pose direction; no new art frames. */
const AbilityStudy=(()=>{
'use strict';
const defs=Object.freeze({"cleave":{"name":"Executioner's Cleave","key":"E","code":"KeyE","cost":20,"cd":5,"radius":64,"arc":2.0943951023931953,"damage":36,"visual":0.64,"impact":[0],"description":"Barrido ancho de acero y escarcha; tres enemigos dentro del arco."},"storm":{"name":"Bloodstorm","key":"R","code":"KeyR","cost":40,"cd":12,"radius":55,"duration":2,"interval":0.5,"damage":10,"pulses":4,"visual":2.45,"impact":[0,0.5,1,1.5],"description":"Cuatro pulsos circulares, con estelas rotativas y hielo."},"charge":{"name":"Shadow Charge","key":"Space","code":"Space","cost":10,"cd":5,"distance":100,"duration":0.22,"visual":0.65,"impact":[],"description":"Desplazamiento de 100 px en 220 ms; sin daño propio."},"cry":{"name":"War Cry","key":"F","code":"KeyF","cost":30,"cd":15,"radius":100,"duration":6,"damageBonus":0.25,"speedBonus":0.2,"visual":6.3,"impact":[],"description":"Onda dorada y aura de apoyo para aliados durante 6 s."},"skin":{"name":"Iron Skin","key":"G","code":"KeyG","cost":20,"cd":18,"duration":5,"reduction":0.6,"visual":5.3,"impact":[],"description":"Cristales sobre la armadura y protección visible durante 5 s."},"rend":{"name":"Soul Rend","cost":30,"cd":8,"radius":76,"arc":2.0943951023931953,"damage":55,"bossMultiplier":1.3,"visual":0.7,"impact":[0],"description":"Corte concentrado sobre un único objetivo frontal."},"pulse":{"name":"Dread Pulse","cost":25,"cd":10,"radius":78,"damage":20,"knockback":115,"visual":0.85,"impact":[0],"description":"Onda radial fría y retroceso de los objetivos."},"taunt":{"name":"Death's Challenge","cost":15,"cd":12,"radius":130,"duration":4,"bossDuration":2,"visual":4.3,"impact":[],"description":"Marca hostil sobre los enemigos atraídos; 4 s (jefes 2 s)."},"counter":{"chance":15,"increment":5,"maxChance":65,"damage":24,"radius":55,"cd":0.65,"name":"Retaliation","visual":0.65,"impact":[0],"description":"Respuesta pasiva radial de alcance corto."}});
const ids=Object.keys(defs),tau=2*Math.PI,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),fade=(t,d)=>clamp(1-t/d);
function state(id,t){const d=defs[id],active=t>=0&&t<d.visual,charge=id==='charge'?100*clamp(t/.22):0;
 let frame=0,flip=1,lean=0,age=t;
 if(id==='storm'&&t>=0&&t<2){age=t%.5;frame=SlashStudy.frameAt(age*.95);flip=Math.floor(t/.25)%2?-1:1;}
 else if(['cleave','rend','counter'].includes(id)&&t>=0)frame=SlashStudy.frameAt(t);
 else if(id==='charge'&&t>=0&&t<.22){lean=.15;frame=0;}
 else if(id==='pulse'&&t>=0&&t<.28)frame=3;
 else if(id==='cry'&&t>=0&&t<.35)frame=2;
 else if(id==='taunt'&&t>=0&&t<.35)frame=2;
 return {frame,flip,lean,charge,age,active};}
function targets(id,t){const r=defs[id].radius||60;
 if(id==='charge')return [{x:145,y:0,role:'enemy',hit:false}];
 if(id==='rend')return [{x:62,y:0,role:'enemy',hit:t>=0&&t<.14},{x:72,y:-24,role:'enemy',hit:false}];
 if(id==='cry')return [{x:48,y:-28,role:'ally',buff:t>=0&&t<6},{x:-48,y:24,role:'ally',buff:t>=0&&t<6}];
 if(id==='skin')return [{x:55,y:0,role:'enemy',hit:false}];
 const angles=id==='cleave'?[-.8,0,.8]:[0,2.1,4.2],distance=id==='cleave'?r*.86:r*.72;
 return angles.map(a=>{const push=id==='pulse'?26*clamp(t/.32):id==='cleave'?8*clamp(t/.18):0;return{x:Math.cos(a)*(distance+push),y:Math.sin(a)*(distance+push),role:'enemy',hit:defs[id].impact.some(v=>t>=v&&t<v+.11),taunt:id==='taunt'&&t>=0&&t<4};});}
function ring(c,x,y,r,col,a,w=1,start=0,end=tau){if(r<=0||a<=0)return;c.globalAlpha=clamp(a);c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,start,end);c.stroke();c.globalAlpha=1;}
function shard(c,x,y,s,color,a){c.globalAlpha=clamp(a);c.fillStyle=color;c.beginPath();c.moveTo(x,y-s);c.lineTo(x+s*.55,y);c.lineTo(x,y+s);c.lineTo(x-s*.55,y);c.closePath();c.fill();c.globalAlpha=1;}
function burst(c,t,r,count,color,strength){if(t<0||t>.42)return;for(let j=0;j<count;j++){const a=j*tau/count+(j%3)*.11,rr=r*(.34+.66*clamp(t/.34));shard(c,Math.cos(a)*rr,Math.sin(a)*rr-4-(j%4)*t*8,1.6+(j%3)*.55,color,fade(t,.42)*strength);}}
function sweep(c,t,r,arc,col,strength,narrow=false){if(t<0||t>.43)return;const p=clamp(t/.18),a=fade(t,.43)*strength,start=-arc/2,end=start+arc*Math.max(.06,p);
 c.globalAlpha=a*.22;c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.arc(0,0,r,start,end);c.closePath();c.fill();c.globalAlpha=1;
 ring(c,0,0,r,col,a*.8,narrow?3:7,start,end);ring(c,0,0,r*.98,'#e0f7ff',a,narrow?1.4:2,start,end);
 if(t>.045)ring(c,0,0,r*.75,col,a*.45,2,start,end);}
function effects(c,id,t,opts={}){if(!defs[id]||t<0||t>defs[id].visual||opts.enabled===false)return;
 const s=opts.intensity??.85,particles=opts.particles!==false,d=defs[id],r=d.radius||60;c.save();try{
 if(id==='cleave'||id==='rend'){sweep(c,t,r,d.arc*(id==='rend'?.45:1),id==='rend'?'#c897fa':'#65c9ef',s,id==='rend');if(particles)burst(c,t,r, id==='rend'?6:15,id==='rend'?'#d8b6ff':'#c5efff',s);}
 if(id==='storm'&&t<1.94){const a=t%.5,rot=t*tau*2;ring(c,0,0,r,'#9d65d4',fade(a,.5)*s*.4,8,rot,rot+Math.PI*1.7);ring(c,0,0,r*.92,'#9ae8ff',fade(a,.5)*s,3,rot+.1,rot+Math.PI*1.6);ring(c,0,0,r*.64,'#e3faff',fade(a,.42)*s*.65,1.5,rot+Math.PI,rot+Math.PI*2.25);if(particles)burst(c,a,r,12,'#b4ecff',s);}
 if(id==='charge'&&t<.50){const x=100*clamp(t/.22),a=fade(t,.50)*s;for(let j=0;j<5;j++){const u=x-j*13;c.globalAlpha=a*(1-j/5)*.6;c.strokeStyle=j%2?'#a5eaff':'#4b8acf';c.lineWidth=6-j;c.beginPath();c.moveTo(Math.max(-20,u-22),-10+j*4);c.lineTo(u, -10+j*4);c.stroke();}c.globalAlpha=1;if(particles)for(let j=0;j<8;j++)shard(c,x-j*10,9+(j%3)*5,2,'#a5eaff',a*(1-j/9));}
 if(id==='cry'){if(t<.8){const p=clamp(t/.8);ring(c,0,0,r*(.15+.85*p),'#eabb68',fade(t,.8)*s,4);ring(c,0,0,r*(.10+.7*p),'#ffe4aa',fade(t,.65)*s,1.7);}if(t<6)ring(c,0,0,25,'#d6a958',(.2+.1*Math.sin(t*5))*s,1.5);}
 if(id==='skin'){const p=clamp(t/.24),a=fade(Math.max(0,t-4.7),.3)*s;c.globalAlpha=.1*p*a;c.fillStyle='#8ae3ff';c.beginPath();c.ellipse(0,-8,27,36,0,0,tau);c.fill();c.globalAlpha=1;ring(c,0,-8,27,'#91dfff',a*.65,1.6);if(particles)for(let j=0;j<8;j++){const a0=j*tau/8;shard(c,Math.cos(a0)*25,-9+Math.sin(a0)*30,4+2*p,'#bcefff',a*.8);}}
 if(id==='pulse'){const p=clamp(t/.30);ring(c,0,0,r*p,'#74d8fa',fade(t,.58)*s,7*(1-p)+2);ring(c,0,0,r*p*.86,'#d7fbff',fade(t,.48)*s,2);if(particles)burst(c,t,r,18,'#a2defb',s);}
 if(id==='taunt'){ring(c,0,0,r*clamp(t/.6),'#f2a052',fade(t,.8)*s,3);ring(c,0,0,29,'#b65a44',fade(t,.7)*s,2);}
 if(id==='counter'){ring(c,0,0,r*clamp(.35+t*3),'#e59d71',fade(t,.35)*s,5);ring(c,0,0,r*.84,'#fff0bd',fade(t,.25)*s,2);if(particles)burst(c,t,r,10,'#ffc49c',s);}
 }finally{c.restore();}}
return Object.freeze({defs,ids,state,targets,effects});
})();

/* VIS.UI.1D.E.4B — forward vs reversed rotation, visual comparison only. */
const StormBody=(()=>{
 const duration=2,cycle=.5,count=12;
 function sample(t){if(!Number.isFinite(t)||t<0||t>=duration)return {active:false,frame:0,pulse:0};const pulse=Math.min(3,Math.floor(t/cycle));return {active:true,frame:Math.min(11,Math.floor((t-pulse*cycle)/cycle*count)),pulse:pulse+1};}
 return Object.freeze({duration,cycle,count,sample});
})();

// 16 visual samples per turn, using 12 source poses in strictly reversed cyclic order.
// Transforms are anchored at the feet. They emphasize reach, not actual weapon articulation.
const RefinedStorm=(()=>{
 const duration=2,cycle=.5,count=16,sourceCount=12;
 function sample(t){
  if(!Number.isFinite(t)||t<0||t>=duration)return {active:false,frame:0,pulse:0,step:0,dx:0,lean:0,sx:1};
  const pulse=Math.floor(t/cycle),u=(t-pulse*cycle)/cycle,step=Math.min(15,Math.floor(u*count));
  const frame=(sourceCount-Math.floor(step*sourceCount/count))%sourceCount;
  const angle=u*Math.PI*2,effort=Math.sin(Math.PI*u)**2;
  return {active:true,frame,pulse:pulse+1,step,dx:-Math.sin(angle)*2.5*effort,lean:-Math.sin(angle)*.065*effort,sx:1+.065*effort};
 }
 return Object.freeze({sample,count,sourceCount});
})();


// Dedicated 24 drawings, ordered right -> rear -> left -> front as supplied.
// No ghost copies and no body stretch. Source sequence contains windup/recovery.
const ExtendedStorm=(()=>{
 const duration=2,cycle=.5,count=24,cols=6;
 function sample(t){
  if(!Number.isFinite(t)||t<0||t>=duration)return {active:false,frame:0,pulse:0};
  const pulse=Math.floor(t/cycle);
  return {active:true,frame:Math.min(count-1,Math.floor((t-pulse*cycle)/cycle*count)),pulse:pulse+1};
 }
 return Object.freeze({duration,cycle,count,cols,sample});
})();

if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{
'use strict';
const $=id=>document.getElementById(id),canvases=[$('a'),$('b')],assets={guard:null,storm:null,extended:null,fx:null},failed=new Set(),cycleEnd=2.55;
let t=-.25,playing=false,last=0,raf=0;
function ready(){return !!(assets.guard&&assets.storm&&assets.extended&&assets.fx);}
function status(){ $('status').textContent=ready()?'4/4 recursos cargados · comparación real':'Recursos '+Object.values(assets).filter(Boolean).length+'/4'+(failed.size?' · error: '+[...failed].join(', ')+' · respaldo activo':' · cargando');$('save').disabled=!ready();$('play').disabled=!assets.guard;$('cast').disabled=!assets.guard;}
function load(key,url,w,h){const im=new Image();im.onload=()=>{if(im.naturalWidth===w&&im.naturalHeight===h)assets[key]=im;else failed.add(key);status();render();};im.onerror=()=>{failed.add(key);status();render();};im.src=url;}
function target(c,p){c.save();c.translate(p.x,p.y);c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(0,5,10,4,0,0,Math.PI*2);c.fill();c.fillStyle=p.hit?'#ffe0c7':'#a66e69';c.fillRect(-7,-22,14,23);c.fillStyle='#b6b8b7';c.fillRect(-5,-29,10,8);c.restore();}
function render(){const z=Number($('zoom').value),dir=Number($('facing').value),strength=Number($('intensity').value),s=ExtendedStorm.sample(t),r=RefinedStorm.sample(t),legacy=AbilityStudy.state('storm',t);
 for(let j=0;j<2;j++){const cv=canvases[j],c=cv.getContext('2d'),modern=s.active&&!!assets.storm,extended=j===1&&s.active&&!!assets.extended,pose=extended?s:r;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.fillStyle='#1a2935';c.fillRect(0,0,cv.width,cv.height);
 c.save();c.translate(cv.width/2,cv.height*.56);c.scale(z*dir,z);
 if($('grid').checked){c.strokeStyle='#526977';c.lineWidth=.5;c.setLineDash([3,4]);c.beginPath();c.arc(0,0,55,0,Math.PI*2);c.moveTo(-85,0);c.lineTo(85,0);c.moveTo(0,-85);c.lineTo(0,85);c.stroke();c.setLineDash([]);}
 if($('fx').checked){if(assets.fx)AbilityArt.draw(c,assets.fx,'storm',t,strength,'back');else AbilityStudy.effects(c,'storm',t,{intensity:strength});}
 if($('targets').checked)for(const p of AbilityStudy.targets('storm',t))target(c,p);
 c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(0,17,20,5,0,0,Math.PI*2);c.fill();
 c.save();c.scale(extended||modern?1:legacy.flip,1);
 if(modern&&!extended){c.translate(r.dx,24);c.rotate(r.lean);c.scale(r.sx,1);c.translate(-192*.3,-224*.3);}else c.translate(-192*.3,24-224*.3);
 c.imageSmoothingEnabled=false;
 const im=extended?assets.extended:modern?assets.storm:assets.guard,frame=extended||modern?pose.frame:legacy.frame,cols=extended?6:4;
 if(im)c.drawImage(im,(frame%cols)*384,Math.floor(frame/cols)*256,384,256,0,0,115.2,76.8);else{c.fillStyle='#7893a8';c.fillRect(48,23,18,44);}
 c.restore();c.restore();
 $(j?'frameB':'frameA').textContent=extended?'4C · pose '+(frame+1)+'/24':modern?(j===1?'Respaldo 4B':'4B · paso '+(r.step+1)+'/16')+' · pose '+(frame+1)+'/12':(s.active?'Respaldo R3.1':'Guardia R3.1')+' · pose '+(frame+1)+'/12';
 }
 $('time').value=Math.round(t*1000);$('clock').textContent=Math.round(t*1000)+' ms · '+(s.active?'pulso '+s.pulse+'/4':t<0?'guardia':'recuperación');$('strength').textContent=Math.round(strength*100)+'%';
}
function stop(){playing=false;cancelAnimationFrame(raf);$('play').textContent='Reproducir';}
function tick(now){if(!playing)return;t+=Math.min(.1,(now-last)/1000)*Number($('speed').value);last=now;if(t>=cycleEnd){if($('loop').checked)t=-.25;else{t=cycleEnd;stop();render();return;}}render();raf=requestAnimationFrame(tick);}
function play(reset=false){if(!assets.guard)return;stop();if(reset||t>=cycleEnd)t=-.25;playing=true;last=performance.now();$('play').textContent='Pausar';raf=requestAnimationFrame(tick);}
$('play').onclick=()=>playing?stop():play();$('cast').onclick=()=>play(true);$('step').onclick=()=>{stop();t=Math.min(cycleEnd,t+1/48);render();};$('reset').onclick=()=>{stop();t=-.25;render();};$('time').oninput=()=>{stop();t=Number($('time').value)/1000;render();};
for(const id of ['zoom','facing','grid','fx','targets','intensity'])$(id).oninput=render;
if(matchMedia('(prefers-reduced-motion: reduce)').matches){$('loop').checked=false;$('speed').value='.25';}
function review(){return JSON.stringify({project:'Stop Humans!',phase:'VIS.UI.1D.E.4C',revision:'R3.1-storm-extended',variant:'b',decision:$('decision').value,notes:$('notes').value,cycleMs:500,sourceFrames:24,logicalSteps:24,afterimages:false,pulses:4,intensity:Number($('intensity').value),assetsReady:ready()},null,2);}
$('save').onclick=async()=>{if(!ready())return;const v=review();$('result').value=v;try{localStorage.setItem('stophumans-storm-1de4c-review',v);await navigator.clipboard.writeText(v);$('reviewStatus').textContent='Evaluación guardada y copiada.';}catch(_){$('reviewStatus').textContent='Copiá el informe del cuadro.';}};
try{const r=JSON.parse(localStorage.getItem('stophumans-storm-1de4c-review')||'null');if(r){$('decision').value=r.decision;$('notes').value=r.notes;$('intensity').value=r.intensity;}}catch(_){}
status();render();load('guard','assets/visual-lab/winter-regent-r31-guard.png?v=1de3',1536,768);load('storm','assets/visual-lab/winter-regent-r31-storm-atlas.webp?v=1de4a',1536,768);load('fx','assets/visual-lab/warlord-vfx-r31-lab.webp?v=1de3',2304,1728);load('extended','assets/visual-lab/winter-regent-r31-storm-extended.webp?v=1de4c',2304,1024);
});