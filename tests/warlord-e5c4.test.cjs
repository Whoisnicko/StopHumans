const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=['engine/winter-regent-throne-layout.js','engine/winter-regent-lab-fx.js','engine/winter-regent-layers.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
function setup(search='?thronefx=portal',missing=''){
 const s={phase:'fight',fightT:1,hero:{status:'throne',wave:1,descentProgress:0,martial:{}},fx:[]},prefs={effects:'full'};
 const calls=[],ops=[];let depth=0,reduced=false,throwOnce=false;
 const ctx=new Proxy({save(){depth++},restore(){depth--},drawImage(...a){calls.push(a)},clip(){ops.push('clip')},fillRect(){ops.push('rect')},ellipse(...a){if(throwOnce){throwOnce=false;throw Error('portal render fault');}ops.push('ellipse');assert.ok(a.slice(0,4).every(Number.isFinite));},translate(...a){assert.ok(a.every(Number.isFinite));}},{get:(o,k)=>o[k]??(()=>{})});
 class Image{set src(url){const k=url.includes('vortex')?'blood':url.includes('descent-light')?'light':url.includes('idle-throne')?'idle':'throne';if(k===missing){this.onerror();return;}[this.naturalWidth,this.naturalHeight]={blood:[1024,768],light:[1024,768],idle:[1536,768],throne:[480,450]}[k];this.onload();}}
 const context={S:s,Image,URLSearchParams,location:{search},heroClass:()=>({id:'warlord',descentDuration:.65}),biomeId:()=> 'valley',prefs,feelReduced:()=>reduced};
 vm.createContext(context);vm.runInContext(src+'\n;globalThis.api=WR31_LAYERS;globalThis.layout=WR31_THRONE_LAYOUT;',context);
 return {a:context.api,L:context.layout,s,ctx,calls,ops,prefs,depth:()=>depth,reduced:v=>{reduced=v;},fault:()=>{throwOnce=true;}};
}
const q=setup(),{a,L,s,ctx,calls,ops}=q;let h=s.hero;a.begin();
assert.equal(a.status().throneEffect,'portal');assert.equal(L.portalDuration,.65);assert.equal(L.portalSample(-.01),null);assert.equal(L.portalSample(.65),null);assert.equal(L.portalSample(.1).phase,'activation');assert.equal(L.portalSample(.2).phase,'collapse');assert.equal(L.portalSample(.4).phase,'absorption');assert.equal(L.portalSample(.58).phase,'residue');
assert.ok(L.portalSample(.12).open>.99);assert.ok(L.portalSample(.64).open<.02);
const f={x:30,y:-50,vx:44,vy:-80,spin:1};const first=L.absorptionPose(f,0,0),end=L.absorptionPose(f,0,.52);assert.equal(first.x,30);assert.equal(first.y,-50);assert.ok(Math.abs(end.x)<.01);assert.ok(Math.abs(end.y-22)<.01);assert.ok(end.scale<.03);assert.equal(end.alpha,0);
assert.equal(a.throne(ctx,1,580,260),true);assert.equal(calls.length,2);a.lockOrigin(h,580,260);assert.equal(a.flightOrigin(h,580,260).scale,1);
h.status='descending';
for(const age of [0,.06,.12,.25,.40,.51,.55,.64]){h.descentProgress=age/.65;calls.length=0;ops.length=0;assert.equal(a.throne(ctx,1,580,260),true);assert.equal(q.depth(),0);if(age>=.52)assert.equal(calls.length,0);if(age===.25){assert.equal(calls.length,24);assert.ok(ops.includes('ellipse'));}}
h.status='active';calls.length=0;assert.equal(a.throne(ctx,1,580,260),false);assert.equal(calls.length,0);
h.status='fallen';assert.equal(a.throne(ctx,1,580,260),false);
s.hero={status:'throne',wave:2,descentProgress:0,martial:{}};a.begin();calls.length=0;assert.equal(a.throne(ctx,1,580,260),true);assert.equal(calls.length,2);
h=s.hero;a.lockOrigin(h,580,260);h.status='descending';h.descentProgress=.3;q.prefs.effects='off';assert.equal(a.throne(ctx,1,580,260),false);q.prefs.effects='full';q.reduced(true);calls.length=0;assert.equal(a.throne(ctx,1,580,260),true);assert.equal(calls.length,1);q.reduced(false);
q.fault();calls.length=0;assert.equal(a.throne(ctx,1,580,260),true);assert.equal(calls.length,24);assert.ok(a.status().failures.thronePortal);assert.equal(q.depth(),0);
const miss=setup('','throne');miss.a.begin();miss.a.lockOrigin(miss.s.hero,580,260);assert.equal(miss.a.throne(miss.ctx,1,580,260),false);assert.equal(miss.a.flightOrigin(miss.s.hero,580,260).modern,false);
const p=L.origin('valley','a',580,260);assert.equal(L.drawAbsorption(ctx,p,{},.25),true);assert.equal(q.depth(),0);assert.equal(L.drawAbsorption(ctx,p,{},.65),false);
console.log('E.5C.4 portal absorption checks passed');