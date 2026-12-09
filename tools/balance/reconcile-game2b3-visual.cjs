'use strict';
const fs=require('node:fs'),cp=require('node:child_process'),read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s),git=(...args)=>cp.execFileSync('git',args,{encoding:'utf8'});
const main='c91407ac3caf13bbe3da6e03ce2eae52c18f1330',base='bd76db2d5ba27ca767862c97fdedd03901c89f9e',preview='c5f4bbfa30538d182a8fec65525bef265dff781a';
function exact(s,a,b){if(s.split(a).length!==2)throw Error('Release anchor '+a.slice(0,120));return s.replace(a,()=>b);}
let visual=git('show',main+':index.html'),old=git('show',base+':index.html'),html=git('show',preview+':index.html');
const meta=visual.match(/<meta name="warlord-visual-version"[^>]*>/)[0];
let normalized=visual.replace(meta,'');
for(const id of ['winter-regent-r31','martial-skills','heroes','renderer']){
 const regex=new RegExp('<script src="engine/'+id+'\\.js\\?[^"]*">');
 const a=old.match(regex)[0],b=visual.match(regex)[0],c=html.match(regex)[0];normalized=exact(normalized,b,a);html=exact(html,c,b);
}
if(normalized!==old)throw Error('Unexpected visual HTML changes; do not discard');
html=exact(html,'<meta name="game-version" content="GAME.2B.3 Arcane Cataclysms · H3">',meta+'<meta name="game-version" content="GAME.2B.3 Arcane Cataclysms + R3.1 Visual Sync">');
const style=`<style>
#resonanceNotice:not([hidden]){isolation:isolate;box-sizing:border-box;max-width:min(92vw,900px);min-width:min(360px,80vw);border:2px solid var(--reaction-color,#8be9ff);border-radius:12px;background:linear-gradient(110deg,#080b16f7,#171d2df7 50%,#080b16f7);box-shadow:0 0 0 4px #080b17c9,0 0 36px var(--reaction-color,#8be9ff),inset 0 0 30px #ffffff14;padding:20px 28px;overflow:hidden;text-align:center}
#resonanceNotice strong{font-family:Georgia,"Times New Roman",serif;font-weight:900;font-size:clamp(24px,3.8vw,52px);line-height:1.1;letter-spacing:.055em;color:#fff!important;text-shadow:0 2px 0 #000,0 4px 5px #000,0 0 15px var(--reaction-color,#8be9ff);position:relative;z-index:1}
#resonanceNotice span{position:relative;z-index:1;font-family:system-ui,sans-serif;font-weight:800;font-size:clamp(12px,1.4vw,18px);line-height:1.4;letter-spacing:.045em;color:#f4f6fc;text-shadow:0 2px 2px #000}
#resonanceNotice[data-type="reaction"]::after{content:"";position:absolute;inset:5px;border:1px solid var(--reaction-color,#8be9ff);border-radius:7px;opacity:.6;pointer-events:none}
#resonanceNotice[data-type="ready"]{padding:9px 15px;min-width:0;max-width:82vw;box-shadow:0 0 12px #8be9ff66}
#resonanceNotice[data-type="ready"] strong{font-size:clamp(16px,2vw,24px)}
@media(max-width:700px){#resonanceNotice:not([hidden]){padding:12px 14px;min-width:0;max-width:90vw}}
</style>`;
html=exact(html,'</head>',style+'</head>');
for(const f of ['cataclysm-runtime','resonance-runtime','game'])html=html.replace(new RegExp('(src="engine/'+f+'\\.js)\\?[^"]+"'),'$1?v=game2b3visual1"');
write('index.html',html);
// Distinct battlefield visuals; use existing Canvas, bounded loops, no external images.
let s=read('engine/cataclysm-runtime.js');
s=exact(s,"const reduced=feelReduced(),minimal=prefs.effects==='off';","const reduced=feelReduced(),minimal=prefs.effects==='off'||prefs.effects==='soft';");
const oldFrozen="if(z.id==='frozen'){ctx.globalAlpha=.19;ctx.fillRect(WALL_X,0,worldW()-WALL_X,WORLD_H);ctx.globalAlpha=.55;ctx.lineWidth=1.5;for(let i=0;i<42;i++){const x=WALL_X+(worldW()-WALL_X)*((i*37%97)/97),y=WORLD_H*((i*61%89)/89);ctx.beginPath();ctx.moveTo(x-10,y+7);ctx.lineTo(x,y-11);ctx.lineTo(x+7,y+5);ctx.lineTo(x-10,y+7);ctx.stroke();}}";
const newFrozen=`if(z.id==='frozen'){const w=worldW()-WALL_X,g=ctx.createLinearGradient(WALL_X,0,worldW(),WORLD_H);g.addColorStop(0,'#b6eaff');g.addColorStop(.5,'#386f9e');g.addColorStop(1,'#d4faff');ctx.globalAlpha=.23;ctx.fillStyle=g;ctx.fillRect(WALL_X,0,w,WORLD_H);ctx.globalAlpha=.64;ctx.lineWidth=1.3;for(let i=0;i<(minimal?24:65);i++){const x=WALL_X+w*((i*37%97)/97),y=WORLD_H*((i*61%89)/89);ctx.strokeStyle=i%3?'#b5eaff':'#f2fdff';ctx.beginPath();ctx.moveTo(x-15,y+8);ctx.lineTo(x-4,y-3);ctx.lineTo(x+3,y+2);ctx.lineTo(x+13,y-10);ctx.moveTo(x-4,y-3);ctx.lineTo(x-7,y-13);ctx.moveTo(x+3,y+2);ctx.lineTo(x+9,y+13);ctx.stroke();}if(!minimal&&!reduced){ctx.fillStyle='#d5f6ff';for(let i=0;i<36;i++){const x=WALL_X+((i*113+age*28)%w),y=(i*71+age*43)%WORLD_H;ctx.globalAlpha=.35+(i%3)*.12;ctx.fillRect(x,y,2+i%2,2+i%2);}}}`;
s=exact(s,oldFrozen,newFrozen);
let a=s.indexOf("else {const r=d.radius||100,p=Math.min(1,age/.25);"),b=s.indexOf("\n ctx.restore();}ctx.restore();}",a);
if(a<0||b<0)throw Error('vortex visual anchor');
s=s.slice(0,a)+`else {const r=d.radius||100,p=Math.min(1,age/.25),color=d.color,phase=reduced?0:age;const g=ctx.createRadialGradient(z.x,z.y,4,z.x,z.y,r);g.addColorStop(0,z.id==='horizon'?'#080416':'#fff2c7');g.addColorStop(.18,color+'bb');g.addColorStop(.6,color+'33');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(z.x,z.y,r*p,0,Math.PI*2);ctx.fill();ctx.strokeStyle=color;ctx.globalAlpha=.85;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(z.x,z.y,r*p,0,Math.PI*2);ctx.stroke();
 if(z.id==='soul'){for(let j=0;j<3;j++){ctx.globalAlpha=Math.max(0,1-age/d.duration)*(.8-j*.15);ctx.lineWidth=4-j;ctx.beginPath();ctx.arc(z.x,z.y,r*Math.min(1,age*1.6+j*.15),0,Math.PI*2);ctx.stroke();}}
 else{for(let j=0;j<(minimal?3:10);j++){ctx.strokeStyle=j%3===0?'#fff4dc':color;ctx.globalAlpha=.55+j*.035;ctx.lineWidth=2+j%3;ctx.beginPath();const rad=r*(.12+j*.083),ang=phase*(z.id==='prison'?5:3)+j*.82;ctx.ellipse(z.x,z.y,rad,rad*.72,ang,ang+Math.PI*.12,ang+Math.PI*1.7);ctx.stroke();}if(z.id==='horizon'){ctx.globalAlpha=1;ctx.fillStyle='#080416';ctx.beginPath();ctx.arc(z.x,z.y,25,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#eee0ff';ctx.lineWidth=3;ctx.stroke();}}
 if(!minimal&&!reduced){ctx.fillStyle=color;ctx.globalAlpha=.76;for(let j=0;j<24;j++){const ang=j*2.399+phase*3,rad=r*(z.id==='soul'?Math.min(1,age*1.5):.15+.8*((j*.37+phase*.16)%1));const px=z.x+Math.cos(ang)*rad,py=z.y+Math.sin(ang)*rad;ctx.fillRect(px,py,2+j%3,2+j%3);}}}`+s.slice(b);
write('engine/cataclysm-runtime.js',s);
console.log('Visual reconciliation: all original R3.1 HTML changes preserved; new Cataclysm effects and contrast integrated');

let rr=read('engine/resonance-runtime.js');
rr=exact(rr,"let resonanceNoticeOwner=null,resonanceNoticeUntil=0;","let resonanceNoticeOwner=null,resonanceNoticeUntil=0;\nconst RESONANCE_FOLLOWUPS=Object.freeze({frost:['lightning','barrier'],grasp:['fire'],harvest:['fire','lightning']});\nfunction resonanceFollowups(id){return (RESONANCE_FOLLOWUPS[id]||[]).filter(x=>magicAllowed(x));}\nfunction resonanceFollowupLabel(id){return resonanceFollowups(id).map(x=>x.toUpperCase()).join(' / ');}");
rr=exact(rr,"if(!el)return;resonanceNoticeOwner=S;","if(!el)return;if(type==='ready'&&!el.hidden&&resonanceNoticeOwner===S&&el.dataset.type==='reaction'&&performance.now()<resonanceNoticeUntil)return;resonanceNoticeOwner=S;");
rr=exact(rr,"const living=targets.filter(e=>e.hp>0);if(!living.length)return;","const next=resonanceFollowupLabel(id);if(!next)return;const living=targets.filter(e=>e.hp>0);if(!living.length)return;");
rr=exact(rr,"hint.next+' on marked enemies · 10s'","next+(id==='frost'&&next==='BARRIER'?' near marked enemies':' on marked enemies')+' · 10s'");
rr=exact(rr,"RESONANCE_HINTS[id].next+' '+Math.ceil(left)+'s'","resonanceFollowupLabel(id)+' '+Math.ceil(left)+'s'");
rr=exact(rr,"({frost:'L/B',grasp:'F',harvest:'F/L'}[id])","(resonanceFollowups(id).map(x=>x[0].toUpperCase()).join('/'))");
write('engine/resonance-runtime.js',rr);
