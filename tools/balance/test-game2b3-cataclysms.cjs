'use strict';
const assert=require('node:assert/strict'),C=require('../../engine/cataclysm-rules.js');
let checks=0;const ok=(x,m)=>{assert.ok(x,m);checks++};
for(const c of C.combos){const t={damage:1,marks:{[c.mark]:10},used:{}};ok(C.match(c.attack,[t],1).combo===c.id,'correct combination');ok(!C.match(c.attack,[{...t,damage:0}],1),'miss');ok(!C.match(c.attack,[t],10),'expiry');ok(!C.match(c.attack,[{...t,used:{[c.mark]:10}}],1),'consumed');}
for(let i=1;i<=1000;i++)for(const id of ['frozen','prison','horizon','soul']){const d=C.defs[id],vital=i*100,targets=Array.from({length:20},(_,j)=>({hp:(j+1)*i,maxHp:(j+2)*i,boss:j===0})),a=C.damage(id,targets,vital,i);ok(a.reduce((n,x)=>n+x,0)<=vital*d.budget+1e-7,'total cap');for(let j=0;j<a.length;j++)ok(a[j]>=0&&a[j]<=Math.min(targets[j].hp,targets[j].maxHp*(targets[j].boss?d.bossCap:d.cap))+1e-7,'enemy cap');}
for(const id of ['prison','horizon']){let v=C.vector(id,80,0,.1);ok(v.x>0&&v.y!==0,'pull + orbit');ok(C.vector(id,80,0,.1,true).x===0,'boss immune');ok(C.vector(id,1000,0,.1).x===0,'radius');}
console.log(JSON.stringify({checks,errors:0}));
