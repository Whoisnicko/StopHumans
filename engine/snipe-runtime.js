/* GAME.3C: explicit target lock, simulation-time clocks, normal bolt/damage pipeline. */
const SNIPE_PREVIEW=typeof location==='undefined'||new URLSearchParams(location.search).get('snipe')!=='off';
function snipeEnabled(state=S){return SNIPE_PREVIEW&&!(typeof academyActive==='function'&&academyActive())&&!state.momentumLab&&!state.resonanceLab;}
function snipeShooter(e){return !!e&&SNIPE_RULES.enemyKinds.includes(e.kind)&&!e.boss&&!e.bossId&&e.snipeAllowed!==false;}
function snipeTargetOK(u,state=S){return !!u&&SNIPE_RULES.targetTypes.includes(u.type)&&!u.temp&&!u.down&&!u.gone&&u.hp>0&&Number.isFinite(u.x)&&Number.isFinite(u.y)&&u.y>=0&&u.y<WORLD_H&&state.units.includes(u)&&!infusionHidden(u);}
function snipeTarget(e,state=S){return state.units.find(u=>u.snipeId===e.snipeTargetId&&snipeTargetOK(u,state))||null;}
function snipeInterrupted(e){return e.hp<=0||spellEnemyRooted(e)||ascensionControlled(e)||frostFrozen(e)||martialTaunted(e);}
function snipeCancel(e,state=S){delete e.snipeTargetId;delete e.snipeUntil;e.snipeNext=state.fightT+SNIPE_RULES.cooldown;}
function snipeReset(state=S){for(const u of [...state.units,...state.bench.filter(Boolean)])delete u.snipeId;for(const e of state.enemies){delete e.snipeTargetId;delete e.snipeUntil;delete e.snipeNext;delete e.snipeThreatUntil;delete e.snipeThreatId;}}
function snipeSweep(state=S){
 for(const e of state.enemies)if(e.snipeTargetId&&(!snipeEnabled(state)||!snipeShooter(e)||snipeInterrupted(e)||!snipeTarget(e,state)))snipeCancel(e,state);
}
function snipeReservations(u,state=S){
 return state.enemies.filter(e=>e.hp>0&&e.snipeTargetId&&e.snipeTargetId===u.snipeId).length+state.shots.filter(q=>q.snipe&&!q.done&&q.tgt===u).length;
}
function snipePick(state=S){
 return state.units.filter(u=>snipeTargetOK(u,state)&&snipeReservations(u,state)<SNIPE_RULES.maxPerTarget).sort((a,b)=>a.x-b.x||a.hp/a.maxHp-b.hp/b.maxHp)[0]||null;
}
function snipeAdvance(e,state=S){
 if(!snipeEnabled(state)||!snipeShooter(e)||state.phase!=='fight')return false;
 if(snipeInterrupted(e)){if(e.snipeTargetId)snipeCancel(e,state);return false;}
 if(e.snipeTargetId){
  const u=snipeTarget(e,state);if(!u){snipeCancel(e,state);return false;}
  if(state.fightT+1e-7<e.snipeUntil){if(typeof HumanAnimation!=='undefined')HumanAnimation.windup(state,e,u,e.snipeUntil-state.fightT,state.fightT);return true;}
  state.shots.push({k:'bolt',snipe:true,source:e,x:e.x-8,y:e.y,tgt:u,tx:u.x,ty:u.y,sp:SNIPE_RULES.projectileSpeed,dmg:SNIPE_RULES.damage});
  if(typeof HumanAnimation!=='undefined')HumanAnimation.contact(state,e,u,state.fightT);e.snipeThreatId=u.snipeId;e.snipeThreatUntil=state.fightT+SNIPE_RULES.retaliationWindow;e.lunge=.12;sfx('bolt');snipeCancel(e,state);return true;
 }
 if(state.fightT+1e-7<(e.snipeNext||0))return false;
 const u=snipePick(state);if(!u)return false;
 if(!u.snipeId)u.snipeId=uid();e.snipeTargetId=u.snipeId;e.snipeUntil=state.fightT+SNIPE_RULES.windup;
 floatText(e.x,e.y-e.r-13,'SNIPE','red',11);return true;
}
function snipeThreat(e,state=S){
 if(!snipeEnabled(state)||!snipeShooter(e)||e.hp<=0)return false;
 if(e.snipeTargetId&&snipeTarget(e,state)&&!snipeInterrupted(e))return true;
 if(state.shots.some(q=>q.snipe&&!q.done&&q.source===e&&snipeTargetOK(q.tgt,state)))return true;
 return e.snipeThreatUntil>state.fightT&&state.units.some(u=>u.snipeId===e.snipeThreatId&&snipeTargetOK(u,state));
}
/* Defensive focus is an exception to nearest, not a new stat or patrol extension. */
function guardianDefenseTarget(u,nearest,range,state=S){
 if(state.phase!=='fight'||!snipeEnabled(state)||!u||u.hp<=0||u.down)return nearest;
 const gap=e=>dist(e,u)-e.r-radius(u);
 const home={x:u.hx??u.x,y:u.hy??u.y};
 return state.enemies.filter(e=>snipeThreat(e,state)&&gap(e)<=range&&(!BASE[u.type].guard||dist(e,home)<=guardOf(u,state)+e.r)).sort((a,b)=>gap(a)-gap(b))[0]||nearest;
}
function snipeDraw(state=S){
 if(state.phase!=='fight'||!snipeEnabled(state))return;
 ctx.save();ctx.lineWidth=1.7;ctx.strokeStyle='#ff6e79';ctx.fillStyle='#ffb0b0';ctx.font='bold 9px system-ui';ctx.textAlign='center';
 for(const e of state.enemies){if(!e.snipeTargetId||e.hp<=0||snipeInterrupted(e))continue;const u=snipeTarget(e,state);if(!u)continue;
  const r=radius(u)+8,progress=Math.max(0,Math.min(1,1-(e.snipeUntil-state.fightT)/SNIPE_RULES.windup));
  ctx.globalAlpha=.58;ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(u.x,u.y);ctx.stroke();ctx.setLineDash([]);
  ctx.globalAlpha=1;ctx.beginPath();ctx.arc(u.x,u.y,r,0,Math.PI*2);ctx.stroke();ctx.lineWidth=3;ctx.beginPath();ctx.arc(u.x,u.y,r+3,-Math.PI/2,-Math.PI/2+progress*Math.PI*2);ctx.stroke();ctx.lineWidth=1.7;ctx.fillText('SNIPE',u.x,u.y-r-5);
 }
 for(const q of state.shots)if(q.snipe&&!q.done){const a=q.ang||Math.atan2(q.ty-q.y,q.tx-q.x);ctx.beginPath();ctx.moveTo(q.x-Math.cos(a)*18,q.y-Math.sin(a)*18);ctx.lineTo(q.x,q.y);ctx.stroke();}
 ctx.restore();
}
