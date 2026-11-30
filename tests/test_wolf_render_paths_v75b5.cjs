const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),mod=read('engine/guardian-art-v72.js'),renderer=read('engine/renderer.js');const sprite=renderer.slice(renderer.indexOf('function sprite(name,x,y,h,o={})'),renderer.indexOf('let bgCache=null'));
const result=new Function(mod+sprite+`
const calls=[],ctx={save(){},restore(){},translate(){},rotate(){},scale(){},drawImage(...a){calls.push(a.slice(-4));},fillRect(...a){calls.push(a);}};
const feelReduced=()=>false,MONSTER_TINT={},frame={width:160,height:128},legacy={image:{},sx:0,sy:0,width:96,height:96};
const SPR={lobo:[legacy],dragon:[legacy]},SPRLEVEL={lobo:{2:[legacy],3:[legacy]}},SPRW={lobo:[legacy]},SPRGRAY={lobo:[legacy]};
const b={l:7,t:24,r:153,b:119,w:146,h:95};
const draw=(name,level,o={})=>{sprite(name,100,100,60,{guardianLevel:level,...o});return calls.pop();};
const fall=[1,2,3].map(level=>draw('lobo',level));const fallbackDiag=wolfRenderDiagnostic();
for(const level of [1,2,3]){(GUARDIAN72_FRAMES.lobo||(GUARDIAN72_FRAMES.lobo={}))[level]={base:[frame],white:[frame],gray:[frame]};(GUARDIAN72_BOUNDS.lobo||(GUARDIAN72_BOUNDS.lobo={}))[level]=b;(GUARDIAN73_READY.lobo||(GUARDIAN73_READY.lobo={}))[level]=true;}
WOLF_ATLAS_READY.add(1);WOLF_ATLAS_READY.add(2);
const active=[1,2,3].map(level=>({draw:draw('lobo',level),flash:draw('lobo',level,{flash:true}),fallen:draw('lobo',level,{gray:true,rot:Math.PI/2}),g:guardian72Geometry('lobo',level,60)}));
return {fall,active,normal:draw('dragon',1),diag:wolfRenderDiagnostic(),fallbackDiag};`)();
const near=(a,b)=>Math.abs(a-b)<1e-7;
for(let j=0;j<3;j++){const x=result.active[j],scale=[.6,.768,1][j];assert.ok(near(result.fall[j][2],60*scale));assert.ok(near(result.fall[j][3],60*scale));assert.ok(near(x.draw[2],160*x.g.k));assert.ok(near(x.draw[3],128*x.g.k));assert.ok(near(x.draw[1]+119*x.g.k,x.g.foot));assert.deepEqual(x.flash,x.draw);assert.ok(near(x.fallen[2],x.draw[2]));assert.ok(near(x.fallen[3],x.draw[3]));}
assert.deepEqual(result.normal,[-30,-30,60,60]);assert.ok(result.diag.includes('I 60% PNG'));assert.ok(result.diag.includes('II 64% PNG'));assert.ok(result.diag.includes('III 100% V73'));assert.ok(result.fallbackDiag.includes('I 60% fallback'));assert.ok(read('engine/sandbox.js').includes("sbEl('sbWolfRender').textContent=wolfRenderDiagnostic()"));assert.ok(read('index.html').includes('id="sbWolfRender"'));assert.ok(read('engine/assets.js').includes('wolves-v75b2.png?v=22a7p75b6'));console.log(result);