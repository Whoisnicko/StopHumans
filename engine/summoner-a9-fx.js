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
function draw(c,state,opt={}){
 if(!c||!state||state.hero?.classId!=='sorcerer'||state.phase!=='fight'||opt.off||opt.reduced)return;
 const events=(state.fx||[]).filter(f=>f&&kinds[f.k]&&f.t>0&&f.T>0&&Number.isFinite(f.x)&&Number.isFinite(f.y)).slice(-(opt.soft?3:8));
 preload(events.some(f=>f.k==='arcaneFire'));
 c.save();try{for(const f of events){const p=clamp(1-f.t/f.T),age=p*f.T;c.save();try{if(f.k==='arcaneFire')fire(c,f,p,age,opt.soft,state,opt.width,opt.height);else other(c,f,kinds[f.k],p,age,opt.soft);}catch(_){/* Legacy spellDraw remains visible if an atlas or device fails. */}finally{c.restore();}}}finally{c.restore();}
}
return Object.freeze({draw,status:()=>({loaded:Object.keys(images),requested:[...requested]})});
})();
