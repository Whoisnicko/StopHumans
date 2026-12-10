const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c={};vm.createContext(c);vm.runInContext(['warlord-combo-choreography','warlord-ground-slam','warlord-combo-polish','warlord-serious-ice'].map(n=>fs.readFileSync('visual-lab/'+n+'.js','utf8')).join('\n')+'\n;globalThis.I=WR31_SERIOUS_ICE;globalThis.P=WR31_COMBO_POLISH;',c);const {I,P}=c;
assert.equal(I.cuts.length,4);assert.equal(I.motes.length,68);assert.equal(I.sheet.throneIce.w,480);assert.equal(I.sheet.throneIce.h,450);assert.equal(I.style.flashScale,.60);
for(const q of I.cuts){assert.ok(q.x>=0&&q.y>=0&&q.x+q.w<=480&&q.y+q.h<=450);assert.ok(q.pts.every(p=>p.every(v=>v>=0&&v<=1)));}
for(let i=0;i<I.motes.length;i++){assert.equal(I.particle(i,-.01),null);assert.equal(I.particle(i,.57),null);for(let t=0;t<.57;t+=.01){const p=I.particle(i,t);if(p){assert.ok([p.x,p.y,p.alpha,p.size].every(Number.isFinite));assert.ok(p.alpha>=0&&p.alpha<=1);assert.ok(p.size<1.6);}}}
let depth=0,ops=[],textureCalls=0;const texture={tag:'throne'};
const grad=()=>({addColorStop(){}});const ctx=new Proxy({save(){depth++;ops.push('save');},restore(){depth--;ops.push('restore');},drawImage(...a){if(a[0]===texture){textureCalls++;assert.ok(a[1]>=0&&a[2]>=0&&a[1]+a[3]<=480&&a[2]+a[4]<=450);}ops.push('drawImage');},createLinearGradient:grad,createRadialGradient:grad},{get:(o,k)=>o[k]??((...args)=>ops.push([k,...args])),set:(o,k,v)=>{ops.push([k,v]);o[k]=v;return true;}});
const images={guard:{},rend:{},counter:{},ice:{},throneIce:texture};
for(let n=1;n<=2;n++)for(const t of [0,.05,.09,.12,.2,.5,.8]){ops=[];P.draw(ctx,images,n,t,true);const before=JSON.stringify(ops);ops=[];I.draw(ctx,images,n,t,true);assert.equal(JSON.stringify(ops),before);assert.equal(depth,0);}
assert.equal(textureCalls,0);
for(let i=0;i<=80;i++){I.draw(ctx,images,3,i/100,true);assert.equal(depth,0);}
assert.ok(textureCalls>0);const prev=textureCalls;I.draw(ctx,images,3,.2,false);assert.equal(textureCalls,prev);I.draw(ctx,{},3,.25,true);assert.equal(depth,0);I.draw(ctx,images,3,.8,true);assert.equal(textureCalls,prev);
console.log('G.3.2 crop bounds, restrained particles, exact G.3 slashes and fallback checks passed');