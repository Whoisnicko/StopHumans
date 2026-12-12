/* BOSS.2B R3 — Frost Inquisitor. Free Sandbox only; all tuning in data. */
const INQUISITOR_CONFIG=Object.freeze({
 title:'Heart of Eternal Winter',limit:65,limits:Object.freeze({easy:65,normal:65,veteran:55,hard:45,nightmare:45}),
 arrival:1.8,transform:.30,transformation:1.1,crystalThreshold:.72,
 crystals:Object.freeze({count:3,hpFraction:.075,reduction:.20,radius:13,spacing:47}),
 move:1.2,phase2Move:1.55,basicInterval:1.15,phase2Interval:.85,basicDamage:.9,
 recovery:2.8,phase2Recovery:2.0,interruptRecovery:1.4,
 prison:Object.freeze({name:'Glacial Prison',windup:2.4,radius:39,damage:.75,freeze:1.5}),
 lance:Object.freeze({name:'Frost Lance',windup:1.8,radius:11,damage:1.85}),
 zero:Object.freeze({name:'Absolute Zero',windup:3,radius:36,damage:1.6,freeze:1.1}),
 blow:Object.freeze({name:'Frozen Verdict',windup:2,radius:28,damage:2.35}),
 pacing:Object.freeze({phase1:Object.freeze({minStart:4.6,cdFactor:1,grace:.7}),phase2:Object.freeze({minStart:3.6,cdFactor:.82,grace:.25})}),
 counters:Object.freeze({'Glacial Prison':Object.freeze({spell:'fire',aim:'zone',hint:'FIRE ON MARKED ICE · OR BARRIER'}),'Frost Lance':Object.freeze({spell:'grasp',aim:'boss',hint:'GRASP ON BOSS · OR BARRIER'}),'Absolute Zero':Object.freeze({spell:'lightning',aim:'boss',hint:'LIGHTNING ON BOSS · OR BARRIER'}),'Frozen Verdict':Object.freeze({spell:'fire',aim:'boss',hint:'FIRE ON BOSS · OR BARRIER'})}),
 siegeWindup:1.8,rageWindup:2.5,rageSpeed:260,parryWindow:.40,parryRecovery:1.8,perfectRecovery:1
});
function inquisitorOwns(e,s){return bossLabSession(s)&&!s.momentumLab&&!s.resonanceLab&&e?.bossId==='inquisitor';}
function inquisitorCrystals(e,s){const key=e?.bossLab?.crystalKey;return key?(s.enemies||[]).filter(q=>q.inquisitorCrystal===key&&q.hp>0):[];}
function inquisitorNew(s){const c=INQUISITOR_CONFIG;return {elapsed:0,limit:bossLabLimit(c,s),mode:'arrival',left:c.arrival,phase:1,warning:0,cast:null,target:null,facing:-1,shieldUntil:0,abilityAt:2.2,cycle:0,crystalsSpawned:false,crystalKey:null,magicCycle:0,magicLast:{},magicNextAt:0};}
function inquisitorSpawnCrystals(e,s){
 const c=INQUISITOR_CONFIG.crystals,b=e.bossLab;if(b.crystalsSpawned)return;
 b.crystalsSpawned=true;b.crystalKey='inquisitor-'+Math.random().toString(36).slice(2);
 const W=worldW(),r=c.radius,baseX=Math.max(WALL_X+r+45,Math.min(W-r-65,e.x));
 const spots=[[-c.spacing,0],[c.spacing,-c.spacing],[c.spacing,c.spacing]];
 for(let i=0;i<c.count;i++){
  const [dx,dy]=spots[i],x=Math.max(WALL_X+r+4,Math.min(W-r-4,baseX+dx)),y=fieldY(e.y+dy,r+4,WORLD_H-r-4),hp=Math.max(1,Math.ceil(e.maxHp*c.hpFraction));
  s.enemies.push({kind:'frostSentinel',inquisitorCrystal:b.crystalKey,x,y,anchorX:x,anchorY:y,hp,maxHp:hp,r,sp:0,dmg:0,armor:0,cd:999,root:0,flash:0,ph:0});
 }
 bossLabAnnounce(e,'GLACIAL AEGIS · BREAK THE CRYSTALS');
}
function inquisitorCrystalStep(q,s){
 if(!q.inquisitorCrystal)return false;
 const owner=(s.enemies||[]).find(e=>e.hp>0&&inquisitorOwns(e,s)&&e.bossLab?.crystalKey===q.inquisitorCrystal);
 if(!owner)q.hp=0;
 q.x=q.anchorX;q.y=q.anchorY;q.kbv=0;q.moving=false;delete q.heroKbx;delete q.heroKby;return true;
}
function inquisitorCleanup(s){for(const q of s.enemies||[])if(q.inquisitorCrystal&&!s.enemies.some(e=>e.hp>0&&inquisitorOwns(e,s)&&e.bossLab?.crystalKey===q.inquisitorCrystal))q.hp=0;}
function inquisitorDamageFactor(e,s){return 1-INQUISITOR_CONFIG.crystals.reduction*inquisitorCrystals(e,s).length;}
function inquisitorTarget(e,targets){return bossLabChooseTarget(e,S,targets);}
function inquisitorCluster(targets,r){let best=null,score=-1;for(const u of targets){if(infusionHidden(u))continue;const n=targets.filter(v=>!infusionHidden(v)&&Math.hypot(v.x-u.x,v.y-u.y)<=r+radius(v)).length;if(n>score){score=n;best=u;}}return best;}
function inquisitorMagicDuel(s){return s?.hero?.classId==='sorcerer';}
// Timing is based only on authored spell cooldowns, never current player mana, cooldown or loadout.
function inquisitorPace(b){return b.phase===2?INQUISITOR_CONFIG.pacing.phase2:INQUISITOR_CONFIG.pacing.phase1;}
function inquisitorCounterInterval(def,b){
 const spell=INQUISITOR_CONFIG.counters[def.name]?.spell,p=inquisitorPace(b);
 const cd=typeof SPELL_DATA!=='undefined'?SPELL_DATA[spell]?.cd:undefined;
 return (Number.isFinite(cd)?cd:({fire:8,grasp:12,lightning:6}[spell]||0))*p.cdFactor+p.grace;
}
function inquisitorMagicPick(b){
 const c=INQUISITOR_CONFIG,seq=b.phase===2?[c.zero,c.prison,c.lance]:[c.prison,c.lance,c.zero];
 if(b.elapsed+1e-6<(b.magicNextAt||0))return null;
 for(let i=0;i<seq.length;i++){
  const index=((b.magicCycle||0)+i)%seq.length,def=seq[index],key=c.counters[def.name].spell,last=b.magicLast?.[key];
  if(Number.isFinite(last)&&b.elapsed-last+1e-6<inquisitorCounterInterval(def,b))continue;
  b.magicCycle=(index+1)%seq.length;return def;
 }
 return null;
}
function inquisitorCounterHint(e){return e?.bossLab?.cast?.counter?.hint||'DODGE / STATIONARY PARRY';}
function inquisitorClash(e,source,x,y,label){
 const b=e.bossLab;b.clash={x,y,source,left:.8,total:.8,fromX:e.x,fromY:e.y,label};
 S.fx.push({k:'ring',x,y,r:30,c:source==='fire'?'m':'soul',t:.65,T:.65});
 floatText(x,y-25,label,'gold',12);sfx(source==='barrier'?'arcaneBlock':'clank');
}
function inquisitorCancel(e,source,x=e.x,y=e.y){
 const b=e.bossLab;b.cast=null;b.mode='hunt';b.abilityAt=Math.max(b.elapsed+INQUISITOR_CONFIG.interruptRecovery,b.magicNextAt||0);
 inquisitorClash(e,source,x,y,source==='fire'?'ICE SHATTERED':'SPELL CLASH');
 bossLabAnnounce(e,'INTERRUPTED · '+source.toUpperCase());return true;
}
function inquisitorFireCounter(target,r,s){
 if(!inquisitorMagicDuel(s))return 0;let count=0;
 for(const e of s.enemies||[]){if(!inquisitorOwns(e,s)||e.hp<=0)continue;const a=e.bossLab?.cast;if(a?.counter?.aim==='zone'&&a.counter.spell==='fire'&&Math.hypot(a.x-target.x,a.y-target.y)<=r){inquisitorCancel(e,'fire',a.x,a.y);count++;}}
 for(const u of s.units||[]){const own=u.inquisitorFreeze;if(!own||u.down||u.hp<=0)continue;if((s.fightT||0)>=own.until||!(u.frostUntil>(s.fightT||0))){delete u.inquisitorFreeze;continue;}if(Math.hypot(u.x-target.x,u.y-target.y)>r+radius(u))continue;
 if((u.frostUntil||0)<=own.until+1e-6){u.frostUntil=Math.max(own.prior||0,s.fightT||0);floatText(u.x,u.y-28,'THAWED','gold',11);count++;}delete u.inquisitorFreeze;}
 return count;
}
function inquisitorCast(e,d,u){
 const b=e.bossLab,c=INQUISITOR_CONFIG;b.mode='cast';
 const a=b.cast={name:d.name,x:u.x,y:u.y,left:d.windup,total:d.windup,radius:d.radius,factor:d.damage,freeze:d.freeze||0,target:u,single:d===c.blow,damage:0};
 if(inquisitorMagicDuel(S)){a.counter=c.counters[d.name]||null;if(a.counter){(b.magicLast||={})[a.counter.spell]=b.elapsed;b.magicNextAt=b.elapsed+inquisitorPace(b).minStart;}}
 if(d===c.lance)a.line=huntsmanRay(e.x,e.y,u.x-e.x,u.y-e.y);
 if(d===c.zero){
  // Three nonoverlapping fixed zones. At least one lateral safe route remains.
  const W=worldW(),r=d.radius,x=Math.max(WALL_X+r+5,Math.min(W-r-5,u.x)),y=fieldY(u.y,r,WORLD_H-r);
  a.zones=[{x,y,radius:r},{x:Math.max(WALL_X+r+5,x-95),y:fieldY(y-60,r,WORLD_H-r),radius:r},{x:Math.min(W-r-5,x+95),y:fieldY(y+60,r,WORLD_H-r),radius:r}].filter((z,i,v)=>v.findIndex(k=>Math.hypot(k.x-z.x,k.y-z.y)<r*1.5)===i);
 }
 bossLabAnnounce(e,'PREPARING '+d.name.toUpperCase());
}
function inquisitorTryInterrupt(e,source,s){
 if(!inquisitorOwns(e,s)||e.hp<=0||!['fire','lightning','grasp','frost','provoke'].includes(source))return false;
 const b=e.bossLab;if(!b?.cast||b.mode!=='cast')return false;
 // Provoke redirects only; spell hits or actual control cancel the channel.
 if(source==='provoke')return false;
 if(b.cast.counter&&(b.cast.counter.aim!=='boss'||b.cast.counter.spell!==source))return false;
 return inquisitorCancel(e,source);
}
function inquisitorImpact(e,a,u){
 if(heroIsTarget(u)&&bossLabParryHit(e,a,u,S))return;
 if(heroIsTarget(u)&&martialInvulnerable())return;
 const shieldBefore=u.arcaneShieldTime>0?u.arcaneShield||0:0;
 const d=heroDamageTarget(u,ashEnemyAttack(e)*a.factor);
 const blocked=!!a.counter&&shieldBefore>0&&d<=0&&(u.arcaneShield||0)<shieldBefore;
 if(blocked){inquisitorClash(e,'barrier',u.x,u.y,'ICE BLOCKED');return;}
 if(d>0){u.flash=.15;feelNumber(u.x,u.y-radius(u)-10,d,'ally');feelImpact(u.x,u.y,'steel',u,0,true);}
 if(a.freeze&&u.hp>0&&!u.down&&!sandboxGod()){
  const prior=u.frostUntil||0,until=(S.fightT||0)+a.freeze;
  if(a.counter&&until>=prior){const prev=u.inquisitorFreeze;u.inquisitorFreeze={until,prior:prev&&prior<=prev.until+1e-6?prev.prior:prior};}
  u.frostUntil=Math.max(prior,until);frostClearMotion(u);
  if(heroIsTarget(u)){heroStopMove(u);WarlordPrecision.clear(u);if(u.martial){u.martial.charge=null;u.martial.storm=null;}}
  floatText(u.x,u.y-30,'FROZEN','soul',11);
 }
}
function inquisitorAdvance(e,dt){
 if(!inquisitorOwns(e,S)||e.hp<=0)return false;
 const c=INQUISITOR_CONFIG,b=e.bossLab||(e.bossLab=inquisitorNew(S));b.elapsed+=dt;e.moving=false;if(b.clash){b.clash.left-=dt;if(b.clash.left<=0)b.clash=null;}
 const targets=bossLabTargets(S),target=inquisitorTarget(e,targets);
 if(!b.mode.startsWith('rage')){
  const remain=b.limit-b.elapsed;for(const mark of [15,5])if(remain<=mark&&(!b.warning||mark<b.warning)){b.warning=mark;bossLabAnnounce(e,'ENRAGE IN '+mark+'s');break;}
  if(remain<=0){b.mode='rageWindup';b.left=c.rageWindup;b.cast=null;e.kbv=0;delete e.heroKbx;delete e.heroKby;bossLabAnnounce(e,'FINAL CHARGE');}
  else if(b.mode!=='arrival'&&b.phase===1&&e.hp<=e.maxHp*c.transform){b.phase=2;b.mode='transform';b.left=c.transformation;b.cast=null;b.abilityAt=b.elapsed+c.transformation+.45;bossLabAnnounce(e,'ICE REVENANT');S.fx.push({k:'ring',x:e.x,y:e.y,r:75,c:'soul',t:.9,T:.9});}
  else if(b.mode!=='arrival'&&!b.crystalsSpawned&&e.hp<=e.maxHp*c.crystalThreshold)inquisitorSpawnCrystals(e,S);
 }
 if(b.mode==='rageWindup'){b.left-=dt;if(b.left<=0)b.mode='rageCharge';return true;}
 if(b.mode==='rageCharge'){const goal=WALL_X+e.r+2;e.x=Math.max(goal,e.x-c.rageSpeed*dt);e.moving=true;if(e.x<=goal+.01)bossLabDestroy(e);return true;}
 if(b.mode==='arrival'||b.mode==='transform'){b.left-=dt;if(b.left<=0)b.mode='hunt';return true;}
 const controlled=spellEnemyRooted(e)||ascensionControlled(e);
 if(b.cast){
  const a=b.cast;if(controlled&&!a.counter){inquisitorTryInterrupt(e,'grasp',S);return true;}
  a.left-=dt;if(a.left>0)return true;
  b.cast=null;b.mode='hunt';b.abilityAt=Math.max(b.elapsed+(b.phase===2?c.phase2Recovery:c.recovery),b.magicNextAt||0);
  for(const u of targets)if((!a.single||a.target===u)&&bossLabCastContains(a,u))inquisitorImpact(e,a,u);
  for(const z of a.zones||[a])S.fx.push({k:'ring',x:z.x,y:z.y,r:z.radius,c:'soul',t:.45,T:.45});e.lunge=.18;sfx('clash');return true;
 }
 if(targets.length){
  if(b.mode==='siege'||b.mode==='siegeWindup'){b.mode='hunt';b.left=0;}
  if(!target||controlled)return true;
  const d=Math.hypot(target.x-e.x,target.y-e.y),contact=e.r+radius(target)+3;
  if(b.elapsed>=b.abilityAt){
   const hero=targets.find(u=>heroIsTarget(u)&&!infusionHidden(u)),seq=b.phase===2?[c.zero,c.lance,c.prison,c.blow]:[c.prison,c.lance,c.zero,c.blow];
   const magic=inquisitorMagicDuel(S);let def=magic?inquisitorMagicPick(b):seq[b.cycle%seq.length];if(!magic)b.cycle++;
   if(def===c.blow&&(!hero||Math.hypot(hero.x-e.x,hero.y-e.y)>contact+10))def=c.lance;
   if(def){const aim=def===c.blow?hero:def===c.prison||def===c.zero?inquisitorCluster(targets,def.radius)||target:target;inquisitorCast(e,def,aim);return true;}
  }
  if(d<=contact){if(!heroIsTarget(target)){e.cd=(e.cd||0)-dt;if(e.cd<=0){e.cd=b.phase===2?c.phase2Interval:c.basicInterval;inquisitorImpact(e,{factor:c.basicDamage,freeze:0},target);e.lunge=.15;}}}
  else bossLabMove(e,target.x,target.y,e.sp*(b.phase===2?c.phase2Move:c.move)*spellEnemySpeedFactor(e),dt);
  return true;
 }
 if(controlled)return true;
 const goal=WALL_X+e.r+2;if(e.x>goal+.5){b.mode='siege';bossLabMove(e,goal,e.y,e.sp*c.move,dt);return true;}
 if(b.mode!=='siegeWindup'){b.mode='siegeWindup';b.left=c.siegeWindup;bossLabAnnounce(e,'NEXUS EXECUTION');return true;}b.left-=dt;if(b.left<=0)bossLabDestroy(e);return true;
}
function inquisitorDrawCrystal(q){
 const x=q.x,y=q.y,r=q.r,ratio=Math.max(0,q.hp/q.maxHp);ctx.save();ctx.translate(x,y);
 ctx.fillStyle='#0d2439bb';ctx.beginPath();ctx.ellipse(0,8,r+6,7,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=q.flash>0?'#ffffff':'#79d6ef';ctx.strokeStyle='#e1faff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-r*1.7);ctx.lineTo(r*.70,-2);ctx.lineTo(r*.38,r*.8);ctx.lineTo(-r*.38,r*.8);ctx.lineTo(-r*.70,-2);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#326b9c';ctx.beginPath();ctx.moveTo(0,-r*1.7);ctx.lineTo(0,r*.8);ctx.lineTo(-r*.70,-2);ctx.closePath();ctx.fill();
 ctx.fillStyle='#162334';ctx.fillRect(-r,-r*1.7-7,r*2,4);ctx.fillStyle='#88eaff';ctx.fillRect(-r,-r*1.7-7,r*2*ratio,4);ctx.restore();
}
function inquisitorDraw(e,s){
 const b=e.bossLab;if(!b)return;const crystals=inquisitorCrystals(e,s);ctx.save();
 if(crystals.length){ctx.strokeStyle='#a5e8ff';ctx.globalAlpha=.6;ctx.lineWidth=1.8;for(const q of crystals){ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(q.x,q.y);ctx.stroke();}ctx.globalAlpha=.8;ctx.beginPath();ctx.ellipse(e.x,e.y,e.r+10,e.r+10,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
 const a=b.cast;if(a){const q=Math.max(0,Math.min(1,1-a.left/a.total));ctx.fillStyle='#4bd8ff38';ctx.strokeStyle='#b1eeff';ctx.lineWidth=2;
 if(a.line){const l=a.line;ctx.globalAlpha=.24;ctx.lineWidth=a.radius*2;ctx.beginPath();ctx.moveTo(l.x1,l.y1);ctx.lineTo(l.x2,l.y2);ctx.stroke();ctx.globalAlpha=1;ctx.lineWidth=1.5;ctx.setLineDash([5,4]);ctx.stroke();ctx.setLineDash([]);}
 else for(const z of a.zones||[a]){ctx.beginPath();ctx.arc(z.x,z.y,z.radius,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.lineWidth=3;ctx.beginPath();ctx.arc(z.x,z.y,z.radius-3,-Math.PI/2,-Math.PI/2+Math.PI*2*q);ctx.stroke();ctx.lineWidth=2;}
 }
 if(b.clash){const f=b.clash,q=Math.max(0,Math.min(1,f.left/f.total)),color=f.source==='fire'?'#ffc16a':f.source==='grasp'?'#cfb4ff':'#e4faff';ctx.save();ctx.globalAlpha=q;ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(f.x,f.y,12+(1-q)*28,0,Math.PI*2);ctx.stroke();if(f.source!=='barrier'){ctx.beginPath();ctx.moveTo(f.fromX,f.fromY);ctx.lineTo(f.x,f.y);ctx.stroke();}for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=8+(1-q)*26;ctx.beginPath();ctx.moveTo(f.x+Math.cos(a)*rr,f.y+Math.sin(a)*rr);ctx.lineTo(f.x+Math.cos(a)*(rr+8),f.y+Math.sin(a)*(rr+8));ctx.stroke();}ctx.restore();}
 if(b.phase===2){ctx.strokeStyle='#a4e5ff';ctx.lineWidth=3;ctx.globalAlpha=.72;ctx.beginPath();ctx.ellipse(e.x,e.y+e.r*.55,e.r+13,e.r*.6,0,0,Math.PI*2);ctx.stroke();}
 ctx.restore();
}
