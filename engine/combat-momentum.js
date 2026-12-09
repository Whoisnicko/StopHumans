/* GAME.2A — deterministic combat momentum, no damage multipliers. */
const CombatMomentum=(()=>{
'use strict';
const rules=Object.freeze({max:3,window:4,dashWindow:3,dashDistance:40,reward:8,lock:5,maxRewards:6});
const attacks=new Set(['cleave','storm','rend','pulse']);
const number=(v,a,b)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):a;
function fresh(){return {points:0,expires:0,dashUntil:0,lockUntil:0,rewards:0,rageRefunded:0};}
function normalize(raw,now=0){const n=fresh(),r=raw||{};now=number(now,0,1e9);n.expires=number(r.expires,0,now+rules.window);n.points=n.expires>now?Math.floor(number(r.points,0,rules.max)):0;n.dashUntil=number(r.dashUntil,0,now+rules.dashWindow);n.lockUntil=number(r.lockUntil,0,now+rules.lock);n.rewards=Math.floor(number(r.rewards,0,rules.maxRewards));n.rageRefunded=number(r.rageRefunded,0,n.rewards*rules.reward);return n;}
function step(raw,event,now){const s=normalize(raw,now);let reward=0;if(event.kind==='dash'&&event.distance>=rules.dashDistance)s.dashUntil=now+rules.dashWindow;
 if(event.damage>0&&(event.kind==='basic'||event.kind==='descent')){const boost=event.kind==='basic'&&s.dashUntil>now;s.points=Math.min(rules.max,s.points+(boost?2:1));s.expires=now+rules.window;if(boost)s.dashUntil=0;}
 if(event.damage>0&&attacks.has(event.kind)&&s.points===rules.max&&now>=s.lockUntil&&s.rewards<rules.maxRewards){s.points=0;s.expires=0;s.lockUntil=now+rules.lock;s.rewards++;reward=rules.reward;}
 return {state:s,reward};}
return Object.freeze({rules,fresh,normalize,step});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CombatMomentum;
