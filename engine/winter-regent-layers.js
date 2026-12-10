/* VIS.UI.1D.E.5C — visual-only integration state. */
const WR31_LAYERS=(()=>{
'use strict';
const defs=Object.freeze({blood:['assets/visual-lab/winter-regent-r31-counter-blood-vortex.webp',1024,768],light:['assets/visual-lab/winter-regent-r31-descent-light.webp',1024,768],idle:['assets/visual-lab/winter-regent-r31-idle-throne.webp',1536,768],throne:['assets/visual-lab/winter-regent-r31-throne-empty.webp',480,450]});
const assets=Object.create(null),failures=Object.create(null),origins=new WeakMap(),skinTimes=new WeakMap();
let variant='a',breakThrone=true,throneEffect='portal2';try{const q=new URLSearchParams(location.search);variant=q.get('throne')||'a';breakThrone=q.get('thronebreak')!=='off';const fx=q.get('thronefx');throneEffect=fx==='shatter'||fx==='portal'?fx:'portal2';}catch(_){}
let enabled=true,started=false,owner=null,hero=null,events=[],activeEvents=new WeakSet(),seen=new WeakSet(),lastClock=-Infinity,lastWave=null,lastPhase=null;
try{const q=new URLSearchParams(location.search);enabled=q.get('warlord')!=='legacy'&&q.get('stance')!=='original'&&q.get('wr31')!=='off'&&q.get('wr31layers')!=='off';}catch(_){}
const state=()=>typeof S!=='undefined'?S:null,now=()=>Number(state()?.fightT)||0;
function load(){if(!enabled||started||typeof Image==='undefined')return;started=true;for(const [key,[url,w,h]] of Object.entries(defs)){try{const im=new Image();im.onload=()=>{if(im.naturalWidth===w&&im.naturalHeight===h)assets[key]=im;else failures[key]='dimensions';};im.onerror=()=>{failures[key]='load';};im.src=url+'?v=wr31-e5c';}catch(e){failures[key]=String(e?.message||e);}}}
function warlord(){const s=state();return enabled&&s&&s.hero&&typeof heroClass==='function'&&heroClass(s).id==='warlord';}
function on(){return !!warlord()&&(typeof prefs==='undefined'||prefs.effects!=='off')&&(typeof feelReduced==='undefined'||!feelReduced());}
function strength(){return .85*(typeof prefs!=='undefined'&&prefs.effects==='soft'?.55:1);}
function artReady(){if(typeof WINTER_REGENT_R31==='undefined')return false;const r=WINTER_REGENT_R31;if(typeof r.fxReady==='function')return r.fxReady();const s=r.status();return s.ready&&s.assets.includes('fx');}
function safe(c,key,fn){c.save();try{fn();return true;}catch(e){failures[key]=String(e?.message||e);return false;}finally{c.restore();}}
function status(){return {enabled,started,activeEvents:events.length,variant:WR31_THRONE_LAYOUT.valid(variant),breakThrone,throneEffect,assets:Object.keys(assets),failures:{...failures}};}
function crystal(width,height){const s=state(),id=typeof biomeId==='function'?biomeId(s):'valley';if(id==='cathedral')return {x:width*.079,y:height*.37};if(id==='ashen')return {x:width*.089,y:height*.43};if(id==='frozen'&&typeof frozenArtReady==='function'&&frozenArtReady())return {x:width*.078,y:height*.32};if(typeof biomeDef==='function'&&biomeDef(s).backdrop==='forest'&&typeof forestArtReady==='function'&&forestArtReady())return {x:width*.08,y:height*.415};return {x:width*79/1100,y:height*198/500};}
function throneReady(){return enabled&&!!assets.idle&&!!assets.throne&&!failures.throneDraw;}
function origin(width,height){const id=typeof biomeId==='function'?biomeId(state()):'valley';return WR31_THRONE_LAYOUT.origin(id,variant,width,height,crystal(width,height));}
function legacyOrigin(width,height){return {x:Math.max(20,width*79/1100),y:height*198/500,scale:1,modern:false};}
function lockOrigin(h,width,height){if(!enabled||!h)return;load();origins.set(h,throneReady()?origin(width,height):legacyOrigin(width,height));}
function flightOrigin(h,width,height){return enabled&&h?origins.get(h)||legacyOrigin(width,height):legacyOrigin(width,height);}
function throne(c,t,width,height){
 if(!warlord())return false;load();const s=state(),h=s.hero;
 if(!throneReady()||!['prep','fight'].includes(s.phase)||!['throne','descending','active','fallen'].includes(h.status))return false;
 const p=h.status==='throne'?origin(width,height):flightOrigin(h,width,height);if(!p.modern)return false;
 if(breakThrone&&h.status!=='throne'){
  // Never draw an intact empty throne after confirmation; a new hero next wave restores it naturally.
  if(h.status!=='descending'||typeof prefs!=='undefined'&&prefs.effects==='off')return false;
  const duration=Number(heroClass(s).descentDuration)||.65,age=Math.max(0,Math.min(1,Number(h.descentProgress)||0))*duration;
  const reduced=typeof feelReduced==='function'&&feelReduced(),L=WR31_THRONE_LAYOUT;
  if(throneEffect==='portal2'&&!failures.thronePortal2&&L.portalSample(age)){
   const ok=safe(c,'thronePortal2',()=>{c.beginPath();c.rect(0,0,width,height);c.clip();L.drawAbsorptionV2(c,p,assets,age,strength()*(reduced?.65:1),reduced);});
   if(ok)return true;
  }
  if((throneEffect==='portal'||throneEffect==='portal2'&&failures.thronePortal2)&&!failures.thronePortal&&L.portalSample(age)){
   const ok=safe(c,'thronePortal',()=>{c.beginPath();c.rect(0,0,width,height);c.clip();L.drawAbsorption(c,p,assets,age,strength()*(reduced?.65:1),reduced);});
   if(ok)return true;
  }
  if(reduced||failures.throneShatter||!L.breakSample(age))return false;
  return safe(c,'throneShatter',()=>{c.beginPath();c.rect(0,0,width,height);c.clip();L.drawShatter(c,p,assets,age,strength());});
 }
 return safe(c,'throneDraw',()=>{const frame=typeof feelReduced==='function'&&feelReduced()?0:Math.floor(Math.max(0,t)*6)%12;WR31_THRONE_LAYOUT.draw(c,p,assets,h.status==='throne',frame);});
}
function idOf(f){return f.k==='heroLanding'?'landing':f.visualSkill||f.kind;}
const durations={cry:.8,pulse:.74,taunt:1.04,rend:.50,counter:.485,landing:1.2};
function ageOf(e){return now()-e.at;}
function clearEvents(){events.length=0;activeEvents=new WeakSet();seen=new WeakSet();}
function begin(){
 if(!warlord()){if(owner!==null){owner=null;hero=null;clearEvents();lastClock=-Infinity;lastWave=null;lastPhase=null;}return;}
 load();const s=state(),t=now();
 if(owner!==s||hero!==s.hero||lastWave!==s.hero.wave||t<lastClock){owner=s;hero=s.hero;lastWave=hero.wave;clearEvents();}
 lastClock=t;if(s.phase!=='fight'){if(lastPhase!==s.phase)clearEvents();lastPhase=s.phase;return;}lastPhase=s.phase;
 for(const f of s.fx||[]){const id=idOf(f);if(!Object.hasOwn(durations,id)||seen.has(f))continue;seen.add(f);const e={f,id,at:t-Math.max(0,(Number(f.T)||0)-(Number(f.t)||0)),x:f.x,y:f.y,r:f.r,angle:f.angle||0};events.push(e);activeEvents.add(f);}
 let write=0;for(let i=0;i<events.length;i++){const e=events[i],age=t-e.at;if(age>=-1e-6&&age<durations[e.id])events[write++]=e;else activeEvents.delete(e.f);}events.length=write;
}
function capable(id){if(!on())return false;if(id==='landing')return !!assets.light&&!!assets.blood&&!failures.landing;if(id==='counter')return !!assets.blood&&artReady()&&!failures.counter;if(['cry','pulse','taunt','rend'].includes(id))return artReady()&&!failures[id];return false;}
function handles(f){return capable(idOf(f))&&activeEvents.has(f);}
function skinAvailable(h){return on()&&h===state()?.hero&&h.status==='active'&&!failures.skin;}
function skinHandles(h){return skinAvailable(h)&&(typeof martialSkinActive==='function'?martialSkinActive(h):Number(h.martial?.skinLeft)>0);}
function skinSample(h){let r=skinTimes.get(h);const t=now(),left=Number(h.martial?.skinLeft)||0,active=skinHandles(h);if(!r||t<r.last||r.wave!==h.wave){r={start:t,last:t,left:0,expired:-Infinity,wave:h.wave};skinTimes.set(h,r);}if(active&&(r.left<=0||left>r.left+.1))r.start=t;if(!active&&r.left>0)r.expired=t;r.left=active?left:0;r.last=t;return {age:Math.max(0,t-r.start),remaining:r.left,expiry:t-r.expired};}
function bodyLayer(c,h,front){if(!on()||h!==state()?.hero||h.status!=='active')return;const s=strength();if(skinAvailable(h)){const p=skinSample(h);if(p.remaining>0||front&&p.expiry>=0&&p.expiry<.35)safe(c,'skin',()=>{if(p.remaining>0){WR31_LAB_FX.FrostAegis.draw(c,p.age,3,1.8,37,s,front,p.remaining);if(front)WR31_LAB_FX.FrostAegis.burst(c,p.age,s,37);}else if(front&&p.expiry>=0&&p.expiry<.35){const u=p.expiry/.35;c.globalAlpha=s*(1-u);for(let i=0;i<12;i++){const a=i*Math.PI/6,r=12+u*(24+i%3*6),x=Math.cos(a)*r,y=-10+Math.sin(a)*r*.7;c.fillStyle='#bcecff';c.beginPath();c.moveTo(x,y-3);c.lineTo(x+2,y);c.lineTo(x,y+4);c.lineTo(x-2,y);c.closePath();c.fill();}}});}
 if(capable('counter'))for(const e of events){if(e.id==='counter')safe(c,'counter',()=>{c.translate(e.x-h.x,e.y-h.y);WR31_LAB_FX.CounterBlood.draw(c,assets.blood,ageOf(e),true,s,front);});}}
function area(c,front){if(!on())return;for(const e of events){const id=e.id;if(!capable(id))continue;const t=Math.max(0,ageOf(e)),s=strength();safe(c,id,()=>{if(id==='landing'){WR31_LAB_FX.landing(c,{x:e.x,y:e.y,age:t},s,front,assets);return;}if(id==='counter'){if(front){WINTER_REGENT_R31.artDraw(c,'counter',t-.085,e.x,e.y);if(t>=.085&&t<.485){c.translate(e.x,e.y);const u=(t-.085)/.4;c.globalAlpha=s*(1-u);c.strokeStyle='#ccf3ff';c.lineWidth=2.5*(1-u)+.6;c.beginPath();c.ellipse(0,1,12+43*Math.min(1,u*3),9+30*Math.min(1,u*3),0,0,Math.PI*2);c.stroke();}}return;}if((id==='rend')!==front)return;
const delay={cry:0,pulse:.16,taunt:.24,rend:.069}[id],age=t-delay;if(age<0)return;
const base={cry:100,pulse:78,taunt:130,rend:76}[id],scale=Number.isFinite(e.r)?Math.max(.35,Math.min(3,e.r/base)):1;
if(id==='rend'){c.translate(e.x,e.y);c.rotate(e.angle);c.scale(scale,scale);c.translate(38,-8);c.rotate(-.46);c.translate(-44,9);c.scale(.94,1);WINTER_REGENT_R31.artDraw(c,id,age,0,0);return;}WINTER_REGENT_R31.artDraw(c,id,age,e.x,e.y,0,scale);
if(id==='pulse'&&age<.25){c.translate(e.x,e.y);c.scale(scale,scale);const u=age/.25;c.globalAlpha=(1-u)*s;c.strokeStyle='#e3f9ff';c.lineWidth=1.4;for(let i=0;i<8;i++){const a=i*Math.PI/4,r=4+u*30;c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r*.65);c.lineTo(Math.cos(a)*(r+8),Math.sin(a)*(r+8)*.65);c.stroke();}}
if(id==='taunt'&&age<.48){c.translate(e.x,e.y);c.scale(scale,scale);const u=age/.48;c.globalAlpha=s*(1-u)*.65;c.lineWidth=4*(1-u)+1;c.strokeStyle='#b34b4e';c.beginPath();c.arc(0,0,18+112*Math.min(1,u*1.6),0,Math.PI*2);c.stroke();}
});}}
function flight(c,h,p,pose,front,width,height){if(!on()||!assets.light||failures.flight)return false;const q={...pose,p,active:true},o=flightOrigin(h,width,height);return safe(c,'flight',()=>{WR31_LAB_FX.launchGround(c,q,strength(),front,o);WR31_LAB_FX.comet(c,q,strength(),front);});}
function rise(h){return throneReady()&&!!origins.get(h)?.modern;}
return Object.freeze({begin,area,bodyLayer,skinHandles,handles,throne,lockOrigin,flightOrigin,flight,rise,status,origin});
})();