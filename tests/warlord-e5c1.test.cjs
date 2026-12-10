const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync('engine/winter-regent-throne-layout.js','utf8')+'\n;globalThis.api=WR31_THRONE_LAYOUT;',ctx);const L=ctx.api;
for(const [id,m] of Object.entries(L.maps))for(const w of [420,580,850,1100]){
 const old=L.origin(id,'current',w,260);
 for(const v of ['a','b','c']){const p=L.origin(id,v,w,260);assert.ok(p.x-58*p.scale>=0);assert.ok(p.x+58*p.scale<=w);assert.ok(p.y-81*p.scale>=0);assert.ok(p.y+24*p.scale<=260);assert.ok(p.y<old.y);if(v==='a'){assert.equal(p.scale,old.scale);assert.equal(p.scale,1);assert.ok(p.y<=260*.33+2);}else assert.ok(p.scale<old.scale);assert.ok(p.x-58*p.scale>=w*m.crystal[0]+Math.min(68,w*.12)/2);}}
assert.equal(L.valid('unexpected'),'a');assert.equal(L.map('unexpected').name,L.map('valley').name);
const a=L.origin('valley','a',580,260),calls=[];const c={save(){},restore(){},translate(...v){calls.push(v)},scale(...v){calls.push(v)},drawImage(...v){calls.push(v)},fillRect(){}};L.draw(c,a,{throne:{},idle:{}},true,5);assert.equal(calls.length,4);assert.deepEqual(calls[0],[a.x,a.y]);assert.deepEqual(calls[1],[a.scale,a.scale]);assert.equal(calls[3][1],384);assert.equal(calls[3][2],256);L.draw(c,a,{},true,0);
console.log('E.5C.2 placement checks passed; A preserves original scale');