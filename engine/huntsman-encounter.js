/* BOSS.2A — The Grand Huntsman. Experimental free Sandbox encounter. */
const HUNTSMAN_CONFIG=Object.freeze({
 title:'The Beast of the Blackwood',limit:55,limits:Object.freeze({easy:55,normal:55,veteran:45,hard:35,nightmare:35}),
 transform:.30,arrival:1.5,phaseChange:1,range:145,retreatRange:65,retreatBudget:55,move:1.8,meleeMove:2.1,
 shot:Object.freeze({name:'Hunter Shot',windup:1.3,radius:24,damage:.75}),
 mark:Object.freeze({name:"Hunter's Mark",windup:2,radius:38,damage:1.55}),
 trap:Object.freeze({name:'Iron Trap',windup:1.25,radius:36,damage:.55,delay:1.0,lifetime:5}),
 veil:Object.freeze({duration:3,period:12,reduction:.65}),
 blades:Object.freeze({name:'Wild Hunt',windup:1.6,radius:31,damage:1.8}),
 attackRecovery:1.25,markPeriod:8,trapPeriod:10,meleeRecovery:3.8,rageWindup:2.5,rageSpeed:260,siegeWindup:1.6
});
function huntsmanOwns(e,s){return bossLabSession(s)&&!s.momentumLab&&!s.resonanceLab&&e?.bossId==='huntsman';}
function huntsmanNew(s){
 const c=HUNTSMAN_CONFIG;return {elapsed:0,limit:bossLabLimit(c,s),mode:'arrival',left:c.arrival,phase:1,cast:null,warning:0,target:null,facing:-1,shotAt:2,markAt:5,trapAt:8,veilAt:12,veilUntil:0,shieldUntil:0,retreatLeft:c.retreatBudget,traps:[]};
}
function huntsmanReveal(e,s){if(!huntsmanOwns(e,s)||!e.bossLab||e.bossLab.veilUntil<=e.bossLab.elapsed)return false;e.bossLab.veilUntil=0;bossLabAnnounce(e,'REVEALED');return true;}
function huntsmanDamageFactor(e,o,s){
 if(!huntsmanOwns(e,s)||!e.bossLab||e.bossLab.veilUntil<=e.bossLab.elapsed)return 1;
 if(o?.directAbility||(o?.source&&o.source===s.hero)||['W','L','K'].includes(o?.source?.type)||spellEnemyRooted(e)){huntsmanReveal(e,s);return 1;}
 return ['A','M','N','B'].includes(o?.source?.type)?1-HUNTSMAN_CONFIG.veil.reduction:1;
}
function huntsmanHit(e,u,factor,projectile){
 const dealt=heroDamageTarget(u,ashEnemyAttack(e)*factor*(projectile?biomeProjectileFactor(u):1));
 if(dealt>0){u.flash=.15;feelNumber(u.x,u.y-radius(u)-10,dealt,'ally');feelImpact(u.x,u.y,'steel',u,0,true);}return dealt;
}
function huntsmanCast(e,d,u){
 const b=e.bossLab;b.mode='cast';b.cast={name:d.name,x:u.x,y:u.y,left:d.windup,total:d.windup,radius:d.radius,factor:d.damage,target:u,damage:0,single:d===HUNTSMAN_CONFIG.shot||d===HUNTSMAN_CONFIG.blades};
 bossLabAnnounce(e,'PREPARING '+d.name.toUpperCase());
}
function huntsmanTrapStep(e){
 const b=e.bossLab,c=HUNTSMAN_CONFIG;
 for(const t of b.traps){if(t.done||b.elapsed<t.armAt||b.elapsed>t.until)continue;const targets=bossLabTargets(S).filter(u=>bossLabCastContains(t,u)&&!(heroIsTarget(u)&&martialInvulnerable()));
 if(!targets.length)continue;t.done=true;for(const u of targets){huntsmanHit(e,u,c.trap.damage,false);if(!heroIsTarget(u)&&u.hp>0)u.cd=Math.max(u.cd||0,1.2);}S.fx.push({k:'ring',x:t.x,y:t.y,r:t.radius,c:'gold',t:.45,T:.45});sfx('clank');}
 b.traps=b.traps.filter(t=>!t.done&&b.elapsed<=t.until);
}
function huntsmanAdvance(e,dt){
 if(!huntsmanOwns(e,S)||e.hp<=0)return false;
 const c=HUNTSMAN_CONFIG,b=e.bossLab||(e.bossLab=huntsmanNew(S));b.elapsed+=dt;e.moving=false;
 if(!Array.isArray(b.traps))b.traps=[];
 const targets=bossLabTargets(S),target=bossLabChooseTarget(e,S,targets);
 if(!b.mode.startsWith('rage')){
  const remain=b.limit-b.elapsed;
  for(const mark of [15,5])if(remain<=mark&&(b.warning===0||mark<b.warning)){b.warning=mark;bossLabAnnounce(e,'ENRAGE IN '+mark+'s');break;}
  if(remain<=0){b.mode='rageWindup';b.left=c.rageWindup;b.cast=null;b.veilUntil=0;b.traps=[];bossLabAnnounce(e,'FINAL CHARGE');}
  else if(b.phase===1&&e.hp<=e.maxHp*c.transform){b.phase=2;b.mode='transform';b.left=c.phaseChange;b.cast=null;b.veilUntil=0;b.shotAt=b.elapsed+c.phaseChange;b.traps=[];bossLabAnnounce(e,'WILD HUNT');S.fx.push({k:'ring',x:e.x,y:e.y,r:65,c:'gold',t:.8,T:.8});}
 }
 if(b.mode==='rageWindup'){b.left-=dt;if(b.left<=0)b.mode='rageCharge';return true;}
 if(b.mode==='rageCharge'){const goal=WALL_X+e.r+2;e.x=Math.max(goal,e.x-c.rageSpeed*dt);e.moving=true;if(e.x<=goal+.01)bossLabDestroy(e);return true;}
 if(b.mode==='arrival'||b.mode==='transform'){b.left-=dt;if(b.left<=0)b.mode='hunt';return true;}
 huntsmanTrapStep(e);
 const controlled=spellEnemyRooted(e)||ascensionControlled(e);
 if(controlled)huntsmanReveal(e,S);
 if(b.cast){
  const a=b.cast;if(controlled){b.cast=null;b.mode='hunt';b.shotAt=b.elapsed+c.attackRecovery;bossLabAnnounce(e,'INTERRUPTED');return true;}
  a.left-=dt;if(a.left>0)return true;
  b.cast=null;b.mode='hunt';b.shotAt=b.elapsed+(b.phase===2?c.meleeRecovery:c.attackRecovery);e.lunge=.18;
  if(a.name===c.trap.name){b.traps.push({x:a.x,y:a.y,radius:a.radius,armAt:b.elapsed+c.trap.delay,until:b.elapsed+c.trap.delay+c.trap.lifetime});sfx('clank');}
  else{const victims=a.single?[a.target]:targets;for(const u of victims){if(!targets.includes(u)||!bossLabCastContains(a,u))continue;if(heroIsTarget(u)&&bossLabParryHit(e,a,u,S))continue;huntsmanHit(e,u,a.factor,b.phase===1);}S.fx.push({k:'ring',x:a.x,y:a.y,r:a.radius,c:'gold',t:.4,T:.4});sfx('clash');}
  return true;
 }
 if(targets.length){
  if(b.mode==='siege'||b.mode==='siegeWindup')b.mode='hunt';
  if(!target||controlled)return true;
  const d=Math.hypot(target.x-e.x,target.y-e.y),contact=e.r+radius(target)+3;
  if(b.phase===1){
   if(b.elapsed>=b.veilAt){b.veilAt=b.elapsed+c.veil.period;b.veilUntil=b.elapsed+c.veil.duration;b.retreatLeft=c.retreatBudget;bossLabAnnounce(e,"PREDATOR'S VEIL");}
   if(d<=c.retreatRange&&b.retreatLeft>0&&b.veilUntil>b.elapsed){const old={x:e.x,y:e.y},awayX=e.x+(e.x-target.x||1),awayY=e.y+(e.y-target.y);bossLabMove(e,awayX,awayY,e.sp*c.move,dt);e.x=Math.min(worldW()-e.r,e.x);b.retreatLeft-=Math.hypot(e.x-old.x,e.y-old.y);if(Math.hypot(e.x-old.x,e.y-old.y)<.001)b.retreatLeft=0;return true;}
   if(d>c.range){bossLabMove(e,target.x,target.y,e.sp*c.move*spellEnemySpeedFactor(e),dt);return true;}
   if(b.elapsed>=b.markAt){b.markAt=b.elapsed+c.markPeriod;huntsmanCast(e,c.mark,target);return true;}
   if(b.elapsed>=b.trapAt){b.trapAt=b.elapsed+c.trapPeriod;huntsmanCast(e,c.trap,target);return true;}
   if(b.elapsed>=b.shotAt)huntsmanCast(e,c.shot,target);
  }else if(d>contact){bossLabMove(e,target.x,target.y,e.sp*c.meleeMove*spellEnemySpeedFactor(e),dt);}
  else if(b.elapsed>=b.shotAt)huntsmanCast(e,c.blades,target);
  return true;
 }
 if(controlled)return true;
 const goal=WALL_X+e.r+2;
 if(e.x>goal+.5){b.mode='siege';bossLabMove(e,goal,e.y,e.sp*c.move,dt);return true;}
 if(b.mode!=='siegeWindup'){b.mode='siegeWindup';b.left=c.siegeWindup;bossLabAnnounce(e,'NEXUS EXECUTION');return true;}
 b.left-=dt;if(b.left<=0)bossLabDestroy(e);return true;
}
function huntsmanDraw(e){
 const b=e.bossLab;if(!b)return;
 if(b.veilUntil>b.elapsed){ctx.save();ctx.fillStyle='#8ebc9f20';ctx.strokeStyle='#9fd8a6';ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(e.x,e.y,e.r+7,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
 for(const t of b.traps||[]){ctx.save();ctx.fillStyle=b.elapsed<t.armAt?'#f1b86520':'#b9413929';ctx.strokeStyle=b.elapsed<t.armAt?'#f1b865':'#e18160';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(t.x,t.y,t.radius,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(t.x-7,t.y-7);ctx.lineTo(t.x+7,t.y+7);ctx.moveTo(t.x+7,t.y-7);ctx.lineTo(t.x-7,t.y+7);ctx.stroke();ctx.restore();}
}
