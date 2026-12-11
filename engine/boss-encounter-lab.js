/* BOSS.1 — experimental Crusader encounter. Free Sandbox solo encounter only.
   The campaign and all other enemies use the original engine. */
const BOSS_LAB_CONFIG=Object.freeze({crusader:Object.freeze({
 id:'crusader', title:'The Last Bastion of Mankind', limit:90, transform:.30,
 arrival:1.8, transformation:1.0, shieldDuration:2.2, shieldReduction:.55,
 attackInterval:1.0, phase2Interval:.72, moveFactor:1, phase2Move:1.25,
 sweep:Object.freeze({name:'Consecrated Sweep',windup:1.5,radius:68,damage:.8}),
 breaker:Object.freeze({name:'Shield Breaker',windup:1.15,radius:35,damage:1.15}),
 lastSweep:Object.freeze({name:'Last Stand Sweep',windup:1.1,radius:80,damage:1.1}),
 interruptFraction:.045, interruptCooldown:3.5, abilityCooldown:5.5,
 siegeWindup:1.6, rageWindup:2.5, rageSpeed:260
})});
function bossLabSession(s){return !!(s?.sandbox&&s.sandboxEncounter?.bossId==='crusader'&&!(typeof academyActive==='function'&&academyActive()));}
function bossLabOwns(e,s){return bossLabSession(s)&&e?.bossId==='crusader';}
function bossLabNew(c){return {elapsed:0,mode:'arrival',left:c.arrival,phase:1,abilityAt:c.arrival+2,cycle:0,warning:0,facing:-1,cast:null,shieldUntil:0};}
function bossLabTargets(s){const a=(s.units||[]).filter(u=>u.hp>0&&!u.down&&!u.gone);if(typeof heroActive==='function'&&heroActive()&&s.hero?.hp>0&&!s.hero.down)a.push(s.hero);return a;}
function bossLabNearest(e,targets){let best=null,dist2=Infinity;for(const u of targets){const d=(u.x-e.x)**2+(u.y-e.y)**2;if(d<dist2){best=u;dist2=d;}}return best;}
function bossLabDamageFactor(e,o,s){const b=e?.bossLab;if(!bossLabOwns(e,s)||!b||b.phase!==1||b.shieldUntil<=b.elapsed)return 1;const x=o?.source?.x;if(!Number.isFinite(x))return 1;return (x-e.x)*b.facing>0?1-BOSS_LAB_CONFIG.crusader.shieldReduction:1;}
function bossLabDamageApplied(e,amount,s){if(bossLabOwns(e,s)&&e.bossLab?.cast&&Number.isFinite(amount)&&amount>0)e.bossLab.cast.damage+=amount;}
function bossLabAnnounce(e,name){floatText(e.x,e.y-45,name,'gold',13);bigMsg(name);sfx('horn');}
function bossLabMove(e,x,y,speed,dt){const dx=x-e.x,dy=y-e.y,d=Math.hypot(dx,dy);if(d<.5)return;const step=Math.min(d,Math.max(0,speed)*dt);if(Math.abs(dx)>1)e.bossLab.facing=Math.sign(dx);moveHuman(e,dx/d*step,dy/d*step,dt);}
function bossLabStrike(e,u,factor){const dealt=heroDamageTarget(u,ashEnemyAttack(e)*factor);if(dealt>0){u.flash=.15;feelNumber(u.x,u.y-radius(u)-10,dealt,'ally');feelImpact(u.x,u.y,'steel',u,0,true);}e.lunge=.18;sfx('clash');}
function bossLabInterrupt(e,c){const b=e.bossLab;b.cast=null;b.mode='hunt';b.abilityAt=b.elapsed+c.interruptCooldown;b.shieldUntil=0;bossLabAnnounce(e,'INTERRUPTED');}
function bossLabStartCast(e,c,def,x,y){const b=e.bossLab;b.mode='cast';b.shieldUntil=0;b.cast={name:def.name,x,y,left:def.windup,total:def.windup,radius:def.radius,factor:def.damage,damage:0};bossLabAnnounce(e,def.name);}
function bossLabDestroy(e){if(e.hp<=0)return;if(sandboxGod()){sandboxResetBattle('Boss reached Nexus — God mode prevented defeat. Retry with DAMAGE ON.');return;}S.wallHp=0;S.shake=Math.max(S.shake,8);S.fx.push({k:'altar',t:.5,T:.5});sfx('altar');}
function bossLabAdvance(e,dt){
 if(!bossLabOwns(e,S)||e.hp<=0)return false;
 const c=BOSS_LAB_CONFIG.crusader,b=e.bossLab||(e.bossLab=bossLabNew(c));
 b.elapsed+=dt;e.moving=false;
 const targets=bossLabTargets(S),visible=targets.filter(u=>!infusionHidden(u));
 const target=bossLabNearest(e,visible);
 if(b.mode!=='rageWindup'&&b.mode!=='rageCharge'){
  const remain=c.limit-b.elapsed;
  for(const mark of [30,15,5])if(remain<=mark&&(b.warning===0||mark<b.warning)){b.warning=mark;bossLabAnnounce(e,'ENRAGE IN '+mark+'s');break;}
  if(remain<=0){b.mode='rageWindup';b.left=c.rageWindup;b.cast=null;b.shieldUntil=0;e.kbv=0;delete e.heroKbx;delete e.heroKby;bossLabAnnounce(e,'FINAL CHARGE');}
  else if(b.phase===1&&e.hp<=e.maxHp*c.transform){b.phase=2;b.mode='transform';b.left=c.transformation;b.cast=null;b.shieldUntil=0;b.abilityAt=b.elapsed+2;e.armor=0;bossLabAnnounce(e,'LAST STAND');S.fx.push({k:'ring',x:e.x,y:e.y,r:72,c:'gold',t:.8,T:.8});}
 }
 if(b.mode==='rageWindup'){b.left-=dt;if(b.left<=0)b.mode='rageCharge';return true;}
 if(b.mode==='rageCharge'){e.kbv=0;delete e.heroKbx;delete e.heroKby;const goal=WALL_X+e.r+2;e.x=Math.max(goal,e.x-c.rageSpeed*dt);e.moving=true;b.facing=-1;if(e.x<=goal+.01)bossLabDestroy(e);return true;}
 if(b.mode==='arrival'||b.mode==='transform'){b.left-=dt;if(b.left<=0)b.mode='hunt';return true;}
 const controlled=spellEnemyRooted(e)||ascensionControlled(e);
 if(b.cast){const cast=b.cast;if(controlled||cast.damage>=e.maxHp*c.interruptFraction){bossLabInterrupt(e,c);return true;}cast.left-=dt;if(cast.left>0)return true;
  b.cast=null;b.mode='hunt';b.abilityAt=b.elapsed+c.abilityCooldown;
  for(const u of bossLabTargets(S))if(Math.hypot(u.x-cast.x,u.y-cast.y)<=cast.radius+radius(u)){bossLabStrike(e,u,cast.factor);if(cast.name===c.breaker.name&&!heroIsTarget(u))u.cd=Math.max(u.cd||0,.65);}
  S.fx.push({k:'ring',x:cast.x,y:cast.y,r:cast.radius,c:'gold',t:.45,T:.45});return true;
 }
 if(targets.length){
  if(b.mode==='siege'||b.mode==='siegeWindup'){b.mode='hunt';b.left=0;}
  if(!target||controlled)return true;
  const d=Math.hypot(target.x-e.x,target.y-e.y),contact=e.r+radius(target)+3;
  if(Math.abs(target.x-e.x)>1)b.facing=Math.sign(target.x-e.x);
  if(b.elapsed>=b.abilityAt&&d<=100){
   b.cycle++;if(b.phase===1&&b.cycle%3===1){b.shieldUntil=b.elapsed+c.shieldDuration;b.abilityAt=b.elapsed+c.shieldDuration+.4;bossLabAnnounce(e,'SHIELD WALL');}
   else {const def=b.phase===2?c.lastSweep:b.cycle%3===2?c.breaker:c.sweep;bossLabStartCast(e,c,def,def===c.breaker?target.x:e.x,def===c.breaker?target.y:e.y);return true;}
  }
  if(d<=contact){e.cd=(e.cd||0)-dt;if(e.cd<=0){e.cd=b.phase===2?c.phase2Interval:c.attackInterval;bossLabStrike(e,target,b.phase===2?1.15:1);}}
  else bossLabMove(e,target.x,target.y,e.sp*(b.phase===2?c.phase2Move:c.moveFactor)*spellEnemySpeedFactor(e),dt);
  return true;
 }
 if(controlled)return true;
 const goal=WALL_X+e.r+2;
 if(e.x>goal+.5){b.mode='siege';bossLabMove(e,goal,e.y,e.sp,dt);return true;}
 if(b.mode!=='siegeWindup'){b.mode='siegeWindup';b.left=c.siegeWindup;bossLabAnnounce(e,'NEXUS EXECUTION');return true;}
 b.left-=dt;if(b.left<=0)bossLabDestroy(e);return true;
}
function bossLabDraw(W){
 if(!bossLabSession(S)||S.phase!=='fight')return;
 for(const e of S.enemies){const b=e.bossLab;if(!b||e.hp<=0)continue;ctx.save();
  if(b.cast){const c=b.cast,q=Math.max(0,Math.min(1,1-c.left/c.total));ctx.fillStyle='rgba(210,64,48,.24)';ctx.strokeStyle='#ffd09a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(c.x,c.y,c.radius,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle='#ff7255';ctx.lineWidth=4;ctx.beginPath();ctx.arc(c.x,c.y,c.radius-3,-Math.PI/2,-Math.PI/2+Math.PI*2*q);ctx.stroke();}
  if(b.shieldUntil>b.elapsed){ctx.strokeStyle='#d4c8a2';ctx.lineWidth=4;ctx.beginPath();const a=b.facing>0?0:Math.PI;ctx.arc(e.x,e.y,e.r+10,a-.95,a+.95);ctx.stroke();}
  if(b.phase===2||b.mode.startsWith('rage')){ctx.strokeStyle=b.mode.startsWith('rage')?'#ff482e':'#edb66e';ctx.lineWidth=2;ctx.globalAlpha=.75;ctx.beginPath();ctx.ellipse(e.x,e.y+e.r*.5,e.r+9,e.r*.55,0,0,Math.PI*2);ctx.stroke();}
  if(b.mode.startsWith('rage')||b.mode==='siegeWindup'){ctx.globalAlpha=.7;ctx.strokeStyle='#ff6140';ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(WALL_X,e.y);ctx.stroke();}
  ctx.restore();}
}
let bossLabUI=null,bossLabLastPaint='';
function bossLabBuildUI(){
 const lane=document.querySelector('.lane'),panel=document.getElementById('sandboxPanel');if(!lane||!panel)return;
 const style=document.createElement('style');style.textContent='#bossLabHud{position:absolute;z-index:5;top:36px;left:4%;width:92%;pointer-events:none;text-align:center;color:#f7e6cd;font-family:Rubik,system-ui,sans-serif;text-shadow:0 2px 3px #000;box-sizing:border-box}#bossLabHud[hidden],#bossLabControls[hidden]{display:none!important}#bossLabHud .bl-title{font-size:clamp(13px,2.2vw,23px);font-weight:900;letter-spacing:.12em}#bossLabHud .bl-sub{font-size:11px;color:#e7bd87}#bossLabHud .bl-track{height:18px;margin:4px 0;position:relative;border:2px solid #be9c64;border-radius:3px;background:#211820;box-shadow:0 2px 9px #000;overflow:hidden}#bossLabFill{height:100%;background:linear-gradient(#e27655,#8c2228);transition:width .12s linear}#bossLabHud .bl-threshold{position:absolute;left:30%;height:100%;top:0;width:2px;background:#ffe2a7}#bossLabHud .bl-hp{position:absolute;inset:0;font-size:12px;font-weight:800}#bossLabHud .bl-meta{display:flex;justify-content:space-between;font-weight:800;font-size:11px;background:#140f19c9;padding:3px 7px}#bossLabHud.bl-rage .bl-meta{color:#ff7658}#bossLabControls{padding:8px;border:1px solid #b99258;border-radius:6px;margin:6px 0;color:#f0d8ad}#bossLabControls button{margin:3px;font-size:11px;padding:5px 8px}#bossLabControls p{font-size:11px;margin:3px 0}@media(prefers-reduced-motion:reduce){#bossLabFill{transition:none}}';document.head.append(style);
 const hud=document.createElement('section');hud.id='bossLabHud';hud.hidden=true;hud.innerHTML='<div class="bl-title">THE CRUSADER</div><div class="bl-sub">The Last Bastion of Mankind</div><div class="bl-track" role="progressbar" aria-label="Boss health" aria-valuemin="0" aria-valuemax="100"><div id="bossLabFill"></div><i class="bl-threshold"></i><div class="bl-hp"></div></div><div class="bl-meta"><span class="bl-phase"></span><span class="bl-time"></span></div>';lane.append(hud);
 const controls=document.createElement('div');controls.id='bossLabControls';controls.hidden=true;controls.innerHTML='<strong>BOSS.1 · CRUSADER ENCOUNTER LAB</strong><p>Experimental solo encounter · real game assets · no campaign rewards</p><button class="btn" data-bl="load">Load Crusader</button><button class="btn" data-bl="phase">Test Last Stand</button><button class="btn" data-bl="rage">Test Enrage (5s)</button><p id="bossLabInfo">Choose a hero and load the Crusader.</p>';panel.prepend(controls);
 controls.addEventListener('click',ev=>{const action=ev.target.closest('[data-bl]')?.dataset.bl;if(!action||!sandboxCanEdit()||academyActive())return;if(action==='load'){sandboxPickBoss('crusader',false);return;}const e=S.enemies.find(x=>x.hp>0&&bossLabOwns(x,S));if(!e?.bossLab)return;if(action==='phase'&&e.bossLab.phase===1)e.hp=Math.min(e.hp,e.maxHp*.29);if(action==='rage'&&!e.bossLab.mode.startsWith('rage'))e.bossLab.elapsed=Math.max(e.bossLab.elapsed,BOSS_LAB_CONFIG.crusader.limit-5);});
 bossLabUI={hud,controls,fill:hud.querySelector('#bossLabFill'),hp:hud.querySelector('.bl-hp'),track:hud.querySelector('.bl-track'),phase:hud.querySelector('.bl-phase'),time:hud.querySelector('.bl-time'),info:controls.querySelector('#bossLabInfo')};
}
function bossLabPaint(){
 if(!bossLabUI)bossLabBuildUI();if(!bossLabUI)return;const u=bossLabUI,available=!!(S?.sandbox&&!menuOpen&&!academyActive());
 u.controls.hidden=!available;const e=available&&bossLabSession(S)&&S.phase==='fight'?S.enemies.find(x=>x.hp>0&&x.bossLab):null;
 u.hud.hidden=!e;for(const b of u.controls.querySelectorAll('[data-bl]'))b.disabled=b.dataset.bl!=='load'&&!e;
 if(!e){bossLabLastPaint='';return;}
 const b=e.bossLab,c=BOSS_LAB_CONFIG.crusader,pct=Math.max(0,Math.min(100,e.hp/e.maxHp*100)),sec=Math.max(0,Math.ceil(c.limit-b.elapsed)),rage=b.mode.startsWith('rage');
 const phase=b.cast?'CAST · '+b.cast.name:b.mode==='arrival'?'BOSS ARRIVAL':b.mode==='transform'?'TRANSFORMATION · LAST STAND':b.mode==='siegeWindup'?'NEXUS EXECUTION':b.mode==='siege'?'SIEGE MODE':rage?'FINAL CHARGE':b.phase===2?'PHASE II · LAST STAND':b.shieldUntil>b.elapsed?'PHASE I · SHIELD WALL':'PHASE I · THE CRUSADER';
 const key=[pct.toFixed(1),sec,phase,b.cast?Math.ceil(b.cast.left*10):'',rage].join('|');if(key===bossLabLastPaint)return;bossLabLastPaint=key;
 u.fill.style.width=pct+'%';u.hp.textContent=Math.ceil(e.hp)+' / '+Math.ceil(e.maxHp);u.track.setAttribute('aria-valuenow',String(Math.round(pct)));u.phase.textContent=phase;u.time.textContent=rage?'ENRAGED':'ENRAGE '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');u.hud.classList.toggle('bl-rage',rage||sec<=15);u.info.textContent=phase+' · '+bossLabTargets(S).length+' defenders · '+(sandboxGod()?'GOD MODE':'DAMAGE ON');
}
if(typeof module!=='undefined'&&module.exports)module.exports={BOSS_LAB_CONFIG,bossLabNew,bossLabSession,bossLabOwns,bossLabNearest,bossLabDamageFactor,bossLabDamageApplied};
