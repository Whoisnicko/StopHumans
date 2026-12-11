/* HUMAN.1 R1 isolated lab, using the exact shipped baked sprite atlas. */
'use strict';
const $=id=>document.getElementById(id),M=HumanMotion,keys=Object.keys(M.profiles),canvases=[$('before'),$('after')],contexts=canvases.map(c=>c.getContext('2d'));
for(const k of keys){const o=document.createElement('option');o.value=k;o.textContent=M.profiles[k].label;$('unit').append(o);}
const images=[],frames=typeof BAKED_ART!=='undefined'?BAKED_ART.frames:{};
let bg=null,units=[],sim=0,last=0,paused=false,fps=0,frameCount=0,frameWindow=0,ready=false,missing=0;
$('reduced').checked=matchMedia('(prefers-reduced-motion: reduce)').matches;
function image(src){return new Promise(resolve=>{const i=new Image();let timer=setTimeout(()=>done(null),8000);function done(v){clearTimeout(timer);i.onload=i.onerror=null;resolve(v);}i.onload=()=>done(i);i.onerror=()=>done(null);i.src=src;});}
async function load(){
 const sources=typeof BAKED_ART!=='undefined'?BAKED_ART.sheets:[];
 const loaded=await Promise.all(sources.map(image));images.push(...loaded);
 bg=await image('assets/battlefield-full-v19.webp');
 missing=keys.filter(k=>!frames[k]?.base?.every(n=>{const im=images[Math.floor(n/64)];return im&&im.width===768&&im.height>=96*(Math.floor(n%64/8)+1);})).length;
 $('assets').textContent=missing?'Fallback: '+missing+' / 7 unidades':'Assets originales: 7 / 7';$('assets').className=missing?'':'good';ready=true;reset();requestAnimationFrame(loop);
}
function reset(){
 sim=0;const n=Number($('count').value),cols=n===1?1:Math.ceil(Math.sqrt(n*1.35)),rows=Math.ceil(n/cols);
 units=Array.from({length:n},(_,i)=>{const k=$('unit').value==='mixed'?keys[i%keys.length]:$('unit').value;return {k,p:M.profiles[k],x:n===1?420:42+(i%cols)*(496/Math.max(1,cols-1)),y:n===1?210:52+Math.floor(i/cols)*(310/Math.max(1,rows-1)),phase:i*2.399963,pose:M.create(i*2.399963),vx:0,vy:0};});
}
function command(u,t){
 const mode=$('scenario').value,pace=Number($('speed').value),v=u.p.speed*pace;
 if(mode==='stop'){const a=t%5;return {vx:a<2.5?-v:0,vy:0,label:a<2.5?'Marcha':'Detenido'};}
 if(mode==='turn'){const a=t%8;if(a<2)return {vx:-v,vy:0,label:'Izquierda'};if(a<4)return {vx:0,vy:v*.45,label:'Abajo'};if(a<6)return {vx:v,vy:0,label:'Derecha'};return {vx:0,vy:-v*.45,label:'Arriba'};}
 return {vx:-v,vy:0,label:'Marcha'};
}
function drawSprite(g,u,p,size){
 const n=frames[u.k]?.base?.[p.frame],im=images[Math.floor(n/64)],j=n%64;
 g.save();g.translate(u.x,u.y+p.oy);g.rotate(p.rot);g.scale((p.flip?-1:1)*p.sx,p.sy);g.imageSmoothingEnabled=false;
 if(im&&Number.isFinite(n)&&im.width===768&&im.height>=96*(Math.floor(j/8)+1))g.drawImage(im,j%8*96,Math.floor(j/8)*96,96,96,-size/2,-size/2,size,size);
 else{g.fillStyle='#a18c64';g.fillRect(-size*.18,-size*.27,size*.36,size*.54);g.fillStyle='#262b30';g.fillRect(-size*.1,-size*.19,size*.2,size*.07);g.fillStyle='#c7c7bc';g.fillRect(-size*.31,-size*.04,size*.12,size*.28);}
 g.restore();
}
function render(g,which){
 g.clearRect(0,0,580,420);g.fillStyle='#32382b';g.fillRect(0,0,580,420);
 if(bg){g.globalAlpha=.42;g.drawImage(bg,0,0,580,420);g.globalAlpha=1;}
 g.strokeStyle='#ffffff13';g.lineWidth=1;for(let y=35;y<420;y+=35){g.beginPath();g.moveTo(0,y);g.lineTo(580,y);g.stroke();}
 const n=units.length,size=(n===1?102:n<=10?64:n<=50?37:28)*Number($('scale').value);
 const ordered=units.slice().sort((a,b)=>a.y-b.y);
 for(const u of ordered){const p=which?u.motion:M.baseline(u.p,sim,u.phase,Math.hypot(u.vx,u.vy)>0,$('reduced').checked);if(!p)continue;
 g.fillStyle='#10130f66';g.beginPath();g.ellipse(u.x,u.y+size*.26,size*.24,size*.06,0,0,Math.PI*2);g.fill();drawSprite(g,u,p,size*(u.k==='jinete'?1.15:1));}
}
function loop(now){
 const raw=last?Math.max(0,(now-last)/1000):0;last=now;const dt=Math.min(.05,raw);
 frameCount++;frameWindow+=raw;if(frameWindow>=.5){fps=frameCount/frameWindow;frameCount=0;frameWindow=0;$('fps').textContent='FPS del lab: '+fps.toFixed(1);}
 const reduced=$('reduced').checked;
 if(!paused){sim+=dt;for(const u of units){const c=command(u,sim);u.vx=c.vx;u.vy=c.vy;u.x+=u.vx*dt;u.y+=u.vy*dt;if(u.x< -30)u.x=610;if(u.x>610)u.x=-30;if(u.y< -30)u.y=450;if(u.y>450)u.y=-30;u.motion=M.step(u.pose,u.p,dt,u.vx,u.vy,1,reduced);}}
 for(const u of units)if(!u.motion)u.motion=M.step(u.pose,u.p,0,0,0,1,reduced);
 render(contexts[0],0);render(contexts[1],1);
 $('state').textContent='Estado: '+(paused?'Pausa':units.length?command(units[0],sim).label:'—');$('draws').textContent='Unidades: '+units.length+' × 2';
 requestAnimationFrame(loop);
}
for(const id of ['unit','count','scenario'])$(id).addEventListener('change',reset);
for(const id of ['speed','scale'])$(id).addEventListener('input',()=>$(id+'Label').textContent=Number($(id).value).toFixed(2)+'×');
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Continuar':'Pausar';};$('reset').onclick=reset;
$('export').onclick=()=>{const data={phase:'HUMAN.1 R1',unit:$('unit').value,count:Number($('count').value),scenario:$('scenario').value,speed:Number($('speed').value),scale:Number($('scale').value),reduced:$('reduced').checked,fps:Math.round(fps*10)/10,missingAssets:missing,notes:$('notes').value};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='stophumans-human1-feedback.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
load();
