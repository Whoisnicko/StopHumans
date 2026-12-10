'use strict';
(()=>{
const C=WR31_CHOREOGRAPHY,$=id=>document.getElementById(id),images={},W=580,H=260;let map=null,playing=true,time=0,prev=null,failures=[],lastStatus='',lastStage=0;
function load(url,w,h){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>im.naturalWidth===w&&im.naturalHeight===h?resolve(im):reject(Error('Dimensiones: '+url));im.onerror=()=>reject(Error('No carga: '+url));im.src=url;});}
for(const [key,d] of Object.entries(C.sheet))load(d.url,d.w,d.h).then(im=>images[key]=im).catch(e=>failures.push(e.message));
load('assets/battlefield-full-v19.webp',1100,500).then(im=>map=im).catch(e=>failures.push(e.message));
WINTER_REGENT_R31.note(S.hero,'basic');
for(const q of C.tracks){const el=document.createElement('div');el.className='stage';el.dataset.stage=q.id;const title=document.createElement('strong');title.textContent=q.id+' · '+q.name;el.append(title,document.createTextNode(Math.round(q.contact*1000)+' ms · contacto'));const mark=document.createElement('div');mark.className='mark';mark.style.left=q.contact/C.period*100+'%';el.append(mark);$('timeline').append(el);}
function render(canvas,n,a,newVersion){const c=canvas.getContext('2d'),zoom=+$('zoom').value,face=$('mirror').checked?-1:1;c.setTransform(2,0,0,2,0,0);c.imageSmoothingEnabled=false;c.fillStyle='#31474c';c.fillRect(0,0,W,H);c.save();c.translate(W/2,H/2);c.scale(zoom,zoom);c.translate(-W/2,-H/2);if(map)c.drawImage(map,0,0,W,H);
 c.translate(W/2,H/2);c.scale(face,1);c.fillStyle='rgba(10,18,25,.5)';c.beginPath();c.ellipse(0,17,19,5,0,0,Math.PI*2);c.fill();c.strokeStyle='#d9b77b';c.lineWidth=1;c.beginPath();c.ellipse(0,14,20,7,0,0,Math.PI*2);c.stroke();
 if(newVersion)C.draw(c,images,n,a,$('effects').checked);
 else{labStage=n;labAge=a;prefs.effects=$('effects').checked?'full':'off';S.fightT=1;S.hero.lunge=Math.max(0,.20-a);WINTER_REGENT_R31.note(S.hero,'basic');S.fightT=1+a;if(!WINTER_REGENT_R31.draw(S.hero,0,false,c,false,false)){c.fillStyle='#53677c';c.fillRect(-12,-30,24,50);}const contact=WR31_COMBO.stage(n).contact;if(a>=contact&&a-contact<.23)WR31_COMBO.draw(c,[{k:'wr31Combo',at:contact,x:0,y:0,r:61,angle:0,stage:n}],a);}
 c.restore();
}
function frame(now){if(prev===null)prev=now;if(playing)time=(time+Math.min(100,now-prev)*.001*(+$('speed').value))%(C.period*3);prev=now;
 const n=Math.min(3,Math.floor(time/C.period)+1),age=time-(n-1)*C.period;render($('old'),n,age,false);render($('new'),n,age,true);
 $('time').value=Math.min(2399,Math.floor(time*1000));$('readout').textContent='Golpe '+n+' · '+Math.floor(age*1000)+' ms';if(lastStage!==n){lastStage=n;for(const el of $('timeline').children)el.dataset.active=String(+el.dataset.stage===n);}
 const st=WINTER_REGENT_R31.status(),ready=!!map&&!!images.guard&&!!images.rend&&st.ready&&st.body.assets.includes('counter')&&st.body.assets.includes('rend'),status=ready?'Recursos reales cargados · comparación lista.':failures.length?'Respaldo activo: '+failures.join(' / '):'Cargando sprites originales…';if(status!==lastStatus){$('status').textContent=status;lastStatus=status;}
 requestAnimationFrame(frame);}
function toggle(v){playing=v;$('play').textContent=v?'Pausar':'Reproducir';}
$('play').onclick=()=>toggle(!playing);$('restart').onclick=()=>{time=0;toggle(true);};$('time').oninput=()=>{toggle(false);time=+$('time').value/1000;};$('copy').onclick=async()=>{const v='Playtest VIS.UI.1D.G.1 — Triple Combo Choreography\nObservaciones: '+$('notes').value;try{await navigator.clipboard.writeText(v);$('copied').textContent='Copiado.';}catch{$('notes').value=v;}};
requestAnimationFrame(frame);
})();