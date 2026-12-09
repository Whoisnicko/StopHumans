'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{createHybrid,RULES}=require('./hybrid-game1.cjs');
const m=createHybrid(p=>fs.readFileSync(p,'utf8'));let checks=0;
function check(b,msg){assert.ok(b,msg);checks++}
for(const region of ['valley','forest','frozen','ashen','cathedral'])for(const difficulty of ['normal','veteran','nightmare'])for(const wave of [1,3,5])for(const level of [1,20])for(const id of Object.keys(RULES))for(const boss of [true,false]){
 const spec={mode:'regional',region,difficulty,wave,hero:['fire','lightning'].includes(id)?'sorcerer':'warlord',level:1,hybridLevel:level};
 const a={id:'a',d:100,e:{hp:500,maxHp:1000,boss}},z={...a,e:{...a.e,hp:100}};
 for(const candidate of ['H3','H4']){
 const p=m.plan(candidate,spec),c=m.components(p,id,a),low=m.components(p,id,z),high=candidate==='H4'||!['basic','retaliation'].includes(id);
 if(high){check(Math.abs(c.percent-500*(boss?.10:.15))<1e-9,'exact current HP contribution');check(Math.abs(low.percent-100*(boss?.10:.15))<1e-9,'wounded contribution');}else{const q=m.plan('H2',spec);assert.deepEqual(c,m.components(q,id,a));checks++}
 check(m.components(p,id,a,1).percent===0,'once per cast');check(m.components(p,id,{...a,quiet:true}).percent===0,'no DOT percent');check(c.flat===low.flat,'flat independent HP');
 let cast=m.newCast(id,p),out=m.allocate(p,id,cast,[a,z.id===a.id?{...z,id:'b'}:z]);check(out.violation<1e-7&&out.spent<=cast.budget+1e-7,'cast budget');check(out.hits[0].raw<=a.e.hp&&out.hits[1].raw<=z.e.hp,'no overkill');check(m.allocate(p,id,out.cast,[a]).violation<1e-7,'repeat cap');
 }
}
console.log(JSON.stringify({checks,errors:0}));
