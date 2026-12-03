/* VIS.1: native asset loader, sprite(), feelDraw(), projectile and regional FX.
   This is a presentation harness, not the game loop. */
'use strict';
(function(){
const el=id=>document.getElementById(id);
const ids=['region','actor','tier','pose','effect','quality','compare','speed','size','zoom','layout','frame'];
const ui=Object.fromEntries(ids.map(id=>[id,el(id)]));
const a=el('a'),b=el('b'),status=el('status');
const guardianNames=['Zombie','Wraith','Dragon','Necromancer','Banshee','Wolf','Skeleton'];
const actors=HYBRID.names.map((name,i)=>({name,label:i<7?guardianNames[i]:name,kind:i<7?'Guardian':'Atlas base',fallback:name}));
Object.values(REGIONAL_ENEMIES).forEach(d=>actors.push({name:d.art,label:d.n,kind:'Human regional',fallback:d.spr}));
Object.values(BOSS_DATA).forEach(d=>actors.push({name:d.art,label:d.name,kind:'Boss',fallback:d.sprite,boss:d.id}));
actors.push({name:BOSS_DATA.exorcist.ascendedArt,label:'High Exorcist · Ascended',kind:'Boss',fallback:'clerigo',boss:'exorcist'});
const effectList=[...Object.keys(FEEL).map(k=>[k,k]),['soul','Soul pickup'],['shot:fire','Projectile · fire'],['shot:orb','Projectile · orb'],['shot:reaper','Projectile · reaper'],['shot:bolt','Projectile · bolt'],...Object.values(BOSS_DATA).map(d=>['boss:'+d.id,d.ability+' · boss'])];
function options(node,entries){for(const [value,label] of entries){const o=document.createElement('option');o.value=value;o.textContent=label;node.append(o);}}
options(ui.region,Object.values(BIOME_DATA).map(d=>[d.id,d.name]));
options(ui.actor,actors.map(d=>[d.name,d.kind+' · '+d.label]));
options(ui.effect,effectList);
ui.effect.value='fire';
let ready=false,playing=false,time=0,triggered=-100,last=0,fps=0,cost=0,renderCount=0,frame=0,fxStart=-100,shotKind='',bossId='';
const buttons=['play','step','trigger','reset','capture','report'];
const gallery=['assets/guardians-v72.webp','assets/guardians-v73.webp','assets/wolves-v75b2.png','assets/characters-v19.png','assets/forest-enemies-v40.png','assets/frozen-enemies-v41.png','assets/ashen-enemies-v43.png','assets/cathedral-enemies-v44.png','assets/regional-bosses-v42.png','assets/ashen-boss-v43.png','assets/cathedral-boss-v44.png','assets/ui/command-deck/card-art-v79b.webp','assets/ui/dark-gate-approved.webp','assets/ui/gothic-buttons-original-v58.webp','assets/ui/mastery-medals-original-v58.webp','assets/campaign-map-v46.webp','assets/battlefield-full-v19.webp','assets/battlefield-forest-v39.webp','assets/battlefield-frozen-v38.webp','assets/battlefield-ashen-v43.webp','assets/battlefield-cathedral-v44.webp'];
for(const path of gallery){const tile=document.createElement('article'),link=document.createElement('a'),img=document.createElement('img'),p=document.createElement('p');tile.className='tile';link.href=path;link.target='_blank';link.rel='noopener';img.alt=path.split('/').pop();img.loading='lazy';img.onerror=()=>{link.replaceChildren();const c=inkCanvas(140,110),g=c.getContext('2d');g.fillStyle='#332638';g.fillRect(0,0,140,110);g.fillStyle='#b88a49';g.fillRect(60,45,20,20);link.append(c);p.textContent=path.split('/').pop()+' · no disponible';};img.src=path;p.textContent=path.split('/').pop();link.append(img);tile.append(link,p);el('gallery').append(tile);}
function selected(){return actors.find(d=>d.name===ui.actor.value)||actors[0];}
function tier(){return selected().kind==='Guardian'?Number(ui.tier.value):1;}
function syncPrefs(){prefs.reduced=ui.quality.value==='reduced';prefs.effects=prefs.reduced?'full':ui.quality.value;S.biomeId=ui.region.value;ui.tier.disabled=selected().kind!=='Guardian';}
function scene(){return {valley:battlefieldArt,forest:forestBattlefieldArt,frozen:frozenBattlefieldArt,ashen:ashenBattlefieldArt,cathedral:cathedralBattlefieldArt}[S.biomeId];}
function sourceFor(d,level,legacy,force){
 if(force)return {name:'__visual_lab_missing__',label:'Placeholder nativo forzado'};
 if(!legacy&&guardian72Frames(d.name,{guardianLevel:level})?.length)return {name:d.name,label:'Atlas Guardian activo · tier '+level};
 if(legacy){const n=d.fallback;const frames=SPRLEVEL[n]?.[level]||SPR[n];return {name:n,label:frames?.some(Boolean)?'Atlas horneado anterior · '+n:'Placeholder: atlas anterior no cargado'};}
 const frames=SPRLEVEL[d.name]?.[level]||SPR[d.name];
 if(frames?.some(Boolean))return {name:d.name,label:'Arte del motor · '+d.name};
 return {name:d.fallback,label:SPR[d.fallback]?.some(Boolean)?'Fallback del motor · '+d.fallback:'Placeholder del motor'};
}
function drawNative(d,level,legacy,force,x,y,h,o){
 const src=sourceFor(d,level,legacy,force),entry=legacy?GUARDIAN72_FRAMES[src.name]:null;
 if(entry)delete GUARDIAN72_FRAMES[src.name];
 try{sprite(src.name,x,y,h,{...o,level,guardianLevel:level});}finally{if(entry)GUARDIAN72_FRAMES[src.name]=entry;}
 return src.label;
}
function trigger(){
 if(!ready)return;triggered=time;fxStart=time;shotKind='';bossId='';S.enemies=[];
 feelEvents=[];feelShake=0;const kind=ui.effect.value;
 if(kind.startsWith('shot:'))shotKind=kind.slice(5);
 else if(kind.startsWith('boss:'))bossId=kind.slice(5);
 else if(kind==='soul')feelSoul(570,250);
 else feelImpact(570,250,kind,null,0,true);
 render();
}
function fxScene(){
 const age=Math.max(0,time-fxStart);
 if(shotKind&&age<.75){const q=age/.75;return [{k:shotKind,x:340+230*q,y:250,tx:570,ty:250,ang:0}];}
 return [];
}
function bossScene(){
 S.enemies=[];
 if(!bossId)return;
 const d=BOSS_DATA[bossId],age=time-fxStart;
 if(age>=0&&age<d.windup){S.enemies=[{kind:d.kind,bossId:d.id,hp:1,bossCast:{x:570,y:250,left:d.windup-age}}];}
}
function paint(canvas,legacy,clean,force){
 ctx=canvas.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.clearRect(0,0,1100,500);
 const z=Math.max(1,Math.min(4,Number(ui.zoom.value)||1));
 ctx.setTransform(z,0,0,z,550*(1-z),250*(1-z));
 const bg=scene();ctx.imageSmoothingEnabled=false;
 if(bg)ctx.drawImage(bg,0,0,1100,500);else{ctx.fillStyle='#352c39';ctx.fillRect(0,0,1100,500);ctx.fillStyle='#504454';ctx.fillRect(0,210,1100,100);}
 if(!clean){regionalAmbient(1100);feelDraw('ground');bossDrawWarnings(1100);bossWindupAccents(1100);vfxProjectileLights(fxScene());}
 const d=selected(),h=Number(ui.size.value),level=tier(),pose=ui.pose.value;
 const f=(pose==='walk'?4:pose==='attack'?8:0)+(feelReduced()?(pose==='attack'?2:0):frame);
 ctx.save();ctx.fillStyle='#0006';ctx.beginPath();ctx.ellipse(530,250+h*.48,h*.34,Math.max(3,h*.1),0,0,Math.PI*2);ctx.fill();ctx.restore();
 const label=drawNative(d,level,legacy,force,530,250,h,{frame:f,flash:pose==='hit',gray:pose==='down',rot:pose==='down'?Math.PI/2:0});
 if(!clean){for(const shot of fxScene())vfxShotBody(shot,time);feelDraw('front');if(bossId){const d=BOSS_DATA[bossId],q=(time-fxStart-d.windup)/.5;if(q>=0&&q<1){ctx.save();ctx.translate(570,250);bossPixelRelease({id:d.id,r:d.radius},q,1-q);ctx.restore();}}}
 ctx.setTransform(1,0,0,1,0,0);
 return label;
}
function render(){
 if(!ready)return;el('views').dataset.layout=ui.layout.value;el('sizeLabel').textContent=ui.size.value+' px';const start=performance.now();syncPrefs();bossScene();const mode=ui.compare.value;
 const labelA=paint(a,false,false,false),labelB=paint(b,mode==='legacy',mode==='clean',mode==='fallback');
 el('sourceA').textContent=labelA;el('sourceB').textContent=labelB+(mode==='clean'?' · sin VFX':'');
 ui.frame.value=String(frame);el('frameLabel').textContent=String(frame);
 const dt=performance.now()-start;cost=renderCount?cost*.9+dt*.1:dt;renderCount++;el('cost').textContent=cost.toFixed(1)+' ms';
 el('loaded').textContent=scene()?'Fondo original':'Fondo fallback';
}
function advance(dt){time+=dt;feelStep(dt);if(shotKind&&time-fxStart>=.75&&time-fxStart-dt<.75){feelImpact(570,250,shotKind==='bolt'?'steel':shotKind==='reaper'?'orb':shotKind);}const rate=ui.pose.value==='attack'?1/.09:ui.pose.value==='walk'?10:4;frame=Math.floor(time*rate)%4;}
function loop(now){if(last){const dt=(now-last)/1000;if(playing&&ready){fps=fps?fps*.9+.1/Math.max(.001,dt):1/Math.max(.001,dt);advance(Math.min(.1,dt)*Number(ui.speed.value));render();el('fps').textContent=fps.toFixed(0)+' FPS';}}last=now;requestAnimationFrame(loop);}
function pause(){playing=false;el('play').textContent='Reproducir';}
el('play').onclick=()=>{playing=!playing;el('play').textContent=playing?'Pausar':'Reproducir';};
el('step').onclick=()=>{pause();const next=(frame+1)%4;advance(.09);frame=next;render();};
ui.frame.oninput=()=>{pause();frame=Number(ui.frame.value);render();};
ui.size.oninput=()=>render();
el('trigger').onclick=()=>{syncPrefs();trigger();playing=true;el('play').textContent='Pausar';};
el('reset').onclick=()=>{pause();time=0;frame=0;fxStart=-100;shotKind='';bossId='';feelSync(null);feelSync(S);render();};
for(const id of ids.filter(x=>x!=='frame'))ui[id].onchange=()=>{syncPrefs();if(id==='effect'){shotKind='';bossId='';feelEvents=[];fxStart=-100;}render();};
function download(blob,name){const u=URL.createObjectURL(blob),link=document.createElement('a');link.href=u;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
el('capture').onclick=()=>{const stacked=ui.layout.value==='vertical'||matchMedia('(max-width:800px)').matches;const c=inkCanvas(stacked?1100:2200,stacked?1000:500),g=c.getContext('2d');g.drawImage(a,0,0);g.drawImage(b,stacked?0:1100,stacked?500:0);c.toBlob(blob=>{if(blob)download(blob,'stophumans-vis1b-ab.png');else status.textContent='No se pudo exportar PNG.';},'image/png');};
el('report').onclick=()=>download(new Blob([JSON.stringify({version:'VIS.1B',base:'V8D.1',selection:Object.fromEntries(ids.map(id=>[id,ui[id].value])),sources:[el('sourceA').textContent,el('sourceB').textContent],background:!!scene(),fps:fps||null,cpuRenderMs:cost,viewport:[innerWidth,innerHeight],devicePixelRatio,renderCount},null,2)],{type:'application/json'}),'stophumans-vis1b-diagnostic.json');
window.addEventListener('error',e=>{status.className='error';status.textContent='Error del laboratorio: '+e.message;pause();});
async function boot(){try{await buildHybridArt();ready=true;syncPrefs();for(const id of buttons)el(id).disabled=false;status.textContent='Motor de arte cargado · sin iniciar partida. Los recursos ausentes usan fallback.';render();requestAnimationFrame(loop);}catch(e){status.className='error';status.textContent='No se pudo inicializar el motor de arte: '+e.message;for(const id of buttons)el(id).disabled=true;ready=false;}}
boot();
})();
