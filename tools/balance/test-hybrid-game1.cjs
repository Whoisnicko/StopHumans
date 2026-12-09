'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),H=require('./hybrid-game1.cjs'),B=require('./integrated-candidate.cjs');
const read=p=>fs.readFileSync(p,'utf8'),h=H.createHybrid(read),b=B.createIntegrated(read);
let checks=0;function ok(x,msg){assert.ok(x,msg);checks++}
for(const region of ['valley','forest','frozen','ashen','cathedral'])for(const difficulty of ['normal','veteran','nightmare'])for(const wave of [1,3,5])for(const id of Object.keys(H.RULES)){
 const spec={mode:'regional',region,difficulty,wave,hero:['fire','lightning'].includes(id)?'sorcerer':'warlord',level:1};
 const ref=b.plan('J',spec),same=h.plan('J',spec);let entries=[{id:'1',d:100,e:{hp:500,maxHp:500,boss:false}}];
 assert.deepEqual(h.allocate(same,id,h.newCast(id,same),entries),b.allocate(ref,id,b.newCast(id,ref),entries));checks++;
 for(const profile of ['H1','H2'])for(const boss of [false,true]){
 const p=h.plan(profile,spec),advanced=h.plan(profile,{...spec,hybridLevel:20}),fresh=h.components(p,id,{d:100,e:{hp:500,maxHp:500,boss}}),wounded=h.components(p,id,{d:100,e:{hp:20,maxHp:500,boss}}),high=h.components(advanced,id,{d:100,e:{hp:500,maxHp:500,boss}});
 ok(fresh.percent>=wounded.percent&&fresh.flat===wounded.flat,'current HP monotonic');ok(high.flat>fresh.flat,'flat progression');ok(h.components(p,id,{d:100,e:{hp:500,maxHp:500,boss}},1).percent===0,'repeat');ok(h.components(p,id,{d:1,quiet:true,e:{hp:500,maxHp:500,boss}}).percent===0,'DOT');
 let cast=h.newCast(id,p);for(let i=0;i<20;i++){let out=h.allocate(p,id,cast,[{id:'a',d:100,e:{hp:500,maxHp:500,boss}},{id:'b',d:40,e:{hp:20,maxHp:500,boss:false}}]);ok(out.violation<1e-7&&out.spent<=cast.remaining+1e-7&&out.hits[1].raw<=20,'cap/budget');cast=out.cast;}
 }
}
console.log(JSON.stringify({checks,errors:0}));
