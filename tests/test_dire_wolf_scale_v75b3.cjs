const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),mod=read('engine/guardian-art-v72.js');
const run=new Function(mod+`
const b1={l:7,t:31,r:153,b:119,w:146,h:88},b2={l:7,t:24,r:153,b:119,w:146,h:95},b3={l:20,t:8,r:140,b:119,w:120,h:111};
GUARDIAN72_BOUNDS.lobo={1:b1,2:b2,3:b3};GUARDIAN73_READY.lobo={2:true,3:true};GUARDIAN72_BOUNDS.dragon={2:b2};GUARDIAN73_READY.dragon={2:true};
return [1,2,3].map((lvl,j)=>{const s=[36,44,52][j]*1.28,b=[b1,b2,b3][j],g=guardian72Geometry('lobo',lvl,s),sh=guardian72Shadow('lobo',lvl,s,g);const old=Math.min(s*(lvl===1?.88:.94)/b.h,s*(lvl===3?1.48:1.55)/b.w);return {lvl,s,b,g,sh,old,oldShadow:Math.min(s*.53,b.w*old*.38)};}).concat([{dragon:guardian72Geometry('dragon',2,56.32),fallback:guardian72Shadow('lobo',2,56.32,null)}]);`)();
const near=(a,b)=>Math.abs(a-b)<1e-7;
const expected=[.6,.768,1],prior=[1,1.2,1],relative=[.6,.64,1];
for(const x of run.slice(0,3)){assert.ok(near(x.g.k,x.old*expected[x.lvl-1]));assert.ok(near(x.g.y+x.b.b*x.g.k,x.g.foot));assert.ok(near(x.g.top,x.g.foot-x.b.h*x.g.k));assert.ok(near(x.sh.y,x.g.foot));assert.ok(near(x.sh.rx,x.oldShadow*expected[x.lvl-1]));assert.ok(near(x.sh.ry,4*expected[x.lvl-1]));}
for(const x of run.slice(0,3)){const j=x.lvl-1;assert.ok(near(x.g.k/(x.old*prior[j]),relative[j]));assert.ok(near(x.sh.rx/(x.oldShadow*prior[j]),relative[j]));}assert.ok(run[1].g.width>run[0].g.width);assert.ok(near(run[3].dragon.k,Math.min(56.32*.94/95,56.32*1.65/146)));assert.ok(near(run[3].fallback.rx,56.32/3*.768));assert.ok(near(run[3].fallback.ry,4*.768));
assert.ok(read('engine/renderer.js').includes('guardian72Shadow(USPR[u.type],guardian72Level(u),s,art)'));assert.ok(read('engine/renderer.js').includes('u.y + uiTop - 12'));assert.ok(read('engine/renderer.js').includes('u.y + uiTop - 7'));
console.log(run);