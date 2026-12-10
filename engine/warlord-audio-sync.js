/* VIS.UI.1D.E.5D: Warlord event-synchronized one-shot audio.
   All sounds use the existing SFX bus and voice lifecycle. No render-frame triggers,
   timers, gameplay mutation, external assets or changes to AUDIO.4 selections. */
const WR31_AUDIO=(()=>{
'use strict';
const rate=44100,TAU=Math.PI*2;
const cues=Object.freeze({
 cry:{name:'War Cry',fallback:'heroCry',duration:.82,marks:[0,.19,.30],gain:.74},
 skin:{name:'Iron Skin',fallback:'heroSkin',duration:.70,marks:[0,.125,.24],gain:.66},
 rend:{name:'Soul Rend',fallback:'heroCleave',duration:.472,marks:[0,.112],gain:1},
 pulse:{name:'Dread Pulse',fallback:'heroCounter',duration:.60,marks:[0,.16],gain:.78},
 taunt:{name:'Death Challenge',fallback:'heroTaunt',duration:.80,marks:[0,.24],gain:.78},
 counter:{name:'Retaliation',fallback:'heroCounter',duration:.485,marks:[0,.085],gain:.76},
 launch:{name:'Descent · launch + throne',fallback:'heroLeap',duration:.65,marks:[0,.055,.12,.32,.52],gain:.72},
 land:{name:'Descent · landing',fallback:'heroLand',duration:1.102,marks:[0],gain:1}
});
let enabled=true;try{const q=new URLSearchParams(location.search);enabled=q.get('wr31audio')!=='off'&&q.get('audio')!=='legacy'&&q.get('wr31')!=='off'&&q.get('warlord')!=='legacy'&&q.get('stance')!=='original';}catch(_){}
const cache=new Map(),buffers=new WeakMap();
const env=(t,a,d)=>t<0?0:(1-Math.exp(-t/a))*Math.exp(-t/d);
const bump=(t,c,w)=>Math.exp(-(((t-c)/w)**2));
const launchCracks=Object.freeze([.055,.12,.18,.235,.31,.385]),skinCracks=Object.freeze([.055,.125,.18,.24,.32]);
const ring=(z,f,dec)=>Math.sin(TAU*f*z)*env(z,.0015,dec);
function seed(id){let s=2166136261;for(const c of id)s=Math.imul(s^c.charCodeAt(0),16777619);return s>>>0||1;}
function pcm(id){
 if(cache.has(id))return cache.get(id);const d=cues[id];if(!d)throw Error('Unknown Warlord cue');
 let x;
 if(id==='rend'||id==='land'){
  const original=typeof AUDIO4!=='undefined'?AUDIO4.pcmFor(d.fallback):null;if(!original)throw Error('Approved PCM unavailable');
  if(id==='land')x=original;
  else{const trim=Math.round(.098*rate);x=original.slice(trim);for(let i=0;i<Math.min(x.length,Math.round(.008*rate));i++)x[i]*=i/(.008*rate);}
 }else{
  x=new Float32Array(Math.round(d.duration*rate));let state=seed(id),fast=0,slow=0,low=0,phase=0,dc=0;
  for(let i=0;i<x.length;i++){
   const t=i/rate;state^=state<<13;state^=state>>>17;state^=state<<5;const n=(state>>>0)/2147483648-1;
   fast+=.24*(n-fast);slow+=.041*(n-slow);low+=.009*(n-low);const high=n-fast,mid=fast-slow,body=slow-low;
   const crack=(z,f)=>.44*high*env(z,.001,.016)+.24*mid*env(z,.002,.045)+.18*ring(z,f,.032);
   const thump=(z,f)=>.58*ring(z,f,.075)+.25*body*env(z,.002,.095);
   let v=0;
   if(id==='launch'){
    const u=Math.min(1,t/.65);phase+=TAU*(118+220*bump(t,.095,.073)-68*u)/rate;
    v=.22*Math.sin(phase)*env(t,.008,.095)+(.31*mid+.11*high)*bump(t,.085,.065);
    // Staggered real-time fracture accents; gritty stone, ice and inward suction.
    for(let j=0;j<launchCracks.length;j++){const z=launchCracks[j];v+=crack(t-z,620+j*217)*(.78-j*.085)+.12*thump(t-z,70+j*9);}
    const suck=bump(t,.32,.14)*(1-Math.min(1,Math.max(0,(t-.50)/.12)));v+=suck*(.39*body+.28*mid+.09*high+.16*Math.sin(TAU*(54*t+50*t*t)));
    v+=.28*thump(t-.52,61);
   }else if(id==='skin'){
    v=.16*body*env(t,.035,.24)+.20*ring(t,128,.25);
    for(let j=0;j<skinCracks.length;j++){const z=skinCracks[j];v+=crack(t-z,660+j*341)*.6+.13*ring(t-z,1040+j*260,.072);}
   }else if(id==='cry'||id==='taunt'){
    const mark=id==='taunt'?.24:.19,base=id==='taunt'?88:111;
    phase+=TAU*(base*(1+.12*Math.sin(t*19))*(1-.25*t))/rate;
    const e=env(t,.035,.32),form=.46*Math.sin(phase)+.18*Math.sin(phase*2+.6*Math.sin(phase))+.08*Math.sin(phase*3);
    v=e*(form+.28*body+.13*mid)+.58*thump(t-mark,base*.67)+.30*mid*env(t-mark,.007,.13);
   }else if(id==='pulse'){
    v=.24*body*bump(t,.11,.065)+.18*ring(t,82,.14)+.78*thump(t-.16,63)+.46*mid*env(t-.16,.002,.12)+.18*high*env(t-.16,.004,.045);
   }else if(id==='counter'){
    v=(.30*mid+.16*high)*bump(t,.044,.029)+.80*crack(t-.085,1450)+.72*thump(t-.085,102)+.17*ring(t-.093,620,.07);
   }
   v=Math.tanh(v*1.15);dc+=.003*(v-dc);x[i]=(v-dc)*Math.max(0,Math.min(1,i/(rate*.003),(x.length-1-i)/(rate*.035)));
  }
  let peak=0;for(const v of x)peak=Math.max(peak,Math.abs(v));if(!Number.isFinite(peak)||peak<1e-6)throw Error('Invalid PCM');for(let i=0;i<x.length;i++)x[i]*=.70/peak;
 }
 cache.set(id,x);return x;
}
function buffer(id,ctx){let map=buffers.get(ctx);if(!map){map=new Map();buffers.set(ctx,map);}if(!map.has(id)){const x=pcm(id),b=ctx.createBuffer(1,x.length,rate);b.getChannelData(0).set(x);map.set(id,b);}return map.get(id);}
function play(id,ctx,dest,track,when=0){
 const d=cues[id];if(!d||!ctx||!dest)return false;let source,gain,tracked=false;
 try{source=ctx.createBufferSource();gain=ctx.createGain();source.buffer=buffer(id,ctx);gain.gain.value=d.gain;source.connect(gain);gain.connect(dest);track(source,[gain],'sfx');tracked=true;source.start(Math.max(ctx.currentTime,when));return true;}
 catch(_){try{if(tracked)source?.onended?.();else{source?.disconnect();gain?.disconnect();}}catch(_){}return false;}
}
function canSync(id,h){
 if(!enabled||!h)return false;
 if(id==='land')return false; // approved heroLand stays at authoritative heroLand() call
 if(id==='launch'){
  if(typeof WR31_LAYERS==='undefined')return false;
  const st=WR31_LAYERS.status();return st.enabled&&st.breakThrone&&st.throneEffect==='portal2'&&WR31_LAYERS.flightOrigin(h,worldW(),WORLD_H).modern&&prefs.effects!=='off';
 }
 if(typeof WINTER_REGENT_R31==='undefined')return false;
 const st=WINTER_REGENT_R31.status();return st.enabled&&st.ready&&st.body.enabled&&st.body.assets.includes(id);
}
function cue(id,h){
 const d=cues[id];if(!d)return false;
 try{
  if(!canSync(id,h)){sfx(d.fallback);return false;}
  if(!AU.ctx||!AU.sfx||prefs.sfxVolume===0||!audio68Room('sfx'))return false;
  const t=AU.ctx.currentTime,key='wr31:'+id;
  if(AU.last[key]!==undefined&&t-AU.last[key]<.035)return false;
  if(play(id,AU.ctx,AU.sGain,audio68Track,t)){AU.last[key]=t;return true;}
 }catch(_){}
 sfx(d.fallback);return false;
}
let warmed=false;function warm(){if(!enabled||warmed)return;warmed=true;const ids=Object.keys(cues).filter(x=>x!=='land');const schedule=f=>typeof requestIdleCallback==='function'?requestIdleCallback(f,{timeout:1500}):setTimeout(f,60);function step(){const id=ids.shift();if(!id)return;try{pcm(id);}catch(_){}if(ids.length)schedule(step);}if(ids.length)schedule(step);}
if(typeof window!=='undefined')window.addEventListener('load',warm,{once:true});
return Object.freeze({enabled,cues,rate,pcm:id=>pcm(id).slice(),play,cue,warm});
})();