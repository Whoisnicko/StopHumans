/* BOSS.1 R6 — experimental Crusader encounter. Free Sandbox only.
   The campaign and all other enemies use the original engine. */
const BOSS_LAB_CONFIG=Object.freeze({crusader:Object.freeze({
 id:'crusader', title:'The Last Bastion of Mankind', limit:45, limits:Object.freeze({easy:45,normal:45,veteran:35,hard:25,nightmare:25}), transform:.30,
 arrival:1.8, transformation:1.0, shieldDuration:2.2, shieldReduction:.55,
 attackInterval:.95, phase2Interval:.68, moveFactor:1.35, phase2Move:1.65, attackPower:1.20,
 sweep:Object.freeze({name:'Consecrated Sweep',windup:1.5,radius:68,damage:.8}),
 breaker:Object.freeze({name:'Shield Bash',windup:3,radius:42,damage:0,push:100,pushTime:.35,reach:75,phase1Period:15,phase2Period:10}),
 lastSweep:Object.freeze({name:'Last Stand Sweep',windup:1.1,radius:80,damage:1.1}),
 heavy:Object.freeze({name:'Crushing Blow',windup:2,radius:30,damage:2.8,recovery:3.6,phase2Recovery:3.4}),
 interruptFraction:.08, interruptCooldown:3.5, abilityCooldown:3.8,
 siegeWindup:1.6, rageWindup:2.5, rageSpeed:260, parryWindow:.30
})});
function bossLabSession(s){return !!(s?.sandbox&&!(typeof academyActive==='function'&&academyActive()));}
function bossLabSoloSession(s){return bossLabSession(s)&&['crusader','classic','huntsman','inquisitor'].includes(s.sandboxEncounter?.bossId);}
function bossLabCrusaderEnabled(s){return !!s&&!(typeof academyActive==='function'&&academyActive())&&!s.momentumLab&&!s.resonanceLab;}
function bossLabOwns(e,s){return bossLabCrusaderEnabled(s)&&e?.bossId==='crusader';}
function bossLabCombatEnabled(s){return bossLabSession(s)||bossLabCrusaderEnabled(s)&&!!s?.enemies?.some(e=>['crusader','huntsman'].includes(e.bossId)&&e.hp>0);}
function bossLabLimit(c,s){const key=s?.sandbox?(typeof sbStressGet==='function'?sbStressGet(s).difficulty:s?.sbStress?.difficulty):(typeof campaignDifficulty==='function'?campaignDifficulty(s):s?.campaign?.difficulty);return c.limits[key]||c.limit;}
function bossLabNew(c,s){return {elapsed:0,limit:bossLabLimit(c,s),mode:'arrival',left:c.arrival,phase:1,abilityAt:c.arrival+.5,bashAt:c.breaker.phase1Period,heavyAt:0,cycle:0,warning:0,facing:-1,cast:null,shieldUntil:0,target:null};}
function bossLabTargets(s){const a=(s.units||[]).filter(u=>u.hp>0&&!u.down&&!u.gone);if(typeof heroActive==='function'&&heroActive()&&s.hero?.hp>0&&!s.hero.down)a.push(s.hero);return a;}
function bossLabNearest(e,targets){let best=null,dist2=Infinity;for(const u of targets){const d=(u.x-e.x)**2+(u.y-e.y)**2;if(d<dist2){best=u;dist2=d;}}return best;}
function bossLabChooseTarget(e,s,targets){
 const b=e.bossLab,visible=targets.filter(u=>!infusionHidden(u)),troops=visible.filter(u=>u!==s.hero);
 const forced=typeof warlordForcedTarget==='function'?warlordForcedTarget(e):null;
 if(forced===s.hero&&forced&&visible.includes(forced))return forced;
 if(troops.includes(b.target))return b.target;
 b.target=bossLabNearest(e,troops);
 if(b.target)return b.target;
 if(targets.some(u=>u!==s.hero))return null;
 return visible.includes(s.hero)?s.hero:null;
}
function bossLabBackline(e,s,excluded){
 const candidates=bossLabTargets(s).filter(u=>u!==s.hero&&u!==excluded&&!infusionHidden(u)&&['A','M','N','B'].includes(u.type));
 return bossLabNearest(e,candidates);
}
const bossLabPushes=new WeakMap(),bossLabParries=new WeakMap(),huntsmanParryLocks=new WeakMap();
function bossLabCastContains(c,u){if(!c||!u)return false;if(c.line){const l=c.line,dx=l.x2-l.x1,dy=l.y2-l.y1,len2=dx*dx+dy*dy;if(!len2)return false;const q=((u.x-l.x1)*dx+(u.y-l.y1)*dy)/len2;return q>=0&&q<=1&&Math.hypot(u.x-l.x1-q*dx,u.y-l.y1-q*dy)<=c.radius+radius(u);}return (c.zones||[c]).some(z=>Math.hypot(u.x-z.x,u.y-z.y)<=z.radius+radius(u));}
function huntsmanParryWait(h,s){const p=huntsmanParryLocks.get(h);return p?.state===s?Math.max(0,p.until-(s.fightT||0)):0;}
function bossLabQuickParry(e){return e?.bossId==='huntsman'||e?.bossId==='inquisitor';}
function bossLabParryWindow(e){return e?.bossId==='inquisitor'?INQUISITOR_CONFIG.parryWindow:e?.bossId==='huntsman'?HUNTSMAN_CONFIG.parryWindow:BOSS_LAB_CONFIG.crusader.parryWindow;}
function bossLabParryCandidate(s,h,input){
 if(!bossLabCombatEnabled(s)||!h||input?.len||h.moveTarget||!heroActive(s))return null;
 return (s.enemies||[]).find(e=>e.hp>0&&huntsmanOwns(e,s)&&huntsmanParryProjectile(e,h))||(s.enemies||[]).find(e=>(bossLabOwns(e,s)||huntsmanOwns(e,s)||inquisitorOwns(e,s))&&e.hp>0&&e.bossLab?.cast&&e.bossLab.cast.name!=='Iron Trap'&&bossLabCastContains(e.bossLab.cast,h)&&(e.bossLab.cast.duel?huntsmanDuelThreat(e.bossLab.cast,h):!e.bossLab.cast.line||e.bossId==='inquisitor'||huntsmanLineHits(e.bossLab.cast,bossLabTargets(s)).includes(h))&&(!([BOSS_LAB_CONFIG.crusader.breaker.name,BOSS_LAB_CONFIG.crusader.heavy.name].includes(e.bossLab.cast.name)||e.bossLab.cast.single)||e.bossLab.cast.target===h))||null;
}
function bossLabBeginParry(h,s,e){
 const attack=e?.bossId==='huntsman'?(huntsmanParryProjectile(e,h)||e?.bossLab?.cast):e?.bossLab?.cast;if(!attack)return false;
 const window=bossLabParryWindow(e);if(bossLabQuickParry(e)){if(huntsmanParryWait(h,s)>.001)return false;huntsmanParryLocks.set(h,{state:s,until:(s.fightT||0)+(e.bossId==='inquisitor'?INQUISITOR_CONFIG.parryRecovery:HUNTSMAN_CONFIG.parryRecovery)});}
 bossLabParries.set(h,{state:s,boss:e,cast:attack,until:(s.fightT||0)+window});
 floatText(h.x,h.y-38,'PARRY','gold',11);S.fx.push({k:'ring',x:h.x,y:h.y,r:radius(h)+9,c:'steel',t:window,T:window});sfx('clank');return true;
}
function bossLabParryActive(h,s){
 const p=bossLabParries.get(h);return !!(p&&p.state===s&&bossLabCombatEnabled(s)&&s.phase==='fight'&&s.enemies.includes(p.boss)&&p.boss.hp>0&&(p.boss.bossLab?.cast===p.cast||p.boss.bossLab?.bolts?.includes(p.cast))&&(s.fightT||0)<=p.until);
}
function bossLabParryHit(e,c,h,s){
 const p=bossLabParries.get(h);if(!p||p.state!==s||p.boss!==e||p.cast!==c||(s.fightT||0)>p.until)return false;
 bossLabParries.delete(h);if(bossLabQuickParry(e)){const recovery=e.bossId==='inquisitor'?INQUISITOR_CONFIG.perfectRecovery:HUNTSMAN_CONFIG.perfectRecovery;huntsmanParryLocks.set(h,{state:s,until:(s.fightT||0)+recovery});if(Number.isFinite(h.martial?.cooldowns?.charge))h.martial.cooldowns.charge=Math.min(h.martial.cooldowns.charge,recovery);}floatText(h.x,h.y-38,'PERFECT PARRY','gold',13);S.fx.push({k:'ring',x:h.x,y:h.y,r:radius(h)+15,c:'gold',t:.38,T:.38});sfx('clank');return true;
}
function bossLabPush(e,u,c){
 if(u.hp<=0||u.down||sandboxGod())return;
 if(heroIsTarget(u)){heroStopMove(u);WarlordPrecision.clear(u);if(u.martial)u.martial.charge=null;}
 const rr=radius(u),minY=fieldY(rr,rr,WORLD_H-rr);
 const y=Math.max(minY,u.y-c.push),x=u.x;
 bossLabPushes.set(u,{boss:e,x0:u.x,y0:u.y,x,y,t:0,total:c.pushTime});
 u.cd=Math.max(u.cd||0,.85);floatText(u.x,u.y-28,'GUARD BROKEN','gold',11);
}
function bossLabPushStep(u,dt){
 const p=bossLabPushes.get(u);if(!p)return false;
 if(!bossLabCombatEnabled(S)||!S.enemies.includes(p.boss)||u.down||u.hp<=0){bossLabPushes.delete(u);return false;}
 p.t=Math.min(p.total,p.t+dt);const q=1-Math.pow(1-p.t/p.total,3);
 u.x=p.x0+(p.x-p.x0)*q;u.y=p.y0+(p.y-p.y0)*q;u.moving=true;
 if(p.t>=p.total)bossLabPushes.delete(u);return true;
}
function bossLabDamageFactor(e,o,s){if(inquisitorOwns(e,s))return inquisitorDamageFactor(e,s);if(typeof huntsmanOwns==='function'&&huntsmanOwns(e,s))return huntsmanDamageFactor(e,o,s);const b=e?.bossLab;if(!bossLabOwns(e,s)||!b||b.phase!==1||b.shieldUntil<=b.elapsed)return 1;const x=o?.source?.x;if(!Number.isFinite(x))return 1;return (x-e.x)*b.facing>0?1-BOSS_LAB_CONFIG.crusader.shieldReduction:1;}
function bossLabDamageApplied(e,amount,s){if(bossLabOwns(e,s)&&e.bossLab?.cast&&Number.isFinite(amount)&&amount>0)e.bossLab.cast.damage+=amount;}
function bossLabAnnounce(e,name){floatText(e.x,e.y-45,name,'gold',13);bigMsg(name);sfx('horn');}
function bossLabMove(e,x,y,speed,dt){const dx=x-e.x,dy=y-e.y,d=Math.hypot(dx,dy);if(d<.5)return;const step=Math.min(d,Math.max(0,speed)*dt);if(Math.abs(dx)>1)e.bossLab.facing=Math.sign(dx);moveHuman(e,dx/d*step,dy/d*step,dt);}
function bossLabStrike(e,u,factor){const dealt=heroDamageTarget(u,ashEnemyAttack(e)*factor*BOSS_LAB_CONFIG.crusader.attackPower);if(dealt>0){u.flash=.15;feelNumber(u.x,u.y-radius(u)-10,dealt,'ally');feelImpact(u.x,u.y,'steel',u,0,true);}e.lunge=.18;sfx('clash');}
function bossLabInterrupt(e,c){const b=e.bossLab;b.cast=null;b.mode='hunt';b.abilityAt=b.elapsed+c.interruptCooldown;b.shieldUntil=0;bossLabAnnounce(e,'INTERRUPTED');}
function bossLabTryInterrupt(e,source,state){if(inquisitorOwns(e,state))return inquisitorTryInterrupt(e,source,state);if(huntsmanOwns(e,state))return huntsmanTryInterrupt(e,source,state);if(!bossLabOwns(e,state)||e.hp<=0||e.bossLab?.cast?.name!==BOSS_LAB_CONFIG.crusader.breaker.name||!['lightning','provoke'].includes(source))return false;bossLabInterrupt(e,BOSS_LAB_CONFIG.crusader);return true;}
function bossLabStartCast(e,c,def,x,y,target=null){const b=e.bossLab;b.mode='cast';b.shieldUntil=0;b.cast={name:def.name,x,y,left:def.windup,total:def.windup,radius:def.radius,factor:def.damage,damage:0,target};if(def===c.breaker)b.bashAt=b.elapsed+(b.phase===2?c.breaker.phase2Period:c.breaker.phase1Period);bossLabAnnounce(e,'THE CRUSADER IS PREPARING '+def.name.toUpperCase());}
function bossLabDestroy(e){if(e.hp<=0)return;if(sandboxGod()){sandboxResetBattle('Boss reached Nexus — God mode prevented defeat. Retry with DAMAGE ON.');return;}S.wallHp=0;S.shake=Math.max(S.shake,8);S.fx.push({k:'altar',t:.5,T:.5});sfx('altar');}
function bossLabAdvance(e,dt){
 if(inquisitorCrystalStep(e,S))return true;
 if(inquisitorOwns(e,S))return inquisitorAdvance(e,dt);
 if(typeof huntsmanOwns==='function'&&huntsmanOwns(e,S))return huntsmanAdvance(e,dt);
 if(!bossLabOwns(e,S)||e.hp<=0)return false;
 const c=BOSS_LAB_CONFIG.crusader,b=e.bossLab||(e.bossLab=bossLabNew(c,S));
 b.elapsed+=dt;e.moving=false;
 const targets=bossLabTargets(S);
 const target=bossLabChooseTarget(e,S,targets);
 if(b.mode!=='rageWindup'&&b.mode!=='rageCharge'){
  const remain=b.limit-b.elapsed;
  for(const mark of [15,5])if(remain<=mark&&(b.warning===0||mark<b.warning)){b.warning=mark;bossLabAnnounce(e,'ENRAGE IN '+mark+'s');break;}
  if(remain<=0){b.mode='rageWindup';b.left=c.rageWindup;b.cast=null;b.shieldUntil=0;e.kbv=0;delete e.heroKbx;delete e.heroKby;bossLabAnnounce(e,'FINAL CHARGE');}
  else if(b.phase===1&&e.hp<=e.maxHp*c.transform&&b.cast?.name!==c.breaker.name){b.phase=2;b.mode='transform';b.left=c.transformation;b.cast=null;b.shieldUntil=0;b.abilityAt=b.elapsed+2;b.bashAt=Math.min(b.bashAt,b.elapsed+c.breaker.phase2Period);e.armor=0;bossLabAnnounce(e,'LAST STAND');S.fx.push({k:'ring',x:e.x,y:e.y,r:72,c:'gold',t:.8,T:.8});}
 }
 if(b.mode==='rageWindup'){b.left-=dt;if(b.left<=0)b.mode='rageCharge';return true;}
 if(b.mode==='rageCharge'){e.kbv=0;delete e.heroKbx;delete e.heroKby;const goal=WALL_X+e.r+2;e.x=Math.max(goal,e.x-c.rageSpeed*dt);e.moving=true;b.facing=-1;if(e.x<=goal+.01)bossLabDestroy(e);return true;}
 if(b.mode==='arrival'||b.mode==='transform'){b.left-=dt;if(b.left<=0)b.mode='hunt';return true;}
 const controlled=spellEnemyRooted(e)||ascensionControlled(e);
 if(b.cast){const cast=b.cast;if(cast.name!==c.breaker.name&&cast.name!==c.heavy.name&&(controlled||cast.damage>=e.maxHp*c.interruptFraction)){bossLabInterrupt(e,c);return true;}cast.left-=dt;if(cast.left>0)return true;
  b.cast=null;b.mode='hunt';if(cast.name!==c.heavy.name)b.abilityAt=b.elapsed+c.abilityCooldown;
  if(cast.name===c.breaker.name){const u=cast.target;if(bossLabTargets(S).includes(u)){if(!bossLabCastContains(cast,u)){floatText(u.x,u.y-35,'DODGED','gold',11);}else if(!(heroIsTarget(u)&&bossLabParryHit(e,cast,u,S))){bossLabPush(e,u,c.breaker);e.lunge=.18;sfx('clank');const back=bossLabBackline(e,S,u);if(back){b.target=back;bossLabAnnounce(e,'BREAKTHROUGH · BACKLINE TARGET');}}}}
  else if(cast.name===c.heavy.name){const u=cast.target;b.heavyAt=b.elapsed+(b.phase===2?c.heavy.phase2Recovery:c.heavy.recovery);e.cd=b.phase===2?c.phase2Interval:c.attackInterval;e.lunge=.18;if(bossLabTargets(S).includes(u)&&heroIsTarget(u)){if(!bossLabCastContains(cast,u)){floatText(u.x,u.y-35,'DODGED','gold',11);sfx('clash');}else if(!bossLabParryHit(e,cast,u,S)){bossLabStrike(e,u,cast.factor*(b.phase===2?1.15:1));}}}
  else for(const u of bossLabTargets(S))if(bossLabCastContains(cast,u)&&!(heroIsTarget(u)&&bossLabParryHit(e,cast,u,S)))bossLabStrike(e,u,cast.factor);
  S.fx.push({k:'ring',x:cast.x,y:cast.y,r:cast.radius,c:'gold',t:.45,T:.45});return true;
 }
 if(targets.length){
  if(b.mode==='siege'||b.mode==='siegeWindup'){b.mode='hunt';b.left=0;}
  if(!target||controlled)return true;
  const d=Math.hypot(target.x-e.x,target.y-e.y),contact=e.r+radius(target)+3;
  if(Math.abs(target.x-e.x)>1)b.facing=Math.sign(target.x-e.x);
  if(b.elapsed>=b.bashAt&&d<=c.breaker.reach){bossLabStartCast(e,c,c.breaker,target.x,target.y,target);return true;}
  // Warlord melee exchanges use a repeatable heavy windup; Bash keeps priority.
  if(heroIsTarget(target)&&d<=contact){if(b.elapsed>=(b.heavyAt||0))bossLabStartCast(e,c,c.heavy,target.x,target.y,target);return true;}
  if(b.elapsed>=b.abilityAt&&d<=100&&b.bashAt-b.elapsed>2){
   b.cycle++;if(b.phase===1&&b.cycle%3===2){b.shieldUntil=b.elapsed+c.shieldDuration;b.abilityAt=b.elapsed+c.shieldDuration+.4;bossLabAnnounce(e,'SHIELD WALL');}
   else {const def=b.phase===2?c.lastSweep:c.sweep;if(def===c.sweep&&d>c.sweep.radius+radius(target)){b.cycle--; }else{bossLabStartCast(e,c,def,def===c.breaker?target.x:e.x,def===c.breaker?target.y:e.y,target);return true;}}
  }
  if(d<=contact){e.cd=(e.cd||0)-dt;if(e.cd<=0){e.cd=b.phase===2?c.phase2Interval:c.attackInterval;bossLabStrike(e,target,b.phase===2?1.15:1);}}
  else bossLabMove(e,target.x,target.y,e.sp*(b.phase===2?c.phase2Move:c.moveFactor)*spellEnemySpeedFactor(e),dt);
  return true;
 }
 if(controlled)return true;
 const goal=WALL_X+e.r+2;
 if(e.x>goal+.5){b.mode='siege';bossLabMove(e,goal,e.y,e.sp*(b.phase===2?c.phase2Move:c.moveFactor),dt);return true;}
 if(b.mode!=='siegeWindup'){b.mode='siegeWindup';b.left=c.siegeWindup;bossLabAnnounce(e,'NEXUS EXECUTION');return true;}
 b.left-=dt;if(b.left<=0)bossLabDestroy(e);return true;
}
function bossLabDraw(W){
 if(!bossLabCombatEnabled(S)||S.phase!=='fight')return;
 for(const e of S.enemies){const b=e.bossLab;if(!b||e.hp<=0)continue;if(inquisitorOwns(e,S)){inquisitorDraw(e,S);continue;}if(typeof huntsmanOwns==='function'&&huntsmanOwns(e,S))huntsmanDraw(e);ctx.save();
  if(b.cast&&!b.cast.line){const c=b.cast;const q=Math.max(0,Math.min(1,1-c.left/c.total));ctx.fillStyle='rgba(210,64,48,.24)';ctx.strokeStyle='#ffd09a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(c.x,c.y,c.radius,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle=c.name!=='Iron Trap'&&c.left<=bossLabParryWindow(e)?'#fff2bd':'#ff7255';ctx.lineWidth=4;ctx.beginPath();ctx.arc(c.x,c.y,c.radius-3,-Math.PI/2,-Math.PI/2+Math.PI*2*q);ctx.stroke();}
  if(b.shieldUntil>b.elapsed){ctx.strokeStyle='#d4c8a2';ctx.lineWidth=4;ctx.beginPath();const a=b.facing>0?0:Math.PI;ctx.arc(e.x,e.y,e.r+10,a-.95,a+.95);ctx.stroke();}
  if(b.phase===2||b.mode.startsWith('rage')){ctx.strokeStyle=b.mode.startsWith('rage')?'#ff482e':'#edb66e';ctx.lineWidth=2;ctx.globalAlpha=.75;ctx.beginPath();ctx.ellipse(e.x,e.y+e.r*.5,e.r+9,e.r*.55,0,0,Math.PI*2);ctx.stroke();}
  if(b.mode.startsWith('rage')||b.mode==='siegeWindup'){ctx.globalAlpha=.7;ctx.strokeStyle='#ff6140';ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(WALL_X,e.y);ctx.stroke();}
  ctx.restore();}
}
/* Draw at the end of the actual battlefield canvas, independent of layout, scroll and Sandbox panel. */
function bossLabHudEnemy(state){return bossLabCombatEnabled(state)&&state.phase==='fight'?(state.enemies||[]).find(e=>e.hp>0&&(bossLabOwns(e,state)||huntsmanOwns(e,state)||bossLabSession(state)&&(e.boss||e.bossId))):null;}
function bossLabHudData(e){
 const b=e.bossLab,ratio=Math.max(0,Math.min(1,e.hp/Math.max(1,e.maxHp)));
 const phase=b?b.duelActive&&!b.cast&&!b.mode.startsWith('rage')&&b.mode!=='transform'?(b.hop?'DUEL · EVASIVE STEP':'DUEL · TRIPLE SHOT'):b.cast?(b.cast.army?'ARMY: ':'PREPARING: ')+b.cast.name+' · '+Math.max(0,b.cast.left).toFixed(1)+'s':b.mode==='arrival'?'BOSS ARRIVAL':b.mode==='transform'?(e.bossId==='inquisitor'?'ICE REVENANT':e.bossId==='huntsman'?'WILD HUNT':'LAST STAND'):b.mode==='siegeWindup'?'NEXUS EXECUTION':b.mode==='siege'?'SIEGE MODE':b.mode.startsWith('rage')?'FINAL CHARGE':b.phase===2?(e.bossId==='inquisitor'?'PHASE II · ICE REVENANT':e.bossId==='huntsman'?'PHASE II · WILD HUNT':'PHASE II · LAST STAND'):b.veilUntil>b.elapsed?'PREDATOR’S VEIL':b.shieldUntil>b.elapsed?'SHIELD WALL':'PHASE I':'BOSS ENCOUNTER';
 const remaining=b?Math.max(0,Math.ceil(b.limit-b.elapsed)):null;
 const timer=remaining===null?'':b.mode.startsWith('rage')?'ENRAGED':'ENRAGE '+Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
 return {ratio,phase,timer,remaining,bash:b?.cast?.name===BOSS_LAB_CONFIG.crusader.breaker.name,heavy:b?.cast?.name===BOSS_LAB_CONFIG.crusader.heavy.name,cast:b?.cast&&!b.cast.duel?Math.max(0,Math.min(1,1-b.cast.left/b.cast.total)):null};
}
function bossLabHudMetrics(W){const w=Math.min(W*.56,430);return {w,x:(W-w)/2,y:4,height:31,castHeight:42};}
function bossLabDrawHud(W){
 const e=bossLabHudEnemy(S);if(!e)return;
 const d=bossLabHudData(e),{w,x,y,height,castHeight}=bossLabHudMetrics(W);
 ctx.save();ctx.globalAlpha=1;ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#15111bd9';ctx.fillRect(x-4,y,w+8,d.cast===null?height:castHeight);
 ctx.strokeStyle='#957547';ctx.lineWidth=.7;ctx.strokeRect(x-4,y,w+8,d.cast===null?height:castHeight);
 ctx.fillStyle='#f5d8a3';ctx.font='bold 10px Rubik, sans-serif';ctx.fillText(enemyDisplayName(e).toUpperCase(),W/2,y+5.5,w-8);
 const by=y+12;ctx.fillStyle='#35232d';ctx.fillRect(x,by,w,8);
 ctx.fillStyle='#b83d3d';ctx.fillRect(x,by,w*d.ratio,8);ctx.strokeStyle='#c9a36c';ctx.lineWidth=.8;ctx.strokeRect(x,by,w,8);
 if(e.bossLab){ctx.fillStyle='#ffe3ab';ctx.fillRect(x+w*.30-.5,by,1,8);}
 ctx.font='bold 6.8px Rubik, sans-serif';ctx.fillStyle='#fff6e7';ctx.fillText(Math.ceil(e.hp)+' / '+Math.ceil(e.maxHp)+' · '+Math.round(d.ratio*100)+'%',W/2,by+4,w-8);
 ctx.font='bold 7.5px Rubik, sans-serif';ctx.textAlign='left';ctx.fillStyle='#f0ca87';ctx.fillText(d.phase+(e.bossId==='inquisitor'&&inquisitorCrystals(e,S).length?' · '+inquisitorCrystals(e,S).length+' CRYSTALS':''),x+1,y+25.5,w*.70);
 ctx.textAlign='right';ctx.fillStyle=d.remaining!==null&&d.remaining<=15?'#ff805d':'#f0ca87';ctx.fillText(d.timer,x+w-1,y+25.5,w*.29);
 if(d.cast!==null){ctx.fillStyle='#40313b';ctx.fillRect(x,y+32,w,3);ctx.fillStyle='#ffbc66';ctx.fillRect(x,y+32,w*d.cast,3);if(d.bash||d.heavy||e.bossId==='huntsman'||e.bossId==='inquisitor'){ctx.textAlign='center';ctx.font='bold 7px Rubik, sans-serif';ctx.fillStyle='#ffe7ad';const h=S.hero,marked=h?.classId==='warlord'&&e.bossLab?.cast?.target===h;ctx.fillText(e.bossId==='inquisitor'?(h?.classId==='warlord'?'DODGE / STATIONARY PARRY':inquisitorCounterHint(e)):e.bossId==='huntsman'?(e.bossLab.cast.name==='Iron Trap'?'EVADE TRAP':h?.classId==='warlord'?(huntsmanParryWait(h,S)>.001?'PARRY RECOVERY '+huntsmanParryWait(h,S).toFixed(1)+'s':'STATIONARY DASH · PARRY READY'):'DODGE / CONTROL'):d.heavy?'DASH OUT / STATIONARY DASH PARRY':h?.classId==='warlord'?(marked?'PROVOKE · DASH OUT / STATIONARY DASH PARRY':'INTERRUPT: PROVOKE'):'INTERRUPT: LIGHTNING',W/2,y+38.5,w);}}
 ctx.restore();
}

let bossLabUI=null;
function bossLabBuildUI(){
 const panel=document.getElementById('sandboxPanel');if(!panel)return;
 const style=document.createElement('style');style.textContent='#bossLabControls[hidden]{display:none!important}#bossLabControls{padding:8px;border:1px solid #b99258;border-radius:6px;margin:6px 0;color:#f0d8ad}#bossLabControls button{margin:3px;font-size:11px;padding:5px 8px}#bossLabControls p{font-size:11px;margin:3px 0}';document.head.append(style);
 const controls=document.createElement('div');controls.id='bossLabControls';controls.hidden=true;controls.innerHTML='<strong>BOSS.2B R3 · ARCANE DUEL LAB</strong><p>Experimental · real game assets · no campaign rewards</p><button class="btn" data-bl="load">Load Crusader</button><button class="btn" data-bl="hunt">Load Grand Huntsman</button><button class="btn" data-bl="frost">Load Frost Inquisitor</button><button class="btn" data-bl="frostMana">Frost · Real Mana / CD</button><button class="btn" data-bl="phase">Test Phase II</button><button class="btn" data-bl="bash">Test Shield Bash</button><button class="btn" data-bl="rage">Test Enrage (5s)</button><p id="bossLabInfo">Choose a hero and load the Crusader.</p>';
 const summary=panel.querySelector('summary');if(summary)summary.after(controls);else panel.prepend(controls);
 controls.addEventListener('click',ev=>{const action=ev.target.closest('[data-bl]')?.dataset.bl;if(!action||!sandboxCanEdit()||academyActive())return;if(['load','hunt','frost','frostMana'].includes(action)){const frost=action==='frost'||action==='frostMana';if(sandboxPickBoss(frost?'inquisitor':action==='hunt'?'huntsman':'crusader',false)&&action==='frostMana'&&heroUsesMagic(S)){const data=magicData();data.infinite=false;data.noCooldown=false;magicRenderSandbox();magicRender();}return;}const e=S.enemies.find(x=>x.hp>0&&(bossLabOwns(x,S)||huntsmanOwns(x,S)||inquisitorOwns(x,S)));if(!e?.bossLab)return;if(action==='phase'&&e.bossLab.phase===1)e.hp=Math.min(e.hp,e.maxHp*.29);if(action==='bash'&&e.bossId==='crusader'&&!e.bossLab.mode.startsWith('rage'))e.bossLab.bashAt=e.bossLab.elapsed;if(action==='rage'&&!e.bossLab.mode.startsWith('rage'))e.bossLab.elapsed=Math.max(e.bossLab.elapsed,e.bossLab.limit-5);});
 bossLabUI={controls,info:controls.querySelector('#bossLabInfo')};
}
function bossLabPaint(){
 if(!bossLabUI)bossLabBuildUI();if(!bossLabUI)return;const u=bossLabUI,available=!!(S?.sandbox&&!menuOpen&&!academyActive());u.controls.hidden=!available;
 const e=available&&S.phase==='fight'?S.enemies.find(x=>x.hp>0&&x.bossLab):null;
 for(const b of u.controls.querySelectorAll('[data-bl]'))b.disabled=!['load','hunt','frost','frostMana'].includes(b.dataset.bl)&&(!e||b.dataset.bl==='bash'&&e.bossId!=='crusader');
 if(e){const d=bossLabHudData(e);u.info.textContent=d.phase+' · '+d.timer+(e.bossId==='crusader'?' · next Bash '+Math.max(0,Math.ceil(e.bossLab.bashAt-e.bossLab.elapsed))+'s':e.bossId==='inquisitor'?' · '+inquisitorCrystals(e,S).length+' crystals':' · '+(e.bossLab.traps||[]).length+' traps');}
 else u.info.textContent='Choose a hero and load the Crusader.';
}
if(typeof module!=='undefined'&&module.exports)module.exports={BOSS_LAB_CONFIG,bossLabNew,bossLabSession,bossLabOwns,bossLabNearest,bossLabDamageFactor,bossLabDamageApplied,bossLabTryInterrupt,bossLabHudEnemy,bossLabHudData};
