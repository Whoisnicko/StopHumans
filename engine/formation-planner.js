/* GAME.3D — read-only planning overlay. Uses the real synergy rules; no combat or save changes. */
const FORMATION_COLORS=Object.freeze({boneguard:'#72dcff',spectralchoir:'#d5aaff',ashritual:'#ffc07b',graveescort:'#a3e9a5'});
const FORMATION_LABELS=Object.freeze({boneguard:'Boneguard',spectralchoir:'Spectral Choir',ashritual:'Ash Ritual',graveescort:'Grave Escort'});
let formationEnabled=false,formationCache=null,formationLastText='';
function formationVisible(state=S){return !!state&&state.phase==='prep'&&!menuOpen&&!bestiaryDialog().open&&$('#ov').hidden&&$('#ov2').hidden&&!(typeof academyActive==='function'&&academyActive())&&!state.momentumLab&&!state.resonanceLab;}
function formationProjection(state=S,plan=null){
 const drag=state.drag;
 if(!drag?.moved)return {state,kind:'current',unit:null};
 if(plan?.kind==='place')return {state:{...state,units:state.units.includes(drag.u)?state.units.slice():[...state.units,drag.u],drag:null},kind:'place',unit:drag.u};
 // Invalid/merge/sell/reserve previews do not imply that a new position is legal.
 if(plan?.kind==='bench'||plan?.kind==='sell')return {state:{...state,units:state.units.filter(u=>u!==drag.u),drag:null},kind:plan.kind,unit:null};
 return {state,kind:plan?.kind||'bad',unit:null};
}
function formationModel(state=S){
 const links=[],active=new Set(),rules=new Set();
 for(const u of state.units){for(const r of synergyActive(u,state)){const sources=synergySources(u,r,state);if(!sources.length)continue;
   // Same rule from multiple sources is one actual effect. Draw nearest source only.
   const source=sources.reduce((best,a)=>dist(a,u)<dist(best,u)?a:best,sources[0]);
   links.push({source,target:u,rule:r,color:FORMATION_COLORS[r.id]||'#e0e6ef'});active.add(u);rules.add(r.id);
 }}
 return {links,activeCount:active.size,ruleCount:rules.size};
}
function formationSignature(state,kind){return [kind,state.phase,state.wave,state.units.map(u=>[u.type,u.lvl,u.x,u.y,u.hp>0,u.down,u.temp,u.train,u.pile,u.gone,state.drag?.u===u].join(':')).join('|'),state.mods?.warHp,state.mods?.archSpd,state.mods?.mageDmg,JSON.stringify(state.artifacts||[]),tacticalSynergiesEnabled()].join('/');}
function formationSnapshot(state=S){
 const plan=state.drag?.moved&&state===S?dropPlan(state.drag.u):null,projection=formationProjection(state,plan);
 const key=formationSignature(projection.state,projection.kind);
 if(!formationCache||formationCache.root!==state||formationCache.key!==key||formationCache.refs.length!==projection.state.units.length||formationCache.refs.some((u,i)=>u!==projection.state.units[i])){
  formationCache={root:state,key,refs:projection.state.units.slice(),model:formationModel(projection.state)};
 }
 return {...projection,model:formationCache.model};
}
function formationSync(){
 const bar=$('#formationPlanner'),btn=$('#formationToggle'),status=$('#formationStatus'),legend=$('#formationLegend');
 if(!bar)return;const visible=formationVisible();if(bar.hidden===visible)bar.hidden=!visible;
 if(!visible){formationCache=null;return;}
 if(btn.getAttribute('aria-pressed')!==String(formationEnabled))btn.setAttribute('aria-pressed',String(formationEnabled));if(legend.hidden===formationEnabled)legend.hidden=!formationEnabled;if(status.hidden===formationEnabled)status.hidden=!formationEnabled;
 const arrange=$('#formationArrange'),apply=$('#formationApply');if(arrange.hidden===formationEnabled)arrange.hidden=!formationEnabled;const allowed=formationPresetAllowed();if(apply.disabled===allowed)apply.disabled=!allowed;
 if(!formationEnabled)return;
 const {kind,model}=formationSnapshot();
 const prefix=kind==='place'?'Preview: ':kind==='bench'||kind==='sell'?'After removal: ':kind==='merge'?'Merge preview unavailable · ':kind==='bad'?'Invalid drop · ': '';
 const text=prefix+model.links.length+' active effects · '+model.activeCount+' linked guardians';
 if(text!==formationLastText){formationLastText=text;status.textContent=text;}
}
function formationDraw(){
 if(!formationEnabled||!formationVisible())return;
 const snap=formationSnapshot(),model=snap.model;
 const focus=snap.unit||(!S.drag?tacticalHovered():null);
 const links=focus&&snap.state.units.includes(focus)?model.links.filter(l=>l.source===focus||l.target===focus):model.links;
 ctx.save();ctx.beginPath();ctx.rect(WALL_X,0,worldW()-WALL_X,WORLD_H);ctx.clip();
 if(focus&&snap.state.units.includes(focus)&&synergyEligible(focus,snap.state)){
  for(const r of synergyRulesFor(focus.type).filter(r=>r.source===focus.type)){
   const rr=r.radius==='aura'?stats('B',focus.lvl,focus,snap.state).range:r.radius;
   if(!(rr>0))continue;const c=FORMATION_COLORS[r.id]||'#e0e6ef';
   ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=1.3;ctx.globalAlpha=.055;ctx.beginPath();ctx.arc(focus.x,focus.y,rr,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.8;ctx.setLineDash([5,5]);ctx.stroke();ctx.setLineDash([]);
  }
 }
 for(const l of links.slice(0,32)){
  const a=l.source,b=l.target,ang=Math.atan2(b.y-a.y,b.x-a.x),len=dist(a,b),pad=Math.min(12,len/4);
  const x1=a.x+Math.cos(ang)*pad,y1=a.y+Math.sin(ang)*pad,x2=b.x-Math.cos(ang)*pad,y2=b.y-Math.sin(ang)*pad;
  ctx.globalAlpha=.8;ctx.strokeStyle='#111a24';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  ctx.strokeStyle=l.color;ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(x2-Math.cos(ang-.55)*7,y2-Math.sin(ang-.55)*7);ctx.lineTo(x2,y2);ctx.lineTo(x2-Math.cos(ang+.55)*7,y2-Math.sin(ang+.55)*7);ctx.stroke();
 }
 ctx.restore();
}
document.getElementById('formationToggle').addEventListener('click',()=>{formationEnabled=!formationEnabled;formationCache=null;formationSync();});
