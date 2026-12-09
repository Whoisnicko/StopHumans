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

/* VIS.UI.1D.E.4J — isolated passive counter visual and probability study. */
const CounterStudy=(()=>{
 const rules=Object.freeze({chance:15,increment:5,maxChance:65,damage:24,radius:55,cd:.65});
 const times=Object.freeze([0,.022,.044,.065,.085,.105,.125,.15,.185,.22,.255,.29]),duration=.34,impact=.085;
 function fresh(){return {chance:rules.chance,until:0,hits:0,successes:0};}
 function receive(s,now,roll){
  if(now+1e-7<s.until)return {state:s,result:'cooldown'};
  const success=roll*100<s.chance;
  return {state:{chance:success?rules.chance:Math.min(rules.maxChance,s.chance+rules.increment),until:success?now+rules.cd:s.until,hits:s.hits+1,successes:s.successes+Number(success)},result:success?'success':'miss'};
 }
 function sample(t,success){let frame=0;if(!success||!Number.isFinite(t)||t<0||t>=duration)return {active:false,frame};for(let i=1;i<times.length;i++)if(t>=times[i])frame=i;return {active:true,frame};}
 const targets=Object.freeze([{x:43,y:0},{x:-36,y:22},{x:0,y:-46},{x:76,y:22}]);
 function enemies(){return targets.map(p=>({...p,eligible:Math.hypot(p.x,p.y)<=rules.radius}));}
 return Object.freeze({rules,times,duration,impact,fresh,receive,sample,enemies});
})();
/* 4J.2 — independent blood atlas, split for depth. */
const CounterBlood=(()=>{
 const start=.085,end=.485,duration=.4,cell=256,width=116,height=82,opacity=.82;
 function sample(t,success=true){if(!success||!Number.isFinite(t)||t<start||t>=end)return null;const u=(t-start)/duration,frame=Math.min(11,Math.floor(u*12));return {frame,sx:frame%4*cell,sy:Math.floor(frame/4)*cell,alpha:Math.min(1,.45+u*8,Math.max(0,(1-u)*5))};}
 function draw(c,im,t,success,strength,front){const p=sample(t,success);if(!im||!p)return false;const half=cell/2;c.save();try{c.globalAlpha=p.alpha*opacity*Math.max(0,Math.min(1,strength));c.imageSmoothingEnabled=true;c.drawImage(im,p.sx,p.sy+(front?half:0),cell,half,-width/2,-height/2+5+(front?height/2:0),width,height/2);}finally{c.restore();}return true;}
 return Object.freeze({start,end,duration,cell,width,height,opacity,sample,draw});
})();
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{
'use strict';
const $=id=>document.getElementById(id),S=CounterStudy,assets={},failed=new Set(),cv=[$('a'),$('b')],end=.85;
let t=-.2,playing=false,last=0,raf=0,success=true,sim=S.fresh();
const now=()=>performance.now()/1000;
function ready(){return Object.keys(assets).length===4;}
function status(){$('status').textContent=ready()?'4/4 recursos cargados · comparación real':Object.keys(assets).length+'/4 recursos'+(failed.size?' · respaldo: '+[...failed].join(', '):' · cargando');$('save').disabled=!ready();$('play').disabled=false;$('cast').disabled=false;}
function load(key,url,w,h){const im=new Image();im.onload=()=>{if(im.naturalWidth===w&&im.naturalHeight===h)assets[key]=im;else failed.add(key);status();render();};im.onerror=()=>{failed.add(key);status();render();};im.src=url;}
function stats(){$('chance').textContent=sim.chance+'% · '+sim.successes+'/'+sim.hits+' intentos exitosos';$('cooldown').textContent=Math.max(0,sim.until-now()).toFixed(2)+' s';}
function enemy(c,p,flash){c.save();c.translate(p.x,p.y);c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(0,5,9,4,0,0,Math.PI*2);c.fill();c.fillStyle=flash&&p.eligible?'#e5f6ff':p.eligible?'#a66e69':'#65798c';c.fillRect(-7,-22,14,23);c.fillStyle='#bbc2c4';c.fillRect(-5,-29,10,8);c.restore();}
function burst(c,age,strength){if(age<0||age>=.4)return;const u=age/.4;c.save();c.globalAlpha=(1-u)*strength;c.strokeStyle='#ccf3ff';c.lineWidth=2.5*(1-u)+.6;c.beginPath();c.ellipse(0,1,12+43*Math.min(1,u*3),9+30*Math.min(1,u*3),0,0,Math.PI*2);c.stroke();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=12+43*u;c.fillStyle=i%2?'#e8faff':'#8cc9f4';c.fillRect(Math.cos(a)*r,Math.sin(a)*r*.7-5,2,3);}c.restore();}
function render(){const z=Number($('zoom').value),dir=Number($('facing').value),strength=Number($('intensity').value),p=S.sample(t,success);
 for(let i=0;i<2;i++){const c=cv[i].getContext('2d'),modern=p.active&&!!assets.counter,im=modern?assets.counter:assets.guard,frame=modern?p.frame:success?SlashStudy.frameAt(t):0,age=Math.round((t-S.impact)*1e9)/1e9;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv[i].width,cv[i].height);c.fillStyle='#1a2935';c.fillRect(0,0,cv[i].width,cv[i].height);c.save();c.translate(cv[i].width/2,cv[i].height*.56);c.scale(z*dir,z);
 if($('grid').checked){c.strokeStyle='#526977';c.setLineDash([3,4]);c.beginPath();c.arc(0,0,S.rules.radius,0,Math.PI*2);c.stroke();c.setLineDash([]);}
 const targets=$('targets').checked?S.enemies():[],flash=success&&age>=0&&age<.11;for(const e of targets.filter(e=>e.y<0))enemy(c,e,flash);
 c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.ellipse(0,17,20,5,0,0,Math.PI*2);c.fill();
 if(i===1&&$('blood').checked&&$('fx').checked)CounterBlood.draw(c,assets.blood,t,success,strength,false);
 c.save();if(t>=0&&t<.045)c.translate(-2*(1-t/.045),0);c.imageSmoothingEnabled=false;if(im)c.drawImage(im,(frame%4)*384,Math.floor(frame/4)*256,384,256,-57.6,-43.2,115.2,76.8);else{c.fillStyle='#7893a8';c.fillRect(-9,-34,18,58);c.fillStyle='#c0cdd8';c.fillRect(-48,0,40,6);}c.restore();
 if(i===1&&$('blood').checked&&$('fx').checked)CounterBlood.draw(c,assets.blood,t,success,strength,true);
 if($('fx').checked&&success){if(assets.fx)AbilityArt.draw(c,assets.fx,'counter',age,strength,'front');else burst(c,age,strength);if(assets.fx)burst(c,age,strength*.6);}
 if($('fx').checked&&t>=0&&t<.065){c.strokeStyle='#ffe4c2';c.lineWidth=2;c.globalAlpha=1-t/.065;c.beginPath();c.moveTo(17,-17);c.lineTo(28,-26);c.moveTo(17,-17);c.lineTo(30,-11);c.stroke();c.globalAlpha=1;}
 for(const e of targets.filter(e=>e.y>=0))enemy(c,e,flash);
 c.restore();$(i?'frameB':'frameA').textContent=modern?(i===1?'4J.2':'4J')+' · pose '+(frame+1)+'/12':p.active?'Respaldo R3.1':'R3.1 · pose '+(frame+1)+'/12';}
 $('time').value=Math.round(t*1000);$('clock').textContent=Math.round(t*1000)+' ms · '+(t<0?'guardia':!success?'golpe recibido · sin contraataque':t<S.impact?'reacción al golpe':p.active?'contraataque / recuperación':'guardia');$('strength').textContent=Math.round(strength*100)+'%';stats();}
function stop(){playing=false;cancelAnimationFrame(raf);$('play').textContent='Reproducir';}
function tick(n){if(!playing)return;t+=Math.max(0,n-last)/1000*Number($('speed').value);last=n;if(t>=end){if($('loop').checked)t=-.2;else{t=end;stop();render();return;}}render();raf=requestAnimationFrame(tick);}
function play(reset=false){stop();if(reset||t>=end)t=-.2;playing=true;last=performance.now();$('play').textContent='Pausar';raf=requestAnimationFrame(tick);}
$('play').onclick=()=>playing?stop():play();$('cast').onclick=()=>{success=true;$('outcome').textContent='Vista garantizada · no altera estadísticas';play(true);};
$('receive').onclick=()=>{const r=S.receive(sim,now(),Math.random());sim=r.state;$('outcome').textContent=r.result==='cooldown'?'Golpe durante recarga · sin tirada':r.result==='success'?'Contraataque activado · vuelve a 15%':'Sin contraataque · aumenta la probabilidad';success=r.result==='success';$('loop').checked=false;play(true);};
$('clearStats').onclick=()=>{sim=S.fresh();$('outcome').textContent='Probabilidad reiniciada';stats();};
$('step').onclick=()=>{stop();t=[...S.times,S.duration,.485,end].find(v=>v>t+.00001)??-.2;render();};$('reset').onclick=()=>{stop();t=-.2;render();};$('time').oninput=()=>{stop();t=Number($('time').value)/1000;render();};
for(const id of ['zoom','facing','grid','fx','targets','intensity','blood'])$(id).oninput=render;
if(matchMedia('(prefers-reduced-motion: reduce)').matches){$('loop').checked=false;$('speed').value='.25';}
$('save').onclick=async()=>{if(!ready())return;const v=JSON.stringify({project:'Stop Humans!',phase:'VIS.UI.1D.E.4J.2',revision:'R3.1-retaliation-blood-vortex',variant:'b',decision:$('decision').value,notes:$('notes').value,frames:12,visualMs:340,visualImpactMs:85,bloodFrames:12,bloodMs:400,blood:$('blood').checked,intensity:Number($('intensity').value),assetsReady:ready()},null,2);$('result').value=v;try{localStorage.setItem('stophumans-counter-4j2',v);await navigator.clipboard.writeText(v);$('reviewStatus').textContent='Evaluación guardada y copiada.';}catch(_){$('reviewStatus').textContent='Copiá el informe del cuadro.';}};
try{const r=JSON.parse(localStorage.getItem('stophumans-counter-4j2')||'null');if(r){$('decision').value=r.decision;$('notes').value=r.notes;$('intensity').value=r.intensity;$('blood').checked=r.blood!==false;}}catch(_){}
status();render();setInterval(stats,100);load('guard','assets/visual-lab/winter-regent-r31-guard.png?v=wr31-release1',1536,768);load('counter','assets/visual-lab/winter-regent-r31-counter-atlas.webp?v=1de4j',1536,768);load('fx','assets/visual-lab/warlord-vfx-r31-lab.webp?v=1de3',2304,1728);load('blood','assets/visual-lab/winter-regent-r31-counter-blood-vortex.webp?v=1de4j2',1024,768);
});