const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c={};vm.createContext(c);vm.runInContext(fs.readFileSync('visual-lab/warlord-combo-choreography.js','utf8')+'\n;globalThis.api=WR31_CHOREOGRAPHY;',c);const A=c.api;
assert.equal(A.period,.8);assert.equal(A.tracks.length,3);
for(const [n,contact,key,frame] of [[1,.072,'guard',6],[2,.09,'guard',4],[3,.12,'rend',5]]){const q=A.track(n);assert.equal(q.contact,contact);assert.equal(A.sample(n,contact).key,key);assert.equal(A.sample(n,contact).frame,frame);for(let j=0;j<=800;j+=5){const p=A.sample(n,j/1000),b=A.bladeAt(n,j/1000);assert.ok(Number.isInteger(p.frame)&&p.frame>=0&&p.frame<12);assert.ok(Math.abs(p.x)<=6&&Math.abs(p.y)<=3&&Math.abs(p.lean)<=.05);assert.ok(b.every(Number.isFinite));}}
assert.equal(A.sample(1,.8).frame,A.sample(2,0).frame);assert.equal(A.sample(2,.8).frame,0);assert.equal(A.sample(3,.8).key,'guard');assert.equal(A.sample(3,.8).frame,A.sample(1,0).frame);
assert.ok(A.sample(2,.044).frame>A.sample(2,.126).frame);
const ctx=new Proxy({save(){},restore(){},drawImage(){}},{get:(o,k)=>o[k]??(()=>{})});for(let n=1;n<=3;n++)for(const t of [0,.07,.12,.18,.3,.6,.8]){A.draw(ctx,{},n,t,true);A.draw(ctx,{guard:{},rend:{}},n,t,false);}
console.log('G.1 choreography timeline checks passed');