'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), crypto=require('node:crypto');
const ids=['fire','frost','lightning','barrier','grasp','harvest'];
const expected=['0f1bff8fb6ad0e4d5ab57e428e2a1f8b1dbdf11e','316cd37b2c8fceb5bbd4501bd7ed5886c779ac0b','72c61fed61dc7adc7b3dc69b7b1da52789b86725','dc5e645d2efc73a68845a3f5690d90510bf99d66','36eb429356751f0a15226310e764716d3ca94ebd','b0740179470357a27887fca032078401cbd09c6c'];
for(const [i,id] of ids.entries()){const b=fs.readFileSync('assets/visual-lab/summoner-tier3/'+id+'.png');assert.equal(b.readUInt32BE(16),1536);assert.equal(b.readUInt32BE(20),1024);assert.equal(b[25],6);assert.equal(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),expected[i]);}
const loaded=[],sandbox={Image:class {set src(v){this.srcPath=v;const m=v.match(/fire-r3\/([^/]+)\.webp$/),dims=m?({serpent:[2688,2048],residual:[1152,768],smoke:[576,384],ember:[288,192]}[m[1]]||[3072,704]):v.endsWith('spell-icons.svg')?[240,40]:[1536,1024];[this.naturalWidth,this.naturalHeight]=dims;loaded.push(v);this.onload();}},masteryTier:()=>1};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync('engine/summoner-a9-fx.js','utf8'),sandbox);
const fx=vm.runInContext('SUMMONER_T3_FX',sandbox);fx.warm({});assert.equal(fx.status().loaded.length,6);
const calls=[];let depth=0;const c={save(){depth++;},restore(){depth--;},translate(){},rotate(){},scale(){},beginPath(){},lineTo(){},closePath(){},clip(){},rect(){},arc(){},fill(){},stroke(){},createRadialGradient(){return {addColorStop(){}};},drawImage(...a){calls.push(a);assert(a.slice(1).every(Number.isFinite));assert(a[1]>=0&&a[2]>=0&&a[1]+a[3]<=a[0].naturalWidth&&a[2]+a[4]<=a[0].naturalHeight);},set globalAlpha(a){assert(a>=0&&a<=1);}};
for(const id of ids){for(const tier of [1,2,3,undefined]){
 for(const soft of [false,true]){const f=Object.freeze({x:100,y:100,r:60,tier,points:[{x:100,y:100},{x:170,y:110}]});const n=calls.length;for(let i=0;i<=20;i++)assert.equal(fx.draw(c,f,id,i/20,i/25,soft,{},640,360),true);assert(calls.length>n,id+' tier '+tier);assert.equal(depth,0);}}}
const fail={Image:class {set src(v){this.onerror();}}};vm.createContext(fail);vm.runInContext(fs.readFileSync('engine/summoner-a9-fx.js','utf8'),fail);assert.equal(vm.runInContext('SUMMONER_T3_FX',fail).draw(c,{x:100,y:100,tier:3},'fire',.4,.3,false,{},640,360),false);
const code=fs.readFileSync('engine/spell-effects.js','utf8');assert.equal((code.match(/tier:d\.tier/g)||[]).length,6);
// Exercise the actual fight renderer, not just the sprite helper.
const outer=vm.runInContext('SUMMONER_A9_FX',sandbox);
const eventKinds=['arcaneFire','arcaneFrost','arcaneLightning','arcaneShield','arcaneGrasp','arcaneHarvest'];
for(const tier of [1,2,3])for(const k of eventKinds){
 const event=Object.freeze({k,x:100,y:100,r:60,tier,t:.5,T:1,points:[{x:100,y:100}]});
 const state={hero:{classId:'sorcerer'},phase:'fight',fx:[event]};
 const opt={width:1100,height:500};const n=calls.length;
 outer.draw(c,state,opt);assert(calls.length>n,k+' tier '+tier);
 if(k==='arcaneFire'){const newCalls=calls.slice(n);assert(newCalls.some(a=>/fire-r3\/(impact-|residual)/.test(a[0].srcPath)), 'tier-aware fire atlas');assert(!newCalls.some(a=>/summoner-tier3\/fire\.png/.test(a[0].srcPath)), 'no default Tier III sheet for fire');}
 const after=calls.length;outer.draw(c,state,{...opt,off:true});outer.draw(c,state,{...opt,reduced:true});outer.draw(c,{...state,hero:{classId:'warlord'}},opt);assert.equal(calls.length,after);assert.equal(depth,0);
}
assert.match(fs.readFileSync('engine/summoner-r8.js','utf8'),/const D=Object\.freeze\(\{height:150,/);
// Real Grimoire vectors and the same world anchor as the character.
vm.runInContext(fs.readFileSync('engine/runes.js','utf8'),sandbox);
vm.runInContext(fs.readFileSync('engine/summoner-r8.js','utf8'),sandbox);
const bodyRenderer=vm.runInContext('SUMMONER_R8',sandbox);
const strokes=[],moves=[],centers=[];
const gc={save(){depth++;},restore(){depth--;},translate(x,y){centers.push([x,y]);},beginPath(){},moveTo(x,y){moves.push([x,y]);},lineTo(x,y){moves.push([x,y]);},closePath(){},arc(){},stroke(){strokes.push(this.strokeStyle);},fill(){},set globalAlpha(a){assert(a>=0&&a<=1);}};
const unique=new Set();
for(const biomeId of ['valley','forest','frozen','ashen','cathedral']){
 const state={hero:{classId:'sorcerer'},phase:'fight',biomeId},opt={width:1100,height:500};
 const b=bodyRenderer.castOrigin(state,1100,500);assert(Number.isFinite(b.x)&&Number.isFinite(b.y));
 for(const id of ids){const n=moves.length,sc=strokes.length;assert.equal(outer.castRune(gc,{},id,.45,state,opt),true);assert(strokes.length>sc);assert.equal(depth,0);assert(Math.abs(centers.at(-1)[0]-b.x)<10);assert(centers.at(-1)[1]<b.y);assert(moves.slice(n).every(q=>q.every(Number.isFinite)));if(biomeId==='valley')unique.add(JSON.stringify(moves.slice(n)));}
 assert.equal(outer.castRune(gc,{},'fire',1,state,opt),false);
}
assert.equal(unique.size,6);
// R5 active cast: preserve complete 448×256 serpent frames and 50px icon at design scale.
for(const tier of [1,2,3]){const T=[1.45,2.65,4][tier-1],state={hero:{classId:'sorcerer'},phase:'fight',biomeId:'valley',fx:[]};for(let i=1;i<=20;i++){const age=i*.012;state.fx=[{k:'arcaneFire',x:745,y:330,r:[60,70,85][tier-1],tier,t:T-age,T,seed:3}];const n=calls.length;outer.draw(c,state,{width:1100,height:500});const drawn=calls.slice(n);assert(drawn.some(a=>/fire-r3\//.test(a[0].srcPath)));if(tier===3&&age>.06)assert(drawn.some(a=>a[0].srcPath.endsWith('/serpent.webp')&&a[3]===448&&a[4]===256));if(tier<3)assert(!drawn.some(a=>a[0].srcPath.endsWith('/serpent.webp')));if(age>.085)assert(drawn.some(a=>a[0].srcPath.endsWith('spell-icons.svg')&&a[7]===50&&a[8]===50));assert.equal(depth,0);}}

const bodyCode=fs.readFileSync('engine/summoner-r8.js','utf8');assert.match(bodyCode,/w:250,h:260,x:125,y:190/);assert(190-150-8-2.8>0);
console.log('Default spell art: six originals, all mastery tiers, runtime routing, disabled effects, Warlord isolation, 150px Summoner, source bounds and fallback passed.');