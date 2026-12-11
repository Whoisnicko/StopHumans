const assert=require('node:assert/strict'),M=require('../visual-lab/human-motion.js');
for(const p of Object.values(M.profiles)){
 const s=M.create(.2),initial=s.phase;let a=M.step(s,p,1/60,-p.speed,0);assert(s.blend>0&&s.blend<1);assert(s.phase!==initial);
 for(let i=0;i<120;i++)a=M.step(s,p,1/60,-p.speed,0);
 assert(s.blend>.99);const phase=s.phase;M.step(s,p,1/60,0,0);assert.equal(s.phase,phase);assert(s.blend>0&&s.blend<1);
 for(let i=0;i<120;i++)a=M.step(s,p,1/60,p.speed,0);
 assert.equal(a.flip,true);assert(a.sx>.99-p.stretch);for(const v of [a.oy,a.rot,a.sx,a.sy])assert(Number.isFinite(v));
 a=M.step(s,p,1/60,-p.speed,0,1,true);assert.equal(a.rot,0);assert.equal(a.oy,0);assert.equal(a.sx,1);assert.equal(a.flip,false);
}
console.log('HUMAN.1 motion unit tests passed (7 profiles).');
