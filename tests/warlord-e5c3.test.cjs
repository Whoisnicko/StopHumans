const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=['engine/winter-regent-throne-layout.js','engine/winter-regent-lab-fx.js','engine/winter-regent-layers.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
function setup(search='?thronefx=shatter',missing=''){
 const s={phase:'fight',fightT:1,hero:{status:'throne',wave:1,descentProgress:0,martial:{}},fx:[]},prefs={effects:'full'};
 const calls=[],ops=[];let depth=0,reduced=false;
 const ctx=new Proxy({save(){depth++},restore(){depth--},drawImage(...a){calls.push(a)},clip(){ops.push('clip')},fillRect(){ops.push('rect')}},{get:(o,k)=>o[k]??(()=>{})});
 class Image{set src(url){const k=url.includes('vortex')?'blood':url.includes('descent-light')?'light':url.includes('idle-throne')?'idle':'throne';if(k===missing){this.onerror();return;}[this.naturalWidth,this.naturalHeight]={blood:[1024,768],light:[1024,768],idle:[1536,768],throne:[480,450]}[k];this.onload();}}
 const context={S:s,Image,URLSearchParams,location:{search},heroClass:()=>({id:'warlord',descentDuration:.65}),biomeId:()=> 'valley',prefs,feelReduced:()=>reduced};
 vm.createContext(context);vm.runInContext(src+'\n;globalThis.api=WR31_LAYERS;globalThis.layout=WR31_THRONE_LAYOUT;',context);
 return {a:context.api,L:context.layout,s,ctx,calls,ops,prefs,depth:()=>depth,reduced:v=>{reduced=v;}};
}
const q=setup(),{a,L,s,ctx,calls,ops}=q;let h=s.hero;a.begin();
assert.equal(L.fragmentCount,24);assert.equal(L.breakDuration,.48);assert.equal(L.breakSample(-.01),null);assert.equal(L.breakSample(.48),null);
assert.equal(L.breakSample(0).alpha,1);assert.ok(L.breakSample(.4).alpha<1);
assert.equal(a.throne(ctx,1,580,260),true);assert.equal(calls.length,2);assert.equal(a.origin(580,260).scale,1);
a.lockOrigin(h,580,260);const p=a.flightOrigin(h,580,260);assert.equal(p.x,a.origin(580,260).x);
for(const progress of [0,.1,.35,.7]){h.status='descending';h.descentProgress=progress;calls.length=0;ops.length=0;assert.equal(a.throne(ctx,2,580,260),true);assert.equal(calls.length,24);assert.equal(ops.filter(x=>x==='clip').length,25);assert.equal(q.depth(),0);}
h.descentProgress=.8;calls.length=0;assert.equal(a.throne(ctx,2,580,260),false);assert.equal(calls.length,0);
for(const status of ['active','fallen']){h.status=status;calls.length=0;assert.equal(a.throne(ctx,2,580,260),false);assert.equal(calls.length,0);}
s.hero={status:'throne',wave:2,descentProgress:0,martial:{}};a.begin();calls.length=0;assert.equal(a.throne(ctx,2,580,260),true);assert.equal(calls.length,2);
h=s.hero;a.lockOrigin(h,580,260);h.status='descending';h.descentProgress=.1;q.prefs.effects='off';calls.length=0;assert.equal(a.throne(ctx,2,580,260),false);assert.equal(calls.length,0);
q.prefs.effects='full';q.reduced(true);assert.equal(a.throne(ctx,2,580,260),false);q.reduced(false);
const old=setup('?thronebreak=off');old.a.begin();old.a.lockOrigin(old.s.hero,580,260);old.s.hero.status='active';old.calls.length=0;assert.equal(old.a.throne(old.ctx,2,580,260),true);assert.equal(old.calls.length,1);
const miss=setup('','throne');miss.a.begin();miss.a.lockOrigin(miss.s.hero,580,260);assert.equal(miss.a.throne(miss.ctx,1,580,260),false);assert.equal(miss.a.flightOrigin(miss.s.hero,580,260).modern,false);
const restored=setup();restored.s.hero.status='descending';restored.s.hero.descentProgress=.1;restored.a.begin();assert.equal(restored.a.throne(restored.ctx,1,580,260),false);
assert.equal(L.drawShatter(ctx,p,{},.2),true);assert.equal(q.depth(),0);assert.equal(L.drawShatter(ctx,p,{},.5),false);
console.log('E.5C.3 throne destruction checks passed');