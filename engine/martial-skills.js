/* Warlord martial kit: independent of spell mastery and army slots. Simulation seconds. */
const MARTIAL_RULES=Object.freeze({startRage:20,maxRage:100,basicRage:6,damageRage:.25});
const JUGGERNAUT_RULES=Object.freeze({
 taunt:Object.freeze({name:"Death's Challenge",cost:15,cd:12,radius:130,duration:4,bossDuration:2}),
 retaliation:Object.freeze({chance:15,increment:5,maxChance:65,damage:24,radius:55,cd:.65}),
 skin:Object.freeze({name:'Iron Skin',key:'G',code:'KeyG',cost:20,cd:18,duration:5,reduction:.60})
});
const MARTIAL_SKILLS=Object.freeze({
 cleave:Object.freeze({name:"Executioner's Cleave",key:'E',code:'KeyE',cost:20,cd:5,radius:64,arc:Math.PI*2/3,damage:36}),
 storm:Object.freeze({name:'Bloodstorm',key:'R',code:'KeyR',cost:40,cd:12,radius:55,duration:2,interval:.5,damage:10,pulses:4}),
 charge:Object.freeze({name:'Shadow Charge',key:'Space',code:'Space',cost:10,cd:5,distance:100,duration:.22}),
 cry:Object.freeze({name:'War Cry',key:'F',code:'KeyF',cost:30,cd:15,radius:100,duration:6,damageBonus:.25,speedBonus:.20}),
 rend:Object.freeze({name:'Soul Rend',cost:30,cd:8,radius:76,arc:Math.PI*2/3,damage:55,bossMultiplier:1.30}),
 pulse:Object.freeze({name:'Dread Pulse',cost:25,cd:10,radius:78,damage:20,knockback:115,dazeDuration:3,dazeSlow:.35}),
 provoke:JUGGERNAUT_RULES.taunt,
 skin:JUGGERNAUT_RULES.skin
});
const martialClamp=(v,min,max)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):min;
function martialDirection(x,y,facing=1){const n=Math.hypot(x,y);return Number.isFinite(n)&&n>.0001?{x:x/n,y:y/n}:{x:facing===-1?-1:1,y:0};}
function martialNew(h=null){return {momentum:CombatMomentum.fresh(),rage:typeof armoryStartRage==='function'?armoryStartRage(h):MARTIAL_RULES.startRage,cooldowns:{cleave:0,storm:0,charge:0,cry:0,skin:0,rend:0,pulse:0,provoke:0},direction:{x:1,y:0},storm:null,charge:null,retaliationChance:15,retaliationCd:0,skinLeft:0,counterFlash:0};}
function martialNormalize(raw,facing=1,h=null){
 const m=martialNew(h);if(!raw||typeof raw!=='object')return m;
 m.rage=Number.isFinite(raw.rage)?martialClamp(raw.rage,0,typeof armoryMaxRage==='function'?armoryMaxRage(h):MARTIAL_RULES.maxRage):m.rage;
 for(const id of Object.keys(MARTIAL_SKILLS))m.cooldowns[id]=martialClamp(raw.cooldowns?.[id],0,talentSkill(id,h).cd);
 m.direction=martialDirection(raw.direction?.x,raw.direction?.y,facing);
 if(talentHas(h,'juggernaut',2)&&(!h?.mouseCombat||skillEquipped(h,'retaliation'))){const d=JUGGERNAUT_RULES.retaliation;m.retaliationChance=Number.isFinite(raw.retaliationChance)?martialClamp(raw.retaliationChance,d.chance,d.maxChance):d.chance;m.retaliationCd=martialClamp(raw.retaliationCd,0,d.cd);}
 if(talentHas(h,'juggernaut',3)&&(!h?.mouseCombat||skillEquipped(h,'skin')))m.skinLeft=martialClamp(raw.skinLeft,0,JUGGERNAUT_RULES.skin.duration);
 const storm=(!h?.mouseCombat||skillEquipped(h,'storm'))?raw.storm:null,charge=(!h?.mouseCombat||skillEquipped(h,'charge'))?raw.charge:null;
 if(storm&&Number.isFinite(storm.left)&&storm.left>0&&Number.isFinite(storm.pulses)){
  const left=martialClamp(storm.left,0,MARTIAL_SKILLS.storm.duration),pulses=Math.floor(martialClamp(storm.pulses,1,MARTIAL_SKILLS.storm.pulses));
  m.storm={left,pulses:Math.max(pulses,Math.min(4,1+Math.floor((2-left)/.5))),momentumResolved:storm.momentumResolved===true};if(typeof storm.balCastKey==='string'&&/^object:\d+$/.test(storm.balCastKey))m.storm.balCastKey=storm.balCastKey;
 }
 if(!m.storm&&charge&&Number.isFinite(charge.left)&&charge.left>0&&Number.isFinite(charge.dx)&&Number.isFinite(charge.dy)){
  const dir=martialDirection(charge.dx,charge.dy,facing);m.charge={left:martialClamp(charge.left,0,talentSkill('charge',h).duration),dx:dir.x,dy:dir.y,momentumDistance:martialClamp(charge.momentumDistance,0,200)};
 }
 return m;
}
function martialLab(){return S?.sandbox&&!S.army5Run?.journeyVersion&&heroClass(S).id==='warlord'?(S.martialLab ||= {infinite:false,noCooldown:false}):null;}
function martialGain(amount,scale=true){if(!heroActive()||!Number.isFinite(amount)||amount<=0)return;const h=S.hero,m=h.martial,cap=typeof armoryMaxRage==='function'?armoryMaxRage(h):MARTIAL_RULES.maxRage;const gain=scale&&typeof armoryBonus==='function'?1+armoryBonus(h,'rageGain'):1;m.rage=Math.min(cap,m.rage+amount*gain);}
function martialMovement(){
 if(S?.hero&&WarlordControls.mouse()){const h=S.hero,p=h.moveTarget,dx=p?p.x-h.x:0,dy=p?p.y-h.y:0;return {dx,dy,len:Math.hypot(dx,dy)};}
 const dx=Number(heroKeys.has('KeyD')||heroKeys.has('ArrowRight'))-Number(heroKeys.has('KeyA')||heroKeys.has('ArrowLeft')),dy=Number(heroKeys.has('KeyS')||heroKeys.has('ArrowDown'))-Number(heroKeys.has('KeyW')||heroKeys.has('ArrowUp'));
 return {dx,dy,len:Math.hypot(dx,dy)};
}
function martialMove(h,dx,dy){const p=heroClampLanding({x:h.x+dx,y:h.y+dy});if(!p)return false;const moved=Math.hypot(p.x-h.x,p.y-h.y)>.001;h.x=p.x;h.y=p.y;h.moving=moved;if(dx)h.facing=Math.sign(dx);return moved;}
function martialNearby(h,r){return S.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-h.x,e.y-h.y)<=r+(e.r||0));}
function martialCleaveTargets(h,dir,id='cleave'){const d=talentSkill(id,h);return martialNearby(h,d.radius).filter(e=>{const x=e.x-h.x,y=e.y-h.y,n=Math.hypot(x,y);return n<.001||(x*dir.x+y*dir.y)/n>=Math.cos(d.arc/2);});}
function martialRendTarget(h,dir){return martialCleaveTargets(h,dir,'rend').sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y))[0]||null;}
function martialGuardBuff(u){return !!S&&heroClass(S).id==='warlord'&&!martialLegacyTaunt(S.hero)&&S.phase==='fight'&&!u.down&&u.hp>0&&Number.isFinite(u.warCryUntil)&&u.warCryUntil>S.fightT;}
function martialResetWave(){if(S){for(const u of [...(S.units||[]),...(S.bench||[]).filter(Boolean)])delete u.warCryUntil;for(const e of S.enemies||[]){delete e.heroTauntUntil;delete e.dazeUntil;}}}
function martialInvulnerable(){return heroActive()&&!!S.hero.martial.charge;}
function martialSkinActive(h=S?.hero){return talentHas(h,'juggernaut',3)&&(!h?.mouseCombat||skillEquipped(h,'skin'))&&(h.martial?.skinLeft||0)>0;}
function martialLegacyTaunt(h){return !h?.mouseCombat&&talentHas(h,'juggernaut',1);}
function martialTaunted(e){return heroActive()&&e.hp>0&&Number.isFinite(e.heroTauntUntil)&&e.heroTauntUntil>S.fightT;}
function martialRetaliate(h,random=Math.random){
 if(!heroActive()||!talentHas(h,'juggernaut',2)||h.mouseCombat&&!skillEquipped(h,'retaliation')||h.hp<=0)return false;
 const d=JUGGERNAUT_RULES.retaliation,m=h.martial;
 if(m.retaliationCd>1e-7)return false;
 if(random()*100>=m.retaliationChance){m.retaliationChance=Math.min(d.maxChance,m.retaliationChance+d.increment);return false;}
 m.retaliationChance=d.chance;m.retaliationCd=d.cd;m.counterFlash=.32;h.lunge=.20;if(typeof WINTER_REGENT_R31!=='undefined')WINTER_REGENT_R31.note(h,'counter');
 if(labPlan)labBatch('retaliation',martialNearby(h,d.radius).map(e=>({e,d:classDamage(d.damage,h.wave),c:'steel',o:{kb:0,directAbility:true}})));else for(const e of martialNearby(h,d.radius))hitEnemy(e,classDamage(d.damage,h.wave),'steel',{kb:0,directAbility:true});
 martialEvent('counter',h.x,h.y,{r:d.radius,t:.40,T:.40});floatText(h.x,h.y-44,'Retaliation!','gold',11);if(typeof WR31_AUDIO!=='undefined')WR31_AUDIO.cue('counter',h);else sfx('heroCounter');return true;
}
function martialAvailability(id){
 if(S?.hero&&huntsmanStunned(S.hero,S))return 'Stunned';
 if(S?.hero&&frostFrozen(S.hero))return 'Frozen';
 if(!Object.hasOwn(MARTIAL_SKILLS,id)||(typeof skillEquipped==='function'&&!skillEquipped(S?.hero,id))||!heroActive()||!heroCanControl()||id==='skin'&&!talentHas(S.hero,'juggernaut',3))return 'Unavailable';
 const d=talentSkill(id,S.hero);
 const m=S.hero.martial,lab=martialLab();
 if(m.charge||m.storm&&id!=='skin'&&!(id==='provoke'||id==='cry'&&martialLegacyTaunt(S.hero)))return 'Busy';
 if(id==='skin'&&martialSkinActive())return 'Active';
 if(id==='charge'){const p=bossLabParryCandidate(S,S.hero,martialMovement());if(p?.bossId==='huntsman'){const wait=huntsmanParryWait(S.hero,S);return wait>.001?'Parry '+wait.toFixed(1)+'s':'Ready';}}
 if(!lab?.noCooldown&&m.cooldowns[id]>.001)return m.cooldowns[id].toFixed(1)+'s';
 if(!lab?.infinite&&m.rage+1e-7<d.cost)return 'Need Rage';
 return 'Ready';
}
function martialEvent(kind,x,y,extra={}){S.fx.push({k:'martial',kind,x,y,t:.48,T:.48,...extra});}
function martialStormPulse(h){
 const d=talentSkill('storm',h);
 if(labPlan)labBatch('storm',martialNearby(h,d.radius).map(e=>({e,d:d.damage,c:'steel',o:{kb:0,directAbility:true}})),h.martial.storm);else for(const e of martialNearby(h,d.radius))hitEnemy(e,d.damage,'steel',{kb:0,directAbility:true});
 martialEvent('storm',h.x,h.y,{r:d.radius,t:.42,T:.42});sfx('heroStorm');
}
function martialCryTargets(h,d){return S.units.filter(u=>!u.down&&u.hp>0&&(!u.type||!BASE[u.type]?.support)&&Math.hypot(u.x-h.x,u.y-h.y)<=d.radius);}
function martialCast(id){
 if(martialAvailability(id)!=='Ready')return false;
 const h=S.hero,m=h.martial,d=talentSkill(id,h),lab=martialLab(),input=martialMovement(),dir=input.len?martialDirection(input.dx,input.dy,h.facing):m.direction;
 const parryBoss=id==='charge'?bossLabParryCandidate(S,h,input):null;
 if(id==='charge'&&!parryBoss){const end=heroClampLanding({x:h.x+dir.x*d.distance,y:h.y+dir.y*d.distance});if(!end||Math.hypot(end.x-h.x,end.y-h.y)<1)return false;}
 if((id==='cry'||id==='provoke')&&!(id==='provoke'||martialLegacyTaunt(h)?martialNearby(h,d.radius):martialCryTargets(h,d)).length){floatText(h.x,h.y-45,'No eligible targets','gold',11);return false;}
 const rendTarget=id==='rend'?martialRendTarget(h,dir):null,pulseTargets=id==='pulse'?martialNearby(h,d.radius):[];
 if(id==='rend'&&!rendTarget||id==='pulse'&&!pulseTargets.length){floatText(h.x,h.y-45,'No eligible targets','gold',11);return false;}
 WarlordPrecision.cancelSwing(h);if(id==='charge')WarlordPrecision.clear(h);const freeParry=parryBoss?.bossId==='huntsman';if(!freeParry){if(!lab?.infinite)m.rage=Math.max(0,m.rage-d.cost);m.cooldowns[id]=lab?.noCooldown?0:d.cd;}
 if(typeof WINTER_REGENT_R31!=='undefined')WINTER_REGENT_R31.note(h,id==='provoke'?'taunt':id,dir,d);
 if(id==='cleave'){
  m.direction=dir;if(Math.abs(dir.x)>.01)h.facing=Math.sign(dir.x);h.lunge=.20;
  if(labPlan){const targets=martialCleaveTargets(h,dir);labBatch('cleave',targets.map(e=>({e,d:d.damage,c:'steel',o:{kb:0,directAbility:true}})));for(const e of targets)heroImpactPush(e,h,35);}else for(const e of martialCleaveTargets(h,dir)){hitEnemy(e,d.damage,'steel',{kb:0,directAbility:true});heroImpactPush(e,h,35);}
  martialEvent('cleave',h.x,h.y,{r:d.radius,angle:Math.atan2(dir.y,dir.x),arc:d.arc});sfx('heroCleave');
 }else if(id==='rend'){
  h.lunge=.20;m.direction=dir;if(labPlan)labBatch('rend',[{e:rendTarget,d:Math.round(d.damage*(rendTarget.boss?d.bossMultiplier:1)),c:'steel',o:{kb:0,directAbility:true}}]);else hitEnemy(rendTarget,Math.round(d.damage*(rendTarget.boss?d.bossMultiplier:1)),'steel',{kb:0,directAbility:true});martialEvent('cleave',h.x,h.y,{r:d.radius,angle:Math.atan2(dir.y,dir.x),arc:d.arc*.45,visualSkill:'rend'});if(typeof WR31_AUDIO!=='undefined')WR31_AUDIO.cue('rend',h);else sfx('heroCleave');
 }else if(id==='pulse'){
  if(labPlan){labBatch('pulse',pulseTargets.map(e=>({e,d:d.damage,c:'steel',o:{kb:0,directAbility:true}})));for(const e of pulseTargets)heroImpactPush(e,h,d.knockback);}else for(const e of pulseTargets){hitEnemy(e,d.damage,'steel',{kb:0,directAbility:true});heroImpactPush(e,h,d.knockback);}
  for(const e of pulseTargets)if(e.hp>0&&!e.boss&&!KIND[e.kind]?.boss)e.dazeUntil=Math.max(e.dazeUntil||0,S.fightT+d.dazeDuration);
  S.fx.push({k:'ring',visualSkill:'pulse',x:h.x,y:h.y,r:d.radius,c:'soul',t:.45,T:.45});if(typeof WR31_AUDIO!=='undefined')WR31_AUDIO.cue('pulse',h);else sfx('heroCounter');
 }else if(id==='storm'){
  m.storm={left:d.duration,pulses:1};martialStormPulse(h);
 }else if(id==='charge'){
  if(parryBoss){heroStopMove(h);bossLabBeginParry(h,S,parryBoss);}else{if(WarlordControls.mouse())heroStopMove(h);m.direction=dir;m.charge={left:d.duration,dx:dir.x,dy:dir.y};sfx('heroCharge');}
 }else if(id==='skin'){
  m.skinLeft=d.duration;martialEvent('skin',h.x,h.y,{r:29,t:.65,T:.65});if(typeof WR31_AUDIO!=='undefined')WR31_AUDIO.cue('skin',h);else sfx('heroSkin');
 }else if(id==='provoke'||id==='cry'&&martialLegacyTaunt(h)){
  const targets=martialNearby(h,d.radius);for(const e of targets){e.heroTauntUntil=Math.max(e.heroTauntUntil||0,S.fightT+(e.boss?d.bossDuration:d.duration));if(id==='provoke')bossLabTryInterrupt(e,'provoke',S);}
  martialEvent('taunt',h.x,h.y,{r:d.radius,t:.8,T:.8});floatText(h.x,h.y-45,'Challenge · '+targets.length+' taunted','gold',12);if(typeof WR31_AUDIO!=='undefined')WR31_AUDIO.cue('taunt',h);else sfx('heroTaunt');
 }else if(id==='cry'){
  const targets=martialCryTargets(h,d);for(const u of targets)u.warCryUntil=Math.max(u.warCryUntil||0,S.fightT+d.duration);const count=targets.length;
  martialEvent('cry',h.x,h.y,{r:d.radius,t:.8,T:.8});floatText(h.x,h.y-45,'War Cry · '+count+' allies','gold',12);if(typeof WR31_AUDIO!=='undefined')WR31_AUDIO.cue('cry',h);else sfx('heroCry');
 }
 heroRender();persist();return true;
}
// Called once per simulation step, including fast-forward. No rage earned from special abilities.
function martialAdvance(h,dt){
 const m=h.martial,lab=martialLab();
 m.skinLeft=Math.max(0,m.skinLeft-dt);m.retaliationCd=Math.max(0,m.retaliationCd-dt);m.counterFlash=Math.max(0,m.counterFlash-dt);
 for(const id of Object.keys(MARTIAL_SKILLS))m.cooldowns[id]=lab?.noCooldown?0:Math.max(0,m.cooldowns[id]-dt);
 if(m.charge){
  const d=talentSkill('charge',h),c=m.charge,step=Math.min(dt,c.left),x=h.x,y=h.y;
  martialMove(h,c.dx*d.distance/d.duration*step,c.dy*d.distance/d.duration*step);c.left-=step;
  if(Math.hypot(x-h.x,y-h.y)>.01)martialEvent('charge',x,y,{x2:h.x,y2:h.y,t:.21,T:.21});
  if(momentumEnabled(S))c.momentumDistance=(c.momentumDistance||0)+Math.hypot(h.x-x,h.y-y);
  if(c.left<=1e-7){if(momentumEnabled(S))momentumApply(h,{kind:'dash',distance:c.momentumDistance||0});m.charge=null;}
  return 'charge';
 }
 if(m.storm){
  const d=MARTIAL_SKILLS.storm,st=m.storm;st.left=Math.max(0,st.left-dt);
  const elapsed=d.duration-st.left;
  while(st.pulses<d.pulses&&elapsed+1e-7>=st.pulses*d.interval){st.pulses++;martialStormPulse(h);}
  if(st.left<=1e-7)m.storm=null;
  return 'storm';
 }
 return '';
}
function martialLabAction(id){
 if(!S?.sandbox||S.army5Run?.journeyVersion===1||heroClass(S).id!=='warlord'||!sandboxCanEdit())return;
 const m=S.hero.martial,lab=martialLab();
 if(id==='rage')lab.infinite=!lab.infinite;
 if(id==='cooldown'){lab.noCooldown=!lab.noCooldown;if(lab.noCooldown)for(const k of Object.keys(m.cooldowns))m.cooldowns[k]=0;}
 if(id==='refill'){m.rage=100;for(const k of Object.keys(m.cooldowns))m.cooldowns[k]=0;}
 heroRender();
}
function martialRender(h){
 const m=h.martial,lab=martialLab(),el=id=>document.getElementById(id),maxRage=typeof armoryMaxRage==='function'?armoryMaxRage(h):100;
 el('heroRageText').textContent=lab?.infinite?'∞ RAGE':Math.floor(m.rage)+' / '+maxRage+' RAGE';
 el('heroRageFill').style.width=(lab?.infinite?100:m.rage/maxRage*100)+'%';
 for(const [i,slot] of ['cleave','storm','charge','cry','skin'].entries()){
  const id=typeof skillForSlot==='function'?skillForSlot(h,slot):slot;
  const b=el('heroSkill-'+slot),key=WarlordControls.label(h,i);b.querySelector('kbd').textContent=key;
  if(h.mouseCombat){b.dataset.combatSkill=id||'';b.hidden=false;}else delete b.dataset.combatSkill;
  if(id==='retaliation'&&h.mouseCombat){delete b.dataset.treeLocked;b.dataset.passive='true';b.disabled=true;b.title='Retaliation · automatic counter on received hits · '+m.retaliationChance+'% chance';b.querySelector('b').textContent='Retaliation';el('heroSkillState-'+slot).textContent='Passive';el('heroSkillCost-'+slot).textContent=m.retaliationChance+'% chance';b.setAttribute('aria-label',key+' · Retaliation passive');continue;}delete b.dataset.passive;
  if(id===null){b.hidden=false;b.disabled=true;b.dataset.treeLocked='true';b.querySelector?.('b')?.replaceChildren('Locked');el('heroSkillState-'+slot).textContent='Locked';el('heroSkillCost-'+slot).textContent='Learn in Skill Mastery';b.title='Empty skill slot · learn and equip a skill in the Eternal Sanctum';b.setAttribute('aria-label',b.querySelector('kbd').textContent+' · Empty skill slot');continue;}delete b.dataset.treeLocked;b.removeAttribute('aria-label');const v=talentSkill(id,h),state=martialAvailability(id);
  b.hidden=!h.mouseCombat&&id==='skin'&&!talentHas(h,'juggernaut',3);b.disabled=state!=='Ready';
  el('heroSkillState-'+slot).textContent=id==='skin'&&martialSkinActive(h)?m.skinLeft.toFixed(1)+'s active':state==='Ready'?'':state;
  const huntParry=id==='charge'&&bossLabParryCandidate(S,h,martialMovement())?.bossId==='huntsman';
  el('heroSkillCost-'+slot).textContent=huntParry?'0 Rage · Perfect: 1s recovery':v.cost+' Rage · '+Number(v.cd.toFixed(2))+'s';
  b.querySelector?.('b')?.replaceChildren(huntParry?'Parry':v.name);
  b.title=id==='rend'?'Single frontal target · '+v.damage+' damage · +30% against bosses':id==='pulse'?'Radial pulse · '+v.damage+' damage · knockback · Daze: 35% slow for 3s (common enemies)':id==='cleave'?'Front arc · '+v.damage+' physical damage':id==='storm'?v.pulses+' pulses of '+v.damage+' damage · '+v.duration+'s':id==='charge'?v.distance+'px dash · '+v.duration.toFixed(2)+'s immunity':id==='skin'?'60% damage reduction · 5s':(id==='provoke'||id==='cry'&&martialLegacyTaunt(h))?'Taunt radius 130 · 4s · bosses 2s':'+'+Math.round(v.damageBonus*100)+'% damage · +'+Math.round(v.speedBonus*100)+'% attack rate · '+v.duration+'s';
 }
 const passive=el('heroRetaliation');passive.hidden=!!h.mouseCombat||!talentHas(h,'juggernaut',2);passive.textContent='RETALIATION · '+classDamage(JUGGERNAUT_RULES.retaliation.damage,h.wave)+' damage · '+m.retaliationChance+'%'+(m.retaliationCd>0?' · '+m.retaliationCd.toFixed(2)+'s recovery':' · Next eligible hit');
 el('heroLab').hidden=!lab;el('heroLabRage').textContent='Infinite rage: '+(lab?.infinite?'ON':'OFF');el('heroLabCd').textContent='No cooldown: '+(lab?.noCooldown?'ON':'OFF');
}
function martialInit(){
 for(const slot of ['cleave','storm','charge','cry','skin'])document.getElementById('heroSkill-'+slot).addEventListener('click',()=>martialCast(typeof skillForSlot==='function'?skillForSlot(S?.hero,slot):slot));
 for(const [id,action] of [['heroLabRage','rage'],['heroLabCd','cooldown'],['heroLabRefill','refill']])document.getElementById(id).addEventListener('click',()=>martialLabAction(action));
}
function martialDraw(){
 if(heroClass(S).id!=='warlord')return;
 ctx.save();ctx.beginPath();ctx.rect(WALL_X,0,worldW()-WALL_X,WORLD_H);ctx.clip();
 const wr=typeof WINTER_REGENT_R31!=='undefined'?WINTER_REGENT_R31:null,wrActive=heroActive()&&wr?wr.persistent(ctx,S.hero):{};
 for(const u of S.units){if(!martialGuardBuff(u))continue;ctx.strokeStyle='#e9a956';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(u.x,u.y+radius(u)*.7,radius(u)+4,5,0,0,Math.PI*2);ctx.stroke();}
 if(heroActive()&&martialSkinActive()&&!wrActive.skin){const h=S.hero;ctx.fillStyle='rgba(158,204,230,.15)';ctx.strokeStyle='#b6e4f8';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(h.x,h.y-7,25,33,0,0,Math.PI*2);ctx.fill();ctx.stroke();}
 for(const e of S.enemies||[]){if(!martialTaunted(e))continue;ctx.strokeStyle='#eab86d';ctx.lineWidth=1.7;ctx.beginPath();ctx.arc(e.x,e.y,e.r+3,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#ff8f80';ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillText('!',e.x,e.y-e.r-8);}
 for(const f of S.fx){if(f.k!=='martial')continue;if(wrActive[f.kind]||wr?.event(ctx,f))continue;const a=Math.max(0,f.t/f.T),p=1-a;ctx.save();ctx.globalAlpha=a;
  if(f.kind==='cleave'){ctx.fillStyle='rgba(246,160,87,.23)';ctx.strokeStyle='#ffe1a6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.arc(f.x,f.y,f.r,f.angle-f.arc/2,f.angle+f.arc/2);ctx.closePath();ctx.fill();ctx.stroke();}
  if(f.kind==='storm'){ctx.strokeStyle='#ec726e';ctx.lineWidth=5;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(.65+.35*p),p*6,p*6+Math.PI*1.65);ctx.stroke();ctx.strokeStyle='#ffd4b0';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(f.x,f.y,f.r*.8,p*6+Math.PI,p*6+Math.PI*2.6);ctx.stroke();}
  if(f.kind==='charge'){ctx.strokeStyle='#a9d9ed';ctx.lineWidth=10*a;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.x2,f.y2);ctx.stroke();}
  if(f.kind==='counter'){ctx.strokeStyle='#ff937b';ctx.lineWidth=5;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(.65+.35*p),p*5,p*5+Math.PI*1.85);ctx.stroke();ctx.strokeStyle='#ffe0bb';ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,f.r*.83,0,Math.PI*2);ctx.stroke();}
  if(f.kind==='skin'){ctx.strokeStyle='#d2edff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(f.x,f.y-7,25+8*p,33+7*p,0,0,Math.PI*2);ctx.stroke();}
  if(f.kind==='cry'||f.kind==='taunt'){ctx.strokeStyle='#f2c579';ctx.lineWidth=3;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(.35+.65*p),0,Math.PI*2);ctx.stroke();}
  ctx.restore();
 }
 ctx.restore();
}
