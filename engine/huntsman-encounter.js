/* BOSS.2A R7 — The Grand Huntsman. Campaign and Sandbox encounter. */
const HUNTSMAN_CONFIG=Object.freeze({
 title:'The Beast of the Blackwood',limit:55,limits:Object.freeze({easy:55,normal:55,veteran:45,hard:35,nightmare:35}),
 transform:.30,arrival:1.5,phaseChange:1,range:122.5,phase2Range:137.5,retreatRange:65,retreatBudget:55,move:1.8,phase2Move:2.1,
 shot:Object.freeze({name:'Hunter Shot',windup:.95,radius:24,damage:.85}),
 pierce:Object.freeze({name:'Piercing Shot',windup:2,radius:9,damage:2.05,secondary:.5}),
 cross:Object.freeze({name:'Crossfire',windup:2.2,radius:28,damage:1.15,offset:55}),
 mark:Object.freeze({name:"Hunter's Mark",windup:2,radius:38,damage:1.55}),
 trap:Object.freeze({name:'Iron Trap',windup:1.25,radius:36,damage:.55,delay:1.0,lifetime:5}),
 veil:Object.freeze({duration:3,period:12,reduction:.65}),
 counter:Object.freeze({name:'Counter Shot',windup:1.65,radius:27,damage:1.65}),
 rapid:Object.freeze({name:'Rapid Volley',windup:1.7,radius:30,damage:1.35,offset:48}),
 hop:Object.freeze({trigger:55,distance:52,duration:.38,period:8,phase2Period:7}),
 duel:Object.freeze({gap:.24,phase2Gap:.20,rest:1.15,phase2Rest:1.0,aim:.12,speed:185,radius:5,damage:.65,offsets:Object.freeze([0,-10,10])}),
 arena:Object.freeze({top:.28,bottom:.78,side:24}),
 snare:Object.freeze({radius:24,delay:.65,lifetime:6,stun:1.2,max:3}),
 hybrid:Object.freeze({minBursts:2,initialDelay:4.5,period:6,phase2Period:5.5,resume:.65}),
 parryWindow:.4,parryRecovery:1.8,perfectRecovery:1,
 attackRecovery:.48,phase2Recovery:.38,markPeriod:8,trapPeriod:10,piercePeriod:7,crossPeriod:11,rapidPeriod:5.5,rageWindup:2.5,rageSpeed:260,siegeWindup:1.6
});
function huntsmanOwns(e,s){return bossLabCrusaderEnabled(s)&&e?.bossId==='huntsman';}
function huntsmanArenaActive(s){return !!s&&s.phase==='fight'&&bossLabCrusaderEnabled(s)&&(s.sandbox&&s.sandboxEncounter?.bossId==='huntsman'||s.enemies?.some(e=>e.bossId==='huntsman'&&e.hp>0));}
function huntsmanArenaY(y,min,max){const c=HUNTSMAN_CONFIG.arena,lo=Math.min(max,Math.max(min,WORLD_H*c.top)),hi=Math.max(lo,Math.min(max,WORLD_H*c.bottom));return Math.max(lo,Math.min(hi,y));}
function huntsmanClamp(e,boss=false){const r=boss?e.r:radius(e),side=boss?HUNTSMAN_CONFIG.arena.side:0;e.y=huntsmanArenaY(e.y,r,WORLD_H-r);e.x=Math.max(WALL_X+r+(boss?side:0),Math.min(worldW()-r-side,e.x));}
function huntsmanRay(x,y,dx,dy){
 const len=Math.hypot(dx,dy)||1,ux=dx/len||(!dy?-1:0),uy=dy/len;
 const tx=ux>0?(worldW()-x)/ux:ux<0?-x/ux:Infinity,ty=uy>0?(WORLD_H-y)/uy:uy<0?-y/uy:Infinity;
 const distance=Math.max(1,Math.min(tx,ty));return {x1:x,y1:y,x2:x+ux*distance,y2:y+uy*distance};
}
const huntsmanStuns=new WeakMap();
function huntsmanStunned(u,s){const p=huntsmanStuns.get(u);return !!(p&&p.state===s&&s.phase==='fight'&&p.boss.hp>0&&s.enemies.includes(p.boss)&&(s.fightT||0)<p.until);}
function huntsmanStun(e,u,s){if(u.hp<=0||u.down)return;huntsmanStuns.set(u,{state:s,boss:e,until:(s.fightT||0)+HUNTSMAN_CONFIG.snare.stun});u.moving=false;u.lunge=0;if(heroIsTarget(u)){heroStopMove(u);WarlordPrecision.clear(u);if(u.martial){u.martial.charge=null;u.martial.storm=null;}}floatText(u.x,u.y-32,'STUNNED','gold',11);}
function huntsmanNew(s){
 const c=HUNTSMAN_CONFIG;return {elapsed:0,limit:bossLabLimit(c,s),mode:'arrival',left:c.arrival,phase:1,cast:null,warning:0,target:null,facing:-1,shotAt:2,markAt:5,trapAt:8,pierceAt:3.5,crossAt:10,hopAt:0,rapidAt:0,nextCastAt:0,hop:null,counterTarget:null,duelActive:false,duelIndex:0,duelNextAt:0,bolts:[],armyAt:0,armyBursts:0,armyCycle:0,veilAt:12,veilUntil:0,shieldUntil:0,retreatLeft:c.retreatBudget,traps:[]};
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
 const c=HUNTSMAN_CONFIG,b=e.bossLab;b.mode='cast';const a=b.cast={name:d.name,x:u.x,y:u.y,left:d.windup,total:d.windup,radius:d.radius,factor:d.damage,target:u,damage:0,single:[c.shot,c.counter].includes(d),originX:e.x,originY:e.y};
 if(d===c.cross||d===c.rapid){const y1=fieldY(u.y-d.offset,12,WORLD_H-12),y2=fieldY(u.y+d.offset,12,WORLD_H-12);a.zones=[{x:u.x,y:u.y,radius:d.radius},{x:u.x,y:y1,radius:d.radius},{x:u.x,y:y2,radius:d.radius}].filter((z,i,all)=>all.findIndex(q=>Math.abs(q.y-z.y)<5)===i);}
 if(d===c.pierce)a.line=huntsmanRay(e.x,e.y,u.x-e.x,u.y-e.y);
 bossLabAnnounce(e,'PREPARING '+d.name.toUpperCase());
}
function huntsmanLineHits(a,targets){
 const l=a.line,dx=l.x2-l.x1,dy=l.y2-l.y1,len2=dx*dx+dy*dy;if(!len2)return [];
 return targets.map(u=>{const q=((u.x-l.x1)*dx+(u.y-l.y1)*dy)/len2;return {u,q,d:Math.hypot(u.x-l.x1-q*dx,u.y-l.y1-q*dy)};}).filter(o=>o.q>=0&&o.q<=1&&o.d<=a.radius+radius(o.u)).sort((a,b)=>a.q-b.q).slice(0,2).map(o=>o.u);
}
function huntsmanStartHop(e,u){
 const b=e.bossLab,c=HUNTSMAN_CONFIG,dx=e.x-u.x,dy=e.y-u.y,len=Math.hypot(dx,dy)||1;
 const ax=dx/len|| (dy===0?1:0),ay=dy/len;
 const candidates=[[ax,ay],[ax*.7-ay*.7,ay*.7+ax*.7],[ax*.7+ay*.7,ay*.7-ax*.7],[-ay,ax],[ay,-ax]];
 let best=null,score=-Infinity;
 for(const [vx,vy] of candidates){const side=c.arena.side,x=Math.max(WALL_X+e.r+side,Math.min(worldW()-e.r-side,e.x+vx*c.hop.distance)),y=huntsmanArenaY(e.y+vy*c.hop.distance,e.r,WORLD_H-e.r);const travel=Math.hypot(x-e.x,y-e.y),distance=Math.hypot(x-u.x,y-u.y);if(travel>=24&&distance>len+10&&distance+travel*.1-Math.abs(y-WORLD_H*.53)*.55>score){best={x,y};score=distance+travel*.1-Math.abs(y-WORLD_H*.53)*.55;}}
 if(!best)return false;
 if(b.duelActive){const d=c.snare;b.traps=b.traps.filter(t=>!t.done);while(b.traps.filter(t=>t.snare).length>=d.max){const i=b.traps.findIndex(t=>t.snare);b.traps.splice(i,1);}b.traps.push({snare:true,x:e.x,y:e.y,radius:d.radius,armAt:b.elapsed+d.delay,until:b.elapsed+d.delay+d.lifetime});}
 b.hop={x0:e.x,y0:e.y,x:best.x,y:best.y,left:c.hop.duration,target:u};b.mode='hop';b.hopAt=b.elapsed+(b.phase===2?c.hop.phase2Period:c.hop.period);b.cast=null;bossLabAnnounce(e,'EVASIVE STEP');return true;
}
function huntsmanDuelHero(s,targets){return targets.find(u=>u===s.hero&&heroIsTarget(u)&&!infusionHidden(u))||null;}
function huntsmanDuelSync(e,hero){
 const b=e.bossLab,on=!!hero;if(on===b.duelActive)return;
 b.duelActive=on;b.cast=null;b.hop=null;b.counterTarget=null;b.release=null;b.traps=[];b.veilUntil=0;b.mode='hunt';b.duelIndex=0;b.bolts=[];b.armyAt=b.elapsed+HUNTSMAN_CONFIG.hybrid.initialDelay;b.armyBursts=0;b.armyCycle=0;b.duelNextAt=b.elapsed+.12;b.nextCastAt=b.elapsed+.35;
 bossLabAnnounce(e,on?'CROSSBOW DUEL':'HUNTER TACTICS');
}
function huntsmanDuelStart(e,u){
 const b=e.bossLab,c=HUNTSMAN_CONFIG,d=c.duel,dx=u.x-e.x,dy=u.y-e.y,len=Math.hypot(dx,dy)||1,index=b.duelIndex++%3,offset=d.offsets[index],ax=dx-dy/len*offset,ay=dy+dx/len*offset,line=huntsmanRay(e.x,e.y,ax,ay),flight=Math.hypot(line.x2-line.x1,line.y2-line.y1)/d.speed;
 const a={name:'Crossbow Shot',duel:true,single:true,target:u,originX:e.x,originY:e.y,x:line.x2,y:line.y2,line,radius:d.radius,total:d.aim+flight,left:d.aim+flight,flight,progress:0,factor:d.damage,resolved:false};
 (b.bolts||(b.bolts=[])).push(a);
 if(index===2)b.armyBursts=(b.armyBursts||0)+1;
 b.duelNextAt=b.elapsed+(index===2?(b.phase===2?d.phase2Rest:d.rest):(b.phase===2?d.phase2Gap:d.gap));return a;
}
function huntsmanTryArmyCast(e,targets,hero){
 const b=e.bossLab,c=HUNTSMAN_CONFIG,d=c.hybrid;
 if(!hero||b.duelIndex%3!==0||(b.armyBursts||0)<d.minBursts||b.elapsed<(b.armyAt||0)||b.elapsed<b.duelNextAt)return false;
 const troops=targets.filter(u=>u!==hero&&!infusionHidden(u));if(!troops.length)return false;
 const sequence=b.phase===2?[c.pierce,c.mark,c.rapid,c.cross,c.trap]:[c.pierce,c.mark,c.cross,c.trap],skill=sequence[(b.armyCycle||0)%sequence.length];
 let target=bossLabNearest(e,troops);
 if(skill===c.mark)target=bossLabBackline(e,S,target)||target;
 if(skill===c.cross||skill===c.rapid){let best=-1;for(const u of troops){const zones=[u.y,u.y-skill.offset,u.y+skill.offset].map(y=>fieldY(y,12,WORLD_H-12));const score=troops.filter(v=>zones.some(y=>Math.hypot(v.x-u.x,v.y-y)<=skill.radius+radius(v))).length;if(score>best){best=score;target=u;}}}
 if(!target||target===hero)return false;
 b.armyCycle=(b.armyCycle||0)+1;b.armyBursts=0;
 huntsmanCast(e,skill,target);b.cast.army=true;bossLabAnnounce(e,'ARMY TARGET · '+skill.name.toUpperCase());return true;
}
function huntsmanTryInterrupt(e,source,s){
 if(!huntsmanOwns(e,s)||e.hp<=0||!['fire','lightning','grasp','frost','harvest'].includes(source))return false;
 huntsmanReveal(e,s);const b=e.bossLab;if(!b?.cast||b.mode!=='cast')return false;
 const a=b.cast;b.cast=null;b.mode='hunt';b.shotAt=b.nextCastAt=b.elapsed+1.15;
 if(a.army)huntsmanFinishArmyCast(b);
 bossLabAnnounce(e,'INTERRUPTED · '+source.toUpperCase());sfx('clank');return true;
}
function huntsmanFinishArmyCast(b){
 const d=HUNTSMAN_CONFIG.hybrid;b.armyAt=b.elapsed+(b.phase===2?d.phase2Period:d.period);b.duelNextAt=b.elapsed+d.resume;
}
function huntsmanDuelPosition(a){const q=Math.max(0,Math.min(1,1-a.left/a.flight));return {q,x:a.originX+(a.x-a.originX)*q,y:a.originY+(a.y-a.originY)*q};}
function huntsmanDuelThreat(a,u){
 if(!a?.duel||a.resolved||a.target!==u||!bossLabCastContains(a,u))return false;
 const l=a.line,dx=l.x2-l.x1,dy=l.y2-l.y1,len=Math.hypot(dx,dy)||1,p=((u.x-l.x1)*dx+(u.y-l.y1)*dy)/len;
 return p+radius(u)+a.radius>=a.progress*len;
}
function huntsmanThreatEta(a,u){const l=a.line,dx=l.x2-l.x1,dy=l.y2-l.y1,len=Math.hypot(dx,dy)||1,p=((u.x-l.x1)*dx+(u.y-l.y1)*dy)/len;return Math.max(0,a.left-a.flight+(p-radius(u)-a.radius)/HUNTSMAN_CONFIG.duel.speed);}
function huntsmanParryProjectile(e,u){return (e.bossLab?.bolts||[]).filter(a=>huntsmanDuelThreat(a,u)).sort((a,b)=>huntsmanThreatEta(a,u)-huntsmanThreatEta(b,u))[0]||null;}
function huntsmanDuelStep(e,dt,hero){
 const b=e.bossLab;
 for(const a of b.bolts||[]){
  const prev=huntsmanDuelPosition(a);a.left-=dt;const pos=huntsmanDuelPosition(a);
  if(a.left<=a.flight&&!a.fired){a.fired=true;e.lunge=.12;sfx('clash');}
  if(a.fired&&!a.resolved&&hero===a.target){
   const dx=pos.x-prev.x,dy=pos.y-prev.y,ll=dx*dx+dy*dy,q=ll?Math.max(0,Math.min(1,((hero.x-prev.x)*dx+(hero.y-prev.y)*dy)/ll)):0;
   if(Math.hypot(hero.x-prev.x-q*dx,hero.y-prev.y-q*dy)<=a.radius+radius(hero)){
    a.resolved=true;if(!bossLabParryHit(e,a,hero,S))huntsmanHit(e,hero,a.factor,true);
   }
  }
  a.progress=pos.q;
 }
 b.bolts=(b.bolts||[]).filter(a=>a.left>0&&!a.resolved);
}
function huntsmanTrapStep(e){
 const b=e.bossLab,c=HUNTSMAN_CONFIG;
 for(const t of b.traps){if(t.done||b.elapsed<t.armAt||b.elapsed>t.until)continue;const targets=bossLabTargets(S).filter(u=>bossLabCastContains(t,u)&&!(heroIsTarget(u)&&martialInvulnerable()));
 if(!targets.length)continue;t.done=true;for(const u of targets){if(t.snare){huntsmanStun(e,u,S);}else{huntsmanHit(e,u,c.trap.damage,false);if(!heroIsTarget(u)&&u.hp>0)u.cd=Math.max(u.cd||0,1.2);}}S.fx.push({k:'ring',x:t.x,y:t.y,r:t.radius,c:'gold',t:.45,T:.45});sfx('clank');}
 b.traps=b.traps.filter(t=>!t.done&&b.elapsed<=t.until);
}
function huntsmanAdvance(e,dt){
 if(!huntsmanOwns(e,S)||e.hp<=0)return false;
 const c=HUNTSMAN_CONFIG,b=e.bossLab||(e.bossLab=huntsmanNew(S));b.elapsed+=dt;e.moving=false;if(b.release){b.release.t-=dt;if(b.release.t<=0)b.release=null;}
 if(!Array.isArray(b.traps))b.traps=[];
 const targets=bossLabTargets(S),duelHero=huntsmanDuelHero(S,targets),target=bossLabChooseTarget(e,S,targets);
 if(!b.mode.startsWith('rage')){
  const remain=b.limit-b.elapsed;
  for(const mark of [15,5])if(remain<=mark&&(b.warning===0||mark<b.warning)){b.warning=mark;bossLabAnnounce(e,'ENRAGE IN '+mark+'s');break;}
  if(remain<=0){b.mode='rageWindup';b.left=c.rageWindup;b.cast=null;b.bolts=[];b.hop=null;b.counterTarget=null;b.veilUntil=0;b.traps=[];bossLabAnnounce(e,'FINAL CHARGE');}
  else if(b.phase===1&&e.hp<=e.maxHp*c.transform){b.phase=2;b.mode='transform';b.left=c.phaseChange;b.cast=null;b.bolts=[];b.hop=null;b.counterTarget=null;b.veilUntil=0;b.shotAt=b.elapsed+c.phaseChange;b.nextCastAt=b.shotAt;b.rapidAt=b.shotAt;b.traps=[];bossLabAnnounce(e,'WILD HUNT');S.fx.push({k:'ring',x:e.x,y:e.y,r:65,c:'gold',t:.8,T:.8});}
 }
 if(b.mode==='rageWindup'){b.left-=dt;if(b.left<=0)b.mode='rageCharge';return true;}
 if(b.mode==='rageCharge'){const goal=WALL_X+e.r+2;e.x=Math.max(goal,e.x-c.rageSpeed*dt);e.moving=true;if(e.x<=goal+.01)bossLabDestroy(e);return true;}
 if(b.mode==='arrival'||b.mode==='transform'){b.left-=dt;if(b.left<=0)b.mode='hunt';return true;}
 if(!['siege','siegeWindup'].includes(b.mode))huntsmanClamp(e,true);
 huntsmanDuelSync(e,duelHero);
 huntsmanTrapStep(e);huntsmanDuelStep(e,dt,duelHero);
 const controlled=spellEnemyRooted(e)||ascensionControlled(e);
 if(controlled)huntsmanReveal(e,S);
 if(b.hop){const p=b.hop;if(controlled){b.hop=null;b.mode='hunt';return true;}p.left=Math.max(0,p.left-dt);const q=1-p.left/c.hop.duration,z=q*q*(3-2*q);e.x=p.x0+(p.x-p.x0)*z;e.y=p.y0+(p.y-p.y0)*z;e.moving=p.left>0;if(p.left<=0){b.hop=null;b.mode='hunt';b.counterTarget=b.duelActive?null:p.target;b.nextCastAt=Math.max(b.nextCastAt||0,b.elapsed+.2);if(b.duelActive)b.duelNextAt=Math.max(b.duelNextAt,b.elapsed+.18);}return true;}
 if(b.cast){
  const a=b.cast;if(controlled){b.cast=null;b.mode='hunt';b.shotAt=b.elapsed+c.attackRecovery;if(a.army)huntsmanFinishArmyCast(b);bossLabAnnounce(e,'INTERRUPTED');return true;}
  a.left-=dt;if(a.left>0)return true;
  b.cast=null;b.mode='hunt';b.shotAt=b.elapsed+(b.phase===2?c.phase2Recovery:c.attackRecovery);b.nextCastAt=b.shotAt;e.lunge=.18;if(a.army)huntsmanFinishArmyCast(b);
  if(a.name===c.trap.name){b.traps.push({x:a.x,y:a.y,radius:a.radius,armAt:b.elapsed+c.trap.delay,until:b.elapsed+c.trap.delay+c.trap.lifetime});sfx('clank');}
  else{const victims=a.line?huntsmanLineHits(a,targets):a.single?[a.target]:targets;for(const [i,u] of victims.entries()){if(!targets.includes(u)||!bossLabCastContains(a,u))continue;if(heroIsTarget(u)&&bossLabParryHit(e,a,u,S))continue;huntsmanHit(e,u,a.factor*(a.line&&i===1?c.pierce.secondary:1),true);}for(const z of a.zones||[a])S.fx.push({k:'ring',x:z.x,y:z.y,r:z.radius,c:'gold',t:.25,T:.25});b.release={a,t:.16};sfx('clash');}
  return true;
 }
 if(targets.length){
  if(b.mode==='siege'||b.mode==='siegeWindup')b.mode='hunt';
  if(controlled)return true;
  const range=b.phase===2?c.phase2Range:c.range,hero=duelHero;
  if(hero){const d=Math.hypot(hero.x-e.x,hero.y-e.y);if(huntsmanTryArmyCast(e,targets,hero))return true;if(d<=c.hop.trigger&&b.elapsed>=b.hopAt&&huntsmanStartHop(e,hero))return true;if(b.elapsed>=b.duelNextAt)huntsmanDuelStart(e,hero);return true;}
  if(!target)return true;
  if(hero&&b.elapsed>=(b.hopAt||0)&&Math.hypot(hero.x-e.x,hero.y-e.y)<=c.hop.trigger&&huntsmanStartHop(e,hero))return true;
  if(b.elapsed<(b.nextCastAt||0))return true;
  if(b.counterTarget){const u=b.counterTarget;b.counterTarget=null;if(targets.includes(u)&&Math.hypot(u.x-e.x,u.y-e.y)<=range){huntsmanCast(e,c.counter,u);return true;}}
  const d=Math.hypot(target.x-e.x,target.y-e.y);
  if(b.elapsed>=b.veilAt){b.veilAt=b.elapsed+c.veil.period;b.veilUntil=b.elapsed+c.veil.duration;b.retreatLeft=c.retreatBudget;bossLabAnnounce(e,"PREDATOR'S VEIL");}
  if(!hero&&d<=c.retreatRange&&b.retreatLeft>0&&b.veilUntil>b.elapsed){const old={x:e.x,y:e.y},awayX=e.x+(e.x-target.x||1),awayY=e.y+(e.y-target.y);bossLabMove(e,awayX,awayY,e.sp*c.move,dt);huntsmanClamp(e,true);b.retreatLeft-=Math.hypot(e.x-old.x,e.y-old.y);if(Math.hypot(e.x-old.x,e.y-old.y)<.001)b.retreatLeft=0;return true;}
  if(d>range){if(b.elapsed>=b.pierceAt){b.pierceAt=b.elapsed+c.piercePeriod;huntsmanCast(e,c.pierce,target);return true;}bossLabMove(e,target.x,target.y,e.sp*(b.phase===2?c.phase2Move:c.move)*spellEnemySpeedFactor(e),dt);huntsmanClamp(e,true);return true;}
  if(b.phase===2&&b.elapsed>=(b.rapidAt||0)){b.rapidAt=b.elapsed+c.rapidPeriod;huntsmanCast(e,c.rapid,target);return true;}
  if(b.elapsed>=b.markAt){b.markAt=b.elapsed+c.markPeriod;const back=bossLabBackline(e,S,target);huntsmanCast(e,c.mark,heroIsTarget(target)?target:back&&Math.hypot(back.x-e.x,back.y-e.y)<=range?back:target);return true;}
  if(b.elapsed>=b.trapAt){b.trapAt=b.elapsed+c.trapPeriod;huntsmanCast(e,c.trap,target);return true;}
  if(b.elapsed>=b.crossAt){b.crossAt=b.elapsed+c.crossPeriod;huntsmanCast(e,c.cross,target);return true;}
  if(b.elapsed>=b.pierceAt){b.pierceAt=b.elapsed+c.piercePeriod;huntsmanCast(e,c.pierce,target);return true;}
  if(b.elapsed>=b.shotAt)huntsmanCast(e,c.shot,target);
  return true;
 }
 if(controlled)return true;
 const goal=WALL_X+e.r+2;
 if(e.x>goal+.5){b.mode='siege';bossLabMove(e,goal,e.y,e.sp*c.move,dt);return true;}
 if(b.mode!=='siegeWindup'){b.mode='siegeWindup';b.left=c.siegeWindup;bossLabAnnounce(e,'NEXUS EXECUTION');return true;}
 b.left-=dt;if(b.left<=0)bossLabDestroy(e);return true;
}
function huntsmanDrawArrow(a,z){
 const flight=.18;if(a.left>flight)return;
 const q=Math.max(0,Math.min(1,1-a.left/flight)),dx=z.x-a.originX,dy=z.y-a.originY,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,x=a.originX+dx*q,y=a.originY+dy*q;
 ctx.save();ctx.strokeStyle='#fff1bd';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-ux*13,y-uy*13);ctx.lineTo(x,y);ctx.lineTo(x-ux*5-uy*3,y-uy*5+ux*3);ctx.moveTo(x,y);ctx.lineTo(x-ux*5+uy*3,y-uy*5-ux*3);ctx.stroke();ctx.restore();
}
function huntsmanDraw(e){
 const b=e.bossLab;if(!b)return;
 const a=b.cast,c=HUNTSMAN_CONFIG;for(const a of b.bolts||[]){const p=huntsmanDuelPosition(a),dx=a.x-a.originX,dy=a.y-a.originY,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;ctx.save();if(!a.fired){ctx.strokeStyle='#d6a56b80';ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(a.originX,a.originY);ctx.lineTo(a.x,a.y);ctx.stroke();}else{ctx.strokeStyle='#fff1bd';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(p.x-ux*14,p.y-uy*14);ctx.lineTo(p.x,p.y);ctx.lineTo(p.x-ux*5-uy*3,p.y-uy*5+ux*3);ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-ux*5+uy*3,p.y-uy*5-ux*3);ctx.stroke();}ctx.restore();}
 if(a&&!a.duel){ctx.save();const q=Math.max(0,Math.min(1,1-a.left/a.total));if([c.shot.name,c.pierce.name,c.counter.name,c.rapid.name,c.cross.name,c.mark.name].includes(a.name)){ctx.strokeStyle=a.left<=c.parryWindow?'#fff3bf':'#d6a56b';ctx.lineWidth=a.name===c.pierce.name?3:1.5;ctx.setLineDash([6,4]);ctx.beginPath();ctx.moveTo(a.originX,a.originY);ctx.lineTo(a.line?.x2??a.x,a.line?.y2??a.y);ctx.stroke();ctx.setLineDash([]);if(a.line){ctx.globalAlpha=.24;ctx.strokeStyle='#e6a76a';ctx.lineWidth=a.radius*2;ctx.beginPath();ctx.moveTo(a.line.x1,a.line.y1);ctx.lineTo(a.line.x2,a.line.y2);ctx.stroke();ctx.globalAlpha=1;}}for(const z of (a.zones||[]).slice(1)){ctx.fillStyle='#d2403033';ctx.strokeStyle='#ffd09a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(z.x,z.y,z.radius,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle=a.left<=c.parryWindow?'#fff3bf':'#ff7255';ctx.lineWidth=3;ctx.beginPath();ctx.arc(z.x,z.y,z.radius-3,-Math.PI/2,-Math.PI/2+Math.PI*2*q);ctx.stroke();}ctx.restore();}
 if(a&&!a.duel&&a.name!==c.trap.name){for(const z of a.line?[{x:a.line.x2,y:a.line.y2}]:(a.zones||[a]))huntsmanDrawArrow(a,z);}
 if(b.release){const a=b.release.a;ctx.save();ctx.globalAlpha=Math.min(1,b.release.t/.16);ctx.strokeStyle='#fff1bd';ctx.lineWidth=2.2;for(const z of a.line?[{x:a.line.x2,y:a.line.y2}]:(a.zones||[a])){ctx.beginPath();ctx.moveTo(a.originX,a.originY);ctx.lineTo(z.x,z.y);ctx.stroke();}ctx.restore();}
 if(b.veilUntil>b.elapsed){ctx.save();ctx.fillStyle='#8ebc9f20';ctx.strokeStyle='#9fd8a6';ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(e.x,e.y,e.r+7,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
 for(const t of b.traps||[])huntsmanDrawTrapGround(t,b.elapsed);
}

function huntsmanDrawTrapGround(t,elapsed){
 const armed=elapsed>=t.armAt,r=t.radius,pulse=.5+.5*Math.sin(elapsed*9),color=armed?'#ffbb4d':'#fff0ad';
 ctx.save();ctx.fillStyle=armed?'#a84a1d70':'#92703155';ctx.strokeStyle='#24150e';ctx.lineWidth=5;ctx.beginPath();ctx.arc(t.x,t.y,r,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.strokeStyle=color;ctx.lineWidth=2.8;ctx.stroke();
 ctx.setLineDash([4,5]);ctx.globalAlpha=.6+.35*pulse;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(t.x,t.y,r+4,0,Math.PI*2);ctx.stroke();ctx.restore();
}
function huntsmanDrawTrapMarkers(s){
 if(!huntsmanArenaActive(s))return;
 for(const e of s.enemies){if(!huntsmanOwns(e,s)||e.hp<=0)continue;const b=e.bossLab;if(!b)continue;
  for(const t of b.traps||[]){const armed=b.elapsed>=t.armAt,r=t.radius;ctx.save();ctx.translate(t.x,t.y);
   ctx.strokeStyle='#25170f';ctx.fillStyle='#3d2921';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,0,12,9,0,0,Math.PI*2);ctx.fill();ctx.stroke();
   ctx.strokeStyle=armed?'#ffcf69':'#fff1c0';ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(0,0,11,8,0,0,Math.PI*2);ctx.stroke();
   for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(Math.cos(a)*11,Math.sin(a)*8);ctx.lineTo(Math.cos(a)*6,Math.sin(a)*4);ctx.stroke();}
   ctx.fillStyle='#fff4c8';ctx.fillRect(-2,-2,4,4);ctx.font='bold 8px Rubik, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const label=armed?'TRAP':'ARMING';
   ctx.fillStyle='#231710e8';ctx.fillRect(-20,-r-13,40,11);ctx.fillStyle=armed?'#ffda80':'#fff1be';ctx.fillText(label,0,-r-7.5);ctx.restore();
  }
 }
}
