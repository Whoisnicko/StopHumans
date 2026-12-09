/* Production R3.1 visual runtime — approved guard, attack, walk, storm and charge. No gameplay state writes. */
const WINTER_REGENT_R31=(()=>{
'use strict';
const AbilityArt=(()=>{
'use strict';
const ids=['cleave','storm','charge','cry','skin','rend','pulse','taunt','counter'],cell=192;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const config=Object.freeze({
 cleave:{w:128,h:81,x:31,y:-4,d:.43,start:.025,layer:'front'},
 storm:{w:110,h:110,x:0,y:0,d:.5,start:0,layer:'back'},
 charge:{w:110,h:55,x:0,y:-5,d:.50,start:0,layer:'back'},
 cry:{w:200,h:200,x:0,y:0,d:.8,start:0,layer:'back'},
 skin:{w:61,h:81,x:0,y:-12,d:5,start:0,layer:'front'},
 rend:{w:118,h:56,x:44,y:-9,d:.43,start:.025,layer:'front'},
 pulse:{w:156,h:156,x:0,y:0,d:.58,start:0,layer:'back'},
 taunt:{w:260,h:260,x:0,y:0,d:.8,start:0,layer:'back'},
 counter:{w:110,h:83,x:0,y:1,d:.40,start:0,layer:'front'}
});
function sample(id,t){
 const v=config[id];if(!v||t<v.start)return null;let age=t-v.start,frame,alpha=1,x=v.x,y=v.y;
 if(id==='storm'){if(t>=2)return null;age=t%.5;frame=Math.min(11,Math.floor(age/.5*12));}
 else if(id==='skin'){if(t>=5)return null;if(t<.32)frame=Math.min(4,Math.floor(t/.32*5));else if(t<4.65)frame=4+Math.floor((t-.32)*8)%4;else{frame=8+Math.min(3,Math.floor((t-4.65)/.35*4));alpha=clamp((5-t)/.35);}}
 else {if(age>=v.d)return null;frame=Math.min(11,Math.floor(age/v.d*12));if(id==='charge'){x=100*clamp(t/.22)-38;alpha=clamp((.5-t)/.22);} }
 const k=ids.indexOf(id);return {frame,sx:((k%3)*4+frame%4)*cell,sy:(Math.floor(k/3)*3+Math.floor(frame/4))*cell,w:v.w,h:v.h,x,y,alpha,layer:v.layer};
}
function draw(c,image,id,t,intensity,layer){const p=sample(id,t);if(!image||!p||p.layer!==layer)return false;c.save();try{c.globalAlpha=clamp(intensity)*p.alpha;c.imageSmoothingEnabled=true;c.drawImage(image,p.sx,p.sy,cell,cell,p.x-p.w/2,p.y-p.h/2,p.w,p.h);}finally{c.restore();}return true;}
return Object.freeze({ids,config,sample,draw});
})();

/* VIS.UI.1D.C — experimental visual-only slash study. Coordinates measured in the approved R3.1 atlas. */
const SlashStudy=(()=>{
'use strict';
const timings=Object.freeze([0,.012,.024,.036,.048,.060,.072,.096,.122,.154,.192,.232]),duration=.28;
const variants=Object.freeze([
 {id:'a',name:'Acero frío',rgb:'160,211,235',core:'236,249,255',width:9,life:.065,opacity:.72,shards:0},
 {id:'b',name:'Frost Cleave',rgb:'43,173,231',core:'210,247,255',width:18,life:.105,opacity:.78,shards:8},
 {id:'c',name:'Winter Rupture',rgb:'50,126,215',core:'230,250,255',width:28,life:.15,opacity:.9,shards:15}
]);
// [time, blade tip x, tip y, inner blade x, inner blade y] in 384x256 atlas cells.
// Intermediate positions describe the projected horizontal sweep, not new body poses.
const track=Object.freeze([[.036,28,126,145,127],[.048,80,144,179,132],[.060,150,140,235,126],[.066,235,149,248,130],[.072,338,119,259,119],[.096,366,98,273,106],[.122,324,112,254,127]]);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function frameAt(t){if(t<0||t>=duration)return 0;let f=0;for(let j=1;j<timings.length;j++)if(t>=timings[j])f=j;return f;}
function point(t){if(t<=track[0][0])return track[0].slice(1);for(let i=1;i<track.length;i++){const a=track[i-1],b=track[i];if(t<=b[0]){const q=(t-a[0])/(b[0]-a[0]);return a.slice(1).map((v,j)=>v+(b[j+1]-v)*q);}}return track.at(-1).slice(1);}
function alphaAt(t,age,life){return clamp(1-(t-age)/life,0,1);}
function trail(c,t,v,intensity=1,particles=true){
 if(t<.048||t>.122+v.life||!v||intensity<=0)return;
 const end=Math.min(t,.122),start=Math.max(.036,t-v.life),count=28;
 if(end<=start)return;
 c.save();try{c.lineCap='round';c.lineJoin='round';
 for(let i=1;i<=count;i++){
  const a=start+(end-start)*(i-1)/count,b=start+(end-start)*i/count,p=point(a),q=point(b),alpha=alphaAt(t,(a+b)*.5,v.life)*v.opacity*intensity;
  const inner=(pt)=>[pt[0]+(pt[2]-pt[0])*.24,pt[1]+(pt[3]-pt[1])*.24];
  const ip=inner(p),iq=inner(q);
  c.fillStyle='rgba('+v.rgb+','+(alpha*.44)+')';c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.lineTo(iq[0],iq[1]+v.width*.65);c.lineTo(ip[0],ip[1]+v.width*.65);c.closePath();c.fill();
  c.strokeStyle='rgba('+v.rgb+','+(alpha*.30)+')';c.lineWidth=v.width;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke();
  c.strokeStyle='rgba('+v.core+','+(alpha*.8)+')';c.lineWidth=v.id==='a'?2:3;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke();
 }
 if(particles&&v.shards&&t>=.072){for(let i=0;i<v.shards;i++){
  const born=.072+(i%5)*.009,age=t-born;if(age<0||age>v.life)continue;
  const p=point(born),direction=((i*47)%17-8)/8,x=p[0]+(25+((i*19)%53))*age*5,y=p[1]+direction*age*100,sz=2+(i%3),a=(1-age/v.life)*intensity*.85;
  c.fillStyle='rgba('+v.core+','+a+')';c.beginPath();c.moveTo(x,y-sz);c.lineTo(x+sz*.7,y);c.lineTo(x,y+sz);c.lineTo(x-sz*.7,y);c.closePath();c.fill();
 }}
 }finally{c.restore();}
}
return Object.freeze({timings,duration,variants,track,frameAt,point,trail});
})();

const ChargeBody=(()=>{
 const distance=100,duration=.22,recovery=.36;
 const times=Object.freeze([0,.014,.028,.044,.064,.085,.110,.137,.166,.194,.22,.29]);
 const lifts=Object.freeze([0,0,0,0,1.5,3,3,0,0,0,0,0]);
 function sample(t){
  if(!Number.isFinite(t)||t<0)return {active:false,frame:0,x:0,lift:0,stage:'Guardia'};
  const x=distance*Math.max(0,Math.min(1,t/duration));
  if(t>=recovery)return {active:false,frame:0,x,lift:0,stage:'Guardia recuperada'};
  let frame=0;for(let i=1;i<times.length;i++)if(t>=times[i])frame=i;
  const p=Math.min(1,(t-times[frame])/((times[frame+1]??recovery)-times[frame]));
  const lift=lifts[frame]+((lifts[frame+1]??0)-lifts[frame])*p;
  return {active:true,frame,x,lift,stage:t<.044?'Impulso':t<.166?'Embestida':t<duration?'Frenado':'Recuperación visual'};
 }
 return Object.freeze({distance,duration,recovery,times,sample});
})();

const manifest=Object.freeze({
 guard:['assets/visual-lab/winter-regent-r31-guard.png',1536,768,4],
 walk:['assets/winter-regent-r31-walk-atlas.png',1536,768,4],
 storm:['assets/visual-lab/winter-regent-r31-storm-extended.webp',2304,1024,6],
 charge:['assets/visual-lab/winter-regent-r31-charge-atlas.webp',1536,768,4],
 fx:['assets/visual-lab/warlord-vfx-r31-lab.webp',2304,1728,12]
});
const images=Object.create(null),failures=Object.create(null),memo=new WeakMap();
let enabled=true;try{const q=new URLSearchParams(location.search);enabled=q.get('warlord')!=='legacy'&&q.get('stance')!=='original'&&q.get('wr31')!=='off';}catch(_){}
const clock=()=>typeof S!=='undefined'&&Number.isFinite(S?.fightT)?S.fightT:0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function init(){if(!enabled)return;for(const [key,[url,w,h]] of Object.entries(manifest)){const im=new Image();im.onload=()=>{if(im.naturalWidth===w&&im.naturalHeight===h)images[key]=im;else failures[key]='dimensions';};im.onerror=()=>{failures[key]='load';};im.src=url+'?v=wr31-release1';}}
function status(){return {enabled,ready:!!images.guard,assets:Object.keys(images),failures:{...failures}};}
function note(h,id,dir=null,d=null){if(!enabled||!h)return;let r=memo.get(h);if(!r){r={};memo.set(h,r);}r.id=id;r.at=clock();r.dir=dir;r.duration=Number(d?.duration)||.22;r.walkAt=null;}
function record(h,t){let r=memo.get(h);if(!r){r={at:-Infinity};memo.set(h,r);}if(!h.moving)r.walkAt=null;else if(!Number.isFinite(r.walkAt)||t<r.walkAt)r.walkAt=t;return r;}
function effectOn(){return enabled&&!!images.guard&&(typeof prefs==='undefined'||prefs.effects!=='off')&&(typeof feelReduced==='undefined'||!feelReduced());}
function strength(){return .85*(typeof prefs!=='undefined'&&prefs.effects==='soft'?.55:1);}
function ageOf(r,t){return Number.isFinite(r?.at)&&t>=r.at?t-r.at:Infinity;}
function selection(h,t,still=false,preview=false,descending=false){
 if(still||preview||descending)return {key:'guard',frame:0,age:Infinity,lift:0};
 const r=record(h,t),synced=r.id==='basic'&&typeof WarlordPrecision!=='undefined'?WarlordPrecision.poseAge(h):null,age=synced??ageOf(r,t),m=h.martial||{};
 if(m.storm){const elapsed=clamp(2-(Number(m.storm.left)||0),0,2);return images.storm?{key:'storm',frame:Math.min(23,Math.floor((elapsed%.5)*48)),age:elapsed,lift:0}:{key:'guard',frame:SlashStudy.frameAt(elapsed%.5),age:elapsed,lift:0};}
 if(m.charge){const d=r.id==='charge'?r.duration:.22;const q=clamp(1-(Number(m.charge.left)||0)/d,0,1)*.22;const p=ChargeBody.sample(q);return images.charge?{key:'charge',frame:p.frame,age:q,lift:p.lift}:{key:'guard',frame:0,age:q,lift:0};}
 if(r.id==='charge'&&age>=r.duration&&age<r.duration+.14&&!h.moving&&!(h.lunge>0)&&images.charge){const p=ChargeBody.sample(.22+age-r.duration);return {key:'charge',frame:p.frame,age:p.age,lift:0};}
 const attack=['basic','cleave','rend','counter'].includes(r.id)&&age<.28;
 if(attack||h.lunge>0&&(!Number.isFinite(r.at)||age>=.28)){const a=attack?age:clamp(.20-h.lunge,0,.28);return {key:'guard',frame:SlashStudy.frameAt(a),age:a,lift:0,basic:attack&&r.id==='basic'};}
 if(h.moving&&images.walk){return {key:'walk',frame:Math.min(11,Math.floor(((t-r.walkAt)% .96)/.96*12)),age:Infinity,lift:0};}
 return {key:'guard',frame:0,age:Infinity,lift:0};
}
function draw(h,t,descending,c,preview,still){
 if(!enabled||!images.guard)return false;
 try{const p=selection(h,clock(),still,preview,descending),im=images[p.key]||images.guard,cols=manifest[p.key][3],f=p.frame;
 c.save();try{c.translate(0,-(p.lift||0));c.translate(-57.6,24-67.2);c.scale(.3,.3);c.imageSmoothingEnabled=false;
 if(p.basic&&effectOn()){const stage=typeof HeavyBlade!=='undefined'&&!preview&&HeavyBlade.active()?WarlordPrecision.stage(h):1;SlashStudy.trail(c,p.age,SlashStudy.variants[stage===2?1:2],strength()*(stage===3?1.1:1),typeof prefs==='undefined'||prefs.effects!=='soft');}
 c.drawImage(im,(f%cols)*384,Math.floor(f/cols)*256,384,256,0,0,384,256);
 }finally{c.restore();}return true;
 }catch(e){failures.draw=String(e?.message||e);delete images.guard;return false;}
}
function replaceBasic(f){return !!f?.wr31Basic&&effectOn();}
function artDraw(c,id,t,x,y,angle=0,radiusScale=1){
 if(!effectOn()||!images.fx)return false;
 const p=AbilityArt.sample(id,t);if(!p)return true;
 c.save();try{c.translate(x,y);if(angle)c.rotate(angle);if(radiusScale!==1)c.scale(radiusScale,radiusScale);
 return AbilityArt.draw(c,images.fx,id,t,strength(),p.layer);
 }catch(e){failures.fx=String(e?.message||e);delete images.fx;return false;}finally{c.restore();}
}
function event(c,f){if(!f||!effectOn()||!images.fx)return false;
 const id=f.visualSkill||f.kind;if(!['cleave','rend','pulse','cry','taunt','counter','skin','storm','charge'].includes(id))return false;
 const age=Math.max(0,(Number(f.T)||0)-(Number(f.t)||0));
 if(id==='storm'||id==='charge'||id==='skin')return false;
 const base={cleave:64,rend:76,pulse:78,cry:100,taunt:130,counter:55}[id];
 const scale=base&&Number.isFinite(f.r)?clamp(f.r/base,.35,3):1;
 return artDraw(c,id,age,f.x,f.y,id==='cleave'||id==='rend'?(f.angle||0):0,scale);
}
function persistent(c,h){
 const result={storm:false,charge:false,skin:false};if(!h||!effectOn()||!images.fx)return result;
 const m=h.martial||{},r=memo.get(h),age=ageOf(r,clock());
 if(m.storm){result.storm=artDraw(c,'storm',clamp(2-m.storm.left,0,1.999999),h.x,h.y);}
 if(m.skinLeft>0){result.skin=artDraw(c,'skin',clamp(5-m.skinLeft,0,4.999999),h.x,h.y);}
 if(m.charge||r?.id==='charge'&&age<.5&&Number.isFinite(age)){
 const d=r?.id==='charge'?r.duration:.22,dir=m.charge?{x:m.charge.dx,y:m.charge.dy}:r?.dir;
 const a=m.charge?clamp(1-m.charge.left/d,0,1)*.22:.22+Math.max(0,age-d);
 if(dir&&Number.isFinite(dir.x)&&Number.isFinite(dir.y)){const q=100*clamp(a/.22,0,1);result.charge=artDraw(c,'charge',a,h.x-dir.x*q,h.y-dir.y*q,Math.atan2(dir.y,dir.x));}
 }
 return result;
}
if(typeof Image!=='undefined')init();
return Object.freeze({draw,note,selection,status,event,persistent,replaceBasic,previewAttackFrame:SlashStudy.frameAt});
})();
