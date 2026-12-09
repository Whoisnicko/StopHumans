'use strict';
const assert=require('node:assert/strict'),M=require('../../engine/combat-momentum.js');
let checks=0;const check=(v,msg)=>{assert.ok(v,msg);checks++};let s=M.fresh();
function event(kind,now,damage=1,distance=0){const r=M.step(s,{kind,damage,distance},now);s=r.state;return r.reward;}
check(event('basic',0,0)===0&&s.points===0,'miss');event('descent',.1);event('basic',1);event('basic',2);check(s.points===3,'descent basic basic');check(event('cleave',2.1)===8&&s.points===0&&s.rewards===1,'consume');event('basic',3);event('basic',4);event('basic',5);check(event('rend',5.1)===0&&s.points===3,'lock');check(event('rend',7.2)===8&&s.rewards===2,'unlock');
s=M.fresh();event('dash',1,0,39);event('basic',1.1);check(s.points===1,'short dash');event('dash',2,0,40);event('basic',2.1);check(s.points===3&&s.dashUntil===0,'dash boost');check(M.normalize(s,6.2).points===0,'expiry');
s=M.fresh();event('dash',1,0,100);event('basic',4.1);check(s.points===1,'dash expiry');event('basic',9);check(s.points===1,'gap resets');event('cry',9.1);check(s.points===1,'no free cry');
s=M.fresh();for(let i=0;i<7;i++){const t=i*6;event('basic',t);event('basic',t+.8);event('basic',t+1.6);let r=event('storm',t+2);check(r===(i<6?8:0),'wave cap');}check(s.rewards===6,'six rewards');
const malformed=M.normalize({points:999,expires:9999,dashUntil:9999,lockUntil:9999,rewards:999,rageRefunded:999},5);check(malformed.points===3&&malformed.expires===9&&malformed.dashUntil===8&&malformed.lockUntil===10&&malformed.rewards===6&&malformed.rageRefunded===48,'normalize untrusted');
for(let i=0;i<10000;i++){const t=i*.2,r=M.step(s,{kind:['basic','descent','cleave','rend','storm','dash','cry'][i%7],damage:i%5,distance:i%100},t);s=r.state;check(s.points>=0&&s.points<=3&&s.rewards<=6&&[0,8].includes(r.reward),'bounded');}
console.log(JSON.stringify({checks,errors:0}));
