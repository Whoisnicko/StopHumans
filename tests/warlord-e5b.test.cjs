/* E.5B deterministic visual unit checks. Run: node tests/warlord-e5b.test.cjs */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('engine/winter-regent-r31.js','utf8');
const defs={"cry":["assets/visual-lab/winter-regent-r31-cry-atlas.webp",1536,960,4,320,288,12],"skin":["assets/visual-lab/winter-regent-r31-skin-atlas.webp",1536,768,4,256,224,12],"rend":["assets/visual-lab/winter-regent-r31-rend-atlas.webp",1536,768,4,256,224,12],"pulse":["assets/visual-lab/winter-regent-r31-pulse-atlas.webp",1536,960,4,320,288,12],"taunt":["assets/visual-lab/winter-regent-r31-taunt-atlas.webp",1536,768,4,256,224,12],"counter":["assets/visual-lab/winter-regent-r31-counter-atlas.webp",1536,768,4,256,224,12],"descent":["assets/visual-lab/winter-regent-r31-descent-body.webp",1536,1536,4,256,224,24]};
function run(search='',missing='',bad=''){
 const S={fightT:10,fx:[],hero:null};
 const dim={guard:[1536,768],walk:[1536,768],storm:[2304,1024],charge:[1536,768],fx:[2304,1728]};
 class Image{set src(v){const key=Object.keys(defs).find(k=>v.startsWith(defs[k][0]+'?'))||(/guard.png/.test(v)?'guard':/walk-atlas/.test(v)?'walk':/storm-extended/.test(v)?'storm':/charge-atlas/.test(v)?'charge':'fx');if(missing&&key===missing){this.onerror();return;}const a=defs[key]?defs[key].slice(1,3):dim[key];this.naturalWidth=key===bad?1:a[0];this.naturalHeight=a[1];this.onload();}}
 const context={S,Image,URLSearchParams,location:{search},prefs:{effects:'full'},feelReduced:()=>false,talentHas:h=>!!h.taunt,WarlordPrecision:{poseAge:h=>h.precision??null,stage:()=>1}};vm.createContext(context);vm.runInContext(code+'\n;globalThis.api=WINTER_REGENT_R31;',context);
 const h={status:'active',x:10,y:10,moving:false,lunge:0,martial:{},facing:1};S.hero=h;return {a:context.api,h,S};
}
const {a,h,S}=run();assert.equal(a.status().body.started,false);assert.equal(a.selection(h,10).key,'guard');assert.equal(a.status().body.assets.length,7);
for(const k of ['cry','skin','rend','pulse','counter']){S.fightT+=2;a.note(h,k);assert.equal(a.selection(h,S.fightT).key,k);assert.equal(a.selection(h,S.fightT).frame,0);assert.equal(a.selection(h,S.fightT+1).key,'guard');}
S.fightT+=2;h.taunt=true;a.note(h,'cry');assert.equal(a.selection(h,S.fightT).key,'taunt');h.taunt=false;
S.fightT+=2;a.note(h,'cry');a.note(h,'counter');assert.equal(a.selection(h,S.fightT).key,'cry');
h.martial.storm={left:1};assert.equal(a.selection(h,S.fightT).key,'storm');h.martial.storm=null;
h.martial.charge={left:.1};assert.equal(a.selection(h,S.fightT).key,'charge');h.martial.charge=null;
assert.equal(a.selection(h,S.fightT,true).key,'guard');assert.equal(a.selection(h,S.fightT,false,true).key,'guard');
h.descentProgress=.2;assert.equal(a.selection(h,S.fightT,false,false,true).key,'descent');assert.ok(a.selection(h,S.fightT,false,false,true).frame<8);h.descentProgress=.99;assert.equal(a.selection(h,S.fightT,false,false,true).frame,14);
S.fightT+=2;S.fx=[{k:'heroLanding',x:10,y:10,T:.62,t:.62}];assert.equal(a.selection(h,S.fightT).frame,15);S.fx[0].t=.12;assert.equal(a.selection(h,S.fightT).key,'guard');S.fx=[];
a.note(h,'basic');h.precision=.06;assert.equal(a.selection(h,S.fightT).basic,true);a.note(h,'counter');assert.equal(a.selection(h,S.fightT).basic,true);h.precision=null;
S.fightT+=2;a.note(h,'pulse');const calls=[];const ctx={save(){},restore(){},drawImage(...args){calls.push(args)},translate(){},scale(){}};assert.equal(a.draw(h,0,false,ctx,false,false),true);assert.deepEqual(calls[0].slice(1),[0,0,384,320,-57.6,24-288*.3,115.2,96]);
const fallback=run('','cry');fallback.a.note(fallback.h,'cry');assert.equal(fallback.a.selection(fallback.h,10).key,'guard');assert.equal(fallback.a.status().body.failures.cry,'load');
const invalid=run('','','pulse');invalid.a.note(invalid.h,'pulse');assert.equal(invalid.a.selection(invalid.h,10).key,'guard');assert.equal(invalid.a.status().body.failures.pulse,'dimensions');
const off=run('?wr31body=off');off.a.note(off.h,'cry');assert.equal(off.a.selection(off.h,10).key,'guard');assert.equal(off.a.status().body.started,false);
const legacy=run('?warlord=legacy');assert.equal(legacy.a.draw(legacy.h,0,false,ctx,false,false),false);assert.equal(legacy.a.status().body.started,false);
console.log('E.5B visual checks passed');