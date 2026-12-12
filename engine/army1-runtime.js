/* ARMY.1: opt-in on dedicated lab page; Free Sandbox only. */
(()=>{'use strict';
const D=window.ARMY1_DATA;if(!D)return;
const active=()=>typeof S!=='undefined'&&!!S?.sandbox&&!academyActive()&&!!S.army1;
const alive=u=>!!u&&u.hp>0&&!u.down;
const near=(a,b,r)=>Math.hypot(a.x-b.x,a.y-b.y)<=r;
const now=()=>S.fightT||0;
const el=id=>document.getElementById(id);
let events=[],snapshot=null,lastUi=0,progressProfile=null,progressOK=true,checkpointRevision=0,checkpointOK=true;
function log(message){events.push(message);if(events.length>30)events.shift();if(el('army1log'))el('army1log').textContent=events.join('\n');}
function announce(e,msg){floatText(e.x,e.y-42,msg,'gold',12);log(msg);}
function allies(e,r){return S.enemies.filter(u=>u!==e&&alive(u)&&!u.army2Aux&&!u.army1Flight&&near(u,e,r));}
function guardians(e,r){return S.units.filter(u=>alive(u)&&!infusionHidden(u)&&near(u,e,r));}
function choose(e,d){
 if(['phoenix','siege','artillery','bell'].includes(e.army1Id))return {x:WALL_X,y:e.y};
 if(['ashbreaker','relic'].includes(e.army1Id))return e.x<=WALL_X+e.r+d.range?{x:WALL_X,y:e.y}:null;
 if(e.army1Id==='saint'){const corpses=(S.catCorpses||[]).filter(c=>!c.army1Id&&c.until>now()+d.cast&&near(c,e,d.range)).sort((a,b)=>b.maxHp-a.maxHp).slice(0,d.maxTargets);if(!e.army4Revived&&corpses.length)return {x:e.x,y:e.y,corpses};const t=allies(e,d.range).filter(u=>u.hp<u.maxHp*.88).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];return t?{x:t.x,y:t.y,heal:t}:null;}
 if(['frost','captain','drummer'].includes(e.army1Id))return allies(e,d.range).length?{x:e.x,y:e.y}:null;
 if(e.army1Id==='root')return {x:e.x,y:e.y};
 const units=guardians(e,d.range);
 if(e.army1Id==='inquisitor')return units.sort((a,b)=>Number(['A','B','N'].includes(b.type))-Number(['A','B','N'].includes(a.type))||a.x-b.x||dist(a,e)-dist(b,e))[0]||null;
 if(e.army1Id==='archbishop')return units.filter(u=>!(u.army4SilenceGrace>now())).sort((a,b)=>units.filter(u=>near(u,b,d.radius)).length-units.filter(u=>near(u,a,d.radius)).length||dist(a,e)-dist(b,e))[0]||null;
 if(e.army1Id==='icearcher')return units.filter(u=>['L','W','K'].includes(u.type)).sort((a,b)=>Number(b.type==='L')-Number(a.type==='L')||dist(a,e)-dist(b,e))[0]||null;
 if(e.army1Id==='binder')return units.filter(u=>!locked(u)&&!(u.army3LockGrace>now())).sort((a,b)=>b.lvl-a.lvl||b.maxHp-a.maxHp||dist(a,e)-dist(b,e))[0]||null;
 if(e.army1Id==='conduit')return units.sort((a,b)=>units.filter(u=>near(u,b,d.jump)).length-units.filter(u=>near(u,a,d.jump)).length||dist(a,e)-dist(b,e))[0]||null;
 if(e.army1Id==='priest')return units.sort((a,b)=>Number(b.type==='M')-Number(a.type==='M')||b.lvl-a.lvl||dist(a,e)-dist(b,e))[0]||null;
 if(e.army1Id==='vanguard')return units.sort((a,b)=>Number(b.arcaneShield>0)-Number(a.arcaneShield>0)||b.maxHp-a.maxHp||dist(a,e)-dist(b,e))[0]||null;
 if(e.army1Id==='alchemist')return units.sort((a,b)=>units.filter(u=>near(u,b,d.radius)).length-units.filter(u=>near(u,a,d.radius)).length||dist(a,e)-dist(b,e))[0]||null;
 if(e.army1Id==='falcon'){if(e.army2Pet&&alive(e.army2Pet))return null;return units.filter(u=>['A','B','N'].includes(u.type)).sort((a,b)=>a.x-b.x||a.hp/a.maxHp-b.hp/b.maxHp)[0]||(e.army2NexusFalcon?{x:WALL_X,y:e.y}:null);}
 if(e.army1Id==='pathfinder')return units.filter(u=>['A','B','N','M'].includes(u.type)).sort((a,b)=>a.x-b.x||a.hp/a.maxHp-b.hp/b.maxHp)[0]||null;
 if(e.army1Id==='purifier')return units.filter(u=>['L','W','K'].includes(u.type)).sort((a,b)=>dist(a,e)-dist(b,e))[0]||null;
 if(e.army1Id==='dragon')return units.filter(u=>u.type==='M').sort((a,b)=>b.lvl-a.lvl||dist(a,e)-dist(b,e))[0]||null;
 if(e.army1Id==='exorcist')return units.filter(u=>['B','N'].includes(u.type)).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp||dist(a,e)-dist(b,e))[0]||null;
 if(e.army1Id==='blight')return units.sort((a,b)=>units.filter(u=>near(u,b,d.radius)).length-units.filter(u=>near(u,a,d.radius)).length||dist(a,e)-dist(b,e))[0]||null;
 return null;
}
function status(u,key,duration,value){u.army1Effects??={};const old=u.army1Effects[key];const low=['walk','rate','defense'].includes(key);if(old?.until>now()&&(low?old.value<value:old.value>value))return;u.army1Effects[key]={until:now()+duration,value};}
function value(u,key,fallback=1){const x=u?.army1Effects?.[key];if(!active())return fallback;let v=x?.until>now()?x.value:fallback;if(key==='walk'||key==='rate'){if(locked(u))return 0;if(linked(u))v=Math.min(v,D.dragon.slow);}if(key==='speed'&&u?.army1Id==='revenant'&&u.army3Broken)v*=D.revenant.speed;if(key==='attack'&&holyAura(u))v=Math.max(v,D.standard.attack);return v;}
function aux(e,kind,hp){const p={kind:'sol',army2Aux:kind,army2Owner:e,hp,maxHp:hp,x:e.x,y:e.y,r:8,dmg:0,sp:0,range:0,armor:0,cd:0,root:0,flash:0,ph:0};S.enemies.push(p);return p;}
function locked(u){const p=u?.army3Prison;return active()&&alive(p)&&p.army2Aux==='prison'&&p.army3Due>now()&&alive(u);}
function silenced(u){return active()&&u?.army1Effects?.silence?.until>now();}
function holyAura(u){return !!u&&!u.army2Aux&&!u.army1Flight&&S.enemies.includes(u)&&S.enemies.some(e=>e!==u&&alive(e)&&e.army1Id==='standard'&&!spellEnemyRooted(e)&&near(u,e,D.standard.range));}
function linked(u){const p=u?.army3Anchor;return active()&&alive(p)&&p.army3Due>now()&&alive(p.army2Owner)&&alive(u);}
function valid(t,e,d){return alive(t)&&S.units.includes(t)&&!infusionHidden(t)&&near(e,t,d.range);}
function hitGuardian(t,amount){if(!alive(t))return 0;const dealt=heroDamageTarget(t,guardianDamage(t,amount));if(dealt>0){feelNumber(t.x,t.y-radius(t)-10,dealt,'ally');t.flash=.15;}return dealt;}
function finish(e,d,c){
 const id=e.army1Id,t=c.target;
 if(id==='saint'){if(t.heal){const u=t.heal;if(alive(u)&&near(u,e,d.range)){const before=u.hp;u.hp=Math.min(u.maxHp,u.hp+u.maxHp*d.heal);announce(e,'HOLY HEAL +'+Math.round(u.hp-before));}return;}let count=0;for(const corpse of t.corpses||[]){const i=(S.catCorpses||[]).indexOf(corpse);if(i<0||corpse.until<=now()||!near(corpse,e,d.range)||corpse.army1Id)continue;S.catCorpses.splice(i,1);const {until,...q}=corpse;S.enemies.push({...q,hp:q.maxHp*d.reviveFactor,cd:.3,flash:0,root:0,ph:0,catResurrected:true});S.fx.push({k:'ring',x:q.x,y:q.y,r:32,c:'gold',t:.7,T:.7});count++;}if(count){e.army4Revived=true;if(typeof challengeEvent==='function')challengeEvent('resurrection');}announce(e,'RESURRECTION ×'+count);return;}
 if(id==='bell'){hitAltar(d.nexus);announce(e,'JUDGMENT −'+d.nexus+' HP');return;}
 if(id==='relic'){e.breached=true;e.hp=0;hitAltar(d.nexus);announce(e,'RELIC BREACH −'+d.nexus+' HP');return;}
 if(id==='inquisitor'&&valid(t,e,d)){hitGuardian(t,t.maxHp*(['A','B','N'].includes(t.type)?d.holyDamage:d.damage));S.fx.push({k:'zap',x1:e.x,y1:e.y,x2:t.x,y2:t.y,t:.28,T:.28});announce(e,'HOLY VERDICT');return;}
 if(id==='archbishop'){const hit=S.units.filter(u=>alive(u)&&!infusionHidden(u)&&near(u,c,d.radius)&&!(u.army4SilenceGrace>now()));for(const u of hit){status(u,'silence',d.duration,1);u.army4SilenceGrace=now()+d.duration+d.grace;}S.fx.push({k:'ring',x:c.x,y:c.y,r:d.radius,c:'soul',t:.8,T:.8});announce(e,'SILENCE ×'+hit.length);return;}
 if(id==='inquisitor'){announce(e,'TARGET LOST');return;}
 if(id==='siege'){const p=e.army3Crystal;if(alive(p)){p.army2Aux='siegebolt';p.army3Target={x:WALL_X,y:e.y};p.army3Due=now()+10;announce(e,'GLACIAL CRYSTAL RELEASED');}return;}
 if(id==='artillery'){const p=aux(e,'emberbolt',Math.max(1,e.maxHp*.45));p.army3Target={x:WALL_X,y:e.y};p.army3Due=now()+10;announce(e,'EMBER ARTILLERY FIRED');return;}
 if(id==='ashbreaker'){e.breached=true;e.hp=0;hitAltar(d.nexus);explode(e);announce(e,'ASH BREACH −1 HP');return;}
 if(id==='drummer'){const targets=allies(e,d.range);for(const u of targets)status(u,'attack',d.duration,d.attack);announce(e,'WAR DRUM ×'+targets.length);return;}
 if(id==='conduit'){if(!valid(t,e,d))return;const hit=[t];while(hit.length<d.maxTargets){let from=null,n=null,best=Infinity;for(const last of hit){for(const u of S.units){if(!alive(u)||infusionHidden(u)||hit.includes(u))continue;const distance=dist(u,last);if(distance<=d.jump&&distance<best){best=distance;from=last;n=u;}}}if(!n)break;hit.push(n);S.fx.push({k:'line',x1:from.x,y1:from.y,x2:n.x,y2:n.y,c:'soul',t:.6,T:.6});}for(const u of hit){status(u,'walk',d.duration,d.walk);status(u,'rate',d.duration,d.rate);}announce(e,'GLACIAL CHAIN ×'+hit.length);return;}
 if(id==='alchemist'){const hit=S.units.filter(u=>alive(u)&&!infusionHidden(u)&&near(u,c,d.radius));for(const u of hit)status(u,'mark',d.duration,d.markDamage);S.fx.push({k:'ring',x:c.x,y:c.y,r:d.radius,c:'m',t:.8,T:.8});announce(e,'CORROSIVE ASH ×'+hit.length);return;}
 if(id==='icearcher'&&valid(t,e,d)){hitGuardian(t,t.maxHp*d.damage);if(alive(t)){status(t,'walk',d.duration,d.walk);status(t,'rate',d.duration,d.rate);}announce(e,'GLACIAL PIN');return;}
 if(id==='binder'&&valid(t,e,d)&&!locked(t)&&!(t.army3LockGrace>now())){const p=aux(e,'prison',Math.max(1,e.maxHp*d.prisonHp));p.x=t.x;p.y=t.y;p.army3Target=t;p.army3Due=now()+d.duration;t.army3Prison=p;t.army3LockGrace=p.army3Due+3;if(typeof challengeEvent==='function')challengeEvent('glacialPrison');frostClearMotion(t);announce(e,'FROZEN PRISON');return;}
 if(id==='priest'&&valid(t,e,d)){status(t,'mark',d.duration,d.markDamage);announce(e,'SEARING BRAND');return;}
 if(id==='vanguard'&&valid(t,e,d)){if(t.arcaneShield>0)t.arcaneShield*=1-d.shieldBreak;hitGuardian(t,t.maxHp*d.damage);if(alive(t))status(t,'mark',d.duration,d.markDamage);announce(e,'ARMOR BREAK');return;}
 if(['icearcher','binder','priest','vanguard'].includes(id)){announce(e,'TARGET LOST');return;}
 if(id==='root'){if(!alive(e.army2Seed)){const p=aux(e,'seed',Math.max(1,e.maxHp*d.seedHp));p.army2Due=now()+d.growth;e.army2Seed=p;announce(e,'ROOT SEED PLANTED · '+d.growth+'s');}return;}
 if(id==='falcon'){if(!alive(e.army2Pet)){const p=aux(e,'falcon',Math.max(1,e.maxHp*d.petHp));p.army2Target=t;p.army2Nexus=!S.units.includes(t);p.army2Returning=false;e.army2Pet=p;announce(e,'FALCON RELEASED');}return;}
 if(id==='pathfinder'){if(alive(t)&&S.units.includes(t)&&near(e,t,d.range)){status(t,'mark',d.duration,d.markDamage);if(typeof challengeEvent==='function')challengeEvent('hunterMark');announce(e,'HUNTER’S MARK');}return;}
 if(id==='purifier'){if(alive(t)&&S.units.includes(t)&&near(e,t,d.range)&&!infusionHidden(t)){hitGuardian(t,t.maxHp*d.damage);if(alive(t)){status(t,'walk',d.duration,0);announce(e,'ENTANGLED');}}return;}
 if(id==='phoenix'){e.army1Flight=true;e.army1FlightY=clamp(e.y,25,WORLD_H-25);announce(e,'PHOENIX RELEASED');return;}
 if(id==='frost'){const targets=allies(e,d.range).sort((a,b)=>Number(!!b.army1Cast)-Number(!!a.army1Cast)||a.hp/a.maxHp-b.hp/b.maxHp).slice(0,d.maxTargets);for(const u of targets){u.army1Shield=Math.max(u.army1ShieldUntil>now()?u.army1Shield||0:0,u.maxHp*d.shield);u.army1ShieldUntil=now()+d.duration;}announce(e,'FROST SHIELD ×'+targets.length);}
 if(id==='captain'){const targets=allies(e,d.range);for(const u of targets){status(u,'attack',d.duration,d.attack);status(u,'speed',d.duration,d.speed);}announce(e,'HUNT BUFF ×'+targets.length);}
 if(id==='blight'){const targets=S.units.filter(u=>alive(u)&&near(u,c,d.radius));for(const u of targets){status(u,'rate',d.duration,d.attack);status(u,'walk',d.duration,d.slow);}S.fx.push({k:'ring',x:c.x,y:c.y,r:d.radius,c:'leaf',t:.8,T:.8});announce(e,'BLIGHT ×'+targets.length);}
 if((id==='dragon'||id==='exorcist')&&valid(t,e,d)){
  const amount=id==='exorcist'&&t.hp/t.maxHp<d.threshold?t.hp:t.maxHp*d.damage;
  const dealt=heroDamageTarget(t,amount);if(dealt>0){feelNumber(t.x,t.y-radius(t)-10,dealt,'ally');t.flash=.15;if(id==='dragon'&&alive(t)&&!linked(t)){const p=aux(e,'anchor',Math.max(1,e.maxHp*.35));p.army3Target=t;p.army3Due=now()+d.duration;t.army3Anchor=p;}}
  S.fx.push({k:'line',x1:e.x,y1:e.y,x2:t.x,y2:t.y,c:'gold',t:.5,T:.5});announce(e,id==='dragon'?'HARPOON HIT':t.hp<=0?'SOUL BANISHED':'HOLY DAMAGE');
 }else if(id==='dragon'||id==='exorcist')announce(e,'TARGET LOST');
}
function moveToward(e,t,speed,dt){const dx=t.x-e.x,dy=t.y-e.y,dist=Math.hypot(dx,dy),step=Math.min(dist,speed*dt);if(dist>0){e.x+=dx/dist*step;e.y+=dy/dist*step;}e.moving=step>0;return dist<=speed*dt+8;}
function explode(e){if(e.army3Exploded||e.army3Chain)return;e.army3Exploded=true;const d=D.ashbreaker;for(const u of S.units.filter(u=>alive(u)&&near(u,e,d.radius)))hitGuardian(u,u.maxHp*d.damage);for(const u of allies(e,d.radius)){const amount=u.maxHp*d.friendly;const dealt=mitigate(u,amount,{});u.hp=Math.max(0,u.hp-dealt);if(u.hp<=0)u.army3Chain=true;}S.fx.push({k:'ring',x:e.x,y:e.y,r:d.radius,c:'m',t:.8,T:.8});announce(e,'ASH DETONATION');}
function onDeath(e){if(!active())return;if(e.army1Id==='ashbreaker'&&!e.breached)explode(e);if(alive(e.army3Crystal)&&e.army3Crystal.army2Aux==='crystal')e.army3Crystal.hp=0;}
function advanceAux(e,dt){
 const owner=e.army2Owner;
 if(e.army2Aux==='crystal'){if(!alive(owner)||!owner.army1Cast)e.hp=0;else{e.x=owner.x-12;e.y=owner.y;e.moving=false;}return true;}
 if(['siegebolt','emberbolt'].includes(e.army2Aux)){const d=e.army2Aux==='siegebolt'?D.siege:D.artillery;if(now()>=e.army3Due){e.hp=0;return true;}if(moveToward(e,e.army3Target,d.flightSpeed,dt)){e.hp=0;hitAltar(d.nexus);announce(e,'SIEGE BREACH −'+d.nexus+' HP');}return true;}
 if(e.army2Aux==='prison'||e.army2Aux==='anchor'){const t=e.army3Target;if(!alive(t)||now()>=e.army3Due||(e.army2Aux==='anchor'&&!alive(owner))){e.hp=0;return true;}if(e.army2Aux==='prison'){e.x=t.x;e.y=t.y;}e.moving=false;return true;}
 if(e.army2Aux==='seed'){e.moving=false;if(now()>=e.army2Due){e.hp=0;hitAltar(D.root.nexus);announce(e,'ROOT BREACH −'+D.root.nexus+' HP');}return true;}
 if(!alive(owner)){e.hp=0;return true;}
 if(e.army2Returning){if(moveToward(e,owner,D.falcon.flightSpeed,dt)){e.hp=0;announce(owner,'FALCON RETURNED');}return true;}
 const t=e.army2Target;if(!e.army2Nexus&&(!alive(t)||!S.units.includes(t)||infusionHidden(t))){e.army2Returning=true;return true;}
 if(moveToward(e,t,D.falcon.flightSpeed,dt)){
  if(e.army2Nexus){hitAltar(D.falcon.nexus);announce(owner,'FALCON BREACH −1 HP');}
  else {hitGuardian(t,t.maxHp*D.falcon.damage);announce(owner,'FALCON STRIKE');}
  e.army2Returning=true;
 }return true;
}
function squadLeader(e){return S.enemies.find(u=>alive(u)&&u.army1Id==='squad'&&u.army2Group===e.army2Group);}
function advance(e,dt){
 if(!active()||!alive(e))return false;
 if(e.army2Aux)return advanceAux(e,dt);
 if(e.army2Role==='archer'){const leader=squadLeader(e);if(leader&&!spellEnemyRooted(e)&&!(typeof warlordForcedTarget==='function'&&warlordForcedTarget(e))){const dest={x:Math.min(worldW()-e.r,leader.x+D.squad.spacing),y:fieldY(leader.y+e.army2Offset,e.r,WORLD_H-e.r)};if(dist(e,dest)>12){moveHuman(e,(dest.x-e.x)/dist(e,dest)*Math.min(dist(e,dest),e.sp*dt),(dest.y-e.y)/dist(e,dest)*Math.min(dist(e,dest),e.sp*dt),dt);return true;}}return false;}
 if(!e.army1Id||['squad','bramble','revenant','banner','standard'].includes(e.army1Id))return false;
 const d=D[e.army1Id];if(!d)return false;
 if(e.army1Flight){e.kbv=0;delete e.heroKbx;delete e.heroKby;frostClearMotion(e);e.x-=175*dt;e.moving=true;if(e.x<=WALL_X+e.r){e.breached=true;e.hp=0;hitAltar(d.nexus);announce(e,'NEXUS −'+d.nexus+' HP');}return true;}
 if(e.army1Cast){
  if(spellEnemyRooted(e)||combatDazeFactor(e)<.99||(typeof ascensionControlled==='function'&&ascensionControlled(e))||(e.army1Id==='siege'&&!alive(e.army3Crystal))){if(e.army3Crystal?.army2Aux==='crystal')e.army3Crystal.hp=0;delete e.army1Cast;globalThis.ArmyDirector?.castEnded(e);e.army1Ready=now()+d.cooldown;announce(e,'INTERRUPTED');return true;}
  e.army1Cast.left-=dt;if(e.army1Id==='bell'){const c=e.army1Cast,n=Math.min(d.tolls,Math.floor((c.total-Math.max(0,c.left))/(c.total/d.tolls)+1e-7));while((c.tolls||0)<n){c.tolls=(c.tolls||0)+1;announce(e,'JUDGMENT BELL '+c.tolls+'/'+d.tolls);if(typeof sfx==='function')sfx('horn');}}if(e.army1Cast.left<=0){const c=e.army1Cast;delete e.army1Cast;globalThis.ArmyDirector?.castEnded(e);e.army1Ready=now()+d.cooldown;finish(e,d,c);}return true;
 }
 if(spellEnemyRooted(e)||(typeof ascensionControlled==='function'&&ascensionControlled(e))||now()<(e.army1Ready??1.2)||(e.army1Id==='root'&&alive(e.army2Seed)))return false;
 const t=choose(e,d);if(!t){if(e.army1Id==='relic'&&!guardians(e,e.r+22).some(u=>u.x<e.x)){const target={x:WALL_X+e.r+2,y:e.y};if(e.x>target.x){moveHuman(e,-Math.min(e.x-target.x,e.sp*dt),0,dt);return true;}}return false;}
 if(globalThis.ArmyDirector&&!globalThis.ArmyDirector.mayCast(S,e,t))return false;
 globalThis.ArmyDirector?.castStarted(S,e,t);
 const duration=e.army1Id==='saint'&&t.heal?d.healCast:d.cast;e.army1Cast={left:duration,total:duration,target:t,x:t.x,y:t.y};if(e.army1Id==='siege'){const p=aux(e,'crystal',Math.max(1,e.maxHp*d.crystalHp));p.x=e.x-12;e.army3Crystal=p;}frostClearMotion(e);announce(e,d.name+' · CAST');return true;
}
function mitigate(e,amount,o){
 if(!active())return amount;if(e.army1Flight)return 0;
 if(amount<=0)return amount;
 if(e.army2Aux==='prison'&&o?.army1Fire)return Math.max(amount,e.hp);
 if(e.army1Id==='revenant'){const d=D.revenant;if(!e.army3Broken){e.army3Shell??=e.maxHp*d.shell;const absorbed=Math.min(e.army3Shell,o?.army1Fire?e.army3Shell:amount*d.resist);e.army3Shell-=absorbed;if(e.army3Shell<=1e-6){e.army3Broken=true;announce(e,'GLACIAL ARMOR BROKEN');}if(!o?.army1Fire)amount-=absorbed;}else amount*=d.exposed;}
 if(!e.army2Aux){const frost=S.enemies.some(u=>u!==e&&alive(u)&&u.army1Id==='banner'&&!spellEnemyRooted(u)&&near(e,u,D.banner.range));amount*=Math.min(frost?D.banner.defense:1,holyAura(e)?D.standard.defense:1);}
 if(e.army1Id==='bramble'&&o?.army2Projectile){return 0;}
 if(e.army2Role==='archer'&&o?.army2Projectile){const l=squadLeader(e);if(l&&o.source&&o.source.x<l.x&&near(e,l,90)){const blocked=amount*D.squad.protection;l.hp=Math.max(0,l.hp-blocked);return amount-blocked;}}

 if(e.army1ShieldUntil>now()&&e.army1Shield>0&&amount>0){if(o?.army1Fire){e.army1Shield=0;announce(e,'FROST SHIELD SHATTERED');}else{const blocked=Math.min(amount,e.army1Shield);e.army1Shield-=blocked;return amount-blocked;}}return amount;
}
function resetEffects(){for(const u of [...(S.units||[]),...(S.bench||[]).filter(Boolean)]){delete u.army1Effects;delete u.army3Prison;delete u.army3Anchor;delete u.army3LockGrace;delete u.army4SilenceGrace;}}
function magicFactor(u){return silenced(u)&&['A','M'].includes(u.type)?D.archbishop.magic:1;}
function guardianDamage(u,amount){return active()&&S.units.includes(u)?amount*value(u,'mark'):amount;}
function draw(ctx){
 if(!active()||S.phase!=='fight')return;
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 10px system-ui';
 for(const e of S.enemies){if(!alive(e))continue;const d=D[e.army1Id];if(e.army2Aux){ctx.fillStyle=e.army2Aux==='seed'?'#9ce06b':['crystal','siegebolt','prison'].includes(e.army2Aux)?'#9de4ff':e.army2Aux==='emberbolt'?'#ff9d50':'#dbc18b';ctx.strokeStyle=ctx.fillStyle;ctx.beginPath();ctx.arc(e.x,e.y,e.r+4,0,Math.PI*2);ctx.stroke();ctx.beginPath();if(e.army2Aux==='seed'){ctx.ellipse(e.x,e.y,5,8,-.45,0,Math.PI*2);}else if(e.army2Aux!=='falcon'){ctx.moveTo(e.x,e.y-12);ctx.lineTo(e.x+9,e.y);ctx.lineTo(e.x,e.y+12);ctx.lineTo(e.x-9,e.y);ctx.closePath();}else{const wing=5+5*Math.sin(now()*18);ctx.moveTo(e.x-10,e.y-wing);ctx.lineTo(e.x,e.y+3);ctx.lineTo(e.x+10,e.y-wing);ctx.lineTo(e.x+3,e.y+6);ctx.lineTo(e.x-3,e.y+6);ctx.closePath();}ctx.fill();ctx.fillText(e.army2Aux==='seed'?'SEED '+Math.max(0,e.army2Due-now()).toFixed(1)+'s':e.army2Aux.toUpperCase(),e.x,e.y-22);if(e.army2Aux==='seed'){ctx.setLineDash([3,5]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(WALL_X,e.y);ctx.stroke();ctx.setLineDash([]);}continue;}if(e.army2Role==='archer'){const l=squadLeader(e);if(l){ctx.strokeStyle='#9fb78c';ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(l.x,l.y);ctx.stroke();ctx.setLineDash([]);}}if(e.army1ShieldUntil>now()&&e.army1Shield>0){ctx.strokeStyle='#9de4ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y,e.r+8,0,Math.PI*2);ctx.stroke();}
 if(!d)continue;if(['banner','standard'].includes(e.army1Id)||(e.army1Id==='revenant'&&!e.army3Broken)){ctx.strokeStyle=d.color;ctx.globalAlpha=.45;ctx.beginPath();ctx.arc(e.x,e.y,['banner','standard'].includes(e.army1Id)?d.range:e.r+6,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}ctx.fillStyle=d.color;ctx.fillText(d.name,e.x,e.y-e.r-30);
 if(e.army1Flight){ctx.fillStyle='#f8b44d';ctx.beginPath();ctx.moveTo(e.x-22,e.y);ctx.lineTo(e.x+5,e.y-16);ctx.lineTo(e.x-2,e.y);ctx.lineTo(e.x+6,e.y+16);ctx.closePath();ctx.fill();continue;}
 const c=e.army1Cast;if(!c)continue;ctx.fillStyle='#25212b';ctx.fillRect(e.x-30,e.y-e.r-22,60,5);ctx.fillStyle=d.color;ctx.fillRect(e.x-30,e.y-e.r-22,60*Math.max(0,1-c.left/c.total),5);ctx.strokeStyle=d.color;ctx.lineWidth=1.5;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(e.x,e.y,e.r+12,0,Math.PI*2);ctx.stroke();
 if(e.army1Id==='saint'&&c.target?.corpses){for(const q of c.target.corpses){ctx.beginPath();ctx.arc(q.x,q.y,19,0,Math.PI*2);ctx.stroke();}}else if(['blight','alchemist','archbishop'].includes(e.army1Id)){ctx.beginPath();ctx.arc(c.x,c.y,d.radius,0,Math.PI*2);ctx.stroke();}else if(['dragon','exorcist','phoenix','falcon','root','pathfinder','purifier','siege','artillery','icearcher','binder','conduit','priest','vanguard','ashbreaker','bell','relic','inquisitor'].includes(e.army1Id)){ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(c.target?.x??c.x,c.target?.y??c.y);ctx.stroke();}ctx.setLineDash([]);}
 for(const u of S.units){if(!alive(u))continue;if(silenced(u)){ctx.fillStyle='#d9c0fa';ctx.fillText('SILENCED',u.x,u.y-radius(u)-34);}if(value(u,'mark')>1){ctx.strokeStyle='#eac28c';ctx.beginPath();ctx.arc(u.x,u.y,radius(u)+7,0,Math.PI*2);ctx.stroke();}if(locked(u)||linked(u)){const p=locked(u)?u.army3Prison:u.army3Anchor;ctx.strokeStyle=locked(u)?'#a9e4ff':'#efaa72';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(u.x,u.y);ctx.stroke();ctx.strokeRect(u.x-radius(u),u.y-radius(u),radius(u)*2,radius(u)*2);}if(value(u,'walk')===0){ctx.fillStyle='#a4dd7d';ctx.fillText('ROOTED',u.x,u.y-radius(u)-26);}if(value(u,'rate')<1){ctx.fillStyle='#bbdf9e';ctx.fillText('↓ ATK',u.x,u.y-radius(u)-16);}}
 ctx.restore();
}
function runEncounter(run,w){
 const queue=rollWave(w,run.region,run.difficulty,2,run.variant,!!run.campaign);
 return {region:run.region,w,name:(run.campaign?'ARMY.5B · ':'ARMY.5A · ')+BIOME_DATA[run.region].name+' · '+globalThis.ArmyDirector.rules.labels[w-1],queue,army5Run:true};
}
function legacyHistory(){try{return typeof campaignProfileDisk==='function'?campaignProfileDisk()?.mastery||{}:{};}catch(e){return {};}}
function getProgress(refresh=false){
 const P=globalThis.ArmyProgress;if(!P)return null;
 if(!progressProfile||refresh){let read;try{read=P.read(localStorage,legacyHistory());}catch(e){read={profile:P.normalize(null,legacyHistory()),ok:false};}progressProfile=progressProfile?P.merge(progressProfile,read.profile):read.profile;progressOK=read.ok;}
 return progressProfile;
}
function saveVictory(run){
 const P=globalThis.ArmyProgress;const next=P.award(getProgress(true),run);
 let saved;try{saved=P.write(localStorage,next,legacyHistory());}catch(e){saved={profile:next,ok:false};}
 progressProfile=saved.profile;progressOK=saved.ok;
 return saved.ok;
}
function managed(){return !!S?.sandbox&&S.army5Run?.journeyVersion===1&&!!globalThis.ArmyJourney;}
function checkpointRead(){try{return globalThis.ArmyJourney.read(localStorage);}catch(e){return {ok:false,value:null};}}
function syncRewards(v){if(!globalThis.ArmyRewards||!v)return true;const ok=globalThis.ArmyRewards.sync(v);if(!ok)sandboxStatus('Permanent rewards pending. Retry save before next battle.');return ok;}
function checkpointValue(){return {run:S.army5Run,hp:Math.max(0,S.wallHp),maxHp:S.wallMax,gold:S.gold,spins:S.spinsLeft,maxUnits:S.maxUnits,units:S.units.filter(u=>!u.temp&&!u.gone),bench:S.bench,grid:S.grid,mods:S.mods,relicIndex:RELICS.indexOf(S.relic),artifacts:S.artifacts,build:S.hero?.build,progression:S.progression,spellLoadout:S.spellLoadout,deck:S.deck,hand:S.hand,held:S.held?[...S.held]:[],bought:S.bought,cardBuys:S.cardBuys,slotBuys:S.slotBuys,spinsPer:S.spinsPer,holdsMax:S.holdsMax,handSize:S.handSize,exhaustedHowl:S.exhaustedHowl,paidSpellScrolls:S.paidSpellScrolls,paidMasteryRituals:S.paidMasteryRituals};}
function saveCheckpoint(){
 if(!managed()||S.phase!=='prep'||(typeof spinning!=='undefined'&&spinning)||S.drag||S.pendingMerge)return false;
 try{const result=globalThis.ArmyJourney.write(localStorage,checkpointValue(),checkpointRevision);checkpointOK=result.ok;if(result.ok){checkpointRevision=result.value.revision;syncRewards(result.value);}}catch(e){checkpointOK=false;}
 if(!checkpointOK)sandboxStatus('Campaign checkpoint could not be saved. Retry before continuing.');
 return checkpointOK;
}
function routeNodes(run){const p=run.routePending;if(!p)return [];try{return Journey.options((run.variant+1)*7919+(globalThis.ArmyProgress.rules.regions.indexOf(p.region)+1)*104729,Math.min(p.wave,4),5,1);}catch(e){return [];}}
/* Classic rewards after the second and fourth local waves. The route can skip them.
 * Choices are checkpointed before the next battle; a completed route cannot reopen them. */
function optionalBlessingEligible(i){
 if(typeof BLESS==='undefined'||!BLESS[i]||(BLESS[i].ok&&!BLESS[i].ok()))return false;
 const caps={0:['archSpd',1.4],1:['warHp',1.6],2:['mageDmg',1.5],3:['coin',2]};
 if(caps[i]){const [key,factor]=caps[i];return S.mods[key]*factor<=100;}
 if(i===4)return S.spinsPer<999;
 if(i===5)return S.holdsMax<9;
 if(i===6)return S.wallMax<=98;
 return true;
}
function prepareOptional(run,w){
 if(![2,4].includes(w)||!run.routePending||typeof BLESS==='undefined'||typeof CARDS==='undefined')return;
 const blessings=shuffle(BLESS.map((_,i)=>i).filter(optionalBlessingEligible)).slice(0,2).map(i=>'b:'+i);
 const cards=S.deck.length<256?shuffle(Object.keys(CARDS)).slice(0,1).map(id=>'c:'+id):[];
 const offers=[...blessings,...cards];if(offers.length)run.optionalReward={offers,chosen:null};
}
function optionalHTML(run){
 const reward=run.optionalReward;if(!reward)return '';
 if(reward.chosen)return '<p class="menu-small">Optional reward claimed for this wave.</p>';
 const buttons=reward.offers.map(id=>{
  const [type,key]=id.split(':');if(type==='c'&&Object.hasOwn(CARDS,key))return cardHTML(key,'data-army5optional="'+escapeHTML(id)+'"');
  const b=type==='b'?BLESS[Number(key)]:null;return b?'<button class="offer" type="button" data-army5optional="'+id+'"><span class="ic">'+rewardArt(b)+'</span><span class="nm">'+escapeHTML(b.n)+'</span><span class="ds">'+escapeHTML(b.d)+'</span></button>':'';
 }).join('');
 return '<section><h3>Optional classic reward</h3><p class="menu-small">Choose one blessing or card before choosing your route, or continue without it.</p><div class="offers">'+buttons+'</div></section>';
}
function chooseOptional(id){
 if(!managed()||S.phase!=='prep'||!S.army5Run.routePending)return false;
 const run=S.army5Run,r=run.optionalReward;if(!r||r.chosen!==null||!r.offers.includes(id))return false;
 const [type,key]=id.split(':'),index=Number(key);
 if(type==='b'&&!optionalBlessingEligible(index)||type==='c'&&(!Object.hasOwn(CARDS,key)||S.deck.length>=256)||!['b','c'].includes(type))return false;
 const fields=['gold','wallHp','wallMax','spinsPer','spinsLeft','holdsMax','result','resultSub'],old=Object.fromEntries(fields.map(k=>[k,S[k]])),mods={...S.mods},deck=[...S.deck],units=[...S.units,...S.bench.filter(Boolean)].map(u=>[u,{...u}]);
 const rollback=()=>{S.army5Run=run;Object.assign(S,old);S.mods=mods;S.deck=deck;for(const [u,v] of units){for(const k of Object.keys(u))if(!Object.hasOwn(v,k))delete u[k];Object.assign(u,v);}};
 try{
  S.army5Run={...run,optionalReward:{offers:[...r.offers],chosen:id}};
  if(type==='b'){BLESS[index].a();allMine().forEach(refreshHp);}else S.deck.push(key);
  if(!saveCheckpoint()){rollback();return false;}
 }catch(e){rollback();return false;}
 prepUndoClear();renderUI();campaignPrompt();sfx('rewardClaim');return true;
}
function campaignPrompt(){
 if(!managed()||S.phase!=='prep')return;
 const run=S.army5Run,J=globalThis.ArmyJourney;
 if(run.finished){const html=globalThis.ArmyRewards?.terminalHTML?.();if(html)showOv('<h2>'+ (run.failed?'The Nexus has fallen':'Campaign conquered')+'</h2>'+html+'<button type="button" class="btn" data-front="home">Main menu</button>');return;}
 if(run.routePending){
 const nodes=J.choices(run,routeNodes(run));const cards=nodes.map((n,i)=>'<button type="button" class="j-choice" data-army5route="'+n.id+'" style="--node-color:'+n.color+'"><span class="j-choice-icon"><svg viewBox="-18 -18 36 36">'+(typeof journeyIcon==='function'?journeyIcon(n,0,0):'')+'</svg></span><span><small>ROUTE '+(i?'II':'I')+'</small><strong>'+n.name+'</strong><span>'+(n.heal?'Restore '+Math.min(n.heal,S.wallMax-S.wallHp)+' Nexus HP (up to 2)':'Gain '+n.souls+' souls')+'</span></span><span>›</span></button>').join('');
 showOv('<section class="journey-screen"><div class="j-heading"><div><small>CAMPAIGN · THE UNDERWORLD JOURNEY</small><h2>Choose your path</h2><p>Nexus '+S.wallHp+'/'+S.wallMax+' · Next: '+BIOME_DATA[run.region].name+' · Wave '+run.expectedWave+'</p></div></div><div class="j-map">'+(window.JourneyExpedition?JourneyExpedition.nativeMap(run.routePending.region,run.hero,nodes,null,run):'<svg viewBox="0 0 340 120" role="img" aria-label="Two possible routes to the next battle"><path d="M30 60 Q85 60 170 25 Q255 60 310 60 M30 60 Q85 60 170 95 Q255 60 310 60" fill="none" stroke="#b8a273" stroke-width="2"/><circle cx="30" cy="60" r="16" fill="#15303a" stroke="#8bd5e6"/><circle cx="310" cy="60" r="16" fill="#252133" stroke="#b8a273"/>'+nodes.map((n,i)=>'<circle cx="170" cy="'+(i?95:25)+'" r="19" fill="#17252a" stroke="'+n.color+'"/>'+(typeof journeyIcon==='function'?journeyIcon(n,170,i?95:25):'')).join('')+'</svg>')+'</div>'+optionalHTML(run)+'<div class="j-choices">'+cards+'</div><p id="army5notice" role="status"></p><button type="button" class="j-menu" data-army5save>Retry save</button> <button type="button" class="j-menu" data-front="home">Save &amp; menu</button></section>');
 if(window.JourneyExpedition)document.querySelector('#ov .panel')?.classList.add('journey-panel');
 return;
 }
 if(run.heroPending){const doctrine=typeof talentInit==='function'&&typeof TALENT_BRANCHES!=='undefined'?'<label>Warlord doctrine <select id="armyDoctrine"><option value="none">None</option>'+Object.entries(TALENT_BRANCHES).filter(([id])=>talentInit().ranks[id]>0).map(([id,d])=>'<option value="'+id+'">'+d.name+' · Rank '+talentInit().ranks[id]+'</option>').join('')+'</select></label>':'';showOv('<section class="journey-screen"><small>REGIONAL HERO SELECTION</small><h2>'+BIOME_DATA[run.region].name+'</h2><p>Choose your hero for the next five waves. Nexus '+S.wallHp+'/'+S.wallMax+' · Guardians and souls retained.</p>'+doctrine+'<div class="j-choices"><button type="button" class="j-choice" data-army5hero="warlord"><strong>Warlord</strong><span>Melee combat</span></button><button type="button" class="j-choice" data-army5hero="sorcerer"><strong>Summoner</strong><span>Spell casting</span></button></div><p id="army5notice" role="status"></p><button type="button" class="j-menu" data-army5save>Retry save</button></section>');}
}
let nativeTravel=null;
function nativeTravelActive(){return !!nativeTravel&&nativeTravel.owner===S&&nativeTravel.run===S.army5Run&&nativeTravel.section.isConnected&&!el('ov')?.hidden;}
function playNativeTravel(old,r){
 const map=document.querySelector('#ov .j3h-native-map'),section=map?.closest('.journey-screen'),adapter=window.JourneyExpedition;
 if(!section||!adapter||!map.parentElement)return false;
 const nodes=globalThis.ArmyJourney.choices(old.run,routeNodes(old.run)),index=nodes.findIndex(n=>n.id===r.choice.id);
 if(index<0)return false;
 const owner=S,run=S.army5Run,token={owner,run,section};nativeTravel=token;
 section.querySelectorAll('button').forEach(b=>{b.disabled=true;});
 section.querySelector('h2').textContent='Travelling to the next battle';
 const notice=el('army5notice');if(notice)notice.textContent=r.choice.name+' · Route saved';
 map.parentElement.innerHTML=adapter.nativeMap(old.run.routePending.region,old.run.hero,nodes,index,old.run);
 const convoy=section.querySelector('[data-j3h-convoy]'),deadline=performance.now()+2200;
 const settle=()=>{if(nativeTravel!==token)return;if(!nativeTravelActive()){nativeTravel=null;return;}if(convoy?.dataset.motion!=='done'&&performance.now()<deadline){setTimeout(settle,40);return;}if(!token.arrived){token.arrived=true;section.querySelector('h2').textContent='Arrival at '+r.choice.name;setTimeout(settle,220);return;}nativeTravel=null;hideOv();renderUI();campaignPrompt();};
 setTimeout(settle,0);return true;
}
function chooseRoute(id){
 if(!managed()||S.phase!=='prep')return false;
 const J=globalThis.ArmyJourney,r=J.choose(S.army5Run,id,S.wallHp,S.wallMax,S.gold,routeNodes(S.army5Run));if(!r)return false;
 const old={run:S.army5Run,hp:S.wallHp,gold:S.gold};S.army5Run=r.run;S.wallHp=r.hp;S.gold=r.gold;
 if(!saveCheckpoint()){S.army5Run=old.run;S.wallHp=old.hp;S.gold=old.gold;return false;}
 log(r.choice.name+' · Nexus '+S.wallHp+'/'+S.wallMax);if(typeof document.querySelector==='function'&&playNativeTravel(old,r))return true;hideOv();renderUI();campaignPrompt();return true;
}
function finiteMagic(){return typeof magicNewData==='function'?magicNewData({infinite:false,noCooldown:false,testTier:1},true):{infinite:false,noCooldown:false,testTier:1};}
function setCampaignHero(id,restored=null){
 heroCancelAim(false);heroClearKeys();magicCancel();
 const build=id==='warlord'?(restored?.build||{branch:'none',rank:0}):null;
 const profile=typeof campaignProfileInit==='function'?campaignProfileInit():null;
 if(profile&&typeof progressionSnapshot==='function'){
  try{S.progression=restored?.progression?progressionSnapshotNormalize(restored.progression,id):progressionSnapshot(profile,id,false,2,build);}
  catch(e){S.progression=progressionSnapshot(profile,id,false,2,build);}
 }
 S.hero=heroNew(id,build,S.wave,S.progression||null);S.magic=finiteMagic();S.martialLab={infinite:false,noCooldown:false};
 if(id==='sorcerer'&&typeof loadoutRead==='function')S.spellLoadout=restored?.spellLoadout?.length?restored.spellLoadout:loadoutRead();
 heroResetWave();loadoutInitRun(S);magicResetWave();
}
function chooseHero(id){
 if(!managed()||S.phase!=='prep')return false;
 const r=globalThis.ArmyJourney.hero(S.army5Run,id);if(!r)return false;
 const old=S.army5Run,oldHero=S.hero,oldMagic=S.magic,oldProgression=S.progression,oldLoadout=S.spellLoadout;S.army5Run=r;const branch=el('armyDoctrine')?.value||'none';const rank=id==='warlord'&&typeof talentInit==='function'?talentInit().ranks[branch]||0:0;setCampaignHero(id,{build:rank?{branch,rank}:null});
 if(!saveCheckpoint()){S.army5Run=old;S.hero=oldHero;S.magic=oldMagic;S.progression=oldProgression;S.spellLoadout=oldLoadout;return false;}
 hideOv();renderUI();return true;
}
function regionalOverview(){
 if(!managed()||S.phase!=='prep'||nativeTravelActive()||S.army5Run.routePending||S.army5Run.heroPending||S.army5Run.finished||!window.JourneyExpedition)return false;
 const run=S.army5Run;showOv('<section id="journeyRegionalOverview" class="journey-screen"><div class="j-heading"><div><small>CAMPAIGN · CRYSTAL EXPEDITION</small><h2>'+BIOME_DATA[run.region].name+'</h2><p>Current position · Wave '+run.expectedWave+' / 5</p></div></div><div class="j-map">'+JourneyExpedition.nativeMap(run.region,run.hero,[],null,run)+'</div><button type="button" class="j-primary" id="journeyOverviewClose">Return to preparation</button></section>');document.querySelector('#ov .panel')?.classList.add('journey-panel');el('journeyOverviewClose').onclick=()=>{hideOv();renderUI();};return true;
}
function beforeFight(){
 if(!managed())return true;
 if(nativeTravelActive()||(!el('ov')?.hidden&&el('journeyRegionalOverview')))return false;
 if(S.army5Run.routePending||S.army5Run.heroPending){campaignPrompt();return false;}
 if(S.army5Run.finished)return false;
 S.sandboxGod=false;if(S.magic){S.magic.infinite=false;S.magic.noCooldown=false;S.magic.testTier=1;}
 if(!saveCheckpoint())return false;return syncRewards(checkpointRead().value);
}
function resumeCampaign(){
 if(!S?.sandbox||academyActive()||S.phase!=='prep'||!globalThis.ArmyJourney)return;
 const read=checkpointRead(),v=read.value;if(!read.ok||!v){sandboxStatus('No valid campaign checkpoint.');return;}
 if(!syncRewards(v))return;
 if(v.run.finished){if(!v.run.failed)saveVictory(v.run);sandboxStatus('Campaign already ended. Start another campaign.');return;}
 if(!globalThis.ArmyProgress.unlocked(getProgress(true),v.run.difficulty)){sandboxStatus('Campaign difficulty is locked.');return;}
 if(!v.grid.every(x=>Object.hasOwn(SYM,x))){sandboxStatus('Checkpoint contains an invalid reel symbol.');return;}
 checkpointRevision=v.revision;checkpointOK=true;resetEffects();S.army5Run=v.run;S.army1=true;S.sandboxGod=false;
 S.wallMax=v.maxHp;S.mods=v.mods;S.gold=v.gold;S.maxUnits=v.maxUnits;S.spinsLeft=v.spins;S.grid=v.grid;S.held.clear();S.wins.clear();S.relic=RELICS[v.relicIndex]||null;S.artifacts=v.artifacts.filter(x=>Object.hasOwn(SHOP_ARTIFACTS,x));S.hero=heroNew(v.run.hero,v.build,v.run.expectedWave,null);
 const rebuild=u=>{if(!u)return null;const q=Object.assign(makeUnit(u.type,u.lvl),u);if(typeof infusionNormalize==='function')infusionNormalize(q);refreshHp(q);return q;};
 S.units=v.units.map(rebuild);S.bench=v.bench.map(rebuild);
 if(!sandboxLoadEncounter(runEncounter(v.run,v.run.expectedWave),false)){sandboxStatus('Could not restore checkpoint encounter.');return;}
 S.wallHp=v.hp;S.gold=v.gold;S.spinsLeft=v.spins;S.paidSpellScrolls=v.paidSpellScrolls||[];S.paidMasteryRituals=v.paidMasteryRituals||[];for(const k of ['bought','cardBuys','slotBuys','spinsPer','holdsMax','handSize'])if(Number.isFinite(v[k]))S[k]=v[k];if(v.deck.length&&v.deck.every(id=>Object.hasOwn(CARDS,id))&&v.hand.every(h=>Object.hasOwn(CARDS,h.id))){S.deck=v.deck;S.hand=v.hand;}S.held=new Set(v.held);S.exhaustedHowl=v.exhaustedHowl.filter(i=>S.deck[i]==='aullido');S.sandboxGod=false;setCampaignHero(v.run.hero,v);renderUI();campaignPrompt();log('Campaign checkpoint restored · '+v.run.region);
}
function loadCampaign(){
 const P=globalThis.ArmyProgress;if(!P||!S?.sandbox||academyActive()||S.phase==='relic')return;
 let run=P.newRun(getProgress(true),el('army5campaignLevel').value,Math.floor(Math.random()*1000));
 if(!run){sandboxStatus('Complete the previous full campaign first.');return;}
 const J=globalThis.ArmyJourney;if(J){const prior=checkpointRead();if(!prior.ok){sandboxStatus('Checkpoint storage unavailable or invalid. Existing data was not overwritten.');return;}if(prior.value&&!syncRewards(prior.value))return;if(prior.value&&!prior.value.run.finished&&!confirm('Replace the saved full campaign?'))return;if(typeof regionalRelicAvailable==='function'&&!regionalRelicAvailable(S.relic,{sandbox:false})){sandboxStatus('Choose an unlocked starting relic.');return;}checkpointRevision=prior.value?.revision||0;run=J.init(run,'army-'+Date.now()+'-'+Math.floor(Math.random()*1000000),heroClass(S).id);}
 if(S.phase==='fight')sandboxResetBattle('Switching campaign.');
 delete S.army5Run;resetEffects();events=[];snapshot=null;
 if(J){
 S.army5Run=run;S.paidSpellScrolls=[];S.paidMasteryRituals=[];const R=P.rules;S.biomeId='valley';S.wave=1;S.units=[];S.bench=[null,null,null];S.sel=null;S.artifacts=[];S.exhaustedHowl=[];S.mods={archSpd:1,warHp:1,mageDmg:1,splash:1,coin:1,coinBonus:0,mergeN:3,wallRegen:0};S.startZombiee=1;S.holdsMax=2;S.handSize=3;S.wallMax=ALTAR_SEGMENTS;S.wallHp=S.wallMax;S.spinsPer=R.startingSpins;S.spinsLeft=R.startingSpins;S.maxUnits=R.startingSlots;S.gold=R.startingSouls;S.bought=0;S.cardBuys=0;S.slotBuys=0;S.kills=0;S.held.clear();S.wins.clear();S.grid=Array.from({length:9},()=>BAG[Math.floor(Math.random()*BAG.length)]);
 if(S.relic&&typeof S.relic.a==='function')S.relic.a();
 const formation=el('army6formation')?.value||'balanced';let firstZombie=true;for(const unit of P.startingArmy(run.difficulty,formation)){const bonus=unit.type==='W'&&firstZombie;if(bonus)firstZombie=false;const u=makeUnit(unit.type,bonus?Math.max(unit.lvl,S.startZombiee):unit.lvl);if(!placeNew(u))toBench(u);}
 S.deck=typeof deckRunSnapshot==='function'?deckRunSnapshot(false):Object.keys(CARDS);S.hand=[];S.magic=finiteMagic();S.spellLoadout=typeof loadoutRead==='function'?loadoutRead():undefined;
 }
 if(sandboxLoadEncounter(runEncounter(run,1),false)){S.army5Run=run;S.army1=true;S.sandboxGod=false;globalThis.ArmyDirector.resetBattle(S);log('Full campaign · '+run.difficulty.toUpperCase()+' · 25 waves / 5 bosses');if(J)saveCheckpoint();renderUI();if(J)campaignPrompt();}
}
function loadRegional(){
 if(managed()&&!S.army5Run.finished){sandboxStatus('Exit to the menu before changing practice mode.');return;}
 if(!S?.sandbox||academyActive()||!globalThis.ArmyDirector||S.phase==='relic')return;
 const region=el('army5region').value,difficulty=el('army5difficulty').value;
 if(!Object.hasOwn(BIOME_DATA,region))return;
 if(S.phase==='fight')sandboxResetBattle('Switching encounter.');
 delete S.army5Run;resetEffects();events=[];snapshot=null;
 const run={region,difficulty,variant:Math.floor(Math.random()*1000),completed:0,finished:false,failed:false};
 if(sandboxLoadEncounter(runEncounter(run,1),false)){S.army5Run=run;S.army1=true;S.sandboxGod=false;globalThis.ArmyDirector.resetBattle(S);log('Regional trial · 5 waves + boss · '+difficulty.toUpperCase());renderUI();}
}
function completeWave(){
 if(!globalThis.ArmyDirector?.running(S))return false;
 const run=S.army5Run;if(run.finished)return true;
 const hp=Math.max(0,S.wallHp),w=S.wave;
 if(run.campaign){
  const P=globalThis.ArmyProgress,step=P?.recordWave(run,w,S.biomeId);
  if(!step||hp<=0||S.phase!=='fight'||S.queue?.length||S.enemies?.length||(w===5&&!Number.isFinite(S.army5BossStart))){failRun();return true;}
  const previousRegion=run.region,J=globalThis.ArmyJourney;const journey=managed();
  if(journey&&typeof perfectDefenseAward==='function')perfectDefenseAward(S);
  const tracked=run.challengeTrack;
  let nextChallenge=tracked;
  if(journey&&w===5){
   const eligible=tracked?.regionIndex===run.regionIndex&&!tracked.failed&&(previousRegion!=='valley'||hp>=S.wallMax*.7);
   const earned=[...(tracked?.earned||[])];if(eligible&&!earned.includes(previousRegion))earned.push(previousRegion);
   nextChallenge={regionIndex:step.run.regionIndex,failed:false,earned};
  }
  sandboxResetBattle('Wave '+w+' survived · Nexus '+hp);Object.assign(run,journey?J.next(run,step,previousRegion,w):step.run);
  if(journey&&nextChallenge)run.challengeTrack=nextChallenge;
  if(step.kind==='campaign'){if(journey)globalThis.ArmyRewards?.prepareTerminal?.(run);S.nextQueue=[];S.wallHp=Math.min(hp,S.wallMax);const saved=(!journey||saveCheckpoint())&&saveVictory(run);setResult('Campaign conquered',run.difficulty.toUpperCase()+' · '+(saved?'Progress saved.':'Unlock available this session; storage unavailable.'));sandboxStatus('Full campaign complete.');log('CAMPAIGN VICTORY · '+run.difficulty);}
  else {const next=step.kind==='region'?1:w+1;if(!sandboxLoadEncounter(runEncounter(run,next),false)){failRun();return true;}if(step.kind==='wave'||journey)S.wallHp=Math.min(hp,S.wallMax);if(journey){S.spinsLeft=S.spinsPer||3;S.bought=0;S.cardBuys=0;prepareOptional(run,w);saveCheckpoint();}if(step.kind==='region') log('REGION CONQUERED · '+run.completedRegions.at(-1)+' · next '+run.region);
   setResult(step.kind==='region'?'Region conquered':'Wave '+w+' survived','Prepare '+BIOME_DATA[run.region].name+' · wave '+next+'/5');}
  S.sandboxGod=false;renderUI();if(journey)campaignPrompt();return true;
 }
 run.completed=w;
 sandboxResetBattle('Wave '+w+' survived · Nexus '+hp);
 if(w>=5){run.finished=true;S.nextQueue=[];S.wallHp=Math.min(hp,S.wallMax);setResult('Region conquered','Five waves and regional boss defeated.');sandboxStatus('Regional trial complete.');}
 else{sandboxLoadEncounter(runEncounter(run,w+1),false);S.wallHp=Math.min(hp,S.wallMax);setResult('Wave '+w+' survived','Prepare for wave '+(w+1)+' · Nexus '+S.wallHp+'/'+S.wallMax);}
 S.sandboxGod=false;renderUI();return true;
}
function failRun(){
 if(!globalThis.ArmyDirector?.running(S))return false;
 const run=S.army5Run;run.finished=true;run.failed=true;sandboxResetBattle('Regional trial failed. Load a new region to retry.');S.wallHp=0;S.nextQueue=[];if(managed()){globalThis.ArmyRewards?.prepareTerminal?.(run);saveCheckpoint();}setResult('Nexus destroyed','Regional trial failed on wave '+S.wave+'.');renderUI();if(managed())campaignPrompt();return true;
}
function load(){
 if(managed()&&!S.army5Run.finished){sandboxStatus('Exit to the menu before changing practice mode.');return;}
 if(!S?.sandbox||academyActive())return;
 delete S.army5Run;
 const id=el('army1pick').value,d=D[id],wave=+el('army1wave').value;
 const base=sandboxEnemyEncounter(d.kind,d.region,wave,1);if(!base)return;
 const count=Math.max(0,Math.min(4,+el('army1allies').value||0));
 const regular=sandboxEnemyEncounter('sol',d.region,wave,1).queue[0];
 base.queue=[{...base.queue[0],army1Id:id,army2NexusFalcon:!!el('army2nexus')?.checked},...Array.from({length:count},()=>({...regular}))];
 if(id==='squad'){const archer=sandboxEnemyEncounter('ranger','forest',wave,1).queue[0];base.queue[0].army2Group='forest-squad';base.queue.splice(1,0,...[-25,25].map(offset=>({...archer,army2Role:'archer',army2Group:'forest-squad',army2Offset:offset})));}base.name='ARMY.4 · '+d.name;
 if(S.phase==='fight')sandboxResetBattle('Switching specialist.');resetEffects();S.army1=true;events=[];snapshot=null;
 if(sandboxLoadEncounter(base,false)){S.army1=true;S.sandboxGod=false;log('Ready · '+d.name+' · '+heroClass(S).id+' · real damage ON');sync();}
}
function sync(){
 const p=el('army1panel');if(!p)return;p.hidden=!(typeof S!=='undefined'&&S?.sandbox&&!academyActive());
 const controls=el('armyProductionControls'),production=document.documentElement?.dataset?.armyEntry==='production';if(controls){const on=production&&managed()&&!menuOpen;controls.hidden=!on;if(on){const r=S.army5Run;const msg=(r.finished?(r.failed?'Defeat':'Victory'):'Region '+(r.regionIndex+1)+'/5 · Wave '+S.wave+'/5')+' · '+r.difficulty.toUpperCase();if(el('armyProductionStatus').textContent!==msg)el('armyProductionStatus').textContent=msg;el('armyProductionEquip').hidden=!heroUsesMagic(S)||r.finished;el('armyProductionEquip').disabled=S.phase!=='prep'||!!r.routePending||!!r.heroPending;el('armyProductionMap').disabled=S.phase!=='prep'||!!r.routePending||!!r.heroPending||!!r.finished||nativeTravelActive();el('armyProductionSave').disabled=S.phase!=='prep'||spinning;el('armyProductionExit').disabled=spinning;}}
 if(p.hidden){const a=el('army5alerts');if(a)a.hidden=true;return;}
 const t=performance.now();if(t-lastUi<100)return;lastUi=t;
 const c=active()&&S.enemies.find(e=>e.army1Cast||e.army1Flight);
 el('army1state').textContent=(S.phase==='fight'?'Nexus '+S.wallHp+'/'+S.wallMax+(c?' · '+(c.army1Flight?'FLIGHT':c.army1Cast.left.toFixed(1)+'s'):''):'Preparation')+(snapshot?' · Last battle: '+snapshot:'');
 el('army1interrupt').disabled=!c?.army1Cast||!!S.army5Run;
 const run=S.army5Run,summary=el('army5summary'),alerts=el('army5alerts');const equip=el('army5equip');if(equip){equip.hidden=!managed()||!heroUsesMagic(S);equip.disabled=S.phase!=='prep'||!!run?.routePending||!!run?.heroPending||!!run?.finished;}
 if(summary)summary.textContent=run?(run.failed?'DEFEAT':run.finished?'VICTORY':BIOME_DATA[run.region].name+' · Wave '+S.wave+'/5')+' · '+run.difficulty.toUpperCase()+' · Nexus '+S.wallHp+'/'+S.wallMax:'No regional trial loaded.';
 if(run?.campaign&&summary)summary.textContent+=' · Region '+(run.regionIndex+1)+'/5 · '+(run.completedRegions.length*5+(run.finished&&!run.failed?0:run.completed))+'/25 cleared';
 const cp=el('army5campaignLevel'),cs=el('army5campaignStatus'),P=globalThis.ArmyProgress;if(cp&&cs&&P){const profile=getProgress();for(const option of cp.options)option.disabled=!P.unlocked(profile,option.value);if(cp.selectedOptions[0]?.disabled)cp.value='easy';const message='Completed campaigns: '+(profile.completed.join(' · ')||'none')+(progressOK?'':' · progress storage unavailable')+' · Legacy progress preserved separately.';if(cs.textContent!==message)cs.textContent=message;}
 if(alerts){const list=globalThis.ArmyDirector?.alerts(S)||[];const bossWait=run&&S.phase==='fight'&&Number.isFinite(S.army5BossAt)&&!S.army5BossStart;const message=bossWait?'REGIONAL BOSS APPROACHING · '+Math.max(0,S.army5BossAt-now()).toFixed(1)+'s':list.map(a=>a.name+' · '+a.phase+(a.left!=null?' '+a.left.toFixed(1)+'s':'')+' · Nexus −'+a.damage+' HP').join(' | ');alerts.hidden=!message||S.phase!=='fight'||!!menuOpen;if(alerts.textContent!==message)alerts.textContent=message;}
}
function mount(){
 if(el('army1panel'))return;
 const target=el('sandboxPanel');if(!target)return;
 const p=document.createElement('section');p.id='army1panel';p.hidden=true;p.style.cssText='padding:12px;border:1px solid #8e7555;background:#201c2a;border-radius:8px;margin:10px 0;color:#efe9dc;';
 p.innerHTML='<strong>ARMY.6 · CAMPAIGN BALANCE</strong><p>Real Sandbox · select a hero in the existing launchpad, add guardians, load a specialist and press Fight.</p><label>Specialist <select id="army1pick">'+Object.entries(D).map(([id,d])=>'<option value="'+id+'">'+d.name+'</option>').join('')+'</select></label> <label>Wave <select id="army1wave"><option>1</option><option>2</option><option>3</option><option>4</option><option selected>5</option></select></label> <label>Escort <input id="army1allies" type="number" min="0" max="4" value="2" style="width:50px"></label> <label><input id="army2nexus" type="checkbox"> Falcon nexus variant</label> <button id="army1load" type="button">Load specialist</button> <button id="army1interrupt" type="button" disabled>Test interrupt (root)</button><p id="army1state"></p><pre id="army1log" style="max-height:125px;overflow:auto;white-space:pre-wrap"></pre>';
 p.innerHTML+='<hr><strong>Regional trial · five waves</strong><p>Actual invasion queues, escalating specialists and a boss after the final assault. Practice only; no campaign saves.</p><label>Region <select id="army5region">'+Object.entries(BIOME_DATA).map(([id,b])=>'<option value="'+id+'">'+b.name+'</option>').join('')+'</select></label> <label>Difficulty <select id="army5difficulty"><option value="easy">Easy</option><option value="normal">Normal</option><option value="hard" selected>Hard</option></select></label> <button type="button" id="army5load">Load regional trial</button><p id="army5summary"></p>';
 p.innerHTML+='<hr><strong>Full campaign · 25 waves / 5 bosses</strong><p>Easy first; conquer all five regions to unlock Normal, then Hard. Persistent Nexus, route choices, regional hero selection and preparation checkpoints.</p><label>Campaign <select id="army5campaignLevel"><option value="easy">Easy</option><option value="normal">Normal</option><option value="hard">Hard</option></select></label> <button type="button" id="army5campaignLoad">Start full campaign</button> <label>Formation <select id="army6formation"><option value="balanced">Balanced</option><option value="ranged">Ranged &amp; dragons</option><option value="melee">Melee &amp; wolves</option></select></label> <button type="button" id="army5resume">Resume checkpoint</button> <button type="button" id="army5save">Save checkpoint</button><p id="army5campaignStatus"></p>';
 target.prepend(p);
 if(document.documentElement?.dataset?.armyEntry==='production'){
 const controls=document.createElement('section');controls.id='armyProductionControls';controls.hidden=true;controls.setAttribute('aria-label','Campaign controls');controls.style.cssText='padding:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;';controls.innerHTML='<span id="armyProductionStatus" role="status"></span><button type="button" class="btn" id="armyProductionEquip">Equip spells</button><button type="button" class="btn" id="armyProductionMap">Journey map</button><button type="button" class="btn" id="armyProductionSave">Save checkpoint</button><button type="button" class="btn" id="armyProductionExit">Main menu</button><span id="armyProductionNotice" role="status"></span>';controls.style.removeProperty('display');el('btns').insertAdjacentElement('afterend',controls);
 el('armyProductionEquip').onclick=()=>{if(managed()&&S.phase==='prep'&&heroUsesMagic(S)&&sandboxCanEdit())loadoutOpen('lab');};el('armyProductionMap').onclick=regionalOverview;el('armyProductionSave').onclick=()=>{el('armyProductionNotice').textContent=saveCheckpoint()?'Checkpoint saved.':'Could not save checkpoint.';};el('armyProductionExit').onclick=()=>{if(!managed())return;if(S.phase==='fight'&&!confirm('Leave this battle? You will resume from the last preparation checkpoint.'))return;sandboxExit();};
 }
 const alert=document.createElement('div');alert.id='army5alerts';alert.hidden=true;alert.setAttribute('role','status');alert.style.cssText='position:fixed;z-index:1050;top:12%;left:50%;transform:translateX(-50%);max-width:85vw;text-align:center;padding:8px 16px;border:1px solid #b66e51;border-radius:8px;background:#281c23;color:#ffda9a;font:bold 13px system-ui;pointer-events:none;';document.body.append(alert);const equip=document.createElement('button');equip.id='army5equip';equip.type='button';equip.textContent='Equip campaign spells';equip.onclick=()=>{if(managed()&&S.phase==='prep'&&heroUsesMagic(S)&&sandboxCanEdit())loadoutOpen('lab');};p.append(equip);el('army5resume').onclick=resumeCampaign;el('army5save').onclick=()=>{if(saveCheckpoint()&&S.army5Run.finished&&!S.army5Run.failed)saveVictory(S.army5Run);};el('army5campaignLoad').onclick=loadCampaign;el('army5load').onclick=loadRegional;el('army1load').onclick=load;el('army1interrupt').onclick=()=>{if(!active()||S.army5Run)return;const e=S.enemies.find(x=>x.army1Cast);if(e)e.root=Math.max(e.root||0,1);};sync();
}
const oldRender=renderUI;renderUI=function(...a){const result=oldRender(...a);mount();sync();return result;};
const oldReset=sandboxResetBattle;sandboxResetBattle=function(message){if(active()&&S.phase==='fight'){snapshot=S.wallHp+'/'+S.wallMax;log('Battle ended · Nexus '+snapshot);}const r=oldReset(message);if(active())resetEffects();sync();return r;};
const oldLoad=sandboxLoadEncounter;sandboxLoadEncounter=function(enc,...a){if(managed()&&!S.army5Run.finished&&!enc?.army5Run)return false;if(S?.army1&&!enc?.army5Run){delete S.army5Run;if(!enc?.queue?.some(q=>q.army1Id)){resetEffects();delete S.army1;}}return oldLoad(enc,...a);};
window.ArmyLab={active,advance,mitigate,draw,sync,value,guardianDamage,locked,linked,silenced,magicFactor,onDeath,definitions:D,resetEffects,completeWave,failRun,managed,beforeFight,chooseRoute,chooseHero,chooseOptional,saveCheckpoint,resumeCampaign};
if(typeof document.addEventListener==='function')document.addEventListener('click',e=>{const b=e.target.closest('[data-army5route],[data-army5hero],[data-army5optional],[data-army5save]');if(!b||!managed())return;let ok;if(b.dataset.army5route)ok=chooseRoute(b.dataset.army5route);else if(b.dataset.army5hero)ok=chooseHero(b.dataset.army5hero);else if(b.dataset.army5optional)ok=chooseOptional(b.dataset.army5optional);else ok=saveCheckpoint();if(!ok&&el('army5notice'))el('army5notice').textContent='Could not save this decision. Retry; no reward was applied.';});
mount();
})();