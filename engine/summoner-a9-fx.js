/* VIS.T3.2 — original Tier III artwork is the temporary default for all mastery tiers. Presentation only.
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
function preload(fire){files.forEach((file,i)=>load('a'+i,base+file));if(fire)fireFiles.forEach(n=>load(n,base+'fire-r3/'+n+'.webp'));}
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
function fire(c,f,p,age,soft,state,w,h){
 const r=f.r||72,k=r/155,fade=1-ease(p),x=f.x,y=f.y;
 // The server/game applies impact immediately. The brief serpent is an expressive afterimage,
 // not a delayed projectile. The original four-second master stays untouched in the lab.
 let o=origins.get(f);if(!o){o=typeof SUMMONER_R8!=='undefined'&&SUMMONER_R8.castOrigin?SUMMONER_R8.castOrigin(state,w,h):null;if(!o)o={x:x-60,y};origins.set(f,o);}
 const flight=.22;
 if(!soft&&age<flight){const u=clamp(age/flight),dx=x-o.x,dy=y-o.y,angle=Math.atan2(dy,dx);
 c.save();try{c.translate(o.x,o.y);c.rotate(angle);c.beginPath();c.rect(0,-160*k,Math.hypot(dx,dy)*u+4,320*k);c.clip();c.rotate(-angle);c.translate(-o.x,-o.y);r3(c,'serpent',o.x+dx*u,o.y+dy*u,k*(.30+.48*ease(u/.2)),angle,u,ease(u/.09));}finally{c.restore();}}
 const hit=soft?p:clamp((p-.08)/.92);
 if(!r3(c,'impact',x,y,k*1.05,0,hit,fade))a5(c,'meteor',x,y-r*.12,r*.8,r*.94,0,fade,p,0,true);
 if(soft)return;
 r3(c,'residual',x,y,k*1.18,0,(age*30%36)/36,ease(p*5)*fade*.8);
 for(let i=0;i<12;i++){const a=i*2.399,rr=r*(.2+.68*hash(i+f.seed))*ease(p),xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr*.43-r*.65*p;
 r3(c,'smoke',xx,yy,k*(.7+p*.7),0,((age*24+i)%36)/36,fade*ease(p*4)*.60);
 r3(c,'ember',xx,yy-r*.18*Math.sin(p*Math.PI),k*(.20+hash(i+11)*.25),a+age,(age*24+i)%24/24,fade*.9);
 }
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
 if(typeof RUNE_DEFS==='undefined'||typeof SUMMONER_R8==='undefined'||!SUMMONER_R8.castOrigin)return false;
 const d=RUNE_DEFS.find(v=>v.id===id);if(!d||!d.points?.length)return false;
 let points=runeCache.get(id);
 if(!points){const xs=d.points.map(q=>q[0]),ys=d.points.map(q=>q[1]),loX=Math.min(...xs),hiX=Math.max(...xs),loY=Math.min(...ys),hiY=Math.max(...ys),span=Math.max(hiX-loX,hiY-loY)||1;points=d.points.map(q=>[(q[0]-(loX+hiX)/2)/span,(q[1]-(loY+hiY)/2)/span]);runeCache.set(id,points);}
 const b=SUMMONER_R8.castOrigin(state,opt.width,opt.height),k=opt.height/500;
 if(!b||![b.x,b.y,k].every(Number.isFinite)||k<=0)return false;
 p=clamp(p);const rise=ease(p/.28),fade=1-ease((p-CAST_RUNE.fadeStart)/(1-CAST_RUNE.fadeStart)),alpha=(opt.soft?.72:1)*ease(p/.085)*fade;
 if(alpha<.005)return false;
 const size=CAST_RUNE.size*k*(.65+.35*ease(p/CAST_RUNE.hold)),rad=size*.62;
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
 c.save();try{for(const f of events){const p=clamp(1-f.t/f.T),age=p*f.T;c.save();try{if(!SUMMONER_T3_FX.draw(c,f,kinds[f.k],p,age,opt.soft,state,opt.width,opt.height)){if(f.k==='arcaneFire')fire(c,f,p,age,opt.soft,state,opt.width,opt.height);else other(c,f,kinds[f.k],p,age,opt.soft);}}catch(_){/* Legacy spellDraw remains visible if an atlas or device fails. */}finally{c.restore();}}}finally{c.restore();}
 // One active cast emblem: multi-target shields and rapid casts do not stack glyphs.
 const latest=events.at(-1);if(latest)try{castRune(c,latest,kinds[latest.k],clamp(1-latest.t/latest.T),state,opt);}catch(_){/* Impact renderer remains independent. */}
}
return Object.freeze({draw,castRune,status:()=>({loaded:Object.keys(images),requested:[...requested]})});
})();
