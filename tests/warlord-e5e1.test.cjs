const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('engine/warlord-combo.js','utf8'),heavy=fs.readFileSync('engine/heavy-blade.js','utf8'),precision=fs.readFileSync('engine/warlord-precision.js','utf8');
const h={classId:'warlord',x:0,y:0,facing:1,martial:{direction:{x:1,y:0}}},S={hero:h,phase:'fight',fightT:0,enemies:[]},d={damage:18,radius:17,range:44,attackInterval:.8};
const ctx={S,URLSearchParams,location:{search:''},WarlordControls:{manual:()=>false,mouse:()=>false},prefs:{effects:'full'},feelReduced:()=>false,frostFrozen:()=>false,heroBasicImpact:(h,e,d,stage,dir)=>{const targets=ctx.C.targets(h,S.enemies,d,dir,stage,e);ctx.H.complete(h,stage,targets.length>0);return targets.length>0;},martialDirection:(x,y,f)=>ctx.C.direction({facing:f},{x,y})};
vm.createContext(ctx);vm.runInContext(source+'\n'+heavy+'\n'+precision+'\n;globalThis.C=WR31_COMBO;globalThis.H=HeavyBlade;globalThis.P=WarlordPrecision;',ctx);
const {C,H,P}=ctx;
assert.ok(C.active(h));assert.ok(!C.active({classId:'sorcerer'}));assert.equal(C.rules.rangeBonus,18);assert.deepEqual(Array.from(C.rules.stages.map(s=>Math.round(s.arc*180/Math.PI))),[130,155,180]);assert.equal(P.enabled(),true);
const e=(x,y,hp=100,boss=false)=>({x,y,r:8,hp,boss}),a=e(60,0),b=e(38,20),c=e(38,-20),side=e(10,50),rear=e(-20,0),far=e(80,0),dead=e(15,0,0);
S.enemies=[a,b,c,side,rear,far,dead];
const dir={x:1,y:0};assert.deepEqual(Array.from(C.targets(h,S.enemies,d,dir,1,a).map(x=>x.x)),[60,38,38]);assert.equal(C.targets(h,S.enemies,d,dir,2,a).length,3);assert.equal(C.targets(h,S.enemies,d,dir,3,a).length,4);
assert.equal(C.targets(h,[rear,far,dead],d,dir,3).length,0);assert.equal(C.targets(h,[a],{...d,range:32},dir,1).length,0);
assert.equal(C.bonus(18,100,false,3),8);assert.equal(C.bonus(18,1000,false,3),13.5);assert.equal(C.bonus(18,1000,true,3),7.2);assert.equal(C.bonus(18,100,false,2),0);assert.equal(C.bonus(18,10,false,3),.8);
assert.ok(Math.abs(C.entries([a,b],d,1)[1].d-10.8)<1e-9);assert.equal(C.entries([a,b],d,3)[0].d,26);
assert.equal(H.timing(h).stage,1);P.begin(h,a,d);assert.equal(P.stage(h),1);P.step(h,d,.071);assert.equal(H.timing(h).stage,1);P.step(h,d,.001);assert.equal(H.timing(h).stage,2);
S.fightT=.8;P.begin(h,a,d);assert.equal(P.stage(h),2);P.step(h,d,.09);assert.equal(H.timing(h).stage,3);
S.fightT=1.6;P.begin(h,a,d);assert.equal(P.stage(h),3);P.step(h,d,.12);assert.equal(H.timing(h).stage,1);
H.complete(h,1,true);S.fightT=4.2;assert.equal(H.timing(h).stage,1);H.complete(h,1,true);S.enemies=[];P.begin(h,a,d);P.step(h,d,.09);assert.equal(H.timing(h).stage,3);P.begin(h,a,d);P.step(h,d,.12);assert.equal(H.timing(h).stage,1);
H.complete(h,1,true);P.begin(h,a,d);P.cancelSwing(h);assert.equal(H.timing(h).stage,1);
const crowd=Array.from({length:20},(_,i)=>e(30+i*.2,i*.1));for(let i=1;i<=3;i++)assert.equal(C.targets(h,crowd,d,dir,i).length,i+2);
assert.equal(C.targets(h,[a,a,a],d,dir,3).length,1);
const off={URLSearchParams,location:{search:'?wr31combo=off'}};vm.createContext(off);vm.runInContext(source+'\n;globalThis.C=WR31_COMBO;',off);assert.equal(off.C.active(h),false);
console.log('E.5E.1 three-hit combo checks passed');
/* Runtime contact and actual sprite selection; mock Canvas/Image, not browser screenshots. */
const hc=fs.readFileSync('engine/heroes.js','utf8'),start=hc.indexOf('function heroBasicImpact('),end=hc.indexOf('function heroDamageTarget(',start);
assert.ok(start>=0&&end>start);
let rage=0,damageCalls=0,batchCalls=0,killCalls=0,sounds=0;
const s2={hero:{...h,martial:{direction:dir}},fightT:5,enemies:[e(40,0),e(40,18),e(-40,0)],fx:[],phase:'fight'},z=s2.hero;
const c2={S:s2,URLSearchParams,location:{search:''},labPlan:null,prefs:{effects:'full'},MARTIAL_RULES:{basicRage:6},talentHas:()=>false,hitEnemy:(t,n)=>{damageCalls++;t.hp-=n;},labBatch:(id,entries)=>{batchCalls++;assert.equal(id,'basic');for(const a of entries)a.e.hp-=a.d;},martialGain:n=>rage+=n,armoryBasicKill:(h,was,t)=>{if(was&&t.hp<=0)killCalls++;},WarlordAttackFeel:{note(){}},sfx:()=>sounds++,floatText(){}};
vm.createContext(c2);vm.runInContext(source+'\n'+heavy+'\n'+hc.slice(start,end)+'\n;globalThis.impact=heroBasicImpact;globalThis.setPlan=v=>{labPlan=v;};',c2);
assert.equal(c2.impact(z,s2.enemies[0],d,1,dir),true);assert.equal(damageCalls,2);assert.equal(rage,6);assert.equal(sounds,1);assert.equal(s2.enemies[2].hp,100);assert.equal(s2.fx[0].stage,1);assert.equal(s2.enemies[0].hp,82);
s2.enemies=[e(40,0,100),e(42,10,10),e(-40,0,100)];assert.equal(c2.impact(z,s2.enemies[0],d,3,dir),true);assert.equal(s2.enemies[0].hp,74);assert.equal(s2.enemies[2].hp,100);assert.equal(rage,12);assert.equal(killCalls,1);
s2.enemies=[e(-40,0)];assert.equal(c2.impact(z,s2.enemies[0],d,2,dir),false);assert.equal(rage,12);assert.equal(sounds,2);
s2.enemies=[e(40,0),e(45,8)];c2.setPlan({});assert.equal(c2.impact(z,s2.enemies[0],d,3,dir),true);assert.equal(batchCalls,1);assert.equal(damageCalls,4);assert.equal(rage,18);
const spriteCode=fs.readFileSync('engine/winter-regent-r31.js','utf8');
function visual(missing=''){
 const sim={fightT:1,fx:[],hero:null};let st=1,age=0;
 class Image{set src(url){const key=url.includes('guard.png')?'guard':url.includes('walk-atlas')?'walk':url.includes('storm-extended')?'storm':url.includes('charge-atlas')?'charge':url.includes('warlord-vfx')?'fx':url.match(/r31-(cry|skin|rend|pulse|taunt|counter|descent)/)?.[1];if(key===missing){this.onerror();return;}const dims=key==='storm'?[2304,1024]:key==='fx'?[2304,1728]:key==='cry'||key==='pulse'?[1536,960]:key==='descent'?[1536,1536]:[1536,768];[this.naturalWidth,this.naturalHeight]=dims;this.onload();}}
 const v={S:sim,Image,URLSearchParams,location:{search:''},prefs:{effects:'full'},feelReduced:()=>false,talentHas:()=>false,WarlordPrecision:{poseAge:()=>age,stage:()=>st}};
 vm.createContext(v);vm.runInContext(source+'\n'+spriteCode+'\n;globalThis.api=WINTER_REGENT_R31;',v);const hero={classId:'warlord',status:'active',x:10,y:10,moving:false,lunge:0,martial:{},facing:1};sim.hero=hero;
 return {pose(n,t){st=n;age=t;v.api.note(hero,'basic');return v.api.selection(hero,sim.fightT);}};
}
const vis=visual();for(const [n,key,frame] of [[1,'guard',6],[2,'counter',4],[3,'rend',5]]){const p=vis.pose(n,.072);assert.equal(p.key,key);assert.equal(p.frame,frame);}
assert.equal(visual('counter').pose(2,.072).key,'guard');assert.equal(visual('rend').pose(3,.072).key,'guard');
console.log('E.5E.1 runtime damage and three real atlas selections passed');