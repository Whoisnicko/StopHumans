/* GAME.3E.1: arrangement policies, not unit purchase recipes. Fractions of legal field width. */
const FORMATION_PRESETS=Object.freeze({
 balanced:Object.freeze({name:'Balanced Army',x:Object.freeze({W:.94,L:.94,A:.54,M:.54,B:.16,N:.16}),spread:.72,order:'WLAMBN'}),
 iron:Object.freeze({name:'Iron Wall',x:Object.freeze({W:.94,L:.94,A:.67,M:.65,B:.38,N:.40}),spread:.9,order:'WLAMBN'}),
 legion:Object.freeze({name:'Undead Legion',x:Object.freeze({W:.94,L:.94,A:.43,M:.46,B:.32,N:.68}),spread:.46,order:'WLNMAB'}),
 spectral:Object.freeze({name:'Spectral Battery',x:Object.freeze({W:.94,L:.94,A:.70,M:.68,B:.47,N:.30}),spread:.48,order:'WLABMN'})
});
function formationPresetAllowed(state=S){
 return formationVisible(state)&&!spinning&&!state.drag&&!state.pendingMerge&&state.aim===null&&state.units.some(u=>!u.temp&&!u.down&&u.hp>0&&!u.gone&&Object.hasOwn(BASE,u.type));
}
function formationPresetPlan(id,state=S){
 const rule=FORMATION_PRESETS[id];if(!rule)return null;
 const movable=state.units.filter(u=>!u.temp&&!u.down&&u.hp>0&&!u.gone&&Object.hasOwn(BASE,u.type));
 if(!movable.length)return null;
 const ordered=movable.slice().sort((a,b)=>{const priority=u=>{const n=rule.order.indexOf(u.type);return n<0?99:n;};return priority(a)-priority(b)||radius(b)-radius(a)||b.lvl-a.lvl;});
 const fixed=state.units.filter(u=>!movable.includes(u)&&!u.gone&&Number.isFinite(u.x)&&Number.isFinite(u.y)&&u.y<WORLD_H).map(u=>({u,x:u.x,y:u.y}));
 const groups={};for(const u of ordered)(groups[u.type]??=[]).push(u);
 const tryLayout=spread=>{
  const placed=fixed.slice(),moves=[];
  for(const u of ordered){
   const r=radius(u),lo=WALL_X+r+4,hi=zoneMax(),top=fieldY(r+8,r+8,WORLD_H-r-12,biomeId(state)),bottom=WORLD_H-r-12;
   if(lo>hi||top>bottom)return null;
   const same=groups[u.type],idx=same.indexOf(u),fraction=same.length===1?.5:idx/(same.length-1);
   const tx=lo+(hi-lo)*(rule.x[u.type]??.5),ty=top+(bottom-top)*(.5+(fraction-.5)*spread);
   const candidates=[{x:tx,y:ty}];for(let x=lo;x<=hi;x+=6)for(let y=top;y<=bottom;y+=6)candidates.push({x,y});
   candidates.push({x:hi,y:bottom});
   const legal=p=>placed.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>=r+radius(q.u)+2);
   const score=p=>(p.x-tx)**2+(p.y-ty)**2;
   let best=null,bestScore=Infinity;for(const p of candidates){const s=score(p);if(s<bestScore&&legal(p)){best=p;bestScore=s;}}
   if(!best)return null;const p={u,x:best.x,y:best.y};placed.push(p);moves.push(p);
  }
  return moves;
 };
 return tryLayout(rule.spread)||tryLayout(1);
}
function formationApplyPreset(id){
 if(!formationPresetAllowed())return false;
 const rule=FORMATION_PRESETS[id],moves=formationPresetPlan(id);if(!rule||!moves){$('#formationArrangeStatus').textContent='Not enough legal space. Army unchanged.';return false;}
 if(moves.every(p=>Math.hypot(p.x-p.u.x,p.y-p.u.y)<.001)){$('#formationArrangeStatus').textContent='Already arranged.';return true;}
 if(!prepUndoRecord('Formation · '+rule.name))return false;
 for(const p of moves){p.u.x=p.x;p.u.y=p.y;p.u.hx=p.x;p.u.hy=p.y;}
 formationCache=null;formationEnabled=true;S.sel=null;S.aimP=null;
 $('#formationArrangeStatus').textContent=rule.name+' applied · Undo available';
 setResult('Formation arranged',rule.name+' · existing guardians only.');renderUI();persist();sfx('place');return true;
}
document.getElementById('formationApply').addEventListener('click',()=>formationApplyPreset(document.getElementById('formationPreset').value));
