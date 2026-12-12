/* B5.2M — original-pixel fidelity; optional side-view experiment.
   No generated or vector art; hidden anatomy remains unavailable. */
(function(root){'use strict';
const R=typeof module!=='undefined'?require('./human-pathfinder-rig.js'):root.PathfinderRig;
const D=typeof module!=='undefined'?require('./human-pathfinder-rig-data.js'):root.PathfinderRigData;
const tau=2*Math.PI, contact=.56, travel=18, cycle=travel/contact;
const wrap=x=>((x%1)+1)%1;
function target(l,phase){
 const t=wrap(phase+l.phase),stance=t<contact,s=stance?t/contact:(t-contact)/(1-contact);
 // Both swing endpoints match stance velocity; squared sine has zero lift velocity at contact.
 const tangent=cycle*(1-contact),h=3*s*s-2*s*s*s;
 const x=stance?-travel/2+travel*s:travel/2-travel*h+tangent*(2*s*s*s-3*s*s+s);
 const lift=stance?0:5*Math.sin(Math.PI*s)**2;
 const inset=l.foot==='footL'?5:-5;
 return {x:l.ankle[0]+inset+x,y:l.ankle[1]-lift,stance,tilt:stance?0:.15*Math.sin(tau*s)*Math.sin(Math.PI*s)};
}
function gait(phase){
 const targets=R.legs.map(l=>target(l,phase));let dy=.25*(1-Math.cos(tau*2*phase));
 for(let i=0;i<R.legs.length;i++){const l=R.legs[i],t=targets[i],reach=l.l1+l.l2-.12;dy=Math.max(dy,t.y-l.hip[1]-Math.sqrt(Math.max(0,reach*reach-(t.x-l.hip[0])**2)));}
 const angles={},solved=[];
 for(let i=0;i<R.legs.length;i++){const l=R.legs[i],v=R.solveLeg(l,targets[i],0,dy);angles[l.thigh]=v.thigh;angles[l.shin]=v.shin;angles[l.foot]=v.foot;solved.push({foot:l.foot,target:targets[i],error:v.error});}
 return {angles,dy,dx:0,solved};
}
const wrist=[0,.025,.065,.10,.12,.03,-.10,-.07,-.04,-.02,0,0];
const reach=[0,.15,.35,.65,.8,.25,-2.9,-2.4,-1.4,-.55,-.15,0];
function pose(clip,f){
 const q=R.pose(clip,f);
 if(clip==='walk'){const k=gait(f/12),t=f/12*tau;Object.assign(q.angles,k.angles,{armL:-.12*Math.sin(t),forearmL:.07*Math.sin(t-.25),dagger:0,armR:.17*Math.sin(t),handR:.025*Math.sin(t),cape:.06*Math.sin(t-.7),torso:.012*Math.sin(t),head:-.01*Math.sin(t)});q.dx=k.dx;q.dy=k.dy;}
 if(clip==='attack'){q.dx=reach[f];q.angles.dagger=wrist[f];}
 return q;
}
let result=null,pending=null;
function prepare(){if(pending)return pending;pending=(async()=>{
 const im=new Image();im.src=D.source;await im.decode();if(im.width!==288||im.height!==96)throw Error('Unexpected forest source');
 const src=document.createElement('canvas');src.width=src.height=96;src.getContext('2d').drawImage(im,0,0,96,96,0,0,96,96);
 const t=performance.now();
 // Extra joint coverage only from related original pixels; preserve face, blade and contour.
 const parts=R.split(src,{radius:{thighL:5,thighR:5,shinL:5,shinR:5,footL:4,footR:4,armL:5,forearmL:4,armR:4,handR:3,head:2,dagger:2,cape:3,torso:4}});
 if(!parts.exact||Object.values(parts.counts).some(n=>!n))throw Error('Original source reconstruction failed');
 result=R.bakeLayers(parts,{source:src,pose});result.counts=parts.counts;result.exact=parts.exact;result.bakeMs=performance.now()-t;return result;
 })().catch(e=>{console.warn('Fidelity rig fallback',String(e));return null;});return pending;}
const api={prepare,get:k=>result?.clips[k]||null,status:()=>result,pose,gait,target,contact,travel,cycle};
if(typeof module!=='undefined')module.exports=api;else root.PathfinderFidelity=api;
})(globalThis);
