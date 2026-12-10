/* GAME.2C.2G: authoritative melee windup and transient target orders. */
const WarlordPrecision=(()=>{
 const CONTACT=.072,HOLD=.045,RECOVERY=.28,orders=new WeakMap(),swings=new WeakMap();
 const enabled=(s=typeof S==='undefined'?null:S)=>!!s&&s.hero?.classId==='warlord'&&(typeof WR31_COMBO!=='undefined'&&WR31_COMBO.active(s.hero)||WarlordControls.manual()||WarlordControls.mouse()||s.momentumLab||(!s.sandbox&&s.damageVersion==='H3'&&s.hero?.mouseCombat));
 const gap=(h,e,d)=>Math.hypot(e.x-h.x,e.y-h.y)-e.r-d.radius;
 function live(e){return !!e&&e.hp>0&&S.enemies.includes(e);}
 function target(h){const o=orders.get(h);if(o?.state===S&&live(o.enemy))return o.enemy;if(o){orders.delete(h);h.moveTarget=null;}return null;}
 function clear(h,cancel=true){if(!h)return;if(orders.has(h))h.moveTarget=null;orders.delete(h);if(cancel)cancelSwing(h);}
 function cancelSwing(h){if(!h)return;if(swings.get(h)&&!swings.get(h).contact)HeavyBlade.resetChain(h);swings.delete(h);}
 function order(p){if(!heroActive()||!enabled()||!heroCanControl())return false;const h=S.hero,e=WarlordAttackFeel.pick(p,S.enemies);if(e&&target(h)===e)return true;clear(h);heroStopMove(h);if(!e){return WarlordControls.mouse()?heroMoveOrder(p):false;}orders.set(h,{state:S,enemy:e});return true;}
 function chase(h,e,d,dt){if(gap(h,e,d)<=d.range){h.moveTarget=null;frostClearMotion(h);return false;}const dx=e.x-h.x,dy=e.y-h.y,len=Math.hypot(dx,dy),step=Math.max(0,len-e.r-d.radius-d.range*.7);h.moveTarget=heroClampLanding({x:h.x+dx/len*step,y:h.y+dy/len*step});heroMoveStep(h,dt,d.moveSpeed*biomeWalkFactor(h));return true;}
 // Manual attacks are initiated by a click, but aim follows the last movement direction.
 function facingTarget(h,d,dir){let best=Infinity,enemy=null;for(const t of S.enemies){const x=t.x-h.x,y=t.y-h.y,len=Math.hypot(x,y);if(t.hp<=0||gap(h,t,d)>d.range||len>1e-6&&(x*dir.x+y*dir.y)/len<.5)continue;if(len<best){best=len;enemy=t;}}return enemy;}
 function strike(){if(!heroActive()||!heroCanControl()||!WarlordControls.manual()||S.aim!==null)return false;const h=S.hero,d=talentHeroStats(h);if(h.cd>0||h.martial.charge||h.martial.storm||frostFrozen(h)||pending(h))return false;const input=martialDirection(h.martial.direction?.x,h.martial.direction?.y,h.facing),combo=typeof WR31_COMBO!=='undefined'&&WR31_COMBO.active(h),plan=combo?WR31_COMBO.approach(h,S.enemies,d,input,HeavyBlade.timing(h).stage):null,dir=plan?.dir||(combo?WR31_COMBO.assistedDirection(h,S.enemies,d,input):input),e=plan?.enemy||facingTarget(h,d,dir);clear(h);heroStopMove(h);begin(h,e||{x:h.x+dir.x*d.range,y:h.y+dir.y*d.range,r:0,hp:0},d,dir,plan);h.martial.direction={...input};if(Math.abs(input.x)>.001)h.facing=input.x<0?-1:1;return true;}
 function begin(h,e,d,manualDir=null,plan=null){const base=HeavyBlade.timing(h),timing=typeof WR31_COMBO_LIVE!=='undefined'&&WR31_COMBO_LIVE.active(h)?WR31_COMBO_LIVE.timing(base.stage,d.attackInterval):base;h.cd=timing.cooldown??d.attackInterval;h.lunge=.20;const dir=manualDir||martialDirection(e.x-h.x,e.y-h.y,h.facing);if(Math.abs(dir.x)>.001)h.facing=dir.x<0?-1:1;h.martial.direction={...dir};swings.set(h,{state:S,enemy:e,manual:!!manualDir,dir:{...dir},age:0,contact:false,hit:false,timing,approach:plan&&timing.stage===1?{...plan,duration:Math.max(.001,Math.min(timing.contact,WR31_COMBO.rules.lunge.maxDuration)),progress:0,moved:0}:null});if(typeof WINTER_REGENT_R31!=='undefined')WINTER_REGENT_R31.note(h,'basic',h.martial.direction);}
 // Integrate the movement into windup time. No teleport, no extra attack or invulnerability.
 function approachStep(h,d,a){
  const p=a.approach;if(!p||a.contact)return;
  if(!live(p.enemy)||frostFrozen(h)||!heroCanControl()){a.approach=null;return;}
  const q=Math.min(1,Math.max(0,a.age/p.duration)),ease=q*q*(3-2*q),wanted=Math.max(0,p.distance*(ease-p.progress));
  p.progress=ease;
  const room=Math.max(0,gap(h,p.enemy,d)-d.range+WR31_COMBO.rules.lunge.edgeMargin);
  const amount=Math.min(wanted,room,p.distance-p.moved)*Math.max(0,Math.min(1,typeof biomeWalkFactor==='function'?biomeWalkFactor(h):1));
  if(amount>1e-6){const x=h.x,y=h.y,f=h.facing;martialMove(h,p.move.x*amount,p.move.y*amount);h.facing=f;p.moved+=Math.hypot(h.x-x,h.y-y);}
  if(q>=1||room<=1e-6)a.approach=null;
 }
 function step(h,d,dt){const a=swings.get(h);if(!a||a.state!==S)return false;a.age+=Math.max(0,dt)*(a.timing.flow&&typeof catAttackRate==='function'?catAttackRate(h):1);approachStep(h,d,a);if(!a.contact&&a.age+1e-9>=a.timing.contact){a.contact=true;const e=a.manual?facingTarget(h,d,a.dir):a.enemy;if(!frostFrozen(h)&&typeof WR31_COMBO!=='undefined'&&WR31_COMBO.active(h)){a.hit=heroBasicImpact(h,e,d,a.timing.stage,a.dir);}else if(live(e)&&gap(h,e,d)<=d.range&&!frostFrozen(h)){a.hit=true;heroBasicImpact(h,e,d,a.timing.stage);}else{h.lunge=0;HeavyBlade.resetChain(h);}}
 if(a.age>=(a.timing.duration??(RECOVERY+(a.timing.contact-CONTACT)+(a.hit?a.timing.hold:0))))swings.delete(h);
 return !a.contact;}
 function poseAge(h){const a=swings.get(h);if(!a||a.state!==S)return null;const t=a.timing.contact,hold=a.hit&&!feelReduced()&&prefs.effects==='full'?a.timing.hold:0;return a.age<t?a.age*CONTACT/t:CONTACT+Math.max(0,a.age-t-hold);}
 function visual(h){const a=swings.get(h);return a?.state===S?a:null;}
 function stage(h){return swings.get(h)?.timing?.stage||1;}
 function pending(h){const a=swings.get(h);return !!a&&a.state===S&&!a.contact;}
 function draw(){if(!heroActive()||!enabled())return;const e=target(S.hero);if(!e)return;ctx.save();ctx.strokeStyle='#ff554f';ctx.fillStyle='#ffb6a0';ctx.lineWidth=2;const y=e.y+e.r*.72,r=e.r+9;ctx.beginPath();ctx.ellipse(e.x,y,r,Math.max(6,e.r*.48),0,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(e.x-5,e.y-e.r-14);ctx.lineTo(e.x+5,e.y-e.r-14);ctx.lineTo(e.x,e.y-e.r-6);ctx.closePath();ctx.fill();ctx.restore();}
 return Object.freeze({enabled,gap,target,clear,cancelSwing,order,chase,strike,begin,step,poseAge,visual,stage,pending,draw,CONTACT,HOLD});
})();
