const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),art=read('engine/guardian-art-v72.js'),r=read('engine/renderer.js');
const sprite=r.slice(r.indexOf('function sprite(name,x,y,h,o={})'),r.indexOf('let bgCache=null'));
const harness=`
const calls=[],ctx={save(){},restore(){},translate(){},rotate(){},scale(){},drawImage(...a){calls.push(a.slice(-4));},fillRect(...a){calls.push(a);}};
const feelReduced=()=>false,MONSTER_TINT={},frame={width:160,height:128},legacy={image:{},sx:0,sy:0,width:96,height:96};
const SPR={lobo:[legacy]},SPRLEVEL={lobo:{2:[legacy],3:[legacy]}},SPRW={lobo:[legacy]},SPRGRAY={lobo:[legacy]};
const b={l:7,t:24,r:153,b:119,w:146,h:95};
function run(sandbox){const S={sandbox,units:[{type:'L',lvl:1},{type:'L',lvl:2},{type:'L',lvl:3}]};return S.units.map(u=>{const level=guardian72Level(u),h=(36+(level-1)*8)*1.28;
 sprite('lobo',100,100,h,{guardianLevel:level});const fallback=calls.pop();
 (GUARDIAN72_FRAMES.lobo||(GUARDIAN72_FRAMES.lobo={}))[level]={base:[frame],white:[frame],gray:[frame]};(GUARDIAN72_BOUNDS.lobo||(GUARDIAN72_BOUNDS.lobo={}))[level]=b;(GUARDIAN73_READY.lobo||(GUARDIAN73_READY.lobo={}))[level]=true;
 sprite('lobo',100,100,h,{guardianLevel:level});const rect=calls.pop(),g=guardian72Geometry('lobo',level,h),shadow=guardian72Shadow('lobo',level,h,g);delete GUARDIAN72_FRAMES.lobo[level];delete GUARDIAN72_BOUNDS.lobo[level];return {rect,fallback,width:g.width,foot:g.foot,shadow,bar:guardian72UIWidth('lobo',level),selection:guardian72SelectionRadius('lobo',level,h)};});}
return {sandbox:run(true),campaign:run(false)};`;
const after=new Function(art+sprite+harness)(),before=new Function(art.replace('1.20*.80*.80','1.20*.80').replace("base*.8","base").replace("level===2?.8:1","level===2?1:1")+sprite+harness)();
const near=(a,b)=>Math.abs(a-b)<1e-7;
assert.deepEqual(after.sandbox,after.campaign);
for(let j=0;j<3;j++){const p=before.sandbox[j],q=after.sandbox[j],factor=j===1?.8:1;assert.ok(near(q.width,p.width*factor));assert.ok(near(q.rect[2],p.rect[2]*factor));assert.ok(near(q.rect[3],p.rect[3]*factor));assert.ok(near(q.fallback[2],p.fallback[2]*factor));assert.ok(near(q.shadow.rx,p.shadow.rx*factor));assert.ok(near(q.foot,p.foot));assert.ok(near(q.bar,p.bar*factor));assert.ok(near(q.selection,p.selection*factor));}
assert.ok(r.includes('guardian72SelectionRadius(USPR[u.type],guardian72Level(u),s)'));assert.ok(r.includes('guardian72UIWidth(USPR[u.type],guardian72Level(u))'));console.log({before:before.sandbox.map(x=>x.width),after:after.sandbox.map(x=>x.width)});