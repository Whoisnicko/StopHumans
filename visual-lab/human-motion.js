/* HUMAN.1: isolated presentation prototype; no game state or RNG dependencies. */
(function(root){
'use strict';
const profiles=Object.freeze({
 soldado:{label:'Soldier',speed:55,rate:8,idle:3,bob:1.5,tilt:.05,stretch:.025,accel:12,brake:15,lean:.045},
 ballestero:{label:'Crossbowman',speed:48,rate:7,idle:2.5,bob:1.2,tilt:.035,stretch:.035,accel:14,brake:16,lean:.035},
 caballero:{label:'Knight',speed:38,rate:5,idle:2,bob:1.4,tilt:.04,stretch:.025,accel:8,brake:10,lean:.06},
 jinete:{label:'Rider',speed:86,rate:12,idle:3,bob:3.2,tilt:.07,stretch:.05,accel:8,brake:9,lean:.075},
 clerigo:{label:'Cleric',speed:34,rate:5,idle:2.5,bob:.8,tilt:.02,stretch:.025,accel:10,brake:12,lean:.025},
 incendiario:{label:'Arsonist',speed:65,rate:9,idle:3,bob:2,tilt:.05,stretch:.035,accel:16,brake:18,lean:.055},
 comandante:{label:'Commander',speed:32,rate:4,idle:1.8,bob:1.7,tilt:.035,stretch:.025,accel:7,brake:9,lean:.06}
});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const exp=(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt);
function create(phase=0){return {phase,blend:0,face:-1,turn:1,lean:0,turning:false};}
function step(s,p,dt,vx,vy,pace=1,reduced=false){
 dt=clamp(dt,0,.05);const speed=Math.hypot(vx,vy),target=clamp(speed/p.speed,0,1.5);
 if(reduced){if(Math.abs(vx)>2)s.face=Math.sign(vx);return {frame:0,oy:0,rot:0,sx:1,sy:1,flip:s.face===1};}
 s.blend=exp(s.blend,target,target>s.blend?p.accel:p.brake,dt);
 // Keep gait phase continuous through stops and turns; only presentation is filtered.
 s.phase=(s.phase+dt*p.rate*Math.PI/2*Math.max(0,speed/p.speed))%(Math.PI*2);
 const wanted=Math.abs(vx)>2?Math.sign(vx):s.face;
 if(wanted!==s.face){s.turn=exp(s.turn,0,22,dt);if(s.turn<.12){s.face=wanted;s.turn=.12;}}
 else s.turn=exp(s.turn,1,15,dt);
 s.lean=exp(s.lean,s.face*p.lean*clamp(target,0,1),12,dt);
 const wave=Math.sin(s.phase),lift=Math.abs(wave),amount=clamp(s.blend,0,1.35);
 return {frame:0,oy:-lift*p.bob*amount,rot:s.lean+wave*p.tilt*amount*.65,sx:Math.max(.12,s.turn)*(1-lift*p.stretch*amount*.55),sy:1+lift*p.stretch*amount,flip:s.face===1};
}
function baseline(p,t,phase,moving,reduced=false){
 if(reduced)return {frame:0,oy:0,rot:0,sx:1,sy:1,flip:false};
 const a=t*(moving?p.rate:p.idle)*Math.PI/2+phase,w=Math.sin(a);
 return {frame:moving?4+Math.floor(t*10+phase)%4:Math.floor(t*4+phase)%4,oy:moving?-Math.abs(w)*p.bob:w*p.bob*.18,rot:moving?w*p.tilt:0,sx:moving?1-Math.abs(w)*p.stretch*.55:1,sy:moving?1+Math.abs(w)*p.stretch:1,flip:false};
}
const api={profiles,create,step,baseline};if(typeof module!=='undefined')module.exports=api;else root.HumanMotion=api;
})(typeof globalThis!=='undefined'?globalThis:this);
