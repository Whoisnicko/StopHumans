/* VIS.1C — scoped B6.1 presentation adapter. Never mutates gameplay entities. */
(function(root){'use strict';
const data=typeof module!=='undefined'?require('./forest-specialist-data.js'):root.ForestSpecialistData;
const {dirs,manifest}=data,headings=Object.keys(dirs);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=v=>((v%1)+1)%1;
function direction(dx,dy,previous='W'){if(Math.hypot(dx,dy)<.001)return previous;const a=Math.atan2(dy,dx),p=headings.indexOf(previous)*Math.PI/4,d=Math.atan2(Math.sin(a-p),Math.cos(a-p));return Math.abs(d)<Math.PI/8+.08?previous:headings[(Math.round(a/(Math.PI/4))+8)%8];}
function attackFrame(profile,ms){const d=profile.attack.durations;let i=0;while(i<d.length-1&&ms>=d[i]){ms-=d[i++];}return i;}
function contactMs(p){return p.attack.durations.slice(0,p.attack.contact).reduce((a,b)=>a+b,0);}
function totalMs(p){return p.attack.durations.reduce((a,b)=>a+b,0);}
function create(e,t){return {x:e.x,y:e.y,dir:'W',sideFlip:false,phase:0,last:t,idleAt:t,hitAt:-Infinity,attackAt:-Infinity,windup:null,hitStrength:0,hitSign:1,attackDir:'W',attackFlip:false,attackContact:false,supportAt:-Infinity,supportDir:'W',supportFlip:false,settleAt:null,settleFrom:0,settleDelta:0,settleDuration:0,walking:false,lastClip:'idle'};}
function sample(s,p,e,t,reduced=false,stride=p.stride){
 const sameTick=t===s.last,dx=e.x-s.x,dy=e.y-s.y,d=Math.hypot(dx,dy);s.x=e.x;s.y=e.y;s.last=t;
 // Physical knockback must not turn a soldier away from his target.
 const hitAge=t-s.hitAt,hitTotal=p.hit.duration+p.recovery.duration,hitActive=hitAge>=0&&hitAge<hitTotal;
 const moving=!!e.moving&&(d>.001||(sameTick&&s.walking))&&!hitActive;
 if(moving){if(d>.001){s.dir=direction(dx,dy,s.dir);if(Math.abs(dx)>.08)s.sideFlip=dx>0;s.phase=wrap(s.phase+d/stride);}s.walking=true;s.settleAt=null;}
 else if(s.walking){s.walking=false;s.settleAt=t;s.settleFrom=s.phase;s.settleDelta=s.phase<=.5?-s.phase:1-s.phase;s.settleDuration=.12+Math.abs(s.settleDelta)*.18;s.idleAt=t+s.settleDuration;}
 if(hitActive){s.lastClip=hitAge<p.hit.duration?'hit':'recovery';const c=p[s.lastClip],a=hitAge-(s.lastClip==='recovery'?p.hit.duration:0);return {clip:s.lastClip,frame:reduced?0:clamp(Math.floor(a/c.duration*c.count),0,c.count-1),dir:s.dir,hitStrength:s.hitStrength,hitSign:s.hitSign};}
 const since=(t-s.attackAt)*1000,contact=contactMs(p),total=totalMs(p),supportAge=(t-s.supportAt)*1000;
 if(supportAge>=0&&supportAge<total-contact){s.lastClip='attack';return {clip:'attack',frame:reduced?p.attack.contact:attackFrame(p,contact+supportAge),dir:s.supportDir,sideFlip:s.supportFlip};}
 if(s.attackContact&&since>=0&&since<total-contact){s.lastClip='attack';return {clip:'attack',frame:reduced?p.attack.contact:attackFrame(p,contact+since),dir:s.attackDir,...(p.sideOnly?{sideFlip:s.attackFlip}:{})};}
 if(s.windup&&s.windup.at===t&&!moving&&s.windup.remaining*1000<=contact){s.lastClip='attack';return {clip:'attack',frame:reduced?0:attackFrame(p,clamp(contact-s.windup.remaining*1000,0,contact-1)),dir:s.windup.dir,...(p.sideOnly?{sideFlip:s.windup.flip??s.sideFlip}:{})};}
 if(moving){s.lastClip='walk';return {clip:'walk',frame:reduced?0:Math.floor(s.phase*p.walk.count),dir:s.dir};}
 if(s.settleAt!==null){const q=clamp((t-s.settleAt)/s.settleDuration,0,1);if(q<1){s.lastClip='walk';return {clip:'walk',frame:reduced?0:Math.floor(wrap(s.settleFrom+s.settleDelta*q)*p.walk.count),dir:s.dir};}s.phase=0;s.settleAt=null;}
 s.lastClip='idle';return {clip:'idle',frame:reduced?0:Math.floor(Math.max(0,t-s.idleAt)*p.idle.fps)%p.idle.count,dir:s.dir};
}
function blit(g,entry,p,pose,x,y,size,alpha=1,flash=false){const c=p[pose.clip],im=entry[pose.clip];if(!c||!im)return false;const d=p.sideOnly?[0,!!pose.sideFlip]:(dirs[pose.dir]||dirs.W),n=c.cell,scale=size*(p.scale||1)/96;g.save();g.globalAlpha*=alpha;if(flash&&'filter' in g)g.filter='brightness(1.65)';g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y));if(d[1])g.scale(-1,1);g.drawImage(im,pose.frame*n,d[0]*n,n,n,-n*scale/2,-n*scale/2,n*scale,n*scale);g.restore();return true;}
function armyStyle(e,ordinal){const tier=data.eliteKinds.includes(e.kind)?'elite':'common',cfg=data.armyTiers[tier],rank=Math.floor((Number.isFinite(e.y)?e.y:0)/32),seed=wrap(ordinal*.61803398875+rank*.173),variation=wrap(ordinal*.41421356237+rank*.113)*2-1;return {tier,rank,phase:seed,strideFactor:1+cfg.strideVariation*variation,walkFrames:cfg.walkFrames,recoil:cfg.recoil};}
function armyPose(style,pose,size,reduced){if(reduced)return {pose,dx:0};let frame=pose.frame,dx=0;if(pose.clip==='walk')frame=Math.floor(frame*style.walkFrames/12)*12/style.walkFrames;if(pose.clip==='hit'||pose.clip==='recovery'){const q=pose.frame/5,weight=pose.clip==='hit'?q:1-q;dx=(pose.sideFlip?-1:1)*Math.min(style.recoil,Math.max(0,size)*.04)*weight*(pose.hitStrength||0);}return {pose:frame===pose.frame?pose:{...pose,frame},dx};}

const key=e=>e&&!e.boss&&!e.bossId&&!e.army2Aux&&!e.army1Flight&&!e.army2Role&&Object.hasOwn(manifest,e.army1Id)&&manifest[e.army1Id].kind===e.kind?e.army1Id:null;
const profile=e=>manifest[key(e)]||null;
let owner=null,ordinal=0,states=new WeakMap(),assets=new Map(),corpses=[],pending=null,enabled=true,counts={draw:0,cast:0,release:0,hit:0,death:0,contact:0,fallback:0};
let visualSearch=null,queryOff=false;function active(){if(typeof location!=='undefined'&&location.search!==visualSearch){visualSearch=location.search;queryOff=new URLSearchParams(visualSearch).get('forestArt')==='off';}return enabled&&!queryOff;}
function reset(state){owner=state;ordinal=0;states=new WeakMap();corpses=[];}
function sync(state){if(owner!==state)reset(state);}
function stateFor(e,t){let s=states.get(e);if(!s||t<s.last){s=create(e,t);s.ordinal=ordinal++;s.style=armyStyle(e,s.ordinal);s.style.walkFrames=profile(e).walkFrames;s.lastRelease=-Infinity;states.set(e,s);}return s;}
function prepare(){if(pending)return pending;if(typeof Image==='undefined')return Promise.resolve(false);pending=Promise.all(Object.entries(manifest).map(async([id,p])=>{try{const a=await root.ForestSpecialistArt.prepare(p);if(a){if(id==='falcon')a.away=await root.ForestSpecialistArt.prepare({...p,birdAway:true});assets.set(id,a);}}catch(e){console.warn('Forest specialist fallback',id,String(e));}})).then(()=>assets.size===8);return pending;}
function ready(id){return assets.has(id);}
function contact(state,e,target,t){if(!active()||!profile(e)||!target)return;sync(state);const s=stateFor(e,t);s.attackDir=direction(target.x-e.x,target.y-e.y,s.dir);if(Math.abs(target.x-e.x)>.001)s.sideFlip=target.x>e.x;s.attackFlip=s.sideFlip;s.attackAt=t;s.attackContact=true;counts.contact++;}
function hit(state,e,amount,quiet,t){if(!active()||!profile(e)||!(amount>0))return;sync(state);const s=stateFor(e,t);if(t-s.hitAt<(quiet?.5:.08))return;s.hitAt=t;s.hitStrength=clamp(amount/25,.35,1);counts.hit++;}
function release(state,e,cast,t){if(!active()||!profile(e))return;sync(state);const s=stateFor(e,t);s.lastRelease=t;s.releaseDir=s.sideFlip;counts.release++;}
function draw(g,state,e,size,t,reduced=false){
 const id=key(e);if(!active()||!id)return false;const p=manifest[id],a=assets.get(id);if(!a){counts.fallback++;return false;}
 sync(state);const s=stateFor(e,t),stride=p.stride*s.style.strideFactor;
 if(!reduced&&!s.started&&e.moving&&Math.hypot(e.x-s.x,e.y-s.y)>.001&&t-s.hitAt>=p.hit.duration+p.recovery.duration){s.phase=s.style.phase;s.started=true;}
 let pose=sample(s,p,e,t,reduced,stride);if(pose.sideFlip===undefined)pose.sideFlip=s.sideFlip;
 // Native cast countdown drives anticipation; the actual completion hook drives release.
 const c=e.army1Cast;if(c&&Number.isFinite(c.total)&&c.total>0){const q=clamp(1-c.left/c.total,0,1);const tx=c.target?.x??c.x;if(Number.isFinite(tx)&&Math.abs(tx-e.x)>.08)s.sideFlip=tx>e.x;pose={clip:'attack',frame:reduced?0:Math.min(5,Math.floor(q*6)),dir:s.dir,sideFlip:s.sideFlip};counts.cast++;}
 else if(t-s.lastRelease>=0&&t-s.lastRelease<.28){pose={clip:'attack',frame:reduced?6:Math.min(11,6+Math.floor((t-s.lastRelease)/.28*6)),dir:s.dir,sideFlip:s.releaseDir};}
 const v=armyPose(s.style,pose,size,reduced);pose=v.pose;s.renderFrame=pose.frame;s.renderClip=pose.clip;s.renderId=id;
 // Keep existing flash, hit/recovery, and silhouette. No new ability effects or timers.
 s.birdAway=id==='falcon'&&!!a.away&&!!(e.army2Pet&&e.army2Pet.hp>0);const ok=blit(g,s.birdAway?a.away:a,p,pose,e.x+v.dx,e.y,size,1,!reduced&&e.flash>0);if(ok)counts.draw++;return ok;
}
function death(state,e,t,visualTime,reduced=false){const id=key(e);if(!active()||!id||!ready(id)||reduced)return false;sync(state);const s=stateFor(e,t);if(corpses.length>=32)corpses.shift();corpses.push({id,x:e.x,y:e.y,size:(e.r*2+14)*1.28,dir:s.dir,sideFlip:s.sideFlip,birdAway:id==='falcon'&&!!(e.army2Pet&&e.army2Pet.hp>0),at:visualTime});counts.death++;return true;}
function drawDeaths(g,state,t,reduced=false){sync(state);if(!active()||reduced){corpses=[];return;}corpses=corpses.filter(c=>t-c.at<manifest[c.id].death.duration);for(const c of corpses){const p=manifest[c.id],q=clamp((t-c.at)/p.death.duration,0,1);blit(g,c.birdAway&&assets.get(c.id).away?assets.get(c.id).away:assets.get(c.id),p,{clip:'death',dir:c.dir,sideFlip:c.sideFlip,frame:Math.min(9,Math.floor(q*10))},c.x,c.y,c.size,1-Math.max(0,(q-.7)/.3));}}
const api={key,profile,prepare,ready,reset,contact,hit,release,draw,death,drawDeaths,inspect:e=>states.get(e),status:()=>({enabled:active(),ready:[...assets.keys()].sort(),counts:{...counts},corpses:corpses.length}),setEnabled:v=>{enabled=!!v;},armyStyle,armyPose};
if(typeof module!=='undefined')module.exports=api;else{root.ForestSpecialistAnimation=api;prepare();}
})(globalThis);