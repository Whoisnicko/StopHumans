const assert=require('node:assert/strict'),V=require('../engine/pathfinder-sprite-intake.js');
const n=V.cell,src=new Uint8ClampedArray(96*96*4);for(let y=25;y<85;y++)for(let x=25;x<65;x++)src[(y*96+x)*4+3]=255;
const ref=V.neutral(src);assert.equal(V.metrics(ref).area,2400);assert.equal(V.metrics(ref).detached,0);
function atlas(clip,mutate){const w=V.specs[clip].count*n,out=new Uint8ClampedArray(w*n*4);for(let f=0;f<V.specs[clip].count;f++){const a=ref.slice();if(!V.specs[clip].anchors.includes(f))a[(50*n+50+f)*4]=f+1;if(mutate)mutate(a,f);for(let y=0;y<n;y++)out.set(a.subarray(y*n*4,(y+1)*n*4),(y*w+f*n)*4);}return {w,out};}
for(const k of Object.keys(V.specs)){const a=atlas(k);assert.equal(V.validate(k,a.w,n,a.out,src).ok,true,k);}
let a=atlas('walk',(f,i)=>{if(i===0)f[3]=255;});assert(V.validate('walk',a.w,n,a.out,src).errors.some(x=>x.includes('boundary')));
a=atlas('idle',(f,i)=>{if(i===0)f[(45*n+45)*4]=99;});assert(V.validate('idle',a.w,n,a.out,src).errors.some(x=>x.includes('neutral')));
a=atlas('attack',(f,i)=>{if(i===3)for(let y=3;y<10;y++)for(let x=3;x<10;x++)f[(y*n+x)*4+3]=255;});assert(V.validate('attack',a.w,n,a.out,src).errors.some(x=>x.includes('disconnected')));
a=atlas('death',(f,i)=>{if(i===4)f.fill(0);});assert(V.validate('death',a.w,n,a.out,src).errors.some(x=>x.includes('empty')));
a=atlas('walk',(f)=>f.set(ref));assert(V.validate('walk',a.w,n,a.out,src).errors.some(x=>x.includes('unique')));
assert.equal(V.validate('walk',1,1,new Uint8ClampedArray(4),src).ok,false);
console.log('Independent sprite intake: six clips, dimension, identity, connectivity, empty, clipping and duplicate checks PASS');
