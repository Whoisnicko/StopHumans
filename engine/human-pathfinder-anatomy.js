/* B5.2N — source-pixel anatomy experiment; no new hidden anatomy. */
(function(root){'use strict';
const R=typeof module!=='undefined'?require('./human-pathfinder-rig.js'):root.PathfinderRig;
const D=typeof module!=='undefined'?require('./human-pathfinder-rig-data.js'):root.PathfinderRigData;
const M=typeof module!=='undefined'?require('./human-pathfinder-fidelity.js'):root.PathfinderFidelity;
const tau=2*Math.PI,contact=.58,travel=22,cycle=travel/contact;
const wrap=x=>((x%1)+1)%1,clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const smooth=x=>x*x*(3-2*x);
function target(l,phase){
 const t=wrap(phase+l.phase),stance=t<contact,s=stance?t/contact:(t-contact)/(1-contact);
 const tangent=cycle*(1-contact),x=stance?-travel/2+travel*s:travel/2-travel*smooth(s)+tangent*(2*s*s*s-3*s*s+s);
 // Narrow the original wide stance without moving the source pivots.
 const inset=l.foot==='footL'?16:-16;
 return {x:l.ankle[0]+inset+x,y:l.ankle[1]-(stance?0:6*Math.sin(Math.PI*s)**2),stance,tilt:stance?0:.13*Math.sin(tau*s)*Math.sin(Math.PI*s)};
}
function solve(targets,dx,dy){
 for(let i=0;i<R.legs.length;i++){const l=R.legs[i],t=targets[i],reach=l.l1+l.l2-.15;dy=Math.max(dy,t.y-l.hip[1]-Math.sqrt(Math.max(0,reach*reach-(t.x-l.hip[0]-dx)**2)));}
 const angles={},solved=[];
 for(let i=0;i<R.legs.length;i++){const l=R.legs[i],v=R.solveLeg(l,targets[i],dx,dy);angles[l.thigh]=v.thigh;angles[l.shin]=v.shin;angles[l.foot]=v.foot;solved.push({foot:l.foot,target:targets[i],error:v.error});}
 return {angles,dx,dy,solved};
}
function gait(phase){
 const targets=R.legs.map(l=>target(l,phase));
 // Smooth root counterbalance. The feet remain defined independently in source space.
 const t=phase*tau,dx=1.45*Math.cos(t),dy=.85+.65*(1-Math.cos(2*t));
 return solve(targets,dx,dy);
}
const attack={reach:[0,.1,.5,1.1,1.5,.4,-3.2,-2.7,-1.5,-.65,-.15,0],crouch:[0,.3,.8,1.4,1.8,1.4,1.1,.9,.6,.25,.1,0],wrist:[0,.015,.025,.035,.04,.015,-.04,-.03,-.02,-.01,0,0]};
const fall={rotation:[0,-.035,-.12,-.28,-.52,-.87,-1.19,-1.42,-1.51,-1.53],dx:[0,.2,1,2.5,4,6,8,9,9.5,9.5],dy:[0,1,3,5,7,9,10,11,11,11],fold:[0,.05,.24,.55,.8,1,.84,.64,.52,.50]};
function pose(clip,f){
 const q=M.pose(clip,f);
 if(clip==='walk'){const k=gait(f/12),t=f/12*tau;Object.assign(q.angles,k.angles,{armL:-.16*Math.sin(t),forearmL:.085*Math.sin(t-.3),dagger:0,armR:.18*Math.sin(t),handR:.035*Math.sin(t),cape:.08*Math.sin(t-.65),torso:.025*Math.sin(t),head:-.02*Math.sin(t)});q.dx=k.dx;q.dy=k.dy;}
 if(clip==='attack'){const targets=R.legs.map(l=>({x:l.ankle[0],y:l.ankle[1],stance:true,tilt:0}));const k=solve(targets,attack.reach[f],attack.crouch[f]);Object.assign(q.angles,k.angles);q.dx=k.dx;q.dy=k.dy;q.angles.dagger=attack.wrist[f];q.angles.torso*=.85;q.angles.forearmL*=.9;if(f===0||f===11)return {angles:{},dx:0,dy:0,bodyRotation:0};}
 if(clip==='death'){const a=fall.fold[f],t=f/9;q.bodyRotation=fall.rotation[f];q.dx=fall.dx[f];q.dy=fall.dy[f];Object.assign(q.angles,{thighL:.23*a,shinL:-.43*a,footL:.15*a,thighR:.63*a,shinR:-.26*a,footR:.08*a,torso:.10*a,head:.12*a,armL:.23*a,forearmL:.22*a,dagger:0,armR:-.35*a,handR:.12*a,cape:-.10*Math.sin(Math.PI*t)});}
 return q;
}
let result=null,pending=null;
function prepare(){if(pending)return pending;pending=(async()=>{
 const im=new Image();im.src=D.source;await im.decode();if(im.width!==288||im.height!==96)throw Error('Unexpected forest source');
 const src=document.createElement('canvas');src.width=src.height=96;src.getContext('2d').drawImage(im,0,0,96,96,0,0,96,96);const t=performance.now();
 const parts=R.split(src,{radius:{thighL:6,thighR:6,shinL:5,shinR:5,footL:4,footR:4,armL:5,forearmL:5,armR:4,handR:3,head:2,dagger:2,cape:3,torso:4}});
 if(!parts.exact||Object.values(parts.counts).some(n=>!n))throw Error('Original source reconstruction failed');
 result=R.bakeLayers(parts,{source:src,pose,groundDeath:true});result.counts=parts.counts;result.exact=parts.exact;result.bakeMs=performance.now()-t;return result;
 })().catch(e=>{console.warn('Anatomy rig fallback',String(e));return null;});return pending;}
const api={prepare,get:k=>result?.clips[k]||null,status:()=>result,pose,gait,target,contact,travel,cycle,attack,fall};
if(typeof module!=='undefined')module.exports=api;else root.PathfinderAnatomy=api;
})(globalThis);
