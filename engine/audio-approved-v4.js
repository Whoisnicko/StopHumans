/* Stop Humans! AUDIO.4 — approved sound design, exact SoundLab synthesis.
 * Base: 9d64302f15be2e43f68896088dd987c50be46749; SoundLab: dae5c6c5ed9d43239afc37a3910a7b73a794fefb.
 * No network requests or AudioContext creation. Original game remains fallback.
 */
const AUDIO4=(()=>{
"use strict";
const selection=Object.freeze({"clash":"revA","heroCleave":"revA","hit":"infernal","heroLand":"realistic","arcaneFire":"revA","arcaneFrost":"revB","summon":"infernal","raise":"original","grunt":"realistic","wail":"realistic"});
const music=Object.freeze(["menu","recorded:battle","recorded:boss"]);
let enabled=true;
try{enabled=new URLSearchParams(location.search).get("audio")!=="legacy";}catch(_){}
const AUDIO2_BANK=Object.freeze({
 clash:{family:'Swords',title:'Sword clash',kind:'metal',duration:.68,body:220,brightness:1.15,desc:'Inharmonic steel modes, sharp strike and ringing decay.'},
 heroCleave:{family:'Swords',title:'Warlord cleave',kind:'swing',duration:.78,body:135,brightness:.95,desc:'Sweeping air, blade edge and a weighted contact.'},
 hit:{family:'Impacts',title:'Close combat hit',kind:'impact',duration:.48,body:115,brightness:.95,desc:'Short transient, dense body and textured tail.'},
 heroLand:{family:'Impacts',title:'Warlord landing',kind:'impact',duration:1.06,body:58,brightness:.72,desc:'Heavy ground contact, rumble and falling debris.'},
 arcaneFire:{family:'Magic',title:'Arcane fire',kind:'fire',duration:1.02,body:85,brightness:1.25,desc:'Ignition, turbulent flame and low-frequency impact.'},
 arcaneFrost:{family:'Magic',title:'Arcane frost',kind:'ice',duration:1.04,body:165,brightness:1.25,desc:'Crystal fracture, scattered ice grains and shimmer.'},
 summon:{family:'Summoning',title:'Infernal portal',kind:'portal',duration:1.65,body:82,brightness:.9,desc:'Opening vortex, granular breath and closing pressure.'},
 raise:{family:'Summoning',title:'Raise skeleton',kind:'bones',duration:1.05,body:150,brightness:1.1,desc:'Dry bone knocks, scrape and animated rattling.'},
 grunt:{family:'Creatures',title:'Creature growl',kind:'growl',duration:.88,body:97,brightness:.8,desc:'Nonlinear vocal-like excitation and moving resonances.'},
 wail:{family:'Creatures',title:'Banshee wail',kind:'wail',duration:1.55,body:290,brightness:.92,desc:'Breathy, unstable vocal-like resonances and rising cry.'}
});
const AUDIO2_STYLES=Object.freeze({
 realistic:{length:.82,weight:.78,space:.10,grit:.85,detune:0},
 cinematic:{length:1.14,weight:1.30,space:.35,grit:1.04,detune:.035},
 infernal:{length:1.28,weight:1.1,space:.48,grit:1.48,detune:.10}
});
const AUDIO2_RATE=44100,AUDIO2_TAU=Math.PI*2;
const a2cache=new Map();
function a2Seed(s){let n=2166136261;for(let i=0;i<s.length;i++)n=Math.imul(n^s.charCodeAt(i),16777619);return n>>>0||1;}
function a2Render(id,style){
 const spec=AUDIO2_BANK[id],p=AUDIO2_STYLES[style];if(!spec||!p)throw Error('Unknown prototype');
 const key=id+':'+style;if(a2cache.has(key))return a2cache.get(key);
 const sr=AUDIO2_RATE,duration=spec.duration*p.length+.19+p.space*.42,n=Math.ceil(duration*sr),x=new Float32Array(n);let seed=a2Seed(id),lp=0,slow=0,mid=0,phase=0,phase2=0,prev=0,dc=0;
 const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/2147483648-1;};
 const E=(t,attack,decay)=>t<0?0:(1-Math.exp(-t/attack))*Math.exp(-t/decay);
 const ring=(t,f,d)=>t<0?0:Math.sin(AUDIO2_TAU*f*t)*E(t,.0008,d);
 const bump=(t,center,width)=>Math.exp(-Math.pow((t-center)/width,2));
 const K=spec.kind,body=spec.body,b=spec.brightness;
 for(let i=0;i<n;i++){
  const t=i/sr,u=t/p.length,w=rand();lp+=.19*(w-lp);slow+=.025*(w-slow);mid+=.065*(w-mid);const hi=w-lp,band=lp-slow;
  let v=0;
  const transient=E(u,.0018,.023),low=E(u,.004,.105),rumble=E(u,.009,.22);
  if(K==='metal'||K==='swing'){
   const contact=K==='swing'?.22:0,z=u-contact;
   const sweep=K==='swing'?(.28*band+.22*hi)*bump(u,.13,.075)*b:0;
   v=sweep+(z>=0?(hi*.42+band*.27)*E(z,.0008,.022)*b:0);
   const modes=[1,2.14,3.81,6.43,9.22,13.19];for(let j=0;j<modes.length;j++)v+=ring(z,body*modes[j]*(1+p.detune*(j%2?1:-1)),(.18+.03*p.space)/(1+j*.21))*(.22/(1+j*.48));
   v+=p.weight*.24*ring(z,body*.48,.09);
  }else if(K==='impact'){
   const f=body*(.65+.85*Math.exp(-u*34));phase+=AUDIO2_TAU*f/sr;
   v=.62*p.weight*Math.sin(phase)*low+.38*band*transient*b+.15*slow*rumble;
   for(let j=0;j<5;j++)v+=.07*ring(u-.035-j*.027,body*(1.7+j*.67),.035)*(1-j*.13);
   if(id==='heroLand')v+=.42*slow*E(u,.013,.28)+.2*p.weight*Math.sin(phase*.5)*rumble;
  }else if(K==='fire'){
   phase+=AUDIO2_TAU*(body*(1+1.6*Math.exp(-u*15)))/sr;
   const flutter=.65+.35*Math.sin(u*73+2*Math.sin(u*31));
   v=(.48*band+.25*hi)*E(u,.012,.23)*flutter*b+.38*p.weight*Math.sin(phase)*E(u,.009,.16)+.20*slow*E(u,.03,.29);
   v+=.16*hi*bump(u,.025,.016);
  }else if(K==='ice'){
   v=.23*hi*E(u,.002,.06)*b;
   for(let j=0;j<8;j++){let z=u-j*.031;v+=ring(z,body*(2.8+j*1.39),.055+j*.006)*(.13-j*.009);v+=.10*hi*E(z,.001,.014);}
   v+=.18*band*E(u,.006,.19)+.14*p.weight*ring(u,body*.75,.13);
  }else if(K==='portal'){
   const env=E(u,.18,.51)*(1-.65*bump(u,.07,.05));phase+=AUDIO2_TAU*body*(.55+1.8*u+ .13*Math.sin(u*27))/sr;
   v=env*(.34*Math.sin(phase)+.17*Math.sin(phase*1.503+1.7*Math.sin(phase*.13))+.30*band*(.55+.45*Math.sin(u*48))+.10*hi);
   v+=.36*p.weight*ring(u-.82,body*.66,.21);
  }else if(K==='bones'){
   v=.19*band*E(u,.04,.28);
   const times=[.04,.12,.19,.31,.37,.49,.57,.69];
   for(let j=0;j<times.length;j++){let z=u-times[j];v+=.20*hi*E(z,.001,.011)+.19*ring(z,body*(2.2+(j%3)*1.1),.028);}
   v+=.11*slow*E(u,.08,.24)*p.weight;
  }else{
   const isWail=K==='wail',f0=body*(isWail?(.68+1.15*Math.sin(Math.min(1,u)*1.9)):(1.13-.40*Math.min(u,1)))*(1+.045*Math.sin(u*43)+.017*w);
   phase+=AUDIO2_TAU*f0/sr;phase2+=AUDIO2_TAU*f0*(1.007+p.detune)/sr;
   const env=E(u,isWail?.13:.055,isWail?.54:.29)*(1+.12*Math.sin(u*37));
   let voice=0;const formants=isWail?[700,1370,2510]:[330,920,1720];
   for(let k=1;k<=12;k++){const f=f0*k;if(f>sr*.45)break;let g=0;for(const form of formants)g+=Math.exp(-Math.pow((f-form)/(form*.23),2));voice+=Math.sin(k*phase+.18*k*Math.sin(phase*.37))*g/(1+k*.38);}
   v=env*(.38*voice+.18*Math.sin(phase)+.23*band+.12*hi);
   if(style!=='realistic')v+=env*.19*p.weight*Math.sin(phase2*.5+1.2*Math.sin(phase2));
  }
  if(style==='infernal'){v+=.14*p.weight*Math.sin(AUDIO2_TAU*(body*.49)*u+1.8*Math.sin(u*19))*E(u,.024,.25)+.09*band*E(u,.04,.42);}
  if(style==='cinematic')v+=.16*p.weight*ring(u-(K==='swing'?.22:0),body*.48,.19);
  v=Math.tanh(v*p.grit);dc+=.002*(v-dc);v-=dc;
  // Short diffuse reflections, attenuated and bounded; no recursive feedback.
  if(i>Math.floor(sr*.027))v+=p.space*.26*x[i-Math.floor(sr*.027)];
  if(i>Math.floor(sr*.061))v+=p.space*.19*x[i-Math.floor(sr*.061)];
  if(i>Math.floor(sr*.113))v+=p.space*.11*x[i-Math.floor(sr*.113)];
  const fade=Math.min(1,i/(sr*.002),(n-1-i)/(sr*.045));x[i]=v*Math.max(0,fade);prev=v;
 }
 let peak=0;for(const v of x)peak=Math.max(peak,Math.abs(v));if(!Number.isFinite(peak)||peak<.00001)throw Error('Invalid synthesis');
 const scale=.70/peak;for(let i=0;i<x.length;i++)x[i]*=scale;
 a2cache.set(key,x);return x;
}

const AUDIO22_BANK=Object.freeze({clash:{},heroCleave:{},arcaneFire:{},arcaneFrost:{},raise:{}});
const a22Cache=new Map(),A22V=['revA','revB'];
// New versions have their own keys, so old approvals and waveforms never change.
function a22Render(id,style){
 const s=AUDIO22_BANK[id];if(!s||!A22V.includes(style))throw Error('Unknown revision');
 const key=id+':'+style;if(a22Cache.has(key))return a22Cache.get(key);
 const intense=style==='revB',sr=AUDIO2_RATE,T={clash:.31,heroCleave:.57,arcaneFire:1.20,arcaneFrost:1.13,raise:.43}[id]*(intense?1.14:1),n=Math.ceil(T*sr),x=new Float32Array(n);
 let seed=a2Seed('revision22:'+key),fast=0,slow=0,lo=0,phase=0;
 const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/2147483648-1;};
 const E=(t,a,d)=>t<0?0:(1-Math.exp(-t/a))*Math.exp(-t/d);
 const G=(t,c,w)=>Math.exp(-(((t-c)/w)**2));
 const ring=(t,f,d)=>t<0?0:Math.sin(AUDIO2_TAU*f*t)*E(t,.0006,d);
 // Event grains, with independent frequency and level: no periodic electronic ticks.
 const grains=Array.from({length:id==='arcaneFire'?100:id==='arcaneFrost'?75:24},(_,j)=>({t:Math.abs(random())*(T*.83),amp:.04+.16*Math.abs(random()),freq:650+4200*Math.abs(random()),decay:.008+.025*Math.abs(random())})).sort((a,b)=>a.t-b.t);
 for(let i=0;i<n;i++){
  const t=i/sr,w=random();fast+=.36*(w-fast);slow+=.055*(w-slow);lo+=.009*(w-lo);const hiss=w-fast,mid=fast-slow,body=slow-lo;let v=0;
  if(id==='clash'||id==='heroCleave'){
   const slash=id==='heroCleave',z=t-(slash?.21:0),edge=slash?G(t,.15,.075):0;
   // Fast asymmetric blade pass, then brief steel scrape; no long bell/pan modes.
   v=edge*(.52*hiss+.38*mid+.27*body)*(intense?1.35:1);
   if(z>=0){
    v+=(.70*hiss+.48*mid)*E(z,.00055,.012)+.28*mid*E(z-.014,.002,.038);
    for(const [freq,amp,decay] of [[1150,.13,.018],[2370,.12,.027],[4120,.10,.022],[6230,.045,.014]])v+=amp*ring(z,freq,decay);
    phase+=AUDIO2_TAU*(125+115*Math.exp(-z*50))/sr;v+=Math.sin(phase)*E(z,.001,.045)*(slash?.50:.27);
    if(slash&&intense)v+=.33*body*E(z,.002,.12)+.12*ring(z,62,.11);
   }
  }else if(id==='arcaneFire'){
   const z=t-.075;phase+=AUDIO2_TAU*(54+98*Math.exp(-Math.max(0,z)*18))/sr;
   // Ignition pop, turbulent broadband roar, irregular crackles and fading embers.
   v=(.55*body+.52*mid+.16*hiss)*E(t,.014,.28)*(1+.30*Math.sin(t*61+2*Math.sin(t*23)));
   v+=(.50*body+.27*mid)*E(z,.0015,.10)+Math.sin(phase)*E(z,.002,.15)*(intense?.55:.32);
   for(const g of grains){if(g.t>t)break;if(t-g.t<.06)v+=g.amp*(.68*hiss+.32*mid)*E(t-g.t,.0005,g.decay)*Math.exp(-t*1.7);}
   v+=.26*hiss*E(t,.025,.44);
  }else if(id==='arcaneFrost'){
   // Wind builds first, then sharp scattered ice fractures and small crystal grains.
   const z=t-.26;v=(.28*body+.44*mid+.24*hiss)*E(t,.08,.36)*(1+.26*Math.sin(t*22));
   v+=(.56*hiss+.23*mid)*E(z,.0006,.026);
   for(const g of grains){const q=t-(.16+g.t*.73);if(q<0)break;if(q<.095)v+=g.amp*(.62*hiss*E(q,.0004,g.decay*.65)+.40*ring(q,g.freq,g.decay));}
   v+=.14*body*E(z,.002,.14)*(intense?1.6:1);
  }else{
   // Dry rupture, soil scrape and scattering gravel; deliberately under 0.5 s.
   phase+=AUDIO2_TAU*(95-48*Math.min(1,t/.2))/sr;v=.42*Math.sin(phase)*E(t,.001,.067)+(.52*body+.38*mid)*E(t,.003,.105);
   for(const g of grains){if(g.t>t)break;if(t-g.t<.05)v+=g.amp*(.60*mid+.4*hiss)*E(t-g.t,.0008,g.decay*.55);}
   v+=.19*lo*E(t,.007,.11)*(intense?1.5:1);
  }
  if(intense&&i>Math.floor(sr*.031))v+=.13*x[i-Math.floor(sr*.031)];
  x[i]=Math.tanh(v*(intense?1.45:1.05))*Math.max(0,Math.min(1,i/(sr*.0015),(n-1-i)/(sr*.035)));
 }
 let peak=0;for(const v of x)peak=Math.max(peak,Math.abs(v));if(!Number.isFinite(peak)||peak<=0)throw Error('Invalid revision');for(let i=0;i<n;i++)x[i]*=.70/peak;a22Cache.set(key,x);return x;
}

const contexts=new WeakMap();
const render=(id)=>{const v=selection[id];if(!v||v==='original')return null;return A22V.includes(v)?a22Render(id,v):a2Render(id,v);};
function bufferFor(id,ctx){
 let map=contexts.get(ctx);if(!map){map=new Map();contexts.set(ctx,map);}
 if(map.has(id))return map.get(id);const pcm=render(id);if(!pcm)return null;
 const b=ctx.createBuffer(1,pcm.length,AUDIO2_RATE);b.getChannelData(0).set(pcm);map.set(id,b);return b;
}
function play(id,au,track){
 if(!enabled||!Object.hasOwn(selection,id)||selection[id]==='original'||!au?.ctx||!au.sGain)return false;
 let source=null,tracked=false;
 try{const b=bufferFor(id,au.ctx);if(!b)return false;source=au.ctx.createBufferSource();source.buffer=b;source.connect(au.sGain);track(source,[],'sfx');tracked=true;source.start();return true;}
 catch(e){if(source){try{if(tracked)source.onended?.();else source.disconnect();}catch(_){}}return false;}
}
let warming=false;
function warm(){
 if(!enabled||warming)return;warming=true;const pending=Object.keys(selection).filter(k=>selection[k]!=='original');
 const schedule=fn=>typeof requestIdleCallback==='function'?requestIdleCallback(fn,{timeout:1500}):setTimeout(fn,60);
 function next(){const id=pending.shift();if(!id)return;try{render(id);}catch(_){}if(pending.length)schedule(next);}
 if(pending.length)schedule(next);
}
if(typeof window!=='undefined')window.addEventListener('load',warm,{once:true});
return Object.freeze({selection,music,enabled,play,warm,pcmFor:id=>enabled?render(id)?.slice()||null:null,originalVariant:id=>enabled&&selection[id]==='original'?0:null});
})();
