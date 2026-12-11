/* HUMAN.BATCH B0 — presentation only. No changes to combat state, RNG, or save schema. */
(function(root){'use strict';
const data=typeof module!=='undefined'?require('./human-animation-data.js'):root.HumanAnimData;
const {dirs,manifest}=data,headings=Object.keys(dirs);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=v=>((v%1)+1)%1;
function direction(dx,dy,previous='W'){if(Math.hypot(dx,dy)<.001)return previous;const a=Math.atan2(dy,dx),p=headings.indexOf(previous)*Math.PI/4,d=Math.atan2(Math.sin(a-p),Math.cos(a-p));return Math.abs(d)<Math.PI/8+.08?previous:headings[(Math.round(a/(Math.PI/4))+8)%8];}
function attackFrame(profile,ms){const d=profile.attack.durations;let i=0;while(i<d.length-1&&ms>=d[i]){ms-=d[i++];}return i;}
function contactMs(p){return p.attack.durations.slice(0,p.attack.contact).reduce((a,b)=>a+b,0);}
function totalMs(p){return p.attack.durations.reduce((a,b)=>a+b,0);}
function create(e,t){return {x:e.x,y:e.y,dir:'W',sideFlip:false,phase:0,last:t,idleAt:t,hitAt:-Infinity,attackAt:-Infinity,windup:null,hitStrength:0,hitSign:1,attackDir:'W',attackContact:false,supportAt:-Infinity,supportDir:'W',supportFlip:false,settleAt:null,settleFrom:0,settleDelta:0,settleDuration:0,walking:false,lastClip:'idle'};}
function sample(s,p,e,t,reduced=false){
 const dt=clamp(t-s.last,0,.10),dx=e.x-s.x,dy=e.y-s.y,d=Math.hypot(dx,dy);s.x=e.x;s.y=e.y;s.last=t;
 // Physical knockback must not turn a soldier away from his target.
 const hitAge=t-s.hitAt,hitTotal=p.hit.duration+p.recovery.duration,hitActive=hitAge>=0&&hitAge<hitTotal;
 const moving=!!e.moving&&d>.001&&!hitActive;
 if(moving){s.dir=direction(dx,dy,s.dir);if(Math.abs(dx)>.001)s.sideFlip=dx>0;s.phase=wrap(s.phase+d/p.stride);s.walking=true;s.settleAt=null;}
 else if(s.walking){s.walking=false;s.settleAt=t;s.settleFrom=s.phase;s.settleDelta=s.phase<=.5?-s.phase:1-s.phase;s.settleDuration=.12+Math.abs(s.settleDelta)*.18;s.idleAt=t+s.settleDuration;}
 if(hitActive){s.lastClip=hitAge<p.hit.duration?'hit':'recovery';const c=p[s.lastClip],a=hitAge-(s.lastClip==='recovery'?p.hit.duration:0);return {clip:s.lastClip,frame:reduced?0:clamp(Math.floor(a/c.duration*c.count),0,c.count-1),dir:s.dir,hitStrength:s.hitStrength,hitSign:s.hitSign};}
 const since=(t-s.attackAt)*1000,contact=contactMs(p),total=totalMs(p),supportAge=(t-s.supportAt)*1000;
 if(supportAge>=0&&supportAge<total-contact){s.lastClip='attack';return {clip:'attack',frame:reduced?p.attack.contact:attackFrame(p,contact+supportAge),dir:s.supportDir,sideFlip:s.supportFlip};}
 if(s.attackContact&&since>=0&&since<total-contact){s.lastClip='attack';return {clip:'attack',frame:reduced?p.attack.contact:attackFrame(p,contact+since),dir:s.attackDir};}
 if(s.windup&&s.windup.at===t&&!moving&&s.windup.remaining*1000<=contact){s.lastClip='attack';return {clip:'attack',frame:reduced?0:attackFrame(p,clamp(contact-s.windup.remaining*1000,0,contact-1)),dir:s.windup.dir};}
 if(moving){s.lastClip='walk';return {clip:'walk',frame:reduced?0:Math.floor(s.phase*p.walk.count),dir:s.dir};}
 if(s.settleAt!==null){const q=clamp((t-s.settleAt)/s.settleDuration,0,1);if(q<1){s.lastClip='walk';return {clip:'walk',frame:reduced?0:Math.floor(wrap(s.settleFrom+s.settleDelta*q)*p.walk.count),dir:s.dir};}s.phase=0;s.settleAt=null;}
 s.lastClip='idle';return {clip:'idle',frame:reduced?0:Math.floor(Math.max(0,t-s.idleAt)*p.idle.fps)%p.idle.count,dir:s.dir};
}
function profile(e){return e&&!e.boss?manifest[e.kind]||null:null;}
let owner=null,states=new WeakMap(),corpses=[],breaches=[],assets=new Map(),enabled=true,counts={draw:0,hit:0,attack:0,death:0,fallback:0,heal:0,breach:0,pulse:0,blessing:0,revive:0};
function sync(state){if(state!==owner){owner=state;states=new WeakMap();corpses=[];breaches=[];}}
function stateFor(e,t){let s=states.get(e);if(!s){s=create(e,t);states.set(e,s);}return s;}
function prepare(){if(typeof Image==='undefined')return Promise.resolve(false);return Promise.all(Object.entries(manifest).map(async([kind,p])=>{if(assets.has(kind))return;const entry={};assets.set(kind,entry);if(p.sourceArt){const built=await root.HumanOriginalArt.prepare(p);if(built)Object.assign(entry,built);return;}await Promise.all(['walk','idle','attack'].map(clip=>new Promise(resolve=>{const c=p[clip],im=new Image();let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);if(ok&&im.width===c.cell*c.count&&im.height===c.cell*5)entry[clip]=im;resolve();};const timer=setTimeout(()=>finish(false),12000);im.onload=()=>finish(true);im.onerror=()=>finish(false);im.src=c.file+'?human=B0';})));if(entry.idle){for(const clip of ['hit','recovery','death'])entry[clip]=bake(p,entry.idle,clip);}})).then(()=>Object.keys(manifest).every(ready));}
function bake(p,im,clip){const spec=p[clip],c=document.createElement('canvas');c.width=spec.cell*spec.count;c.height=spec.cell*5;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 for(let r=0;r<5;r++)for(let f=0;f<spec.count;f++){const q=f/(spec.count-1),k=clip==='hit'?Math.sin(q*Math.PI/2):clip==='recovery'?Math.cos(q*Math.PI/2):q*q*(3-2*q),sign=r===1||r===2?1:-1;g.save();g.translate(f*192+96,r*192+132);if(clip==='death'){g.translate(-sign*10*k,5*k);g.rotate(-sign*Math.PI*.47*k);g.scale(1-.05*k,1-.08*k);}else{g.translate(-sign*5*k,0);g.rotate(-sign*.13*k);g.scale(1+.035*k,1-.045*k);}g.drawImage(im,0,r*96,96,96,-48,-84,96,96);g.restore();}
 return c;}
function ready(kind){const a=assets.get(kind);return !!(a&&['walk','idle','attack','hit','recovery','death'].every(k=>a[k]));}
function windup(state,e,target,remaining,t){if(!profile(e))return;sync(state);const s=stateFor(e,t);s.windup={at:t,remaining,dir:direction(target.x-e.x,target.y-e.y,s.dir)};if(Math.abs(target.x-e.x)>.001)s.sideFlip=target.x>e.x;}
function contact(state,e,target,t){if(!profile(e))return;sync(state);const s=stateFor(e,t);s.attackDir=direction(target.x-e.x,target.y-e.y,s.dir);s.dir=s.attackDir;if(Math.abs(target.x-e.x)>.001)s.sideFlip=target.x>e.x;s.attackAt=t;s.attackContact=true;counts.attack++;}
// Support contact occurs only after a real successful healing pulse.
function heal(state,e,target,t){if(e.kind!=='cle'||!target)return;contact(state,e,target,t);counts.heal++;}
// Breached entities are removed by the original game immediately. Retain a short, visual-only terminal clip.
function support(state,e,target,t,event){if(!profile(e)||!target)return;sync(state);const s=stateFor(e,t);s.supportAt=t;s.supportDir=direction(target.x-e.x,target.y-e.y,s.dir);s.supportFlip=Math.abs(target.x-e.x)>.001?target.x>e.x:s.sideFlip;counts[event]++;}
function pulse(state,e,target,t){if(e.kind==='frostHerald')support(state,e,target,t,'pulse');}
function blessing(state,e,target,t){if(e.kind==='cinderPriest')support(state,e,target,t,'blessing');}
function revive(state,e,target,t){if(e.kind!=='divineHierophant')return;support(state,e,target,t,'revive');const i=corpses.findIndex(c=>c.kind===target.kind&&Math.hypot(c.x-target.x,c.y-target.y)<.001);if(i>=0)corpses.splice(i,1);}
function breach(state,e,visualTime,reduced=false){if(e.kind!=='ant'||!enabled||!ready(e.kind)||reduced)return false;sync(state);if(breaches.length>=24)breaches.shift();breaches.push({kind:e.kind,x:e.x,y:e.y,size:(e.r*2+14)*1.28,at:visualTime});counts.breach++;return true;}
function hit(state,e,amount,quiet,t){if(!profile(e)||!(amount>0))return;sync(state);const s=stateFor(e,t);if(quiet&&t-s.hitAt<.5)return;if(t-s.hitAt<.08)return;s.hitAt=t;s.hitStrength=clamp(amount/25,.35,1);counts.hit++;}
function blit(g,entry,p,pose,x,y,size,alpha=1){const c=p[pose.clip],im=entry[pose.clip];if(!c||!im)return false;const d=p.sideOnly?[0,!!pose.sideFlip]:(dirs[pose.dir]||dirs.W),n=c.cell,scale=size*(p.scale||1)/96;g.save();g.globalAlpha*=alpha;g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y));if(d[1])g.scale(-1,1);g.drawImage(im,pose.frame*n,d[0]*n,n,n,-n*scale/2,-n*scale/2,n*scale,n*scale);g.restore();return true;}
function draw(g,state,e,size,t,reduced=false){if(!enabled||!profile(e)||!ready(e.kind)){if(profile(e))counts.fallback++;return false;}sync(state);const p=profile(e),s=stateFor(e,t),pose=sample(s,p,e,t,reduced);if(pose.sideFlip===undefined)pose.sideFlip=s.sideFlip;const ok=blit(g,assets.get(e.kind),p,pose,e.x,e.y,size);if(ok)counts.draw++;return ok;}
function death(state,e,t,visualTime,reduced=false){if(!enabled||!profile(e)||!ready(e.kind)||reduced)return false;sync(state);const s=stateFor(e,t);if(corpses.length>=32)corpses.shift();corpses.push({kind:e.kind,x:e.x,y:e.y,size:(e.r*2+14)*1.28,dir:s.dir,sideFlip:s.sideFlip,at:visualTime});counts.death++;return true;}
function drawDeaths(g,state,t,reduced=false){sync(state);if(reduced||!enabled){corpses=[];breaches=[];return;}breaches=breaches.filter(b=>t-b.at<.38);for(const b of breaches){const p=manifest[b.kind],q=clamp((t-b.at)/.38,0,1);blit(g,assets.get(b.kind),p,{clip:'attack',dir:'W',sideFlip:false,frame:Math.min(10,6+Math.floor(q*5))},b.x,b.y,b.size,1-q);g.save();g.globalAlpha*=1-q;g.strokeStyle='#ffc178';g.lineWidth=2;g.beginPath();g.arc(b.x-b.size*.28,b.y,4+q*18,0,Math.PI*2);g.stroke();g.restore();}corpses=corpses.filter(c=>t-c.at<manifest[c.kind].death.duration);for(const c of corpses){const p=manifest[c.kind],q=clamp((t-c.at)/p.death.duration,0,1);blit(g,assets.get(c.kind),p,{clip:'death',dir:c.dir,sideFlip:c.sideFlip,frame:Math.min(9,Math.floor(q*10))},c.x,c.y,c.size,1-Math.max(0,(q-.7)/.3));}}
const api={direction,create,sample,attackFrame,contactMs,totalMs,prepare,ready,windup,contact,heal,pulse,blessing,revive,breach,hit,draw,death,drawDeaths,inspect:e=>states.get(e),clipInfo:kind=>{const a=assets.get(kind);return a?Object.fromEntries(Object.entries(a).map(([k,v])=>[k,{width:v.width,height:v.height}])):null;},status:()=>({enabled,counts:{...counts},corpses:corpses.length,breaches:breaches.length,ready:Object.keys(manifest).filter(ready)}),setEnabled:v=>{enabled=!!v;}};
if(typeof module!=='undefined')module.exports=api;else{root.HumanAnimation=api;prepare();}
})(typeof globalThis!=='undefined'?globalThis:this);
