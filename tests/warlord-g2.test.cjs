const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync('visual-lab/warlord-ground-slam.js','utf8')+'\n;globalThis.api=WR31_GROUND_SLAM;',ctx);const G=ctx.api;
assert.equal(G.contact,.12);assert.equal(G.period,.8);assert.equal(G.pose(0).key,'guard');assert.equal(G.pose(.12).key,'counter');assert.equal(G.pose(.12).frame,9);assert.equal(G.pose(.8).key,'guard');assert.equal(G.pose(.8).frame,0);
assert.ok(Math.abs(G.impact[1]-G.floor)<.000001);assert.ok(G.impact[0]>15&&G.impact[0]<40);assert.ok(G.bladeTip(.064)[1]<G.floor-40);
assert.equal(G.sampleImpact(.119),null);assert.equal(G.sampleImpact(.12).flash,1);assert.equal(G.sampleImpact(.7),null);assert.equal(G.crystals.length,17);assert.equal(G.chips.length,28);
for(const q of G.crystals){assert.ok(q.x>=8&&q.x<=58);assert.ok(q.h>=11&&q.w>=4);assert.ok(q.delay>=0);}
let depth=0,draws=0;const c=new Proxy({save(){depth++;},restore(){depth--;},drawImage(){draws++;},createRadialGradient(){return {addColorStop(){}};}},{get:(o,k)=>o[k]??(()=>{})});
for(let i=0;i<=800;i+=5){const t=i/1000,p=G.pose(t);assert.ok(Number.isInteger(p.frame)&&p.frame>=0&&p.frame<12);assert.ok(G.bladeTip(t).every(Number.isFinite));G.draw(c,{guard:{},rend:{},counter:{}},t,true);assert.equal(depth,0);}
assert.ok(draws>0);for(const t of [.04,.12,.22,.5,.8]){G.draw(c,{},t,true);assert.equal(depth,0);G.draw(c,{guard:{}},t,false);assert.equal(depth,0);}
console.log('G.2 slam contact and layer checks passed');