const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=['engine/winter-regent-throne-layout.js','engine/winter-regent-lab-fx.js','engine/winter-regent-layers.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
function setup(search='',missing=''){
 const s={phase:'fight',fightT:1,hero:{status:'throne',wave:1,descentProgress:0,martial:{}},fx:[]},prefs={effects:'full'};
 const calls=[],ops=[];let depth=0,reduced=false,fault=false;
 const ctx=new Proxy({save(){depth++},restore(){depth--},drawImage(...a){calls.push(a)},clip(){ops.push('clip')},fillRect(){ops.push('rect')},ellipse(){if(fault){fault=false;throw Error('portal fault');}ops.push('ellipse')},rect(...a){ops.push(a)},translate(){},scale(){}},{get:(o,k)=>o[k]??(()=>{})});
 class Image{set src(url){const k=url.includes('vortex')?'blood':url.includes('descent-light')?'light':url.includes('idle-throne')?'idle':'throne';if(k===missing){this.onerror();return;}[this.naturalWidth,this.naturalHeight]={blood:[1024,768],light:[1024,768],idle:[1536,768],throne:[480,450]}[k];this.onload();}}
 const context={S:s,Image,URLSearchParams,location:{search},heroClass:()=>({id:'warlord',descentDuration:.65}),biomeId:()=> 'valley',prefs,feelReduced:()=>reduced};vm.createContext(context);vm.runInContext(src+'\n;globalThis.api=WR31_LAYERS;globalThis.layout=WR31_THRONE_LAYOUT;',context);
 return {a:context.api,L:context.layout,s,ctx,calls,ops,prefs,depth:()=>depth,reduced:v=>{reduced=v;},fault:()=>{fault=true;}};
}
const q=setup(),{a,L,s,ctx,calls,ops}=q;let h=s.hero;a.begin();
assert.equal(a.status().throneEffect,'portal2');assert.equal(L.slabs.length,10);assert.equal(L.portalDuration,.65);assert.equal(L.floorY,22);
const area=p=>Math.abs(p.reduce((s,v,i)=>s+v[0]*p[(i+1)%p.length][1]-v[1]*p[(i+1)%p.length][0],0))/2;
assert.ok(Math.abs(L.slabs.reduce((sum,f)=>sum+area(f.pts),0)-112*105)<.001);
for(let i=0;i<L.slabs.length;i++){
 const f=L.slabs[i],start=L.slabPose(f,i,0),end=L.slabPose(f,i,.52);
 assert.equal(start.x,f.x);assert.equal(start.y,f.y);assert.equal(start.scale,1);assert.equal(end.alpha,1);assert.ok(end.swallowed);assert.ok(end.y-f.radius>=L.floorY);assert.ok(end.scale>=.81);assert.ok(Math.abs(end.x)<=Math.abs(start.x)+1e-8);
 let last=-Infinity;for(const age of [.12,.18,.25,.32,.39,.46,.52]){const v=L.slabPose(f,i,age);assert.ok([v.x,v.y,v.scale,v.rotation,v.alpha].every(Number.isFinite));assert.ok(v.y>=last-2.5);last=v.y;}
}
for(let i=0;i<16;i++){const v=L.chipPose(i,.25),end=L.chipPose(i,.52);assert.ok(v.visible);assert.ok(v.size>=1.5);assert.ok(!end.visible);assert.ok(end.y>L.floorY);assert.ok(Math.abs(end.x)<=Math.abs(v.x));}
assert.equal(a.throne(ctx,1,580,260),true);assert.equal(calls.length,2);a.lockOrigin(h,580,260);assert.equal(a.flightOrigin(h,580,260).scale,1);h.status='descending';
for(const age of [0,.06,.12,.25,.40,.51,.55,.64]){h.descentProgress=age/.65;calls.length=0;ops.length=0;assert.equal(a.throne(ctx,1,580,260),true);assert.equal(q.depth(),0);if(age>=.52)assert.equal(calls.length,0);if(age===.25){assert.equal(calls.length,10);assert.ok(ops.some(o=>Array.isArray(o)&&o[1]===-145&&o[1]+o[3]===L.floorY));}}
h.status='active';calls.length=0;assert.equal(a.throne(ctx,1,580,260),false);assert.equal(calls.length,0);h.status='fallen';assert.equal(a.throne(ctx,1,580,260),false);
s.hero={status:'throne',wave:2,descentProgress:0,martial:{}};a.begin();calls.length=0;assert.equal(a.throne(ctx,1,580,260),true);assert.equal(calls.length,2);
h=s.hero;a.lockOrigin(h,580,260);h.status='descending';h.descentProgress=.3;q.prefs.effects='off';assert.equal(a.throne(ctx,1,580,260),false);q.prefs.effects='full';q.reduced(true);calls.length=0;assert.equal(a.throne(ctx,1,580,260),true);assert.equal(calls.length,1);q.reduced(false);
q.fault();calls.length=0;assert.equal(a.throne(ctx,1,580,260),true);assert.ok(a.status().failures.thronePortal2);assert.equal(calls.length,24);assert.equal(q.depth(),0);
const miss=setup('','throne');miss.a.begin();miss.a.lockOrigin(miss.s.hero,580,260);assert.equal(miss.a.throne(miss.ctx,1,580,260),false);
const p=L.origin('valley','a',580,260);assert.equal(L.drawAbsorptionV2(ctx,p,{},.25),true);assert.equal(q.depth(),0);assert.equal(L.drawAbsorptionV2(ctx,p,{},.65),false);
console.log('E.5C.5 heavy slab absorption checks passed');