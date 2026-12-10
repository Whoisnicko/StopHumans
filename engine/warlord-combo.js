/* VIS.UI.1D.E.5E.1 — experimental Warlord basic attacks. Data-driven, no new assets. */
const WR31_COMBO=(()=>{
'use strict';
const rules=Object.freeze({rangeBonus:18,timeout:2.5,assist:Object.freeze({maxTurn:25*Math.PI/180,maxCandidateAngle:85*Math.PI/180,angleWeight:.65,distanceWeight:.35}),normalPct:.08,bossPct:.02,normalCap:.75,bossCap:.40,stages:Object.freeze([
 Object.freeze({name:'Frost Sweep',contact:.072,arc:130*Math.PI/180,maxTargets:3,splash:.60,body:'guard'}),
 Object.freeze({name:'Iron Return',contact:.09,arc:155*Math.PI/180,maxTargets:4,splash:.65,body:'counter'}),
 Object.freeze({name:'Winter Rupture',contact:.12,arc:180*Math.PI/180,maxTargets:5,splash:.70,body:'rend'})
])});
let enabled=true;try{enabled=new URLSearchParams(location.search).get('wr31combo')!=='off';}catch(_){}
const stage=n=>rules.stages[Math.max(1,Math.min(3,Math.floor(n)||1))-1];
function active(h){return enabled&&h?.classId==='warlord';}
function direction(h,v){const x=Number(v?.x)||0,y=Number(v?.y)||0,n=Math.hypot(x,y);return n>1e-6?{x:x/n,y:y/n}:{x:h.facing===-1?-1:1,y:0};}
// Deterministic soft aim: favor alignment and nearby reachable enemies, never snap to rear targets.
function assistedDirection(h,enemies,d,input){
 const v=direction(h,input),a=rules.assist,base=Math.atan2(v.y,v.x);let best=null,bestScore=Infinity;
 for(const e of enemies){if(!e||!(e.hp>0))continue;const dx=e.x-h.x,dy=e.y-h.y,len=Math.hypot(dx,dy);
  if(!Number.isFinite(len)||len<1e-6)continue;
  const gap=Math.max(0,len-(e.r||0)-d.radius);if(gap>d.range+1e-6)continue;
  const delta=Math.atan2(v.x*dy-v.y*dx,v.x*dx+v.y*dy),angle=Math.abs(delta);
  if(angle>a.maxCandidateAngle)continue;
  const score=a.angleWeight*angle/a.maxCandidateAngle+a.distanceWeight*gap/Math.max(1,d.range);
  if(score<bestScore){bestScore=score;best=delta;}
 }
 if(best===null)return v;const turn=Math.max(-a.maxTurn,Math.min(a.maxTurn,best));return {x:Math.cos(base+turn),y:Math.sin(base+turn)};
}
function targets(h,enemies,d,dir,n,primary=null){
 const cfg=stage(n),v=direction(h,dir),cos=Math.cos(cfg.arc/2),candidates=[],seen=new Set();
 for(const e of enemies){if(!e||!(e.hp>0)||seen.has(e))continue;seen.add(e);const x=e.x-h.x,y=e.y-h.y,len=Math.hypot(x,y);
  if(!Number.isFinite(len)||len-(e.r||0)-d.radius>d.range+1e-6||len>1e-6&&(x*v.x+y*v.y)/len<cos-1e-9)continue;
  candidates.push({e,len});
 }
 candidates.sort((a,b)=>(a.e===primary?-1:b.e===primary?1:a.len-b.len));return candidates.slice(0,cfg.maxTargets).map(a=>a.e);
}
function bonus(base,hp,boss,n){return n===3?Math.min(Math.max(0,hp)*(boss?rules.bossPct:rules.normalPct),Math.max(0,base)*(boss?rules.bossCap:rules.normalCap)):0;}
function entries(list,d,n){return list.map((e,i)=>{const base=d.damage*(i?stage(n).splash:1);return {e,d:base+bonus(base,e.hp,!!e.boss,n),c:'steel',o:{kb:0}};});}
function draw(c,fx,now){
 for(const f of fx||[]){if(f.k!=='wr31Combo')continue;const t=now-f.at;if(t<0)continue;if(typeof WR31_COMBO_LIVE!=='undefined'&&f.flowVisual){try{if(WR31_COMBO_LIVE.drawImpact(c,f,t))continue;}catch(_){/* legacy effect */}}if(t>=.23)continue;
 const u=Math.min(1,t/.23),alpha=(1-u)*(typeof prefs!=='undefined'&&prefs.effects==='soft'?.55:1);if(typeof prefs!=='undefined'&&prefs.effects==='off')continue;
 c.save();try{c.translate(f.x,f.y);c.rotate(f.angle);const cfg=stage(f.stage),r=f.r,half=cfg.arc/2;
 c.globalAlpha=alpha*.16;c.fillStyle='#77c8ef';c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-half,half);c.closePath();c.fill();
 c.globalAlpha=alpha*.78;c.strokeStyle=f.stage===3?'#a9e8ff':f.stage===2?'#66a8d3':'#d6f4ff';c.lineWidth=f.stage===3?5:3;c.beginPath();c.arc(0,0,r,-half,half);c.stroke();
 c.globalAlpha=alpha*.9;c.strokeStyle='#e8faff';c.lineWidth=1.2;c.beginPath();c.arc(0,0,r-2,-half,half);c.stroke();
 if(f.stage===3){c.globalAlpha=alpha*.5;c.strokeStyle='#7cd1ff';c.lineWidth=2;c.beginPath();c.arc(0,0,r*.82,-half,half);c.stroke();}
 }finally{c.restore();}
 }
}
return Object.freeze({rules,active,stage,direction,assistedDirection,targets,bonus,entries,draw});
})();