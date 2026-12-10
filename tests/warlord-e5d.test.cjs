const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('engine/audio-approved-v4.js','utf8')+'\n'+fs.readFileSync('engine/warlord-audio-sync.js','utf8');
function setup(search=''){
 const calls=[],tracked=[],fallback=[];let ready=true,room=true;
 const ctx={currentTime:1,createBuffer:(ch,n,sr)=>{const x=new Float32Array(n);return {getChannelData:()=>x,length:n,sampleRate:sr};},createBufferSource:()=>({connect(){},disconnect(){},start(t){calls.push(t);}}),createGain:()=>({gain:{value:0},connect(){},disconnect(){}})};
 const AU={ctx,sfx:true,sGain:{},last:{}},prefs={sfxVolume:1,effects:'full'};
 const c={URLSearchParams,location:{search},AU,prefs,worldW:()=>580,WORLD_H:260,WR31_LAYERS:{status:()=>({enabled:true,breakThrone:true,throneEffect:'portal2'}),flightOrigin:()=>({modern:ready})},WINTER_REGENT_R31:{status:()=>({enabled:true,ready,body:{enabled:true,assets:['cry','skin','rend','pulse','taunt','counter']}})},sfx:n=>fallback.push(n),audio68Room:()=>room,audio68Track:(...a)=>tracked.push(a)};vm.createContext(c);vm.runInContext(src+'\n;globalThis.api=WR31_AUDIO;globalThis.bank=AUDIO4;',c);return {a:c.api,bank:c.bank,AU,prefs,calls,tracked,fallback,ready:v=>ready=v,room:v=>room=v};
}
const q=setup(),a=q.a,h={};
for(const [id,d] of Object.entries(a.cues)){const x=a.pcm(id);assert.ok(x.length>0);assert.ok(x.every(Number.isFinite));assert.ok(x.every(v=>Math.abs(v)<=.701));assert.ok(Math.abs(x[0])<.001);assert.ok(Math.abs(x[x.length-1])<.001);assert.ok(d.marks.every(m=>m<x.length/a.rate));}
const orig=q.bank.pcmFor('heroCleave'),rend=a.pcm('rend'),trim=Math.round(.098*a.rate);assert.equal(rend.length,orig.length-trim);assert.equal(rend[1000],orig[1000+trim]);const land=q.bank.pcmFor('heroLand');assert.equal(a.pcm('land').length,land.length);assert.equal(a.pcm('land')[500],land[500]);
for(const id of ['cry','skin','rend','pulse','taunt','counter','launch']){assert.equal(a.cue(id,h),true);assert.equal(a.cue(id,h),false);}
assert.equal(q.calls.length,7);assert.equal(q.tracked.length,7);assert.equal(q.fallback.length,0);
q.AU.ctx.currentTime=2;q.prefs.sfxVolume=0;assert.equal(a.cue('cry',h),false);assert.equal(q.calls.length,7);q.prefs.sfxVolume=1;q.room(false);assert.equal(a.cue('cry',h),false);q.room(true);
q.ready(false);assert.equal(a.cue('cry',h),false);assert.equal(q.fallback[0],'heroCry');assert.equal(a.cue('launch',h),false);assert.equal(q.fallback[1],'heroLeap');
const off=setup('?wr31audio=off');assert.equal(off.a.cue('rend',h),false);assert.equal(off.fallback[0],'heroCleave');assert.equal(off.calls.length,0);
console.log('E.5D synchronized audio checks passed');