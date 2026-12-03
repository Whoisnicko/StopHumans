/* VIS.UI.1C.4 — Visual Lab only; exact R3 atlas, no gameplay changes. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),atlas=new Image(),bg=new Image();
const poses=Object.freeze({high:4,low:7,strike:6,impact:5,original:0});
let ready=false,backgroundReady=false,playing=false,start=0,elapsed=0,raf=0,previous=-1;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const seq=Object.freeze({a:[{frame:4,until:.25},{frame:5,until:.32},{frame:6,until:.4},{frame:4,until:1}],b:[{frame:7,until:.25},{frame:6,until:.375},{frame:7,until:1}]});
function pose(side,mode,t){
 const low=side==='b',guard=low?7:4;
 if(mode==='guard'||mode==='walk')return guard;
 if(mode==='attack')return seq[side].find(x=>t<x.until)?.frame??guard;
 return guard;
}
function renderScene(id,side,t){
 const canvas=$(id),c=canvas.getContext('2d'),z=Number($('zoom').value),f=Number($('facing').value),mode=$('mode').value;
 const w=canvas.width,h=canvas.height,logicalW=w/z,logicalH=h/z;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.imageSmoothingEnabled=false;
 if(backgroundReady&&$('background').value==='field'){
  const bw=bg.naturalWidth,bh=bg.naturalHeight,sw=Math.min(bw,logicalW*bw/1100),sh=Math.min(bh,logicalH*bh/500);
  c.drawImage(bg,(bw-sw)*.5,(bh-sh)*.56,sw,sh,0,0,w,h);
 }else{c.fillStyle='#293541';c.fillRect(0,0,w,h);c.fillStyle='#354654';c.fillRect(0,h*.66,w,h*.34);}
 c.setTransform(z,0,0,z,w/2,h*.64);
 const moving=mode==='walk'&&!reduced.matches,offset=moving?Math.sin(t*2)*Math.min(22,logicalW*.22):0;
 const frame=pose(side,mode,t);
 c.translate(offset,0);c.fillStyle='rgba(7,12,20,.48)';c.beginPath();c.ellipse(0,17,19,5,0,0,Math.PI*2);c.fill();
 c.scale(f,1);
 if(moving)c.translate(0,-Math.abs(Math.sin(t*11))*(side==='b'?.8:1.5));
 if(mode==='attack'&&side==='b'&&frame===6&&!reduced.matches)c.translate(1.4,0);
 if(ready)c.drawImage(atlas,(frame%4)*256,Math.floor(frame/4)*256,256,256,-43,24-208*86/256,86,86);
 else {c.fillStyle='#7796ad';c.fillRect(-18,-28,36,50);c.fillStyle='#c1d7e1';c.fillRect(13,-8,5,34);}
 c.setTransform(1,0,0,1,0,0);
 $('frame'+side.toUpperCase()).textContent='Pose '+frame+' · '+(['Reposo A','Reposo B','Paso A','Paso B','Guardia alta / preparación','Impacto con hielo','Seguimiento lateral','Recuperación baja'][frame]);
}
function render(t=elapsed){renderScene('a','a',t);renderScene('b','b',t);$('time').textContent=t.toFixed(2)+' s';}
function stop(){playing=false;cancelAnimationFrame(raf);$('play').textContent='Reproducir';}
function loop(now){if(!playing)return;elapsed=(now-start)/1000;if($('mode').value==='attack'&&elapsed>=1){elapsed=1;render();stop();return;}render();raf=requestAnimationFrame(loop);}
function play(){if(!ready)return;stop();if($('mode').value==='guard')$('mode').value='attack';if(elapsed>=1||$('mode').value==='walk')elapsed=0;playing=true;start=performance.now()-elapsed*1000;$('play').textContent='Pausar';raf=requestAnimationFrame(loop);}
$('play').onclick=()=>playing?stop():play();
$('attack').onclick=()=>{stop();$('mode').value='attack';elapsed=0;play();};
$('step').onclick=()=>{stop();$('mode').value='attack';const points=[0,.25,.32,.375,.4,1];elapsed=points.find(x=>x>elapsed+.001)??0;render();};
for(const id of ['zoom','facing','background','mode'])$(id).onchange=()=>{stop();elapsed=0;render();};
$('reset').onclick=()=>{stop();$('mode').value='guard';elapsed=0;render();};
function review(){return JSON.stringify({project:'Stop Humans!',phase:'VIS.UI.1C.4',revision:'R3-low-guard-preview',baseline:'1C.3-high-guard',decision:$('decision').value,notes:$('notes').value,mode:$('mode').value,scale:$('zoom').value,source:'approved R3 atlas; provisional remap only'},null,2);}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(review());$('reviewStatus').textContent='Copiado. Pegalo en el chat.';}catch(_){$('reviewStatus').textContent='No se pudo copiar; usá Exportar JSON.';}};
$('export').onclick=()=>{const u=URL.createObjectURL(new Blob([review()],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='winter-regent-1c4-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
atlas.onload=()=>{ready=atlas.naturalWidth===1024&&atlas.naturalHeight===512;$('status').textContent=ready?'Atlas R3 original cargado · comparación real, sin arte nuevo':'Atlas inválido · marcador de respaldo';for(const id of ['play','attack','step'])$(id).disabled=!ready;render();};
atlas.onerror=()=>{$('status').textContent='No se pudo cargar el atlas · marcador de respaldo';render();};
bg.onload=()=>{backgroundReady=true;render();};bg.onerror=()=>{backgroundReady=false;render();};
atlas.src='assets/visual-lab/winter-regent-r3/atlas.png';bg.src='assets/battlefield-full-v19.webp';render();
})();
