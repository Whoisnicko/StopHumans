/* VIS.UI.1D.G.3.4 — lab-only weighted attack pacing. Approved artwork unchanged. */
const WR31_FLOW=(()=>{
'use strict';
const Q=WR31_QUICK_COMBO,rate=.7,step=Q.step/rate,cycle=Q.cycle,active=step*3,recovery=cycle-active;
const contacts=Object.freeze([.10,.12,.15]);
const anchors=Object.freeze([
 [[0,0],[.10,.072],[.235,.163],[.355,.25],[.53,.43],[step,.8]],
 [[0,0],[.12,.09],[.285,.175],[.405,.24],[.53,.32],[step,.8]],
 [[0,0],[.15,.12],[.215,.166],[.29,.216],[.37,.315],[.435,.385],[.49,.465],[.54,.54],[step,.8]]
].map(a=>Object.freeze(a.map(Object.freeze))));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function map(n,t,weighted=true){
 const u=clamp(t,0,step);if(!weighted)return u/step*Q.original;
 const a=anchors[n-1];let i=0;while(i+1<a.length&&u>a[i+1][0])i++;
 const p=a[i],q=a[Math.min(i+1,a.length-1)];return q[0]===p[0]?p[1]:p[1]+(q[1]-p[1])*(u-p[0])/(q[0]-p[0]);
}
function sample(t,weighted=true,solo=false){
 const span=solo?Q.original:cycle,v=clamp(Number(t)||0,0,span),n=solo?3:Math.min(3,Math.floor((v+1e-9)/step)+1),elapsed=solo?v:Math.max(0,v-(n-1)*step);
 const contact=weighted?contacts[n-1]:Q.contacts[n-1]/rate;
 return {n,elapsed,age:map(n,elapsed,weighted),contact,cooling:elapsed>=step,remaining:elapsed>=step?Math.max(0,span-v):0};
}
function draw(c,images,pose,effects=true,cache=null,white=true){
 // The particles retain their approved real-time speed and lifetime. Only their
 // emission clock moves with the new sword contact; the body/effects use mapped age.
 Q.draw(c,images,{...pose,elapsed:pose.elapsed-pose.contact+Q.contacts[pose.n-1]},effects,cache,white,Q.denseCount);
}
return Object.freeze({rate,step,cycle,active,recovery,contacts,anchors,map,sample,draw});
})();