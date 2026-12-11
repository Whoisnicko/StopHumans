/* VIS.T3.2 — original Tier III artwork remains the default for non-fire spells. Presentation only.
   Source rectangles are explicit; do not treat these sheets as uniform grids. */
const SUMMONER_T3_FX=(()=>{
'use strict';
const clamp=v=>Math.max(0,Math.min(1,v)), smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
const paths=Object.freeze({fire:'fire',frost:'frost',lightning:'lightning',barrier:'barrier',grasp:'grasp',harvest:'harvest'});
const frames=Object.freeze({
 fire:{serpent:[795,729,741,247],impact:[0,680,510,344],residual:[518,785,270,239]},
 frost:{ground:[[0,781,125,208],[126,785,124,208],[251,775,189,218],[441,741,221,249],[663,739,340,257],[1005,784,279,212],[1285,803,251,193]],storm:[929,0,607,716]},
 lightning:{storm:[1007,180,529,682],bolt:[727,219,268,347],ground:[507,564,259,179]},
 barrier:{build:[[0,277,264,247],[265,277,243,247],[509,277,239,247],[749,277,258,247],[1008,277,256,247]],hero:[884,509,652,515],end:[616,635,247,250]},
 grasp:{build:[[0,351,192,169],[193,350,172,170],[366,350,177,170],[544,330,170,190],[715,320,171,201]],hero:[885,302,651,554],end:[1061,857,231,157]},
 harvest:{build:[[0,355,213,167],[214,540,211,205],[426,530,247,215],[674,531,262,214]],vortex:[713,293,220,224],hero:[936,232,600,578],end:[1085,855,227,145]}
});
const images=Object.create(null),requested=new Set(),warmed=new WeakSet(),origins=new WeakMap();
function prime(id){if(!paths[id]||requested.has(id))return;requested.add(id);try{const im=new Image();im.onload=()=>{if(im.naturalWidth===1536&&im.naturalHeight===1024)images[id]=im;};im.onerror=()=>{};im.src='assets/visual-lab/summoner-tier3/'+paths[id]+'.png';}catch(_){}}
// Preload all six shared atlases when the Summoner renderer first runs.
function warm(state){if(!state||warmed.has(state))return;warmed.add(state);for(const id of Object.keys(paths))prime(id);}
function sprite(c,id,rect,x,y,width,alpha,anchor=.84,angle=0){const im=images[id];if(!im||!rect||!(width>0)||!(alpha>.005))return;const [sx,sy,sw,sh]=rect,h=width*sh/sw;c.save();try{c.translate(x,y);c.rotate(angle);c.globalAlpha=clamp(alpha);c.imageSmoothingEnabled=true;if(id==='frost'&&rect===frames.frost.storm){/* Exclude the neighbouring formation in the upper-left of the irregular sheet. */c.beginPath();const m=(u,v)=>c.lineTo(-width*.5+width*u,-h*anchor+h*v);m(.32,0);m(1,0);m(1,1);m(0,1);m(0,.66);m(.19,.43);m(.32,.23);c.closePath();c.clip();}c.drawImage(im,sx,sy,sw,sh,-width*.5,-h*anchor,width,h);}finally{c.restore();}}
function sequence(c,id,seq,q,x,y,w,a,anchor=.86){const z=clamp(q)*(seq.length-1),i=Math.floor(z),j=Math.min(seq.length-1,i+1),blend=smooth(z-i),maxW=Math.max(...seq.map(rect=>rect[2]));sprite(c,id,seq[i],x,y,w*seq[i][2]/maxW,a*(1-blend),anchor);if(j!==i)sprite(c,id,seq[j],x,y,w*seq[j][2]/maxW,a*blend,anchor);}
function draw(c,f,id,p,age,soft,state,width,height){
 // Visual routing is independent of mechanical mastery. Replace this default when unique Tier I/II art is ready.
 if(!paths[id])return false;
 prime(id);if(!images[id])return false;
 p=clamp(p);const s=frames[id],x=f.x,y=f.y,r=Math.max(12,Math.min(180,Number(f.r)||28)),fade=1-smooth((p-.57)/.43),a=(soft?.66:1)*fade,appear=smooth(p/.08);
 if(id==='fire'){
  let o=origins.get(f);if(!o){try{o=typeof SUMMONER_R8!=='undefined'&&SUMMONER_R8.castOrigin?SUMMONER_R8.castOrigin(state,width,height):null;}catch(_){}if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.y))o={x:x-r,y};origins.set(f,o);}
  const dx=x-o.x,dy=y-o.y,ang=Math.atan2(dy,dx);
  if(!soft&&p<.36){const q=smooth(p/.36);sprite(c,id,s.serpent,o.x+dx*q-Math.cos(ang)*r*.44,o.y+dy*q-Math.sin(ang)*r*.44,r*(1.65+.5*q),smooth(p/.055)*(1-smooth((p-.18)/.18)),.5,ang);}
  // Damage already happened. The impact starts immediately, not after the decorative flight.
  sprite(c,id,s.impact,x,y+r*.31,r*(1.65+.55*smooth(p/.16)),a*Math.max(.28,appear)*(1-smooth((p-.31)/.38)),.87);
  sprite(c,id,s.residual,x,y+r*.31,r*1.72,a*smooth((p-.21)/.28),.88);
 }else if(id==='frost'){
  sequence(c,id,s.ground,p,x,y+r*.28,r*1.92,a*Math.max(.18,appear),.86);
  if(!soft&&p>.12&&p<.72)sprite(c,id,s.storm,x,y+r*.20,r*1.65,a*.64*smooth((p-.12)/.14)*(1-smooth((p-.45)/.27)),.91);
 }else if(id==='lightning'){
  const points=(Array.isArray(f.points)&&f.points.length?f.points:[f]).filter(pt=>Number.isFinite(pt.x)&&Number.isFinite(pt.y)).slice(0,5);
  points.forEach((pt,i)=>{const w=soft?36:i===0?76:42,alpha=a*(i===0?1:.77);sprite(c,id,i===0&&!soft?s.storm:s.bolt,pt.x,pt.y+5,w,alpha*Math.max(.36,appear)*(1-smooth((p-.46)/.36)),.91);sprite(c,id,s.ground,pt.x,pt.y+5,w*.83,alpha*smooth(p/.1),.73);});
 }else if(id==='barrier'){
  sequence(c,id,s.build,p/.55,x,y+r*.72,r*2.10,a*(1-smooth((p-.43)/.20)),.90);
  sprite(c,id,s.hero,x,y+r*.72,r*2.10,a*smooth((p-.25)/.25)*(1-smooth((p-.68)/.25)),.90);
  sprite(c,id,s.end,x,y+r*.72,r*2.10,a*smooth((p-.68)/.22),.88);
 }else if(id==='grasp'){
  sequence(c,id,s.build,p/.53,x,y+r*.38,r*1.45,a*(1-smooth((p-.40)/.27)),.90);
  sprite(c,id,s.hero,x,y+r*.36,r*1.96,a*smooth((p-.18)/.30)*(1-smooth((p-.64)/.25)),.88);
  sprite(c,id,s.end,x,y+r*.30,r*1.62,a*.55*smooth((p-.55)/.25),.78);
 }else if(id==='harvest'){
  sequence(c,id,s.build,p/.55,x,y+r*.35,r*1.65,a*(1-smooth((p-.38)/.25)),.88);
  sprite(c,id,s.vortex,x,y-r*.20,r*1.04,a*.65*smooth((p-.10)/.25)*(1-smooth((p-.58)/.25)),.50,p*.65);
  sprite(c,id,s.hero,x,y+r*.33,r*1.95,a*smooth((p-.21)/.28)*(1-smooth((p-.67)/.23)),.89);
  sprite(c,id,s.end,x,y+r*.31,r*1.62,a*.50*smooth((p-.56)/.24),.78);
 }
 return true;
}
return Object.freeze({draw,warm,prime,frames,status:()=>({loaded:Object.keys(images),requested:[...requested]})});
})();
/* VIS.UI.2D A9 — additive, presentation-only integration of the original A5 and R3 atlases.
   Existing spell events remain authoritative for damage, hit timing, radius and status. */
const SUMMONER_A9_FX=(()=>{
'use strict';
const TAU=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const A5=Object.freeze({flame:[0,0],meteor:[0,1],smoke:[0,2],ice:[1,0],snow:[1,1],burst:[1,2],hex:[2,0],chain:[2,1],soul:[2,2]});
const R3=Object.freeze({serpent:[448,256,48,438,144],impact:[512,352,48,256,333],residual:[192,128,36,96,122],smoke:[96,64,36,48,32],ember:[48,48,24,24,24]});
const base='assets/visual-lab/',images=Object.create(null),requested=new Set(),origins=new WeakMap();
const files=['a5-fire.png','a5-frost-lightning.png','a5-arcane.png'];
const fireFiles=['serpent','impact-0','impact-1','impact-2','impact-3','residual','smoke','ember'];
const kinds=Object.freeze({arcaneFire:'fire',arcaneShield:'barrier',arcaneLightning:'lightning',arcaneGrasp:'grasp',arcaneFrost:'frost',arcaneHarvest:'harvest'});
function load(key,url){if(requested.has(key))return;requested.add(key);try{const im=new Image();im.onload=()=>{images[key]=im;};im.onerror=()=>{};im.src=url;}catch(_){}}
function preload(fire){files.forEach((file,i)=>load('a'+i,base+file));if(fire){fireFiles.forEach(n=>load(n,base+'fire-r3/'+n+'.webp'));load('fire-icons',base+'a92b/spell-icons.svg');}}
function fireReady(f){return !!(images.residual&&images['impact-0']&&images['impact-1']&&images['impact-2']&&images['impact-3']&&(Number(f.tier)!==3||images.serpent));}
function a5(c,kind,x,y,w,h,angle,alpha,t,seed=0,once=false){
 const d=A5[kind],im=d&&images['a'+d[0]];if(!im||!(alpha>.001&&w>0&&h>0))return false;
 const n=once?Math.min(11,Math.floor(clamp(t)*12)):((Math.floor(t*18+seed%12)%12)+12)%12;
 c.save();try{c.translate(x,y);c.rotate(angle);c.globalAlpha=clamp(alpha);c.imageSmoothingEnabled=false;c.drawImage(im,n*64,d[1]*64,64,64,-w/2,-h/2,w,h);}finally{c.restore();}return true;
}
function r3(c,kind,x,y,scale,angle,q,alpha){
 if(!(scale>0&&alpha>.001))return false;const d=R3[kind],n=Math.min(d[2]-1,Math.floor(clamp(q)*d[2])),im=images[kind==='impact'?'impact-'+Math.floor(n/12):kind];if(!im)return false;
 const row=kind==='impact'?Math.floor((n%12)/6):Math.floor(n/6);
 c.save();try{c.translate(x,y);c.rotate(angle);c.scale(scale,scale);c.globalAlpha=clamp(alpha);c.imageSmoothingEnabled=false;c.drawImage(im,n%6*d[0],row*d[1],d[0],d[1],-d[3],-d[4],d[0],d[1]);}finally{c.restore();}return true;
}
// A9.2B R5 — tier-aware effects on real combat coordinates.
// Damage and burn are applied immediately by spellCast; the short flight is an afterimage.
const FIRE_STYLE=Object.freeze({
 1:Object.freeze({duration:1.45,flight:.22,hit:.24,trail:100,spread:12,plumes:5,embers:18,smoke:5}),
 2:Object.freeze({duration:2.65,flight:.28,hit:.50,trail:210,spread:29,plumes:9,embers:32,smoke:9}),
 3:Object.freeze({duration:4,flight:.34,hit:1.20,trail:190,spread:12,plumes:12,embers:48,smoke:14})
});
function circle(c,x,y,r){c.beginPath();c.arc(x,y,Math.max(.01,r),0,TAU);}
function heat(c,x,y,r,a){if(a<=.001)return;const g=c.createRadialGradient(x,y,0,x,y,Math.max(.01,r));g.addColorStop(0,'#ffe9b9');g.addColorStop(.24,'#ffad42');g.addColorStop(.65,'#e94310');g.addColorStop(1,'#e9431000');c.save();try{c.globalAlpha=clamp(a);c.globalCompositeOperation='screen';c.fillStyle=g;circle(c,x,y,r);c.fill();}finally{c.restore();}}
function fire(c,f,p,age,soft,state,w,h){
 const n=Math.max(1,Math.min(3,Math.round(Number(f.tier)||1))),s=FIRE_STYLE[n],r=Number(f.r)||60,x=f.x,y=f.y,k=h>0?h/500:.52,seed=Number(f.seed)||0;
 const fade=1-ease((age-s.hit)/Math.max(.001,s.duration-s.hit));
 if(!fireReady(f))return false;
 let o=origins.get(f);if(!o){try{o=typeof SUMMONER_R8!=='undefined'&&SUMMONER_R8.castOrigin?SUMMONER_R8.castOrigin(state,w,h):null;}catch(_){}if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.y))o={x:x-r,y};origins.set(f,o);}
 const dx=x-o.x,dy=y-o.y,d=Math.max(.001,Math.hypot(dx,dy)),angle=Math.atan2(dy,dx);
 const point=u=>{u=clamp(u);const off=n===3?9*k*Math.sin(Math.PI*u)**2*Math.sin(TAU*1.05*u):0;return {x:o.x+dx*u-dy/d*off,y:o.y+dy*u+dx/d*off};};
 const u=clamp(age/s.flight),alpha=ease(u/.10)*(1-ease((age-s.flight)/.12));
 if(!soft&&alpha>.001){
  const head=point(u),len=Math.min(d*u,s.trail*k),count=n===1?10:n===2?16:10;
  c.save();try{c.translate(o.x,o.y);c.rotate(angle);c.beginPath();c.rect(0,-180*k,d*u+8*k,360*k);c.clip();c.rotate(-angle);c.translate(-o.x,-o.y);
  for(let i=0;i<count;i++){
   const q=(i+.5)/count,v=clamp(u-len*(1-q)/d),pt=point(v),env=Math.pow(Math.sin(Math.PI*q),.65),clock=age+i*.051;
   const bend=Math.sin(q*5.8-age*7)*s.spread*k*Math.sin(Math.PI*q);
   const xx=pt.x-dy/d*bend,yy=pt.y+dx/d*bend,sz=(n===1?.25:n===2?.40:.22)*k*(.62+.38*env);
   r3(c,'residual',xx,yy,sz,angle+Math.PI/2+.09*Math.sin(clock*10),((clock*30)%36)/36,alpha*env*(n===3?.35:.86));
   if(n===2)r3(c,'residual',xx-dy/d*bend*.4,yy+dx/d*bend*.4,sz*.59,angle+Math.PI/2,((clock*30+4)%36)/36,alpha*env*.48);
  }
  if(n===3){
   const before=point(Math.max(0,u-.008)),after=point(Math.min(1,u+.008)),tangent=Math.atan2(after.y-before.y,after.x-before.x),turn=Math.atan2(Math.sin(tangent-angle),Math.cos(tangent-angle));
   // Whole intact original frame; no slicing, shearing or double silhouette.
   r3(c,'serpent',head.x,head.y,k*(.30+.48*ease(u/.20)),angle+Math.max(-.035,Math.min(.035,turn)),Math.round(u*47)/48,alpha);
  }
  heat(c,head.x,head.y,(n===1?17:n===2?26:36)*k,alpha*.35);
  }finally{c.restore();}
 }
 // Independent travelling embers; cosmetic only, not an impact or damage indicator.
 if(!soft)for(let i=0;i<Math.min(s.embers,24);i++){const birth=s.flight*i/Math.min(s.embers,24),dt=age-birth,life=.25+hash(i+seed)*.45;if(dt<=0||dt>=life)continue;const f=dt/life,pt=point(birth/s.flight),a=i*2.399963,spread=(n===3?30:18)*k;r3(c,'ember',pt.x+Math.cos(a)*spread*f,pt.y+Math.sin(a)*spread*f-12*k*f,k*(.10+.13*hash(i+8)),a+dt,(dt*24%24)/24,Math.sin(Math.PI*f)*.65);}
 // The area is the actual damage circle (logical world units), not a visual size guess.
 c.save();try{circle(c,x,y,r);c.clip();
 const q=clamp(age/s.hit),expand=1-Math.pow(1-clamp(age/Math.min(.19,s.hit*.74)),2.4),flash=ease(age/.055)*(1-ease(age/(s.hit*.96)));
 heat(c,x,y,r*Math.max(.025,expand),(soft?.28:.60)*flash+.13*fade*ease(age/.08));
 if(age<Math.min(.65,s.hit+.18)){const a=(1-ease(age/Math.min(.65,s.hit+.18)))*.8;c.globalAlpha=a;c.strokeStyle='#ffb35c';c.lineWidth=Math.max(1,2.5*k);circle(c,x,y,(r-2)*Math.max(.025,expand));c.stroke();c.globalAlpha=1;}
 if(q<1){const factor=n===1?.76:n===2?.92:1;r3(c,'impact',x,y+r*(n===1?.42:n===2?.51:.62),2*r/512*factor,0,q,Math.max(soft?.2:.32,flash)*(1-ease((q-.65)/.35)));}
 const plumes=soft?Math.ceil(s.plumes/2):s.plumes;
 for(let i=0;i<plumes;i++){const a=i*2.399963,dist=r*(i===0?0:.25+.54*hash(i+14)),dt=age-hash(i+29)*.095;if(dt<=0)continue;const xx=x+Math.cos(a)*dist*expand,yy=y+Math.sin(a)*dist*expand,v=r*(n===1?.34:n===2?.43:.47)*(.76+.34*hash(i+8));r3(c,'residual',xx,yy+v*.22,v/192,0,((dt*30+i*2.49)%36)/36,ease(dt/.09)*fade*(n===1?.68:.91));}
 if(!soft){
  for(let i=0;i<s.smoke;i++){const dt=age-hash(i+17)*.28,span=n===1?.45:n===2?.82:1.9;if(dt<=0||dt>=span)continue;const f=dt/span,a=i*2.399,rr=r*(.18+.65*hash(i+3))*ease(f);r3(c,'smoke',x+Math.cos(a)*rr,y+Math.sin(a)*rr-r*.22*f,k*(n===1?.45:n===2?.75:1.05)*(.7+f),0,((dt*24+i)%36)/36,Math.sin(Math.PI*f)*.65);}
  for(let i=0;i<s.embers;i++){const dt=age-hash(i+23)*.12,span=(n===1?.28:n===2?.50:.92)+hash(i+20)*(n===3?.9:.35);if(dt<=0||dt>=span)continue;const f=dt/span,a=i*2.399,rr=r*(.16+.80*hash(i+2))*ease(f);r3(c,'ember',x+Math.cos(a)*rr,y+Math.sin(a)*rr-r*.23*Math.sin(Math.PI*f),k*(.12+hash(i+19)*.18),a+dt,(dt*24%24)/24,Math.sin(Math.PI*f)*.93);}
 }
 }finally{c.restore();}return true;
}
function other(c,f,id,p,age,soft){
 const r=f.r||28,x=f.x,y=f.y,fade=1-ease(p),grow=ease(p*5),seed=Number(f.seed)||0;
 if(id==='lightning'){for(const pt of (f.points||[]).slice(0,5)){const w=soft?32:46;a5(c,'burst',pt.x,pt.y,w,w*.72,0,fade,p,0,true);}return;}
 const n=soft?4:id==='grasp'?24:14;
 for(let i=0;i<n;i++){
 const angle=i*2.399+seed*.01,dist=r*(.24+.66*hash(seed+i*13))*grow,xx=x+Math.cos(angle)*dist,yy=y+Math.sin(angle)*dist*.5;
 if(id==='frost'){const size=10+hash(seed+i+7)*r*.28;a5(c,i%3?'ice':'snow',xx,yy-r*.13*grow,size,size*1.65,angle*.25,fade,age,i);}
 else if(id==='barrier'){const a=Math.PI+i*Math.PI/Math.max(1,n-1);a5(c,'hex',x+Math.cos(a)*r*.9*grow,y+Math.sin(a)*r*.72*grow,15,15,a,fade,age,i);}
 else if(id==='grasp'){const col=i%6,level=Math.floor(i/6),a=col*TAU/6;a5(c,'chain',x+Math.cos(a)*r*.54*grow,y+Math.sin(a)*r*.27*grow-level*r*.17*grow,13,16,level%2?.55:-.55,fade,age,i);}
 else if(id==='harvest')a5(c,'soul',xx,yy-r*.45*p,15,22,Math.sin(angle)*.25,fade,age,i);
 }
}
// VIS.T3.3 — the same rune geometry and colors as the Grimoire. No font or image required.
const CAST_RUNE=Object.freeze({size:104,offset:59,hold:.24,fadeStart:.62});
const runeCache=new Map();
function castRune(c,f,id,p,state,opt){
 const timed=Number.isFinite(f?.T)&&f.T>0&&Number.isFinite(f.t);
 if(id==='fire'&&timed&&images['fire-icons']&&typeof SUMMONER_R8!=='undefined'&&SUMMONER_R8.castOrigin){
  const b=SUMMONER_R8.castOrigin(state,opt.width,opt.height),k=opt.height/500,age=(1-f.t/f.T)*f.T;
  if(b&&[b.x,b.y,k].every(Number.isFinite)&&k>0){const a=ease(age/.085)*(1-ease((age-.35)/.32)),size=50*k,x=Math.max(size/2,Math.min(opt.width-size/2,b.x)),y=Math.max(size/2,b.y-47*k-age*12*k),im=images['fire-icons'],src=im.naturalHeight||40;
   if(a>.005){c.save();try{c.globalAlpha=a;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';circle(c,x,y,size/2);c.clip();c.drawImage(im,0,0,src,src,x-size/2,y-size/2,size,size);}finally{c.restore();}}return true;}
 }

 if(typeof RUNE_DEFS==='undefined'||typeof SUMMONER_R8==='undefined'||!SUMMONER_R8.castOrigin)return false;
 const d=RUNE_DEFS.find(v=>v.id===id);if(!d||!d.points?.length)return false;
 let points=runeCache.get(id);
 if(!points){const xs=d.points.map(q=>q[0]),ys=d.points.map(q=>q[1]),loX=Math.min(...xs),hiX=Math.max(...xs),loY=Math.min(...ys),hiY=Math.max(...ys),span=Math.max(hiX-loX,hiY-loY)||1;points=d.points.map(q=>[(q[0]-(loX+hiX)/2)/span,(q[1]-(loY+hiY)/2)/span]);runeCache.set(id,points);}
 const b=SUMMONER_R8.castOrigin(state,opt.width,opt.height),k=opt.height/500;
 if(!b||![b.x,b.y,k].every(Number.isFinite)||k<=0)return false;
 p=id==='fire'&&timed?clamp((1-f.t/f.T)*f.T/.67):clamp(p);const rise=ease(p/.28),fade=1-ease((p-CAST_RUNE.fadeStart)/(1-CAST_RUNE.fadeStart)),alpha=(opt.soft?.72:1)*ease(p/.085)*fade;
 if(alpha<.005)return false;
 const size=id==='fire'?50*k:CAST_RUNE.size*k*(.65+.35*ease(p/CAST_RUNE.hold)),rad=size*.62;
 const x=Math.max(rad,Math.min(opt.width-rad,b.x+5*k)),y=Math.max(rad,Math.min(opt.height-rad,b.y-(CAST_RUNE.offset+rise*12)*k));
 c.save();try{
 c.translate(x,y);c.lineCap='round';c.lineJoin='round';
 if(!opt.soft){c.globalAlpha=alpha*.18;c.strokeStyle=d.color;c.lineWidth=1.5*k;c.beginPath();c.arc(0,0,rad,0,TAU);c.stroke();c.globalAlpha=alpha*.34;c.beginPath();c.arc(0,0,rad*.88,-Math.PI/2+p*.6,-Math.PI/2+p*.6+TAU*.72);c.stroke();}
 const trace=()=>{c.beginPath();points.forEach((q,i)=>i?c.lineTo(q[0]*size,q[1]*size):c.moveTo(q[0]*size,q[1]*size));if(d.closed)c.closePath();};
 trace();c.strokeStyle=d.color;c.shadowColor=d.color;c.shadowBlur=opt.soft?0:17*k;c.globalAlpha=alpha*.40;c.lineWidth=10*k;c.stroke();
 c.shadowBlur=0;c.globalAlpha=alpha;c.lineWidth=4.4*k;c.stroke();c.strokeStyle='#f1fbff';c.globalAlpha=alpha*.94;c.lineWidth=1.6*k;c.stroke();
 if(!opt.soft){c.fillStyle=d.color;for(let i=0;i<8;i++){const a=i*TAU/8+p*.7,rr=rad*(.94+.18*rise);c.globalAlpha=alpha*.62;c.beginPath();c.arc(Math.cos(a)*rr,Math.sin(a)*rr,1.3*k,0,TAU);c.fill();}}
 }finally{c.restore();}return true;
}
function draw(c,state,opt={}){
 if(!c||!state||state.hero?.classId!=='sorcerer'||opt.off||opt.reduced)return;
 SUMMONER_T3_FX.warm(state);
 if(state.phase!=='fight')return;
 const events=(state.fx||[]).filter(f=>f&&kinds[f.k]&&f.t>0&&f.T>0&&Number.isFinite(f.x)&&Number.isFinite(f.y)).slice(-(opt.soft?3:8));
 preload(events.some(f=>f.k==='arcaneFire'));
 c.save();try{for(const f of events){const p=clamp(1-f.t/f.T),age=p*f.T;c.save();try{if(f.k==='arcaneFire'){fire(c,f,p,age,opt.soft,state,opt.width,opt.height);}else if(!SUMMONER_T3_FX.draw(c,f,kinds[f.k],p,age,opt.soft,state,opt.width,opt.height)){other(c,f,kinds[f.k],p,age,opt.soft);}}catch(_){/* Legacy spellDraw remains visible if an atlas or device fails. */}finally{c.restore();}}}finally{c.restore();}
 // One active cast emblem: multi-target shields and rapid casts do not stack glyphs.
 const latest=events.at(-1);if(latest)try{castRune(c,latest,kinds[latest.k],clamp(1-latest.t/latest.T),state,opt);}catch(_){/* Impact renderer remains independent. */}
}
return Object.freeze({draw,castRune,fireReady,status:()=>({loaded:Object.keys(images),requested:[...requested]})});
})();
