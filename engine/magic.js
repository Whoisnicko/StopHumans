/* Sorcerer state machine: idle -> draw -> aim -> cast. Effects dispatched separately. */
const MAGIC_MAX=100,MAGIC_REGEN=2,MAGIC_SLOW=.3,MAGIC_DRAW_MS=4000,MAGIC_AIM_MS=2000,MAGIC_RECOVERY_MS=3000;
const SPELL_DATA=Object.freeze({
 fire:{mana:25,cd:8,r:60,target:'area',damage:28,perTwoWaves:2,implemented:true},barrier:{mana:30,cd:18,r:28,target:'ally',hpFraction:.5,duration:7,implemented:true},
 lightning:{mana:20,cd:6,r:90,target:'enemy',damage:[24,18,12],implemented:true},grasp:{mana:20,cd:12,r:62,target:'area',duration:2.5,implemented:true},
 frost:{mana:30,cd:14,r:80,target:'area',duration:4,slow:.5,implemented:true},harvest:{mana:35,cd:25,r:75,target:'area',duration:5,bonusCap:4,implemented:true}
});
let magicCastStyle='ritual',magicOwner=null,magicMode='idle',magicDeadline=0,magicReadyAt=0,magicStroke=[],magicPointer=null,magicAim=null,magicAimExact=false,magicRune=null,magicFusion=null,magicPulse=null,magicMessage='Draw learned runes in combat. Learn more in the Grimoire.',magicLastHud=-Infinity,magicHudKey='';
const magicEl=id=>document.getElementById(id);
const magicDef=id=>RUNE_DEFS.find(d=>d.id===id);
function magicNewData(old={},sandbox=false){
 const mana=Number.isFinite(old.mana)?Math.max(0,Math.min(MAGIC_MAX,old.mana)):MAGIC_MAX;
 const cooldowns={};for(const id of Object.keys(SPELL_DATA)){const v=old.cooldowns?.[id];cooldowns[id]=Number.isFinite(v)?Math.max(0,Math.min(SPELL_DATA[id].cd,v)):0;}
 return {mana,cooldowns,infinite:sandbox&&old.infinite!==false,noCooldown:sandbox&&old.noCooldown!==false,testTier:sandbox?masteryInt(old.testTier,1,3):1};
}
function magicData(){if(!S)return null;if(!S.magic||magicOwner!==S){S.magic=magicNewData(S.magic||{},!!S.sandbox);}return S.magic;}
function magicSync(){
 if(magicOwner===S)return;
 magicRelease();magicOwner=S;magicMode='idle';magicDeadline=0;magicReadyAt=0;magicStroke=[];magicAim=null;magicRune=null;magicFusion=null;magicPulse=null;magicMessage='Draw learned runes in combat. Learn more in the Grimoire.';magicHudKey='';magicLastHud=-Infinity;
 if(heroUsesMagic(S))S.magic=magicNewData(S.magic||{},!!S.sandbox);
}
function magicActive(){return heroUsesMagic(S)&&magicOwner===S&&magicMode!=='idle'&&S.phase==='fight';}
function magicAllowed(id){return heroUsesMagic(S)&&((!!S.sandbox&&!S.army5Run?.journeyVersion)||knowledgeLearned(id))&&(!loadoutLimited(S)||S.spellLoadout?.slice(0,DualCasting.max).includes(id));}
function magicCanInteract(){return heroUsesMagic(S)&&S.phase==='fight'&&!menuOpen&&!document.hidden&&!spinning&&!S.drag&&!S.pendingMerge&&$('#ov').hidden&&$('#ov2').hidden&&!$('#unitBestiary').open&&!$('#runePractice').open;}
function magicAvailable(id,style=magicCastStyle){const m=magicData(),d=SPELL_DATA[id];return !!(m&&d&&magicAllowed(id)&&(dualEnabled(S)&&style==='ritual'||m.infinite||m.mana+1e-6>=d.mana)&&(m.noCooldown||m.cooldowns[id]<=1e-6));}
function magicRelease(){if(magicPointer!==null){if(typeof cv!=='undefined'&&cv.hasPointerCapture?.(magicPointer))cv.releasePointerCapture(magicPointer);magicPointer=null;}}
function magicSetMessage(message){magicMessage=message;magicRender();}
function magicCancel(message='Conjuration canceled.',toggle=false){
 if(magicMode==='idle')return false;
 magicMode='idle';magicRelease();magicStroke=[];magicAim=null;magicRune=null;magicFusion=null;magicDeadline=0;magicReadyAt=toggle?0:performance.now()+(dualEnabled(S)&&magicCastStyle==='quick'?DualCasting.quickRecovery:MAGIC_RECOVERY_MS);
 if(S){S.aimP=null;cv.style.cursor='default';}
 magicSetMessage(message);return true;
}
function magicResetWave(){
 magicSync();magicCancel();if(!S)return;
 if(!heroUsesMagic(S)){spellClearWave();magicRender();return;}
 const m=magicData();m.mana=MAGIC_MAX;for(const id of Object.keys(SPELL_DATA))m.cooldowns[id]=0;
 magicReadyAt=0;magicPulse=null;spellClearWave();magicMessage='Draw learned runes in combat. Learn more in the Grimoire.';magicRender();
}
function magicAdvance(dt){if(!heroUsesMagic(S))return;const m=magicData();if(!m)return;spellAdvance(dt);m.mana=m.infinite?MAGIC_MAX:Math.min(MAGIC_MAX,m.mana+MAGIC_REGEN*dt);for(const id of Object.keys(SPELL_DATA))m.cooldowns[id]=Math.max(0,m.cooldowns[id]-dt);}
function magicBegin(now=performance.now()){
 magicSync();if(magicActive()){magicCancel();return false;}
 if(!magicCanInteract())return false;
 if(now<magicReadyAt){magicSetMessage('Arcane recovery — wait before drawing again.');return false;}
 magicCastStyle='ritual';if(!Object.keys(SPELL_DATA).some(id=>magicAvailable(id,'ritual'))){magicSetMessage('No available spells: wait for mana or cooldowns.');return false;}
 audioInit();if(S.aim!==null){S.aim=null;renderHand();}S.aimP=null;S.sel=null;tacticalClearEnemy();tacticalHide();
 magicMode='draw';magicDeadline=now+MAGIC_DRAW_MS;magicStroke=[];magicRune=null;magicFusion=null;magicAim=null;cv.style.cursor='crosshair';magicSetMessage('Draw a learned rune with one continuous stroke.');return true;
}
function magicPoint(e){const r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
function magicWorld(p){return {x:p.x/scale,y:p.y/scale};}
function magicAimWorld(p){const w=magicWorld(p),c=feelCamera();return {x:w.x-c.x,y:w.y-c.y};}
function magicInField(p){return p.x>=WALL_X&&p.x<=worldW()&&p.y>=0&&p.y<WORLD_H;}
function magicAppend(e){const p=magicPoint(e),r=cv.getBoundingClientRect(),q=[Math.max(0,Math.min(r.width,p.x)),Math.max(0,Math.min(WORLD_H*scale,p.y))];if(magicStroke.length<2048&&(!magicStroke.length||runeDistance(q,magicStroke.at(-1))>1e-9))magicStroke.push(q);}
function magicRecognize(now){
 const result=recognizeRune(magicStroke);magicRelease();
 if(!result.accepted){magicCancel(runeFeedbackText(result));return false;}
 const id=result.id,d=magicDef(id);
 if(!magicAllowed(id)){magicCancel(d.name+(loadoutLimited(S)&&!S.spellLoadout.slice(0,DualCasting.max).includes(id)?' is not equipped.':' is sealed. '+knowledgeHint(id)));return false;}
 if(!magicAvailable(id)){magicCancel(d.name+' is unavailable: mana or cooldown.');return false;}
 magicRune=id;magicFusion=null;magicMode='aim';magicDeadline=now+MAGIC_AIM_MS;magicAim=null;magicAimExact=false;magicStroke=[];magicSetMessage(d.name+' recognized · choose a target.');return true;
}
// Sandbox-only direct targeting, leaving normal Q and recognition unchanged.
function magicQuickSelect(id,now=performance.now()){
 magicSync();if((!dualEnabled(S)&&!S?.sandbox)||academyActive()||!magicCanInteract()||!magicAllowed(id)||now<magicReadyAt)return false;
 if(magicActive()&&magicMode==='aim'&&magicCastStyle==='quick'&&(magicRune===id||magicFusion?.mark===id||magicFusion?.attack===id)){magicCancel('Selection cleared.',true);return true;}
 if(magicActive()&&magicMode==='aim'&&magicCastStyle==='quick'&&!magicFusion&&magicRune!==id&&now<magicDeadline&&fusionEnabled()){
  const c=fusionRecipe(magicRune,id);if(c){const reason=fusionReason(c);if(reason){magicSetMessage(reason+' · '+magicDef(magicRune).name+' still selected.');return false;}return nexusSelect(c.id,now);}
 }
 if(!magicAvailable(id,'quick'))return false;
 if(!dualEnabled(S)){if(!magicActive()&&!magicBegin(now))return false;}else{audioInit();if(S.aim!==null){S.aim=null;renderHand();}S.aimP=null;S.sel=null;tacticalClearEnemy();tacticalHide();cv.style.cursor='crosshair';}
 magicCastStyle='quick';magicRelease();magicStroke=[];magicRune=id;magicFusion=null;magicMode='aim';magicDeadline=now+(fusionEnabled()?ArcaneFusion.aimMs:MAGIC_AIM_MS);magicAim=null;magicAimExact=false;
 magicSetMessage(magicDef(id).name+' · Click to cast or select a compatible spell.');return true;
}
function magicPlan(id,p,exact=false){
 if(!S||!SPELL_DATA[id]||!p||!magicInField(p))return null;
 const d=masterySpell(id),api={valid:magicInField,enemies:S.enemies,allies:S.units.filter(u=>!u.down&&u.hp>0&&!u.gone&&u.y<WORLD_H),allyRadius:radius,area:spellArea,chain:spellChain,barrier:spellBarrierPlan};
 return SmartCasting.resolve(id,p,d,api,exact||academyActive());
}
function magicTarget(id,p,exact=false){return magicPlan(id,p,exact)?.target||null;}
function magicPotentialReaction(id,plan){
 if(!plan||!resonanceEnabled(S)||S.phase!=='fight')return '';
 const now=S.fightT,r=ArcaneResonance.normalize(S.resonance,now);if(r.procs>=CataclysmRules.max||now<r.lockUntil)return '';
 const pool=id==='barrier'?(plan.shields.length?spellArea(plan.target,180):[]):id==='lightning'?spellLightningContacts(plan.hits):plan.hits;
 const match=CataclysmRules.match(id,pool.map(e=>({damage:1,marks:resonanceMarks(e,now),used:e.resonanceUsed||{}})),now);
 return match?CataclysmRules.defs[match.combo].name:'';
}
function magicConfirm(p,now=performance.now(),exact=false){
 if(!magicActive()||magicMode!=='aim'||now>=magicDeadline){magicCancel('Conjuration expired.');return false;}
 if(magicFusion)return fusionConfirm(p,now);
 const id=magicRune,d=SPELL_DATA[id],plan=magicPlan(id,p,exact),target=plan?.target;
 if(!target){magicSetMessage('Invalid target — aim inside the battlefield or select a living unit.');return false;}
 if(!magicAvailable(id)){magicCancel('Spell unavailable.');return false;}
 if(id==='barrier'&&!plan.shields.length){magicSetMessage('Stronger shields already active. Choose another guardian.');return false;}
 const m=magicData();if(!m.infinite&&!(dualEnabled(S)&&magicCastStyle==='ritual'))m.mana=Math.max(0,m.mana-d.mana);m.cooldowns[id]=m.noCooldown?0:d.cd;

 const outcome=spellExecute(id,target);if(!outcome.includes(' · '+(CataclysmRules.defs[S.resonance?.last]?.name||'__none__'))&&!nexusHasRecentEvent(target))nexusFieldEvent('cast',magicDef(id).name,target,magicDef(id).color,outcome.split(' · ')[0]);
 if(d.implemented&&typeof championRelease==='function')championRelease('spell',id,target.x,target.y,d.r);
 if(!d.implemented){magicPulse={id,x:target.x,y:target.y,start:now,end:now+650};sfx('card');}
 const name=magicDef(id).name;magicCancel(name+' · '+(dualEnabled(S)&&magicCastStyle==='ritual'?'Ritual · 0 MP · ':'')+outcome);persist();return true;
}
function magicFrame(now){
 resonanceNoticeTick();magicSync();if(typeof ArcaneDemo!=='undefined')ArcaneDemo.tick();
 if(magicMode!=='idle'&&(!magicCanInteract()||now>=magicDeadline))magicCancel(now>=magicDeadline?'Conjuration expired.':'Conjuration interrupted.');
 if(magicPulse&&now>=magicPulse.end)magicPulse=null;
 if(now-magicLastHud>=100){magicLastHud=now;magicRender(now);}
}
function magicRender(now=performance.now()){
 const hud=magicEl('magicHud');if(!hud)return;
 const visible=heroUsesMagic(S)&&['prep','fight'].includes(S.phase);hud.hidden=!visible;if(!visible){nexusRender(now);return;}
 const m=magicData(),value=Math.floor(m.mana+1e-6),cast=magicEl('magicCast'),active=magicActive();
 magicEl('magicManaText').textContent=m.infinite?'∞':value+' / '+MAGIC_MAX;const regen=magicEl('magicManaRegen');if(regen)regen.textContent=m.infinite?'Infinite MP': '+'+MAGIC_REGEN+' MP/s'+(active&&magicCastStyle==='ritual'?' · ritual time ×0.3':'');
 magicEl('magicManaFill').style.width=(m.infinite?100:m.mana)+'%';hud.querySelector('.magic-meter').setAttribute('aria-valuenow',String(m.infinite?100:value));
 cast.disabled=!active&&(!magicCanInteract()||now<magicReadyAt||!Object.keys(SPELL_DATA).some(id=>magicAvailable(id,'ritual')));cast.setAttribute('aria-pressed',String(active));const action=active?'<span>Cancel Spell</span><kbd>Q / Esc</kbd>':'<span>Cast Spells</span><kbd>Q</kbd>';if(cast.innerHTML!==action)cast.innerHTML=action;
 hud.dataset.mode=active?magicMode:'idle';
 magicEl('magicTimer').textContent=active?(dualEnabled(S)&&magicCastStyle==='quick'?'QUICK AIM · ':'TIME ×0.3 · ')+Math.max(0,(magicDeadline-now)/1000).toFixed(1)+'s':now<magicReadyAt?'Recovery '+((magicReadyAt-now)/1000).toFixed(1)+'s':'';
 const msg=S.phase==='prep'?(S.spellLoadoutMigration?.length?'Four-slot update: '+S.spellLoadoutMigration.map(id=>magicDef(id).name).join(', ')+' unequipped; knowledge retained.':'Magic ready for battle.'):magicMessage;if(magicEl('magicMessage').textContent!==msg)magicEl('magicMessage').textContent=msg;
 const lab=magicEl('magicSandbox');lab.hidden=!S.sandbox||!!S.army5Run?.journeyVersion;
 const dual=dualEnabled(S);if(dual&&!Array.isArray(S.spellLoadout))loadoutInitRun(S);const list=magicEl('magicSpells'),defs=dual?S.spellLoadout.slice(0,DualCasting.max).map(magicDef).filter(Boolean):RUNE_DEFS.filter(d=>magicAllowed(d.id)),key=(academyActive()?'academy:':S.sandbox?'sandbox:':'campaign:')+defs.map(d=>d.id).join(',');
 if(key!==magicHudKey||list.children.length!==defs.length){
  list.innerHTML=defs.map(d=>{const tag=(dual||S.sandbox&&!academyActive())?'button':'span',data=(dual||S.sandbox&&!academyActive())?' type="button" data-magic-quick="'+d.id+'" title="Aim '+d.name+' without drawing"':'';return '<'+tag+data+' class="magic-spell" data-magic-id="'+d.id+'" style="--rune-color:'+d.color+'">'+(dual?'<kbd>'+(S.spellLoadout.indexOf(d.id)+1)+'</kbd>':'')+runeGlyph(d)+'<span><b>'+d.name+'</b><small></small></span></'+tag+'>';}).join('');
  magicHudKey=key;
 }
 for(const el of list.children){const id=el.dataset.magicId,d=SPELL_DATA[id],cd=m.noCooldown?0:m.cooldowns[id],ready=magicAvailable(id,'quick');el.classList.toggle('ready',ready);const options=dual?loadoutComboOptions(id):[],combo=dual&&ready&&magicCanInteract()&&(active||now>=magicReadyAt)&&options.length>0;el.classList.remove('combo-ready');el.dataset.comboReady=String(combo);el.title=magicDef(id).name+' · '+d.mana+' MP · '+d.cd+'s'+(options.length?' · '+options.map(x=>x.name+' '+Math.ceil(x.left)+'s').join(' / '):'');el.querySelector('small').textContent='T'+masteryTier(id)+' · '+d.mana+' MP'+(cd>0?' · ':ready?'':' · ')+(cd>0?cd.toFixed(1)+'s':ready?'':'Need Mana')+(d.implemented?'':' · Preview');if(dual||S.sandbox){const selected=active&&magicMode==='aim'&&magicCastStyle==='quick'&&(magicRune===id||magicFusion?.mark===id||magicFusion?.attack===id);el.disabled=(!ready&&!selected)||!magicCanInteract()||(!active&&now<magicReadyAt);el.setAttribute('aria-pressed',String(active&&(magicRune===id||magicFusion?.mark===id||magicFusion?.attack===id)));}}
 loadoutFillRender();const equip=document.getElementById('spellLabEquip');if(equip)equip.disabled=S.phase!=='prep';resonanceRender();nexusRender(now);if(S.sandbox)magicRenderSandbox();
}
function magicRenderSandbox(){
 if(!S?.sandbox||!heroUsesMagic(S))return;const m=magicData();
 for(const [id,on,label] of [['sbMagicMana',m.infinite,'Infinite mana'],['sbMagicCooldown',m.noCooldown,'No spell cooldown']]){const b=magicEl(id);b.textContent=label+': '+(on?'ON':'OFF');b.setAttribute('aria-pressed',String(on));}
 const tier=magicEl('sbSpellTier');if(tier.value!==String(m.testTier))tier.value=String(m.testTier);tier.disabled=menuOpen||!['prep','fight'].includes(S.phase)||spinning||!$('#ov').hidden||!$('#ov2').hidden||$('#unitBestiary').open||$('#runePractice').open;
 for(const b of magicEl('magicSandbox').querySelectorAll('[data-sb-magic]'))b.disabled=menuOpen||!['prep','fight'].includes(S.phase)||spinning||!$('#ov').hidden||!$('#ov2').hidden||$('#unitBestiary').open||$('#runePractice').open;
}
function magicSandboxAction(a){
 if(!S?.sandbox||!heroUsesMagic(S)||globalThis.ArmyLab?.managed())return;magicSync();magicCancel();const m=magicData();
 if(a==='magicMana'){m.infinite=!m.infinite;if(m.infinite)m.mana=MAGIC_MAX;}
 else if(a==='magicCooldown'){m.noCooldown=!m.noCooldown;if(m.noCooldown)for(const id of Object.keys(SPELL_DATA))m.cooldowns[id]=0;}
 else if(a==='magicRefill'){m.mana=MAGIC_MAX;for(const id of Object.keys(SPELL_DATA))m.cooldowns[id]=0;}
 magicRenderSandbox();magicRender();
}
function magicDraw(now){
 if(!magicActive()&&!magicPulse){fusionGuideDraw();nexusFieldDraw(now);return;}
 ctx.save();ctx.beginPath();ctx.rect(0,0,worldW(),WORLD_H);ctx.clip();
 const ring=(x,y,r,c,alpha=.85)=>{ctx.save();ctx.globalAlpha=alpha*.14;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.globalAlpha=alpha;ctx.strokeStyle=c;ctx.lineWidth=1.8;ctx.setLineDash([5,4]);ctx.stroke();ctx.setLineDash([]);ctx.restore();};
 if(magicActive()){
  ctx.fillStyle='rgba(28,65,97,.12)';ctx.fillRect(0,0,worldW(),WORLD_H);
  if(magicMode==='draw'&&magicStroke.length){const path=()=>{ctx.beginPath();magicStroke.forEach((q,i)=>i?ctx.lineTo(q[0]/scale,q[1]/scale):ctx.moveTo(q[0]/scale,q[1]/scale));};ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#55dff5';ctx.shadowColor='#55dff5';ctx.shadowBlur=prefs.reduced?0:12;const width=runeTraceWidth(magicStroke);ctx.lineWidth=width/scale;path();ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#e4fbff';ctx.lineWidth=width*.34/scale;path();ctx.stroke();ctx.restore();}
  if(magicMode==='aim'&&magicFusion){fusionDrawAim(magicAim);}else if(magicMode==='aim'&&magicAim){
   const camera=feelCamera();ctx.save();ctx.translate(camera.x,camera.y);
   const d=masterySpell(magicRune),plan=magicPlan(magicRune,magicAim,magicAimExact),t=plan?.target,p=t||magicAim,valid=!!t&&(magicRune!=='barrier'||plan.shields.length>0),c=valid?magicDef(magicRune).color:'#e18f88';
   ring(p.x,p.y,d.target==='ally'&&t?radius(t.entity)+9:d.target==='enemy'&&t?t.entity.r+8:d.r,c);
   if(plan?.assisted){ctx.strokeStyle='#e0f5ff';ctx.globalAlpha=.7;ctx.lineWidth=1;ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(magicAim.x,magicAim.y);ctx.lineTo(p.x,p.y);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;}
   if(plan){
    if(magicRune==='lightning'&&plan.hits.length){ctx.strokeStyle=c;ctx.setLineDash([3,5]);ctx.lineWidth=1.5;ctx.beginPath();plan.hits.forEach((e,i)=>i?ctx.lineTo(e.x,e.y):ctx.moveTo(e.x,e.y));ctx.stroke();ctx.setLineDash([]);for(const e of plan.hits)ring(e.x,e.y,SmartCasting.rules.lightningContact,c,.65);for(const e of spellLightningContacts(plan.hits)){ctx.strokeStyle='#e7f7ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y,e.r+5,0,Math.PI*2);ctx.stroke();}}
    for(const e of plan.hits){ctx.strokeStyle=c;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(e.x,e.y+e.r*.6,e.r+4,Math.max(4,e.r*.4),0,0,Math.PI*2);ctx.stroke();}
    for(const {ally,n} of plan.shields){const r=radius(ally);ctx.strokeStyle=c;ctx.lineWidth=2;ctx.beginPath();ctx.arc(ally.x,ally.y,r+5,0,Math.PI*2);ctx.stroke();ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillStyle='#e7fbff';ctx.fillText('+'+n,ally.x,ally.y-r-10);}
   }
   ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(p.x-8,p.y);ctx.lineTo(p.x+8,p.y);ctx.moveTo(p.x,p.y-8);ctx.lineTo(p.x,p.y+8);ctx.stroke();
   const count=magicRune==='barrier'?(plan?.shields.length||0)+' guardians':(plan?.hits.length||0)+' enemies',reaction=magicPotentialReaction(magicRune,plan),label=(!valid?'Invalid target':count)+' · '+SPELL_DATA[magicRune].mana+' MP'+(magicAimExact?' · Exact':plan?.assisted?' · Assisted':'');
   ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';const line2=reaction?'Possible: '+reaction:'',w=Math.max(ctx.measureText(label).width,ctx.measureText(line2).width)+16,x=Math.max(w/2+3,Math.min(worldW()-w/2-3,p.x)),y=Math.max(18,Math.min(WORLD_H-30,p.y-22-(d.target==='area'?d.r*.55:12)));ctx.fillStyle='#101521e6';ctx.fillRect(x-w/2,y-9,w,line2?33:18);ctx.fillStyle=valid?'#e8edf4':'#ffc0b8';ctx.fillText(label,x,y);if(line2){ctx.fillStyle='#d7c2fb';ctx.fillText(line2,x,y+15);}ctx.restore();
  }
 }
 if(magicPulse){const a=Math.max(0,(magicPulse.end-now)/(magicPulse.end-magicPulse.start)),d=SPELL_DATA[magicPulse.id];ring(magicPulse.x,magicPulse.y,d.r*(prefs.reduced?1:1+.12*(1-a)),magicDef(magicPulse.id).color,a);}
 ctx.restore();fusionGuideDraw();nexusFieldDraw(now);
}
function initMagicControls(){
 nexusInit();
 magicEl('magicCast').addEventListener('click',()=>magicBegin());
 magicEl('sbSpellTier').addEventListener('change',e=>{if(!S?.sandbox||!heroUsesMagic(S)||!sandboxCanEdit()||globalThis.ArmyLab?.managed())return;magicCancel();magicData().testTier=masteryInt(Number(e.target.value),1,3);magicRender();});
 magicEl('magicSpells').addEventListener('click',e=>{const b=e.target.closest('[data-magic-quick]');if(b&&!b.disabled)magicQuickSelect(b.dataset.magicQuick);});
 magicEl('magicSandbox').addEventListener('click',e=>{const b=e.target.closest('[data-sb-magic]');if(b&&!b.disabled&&sandboxCanEdit())magicSandboxAction(b.dataset.sbMagic);});
 document.addEventListener('keydown',e=>{
  if(magicActive()&&magicMode==='aim'&&e.key==='Shift'){magicAimExact=true;return;}
  if(dualEnabled(S)&&!menuOpen&&!e.target.closest?.('input,select,textarea,[contenteditable],dialog')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^Digit[1-6]$/.test(e.code)){const i=Number(e.code.slice(-1))-1;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.shiftKey){if(magicActive())magicCancel();if(['prep','fight'].includes(S.phase)&&$('#ov').hidden&&$('#ov2').hidden)useCard(i);}else if(i<DualCasting.max&&S.phase==='fight'&&S.spellLoadout[i])magicQuickSelect(S.spellLoadout[i]);return;}
  if(!magicActive()&&e.key.toLowerCase()!=='q')return;
  if(!magicActive()&&(e.target.closest?.('input,select,textarea,[contenteditable]')||e.ctrlKey||e.metaKey||e.altKey||!magicCanInteract()))return;
  if(e.key==='Escape'&&magicActive()){e.preventDefault();e.stopImmediatePropagation();magicCancel();return;}
  if(e.key.toLowerCase()==='q'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)magicBegin();return;}
  if(magicActive()){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 document.addEventListener('keyup',e=>{if(e.key==='Shift')magicAimExact=false;},true);
 document.addEventListener('pointerdown',e=>{if(magicActive()&&e.target!==cv&&!e.target.closest?.('#magicCast,[data-magic-quick],#arcaneNexus'))magicCancel('Conjuration canceled.');},true);
 const consume=e=>{e.preventDefault();e.stopImmediatePropagation();};
 cv.addEventListener('pointerdown',e=>{
  if(!magicActive())return;consume(e);if(e.button!==0&&e.pointerType==='mouse'){if(e.button===2)magicCancel();return;}
  const now=performance.now();if(now>=magicDeadline){magicCancel('Conjuration expired.');return;}
  const p=magicWorld(magicPoint(e));
  if(magicMode==='aim'){magicConfirm(magicAimWorld(magicPoint(e)),now,e.shiftKey);return;}
  if(magicPointer!==null||!magicInField(p))return;magicStroke=[];magicPointer=e.pointerId;cv.setPointerCapture(e.pointerId);magicAppend(e);
 },true);
 cv.addEventListener('pointermove',e=>{if(!magicActive())return;consume(e);if(magicMode==='aim'){magicAim=magicAimWorld(magicPoint(e));magicAimExact=!!e.shiftKey;return;}if(magicPointer!==e.pointerId)return;const batch=e.getCoalescedEvents?.()||[];if(batch.length)batch.forEach(magicAppend);else magicAppend(e);},true);
 cv.addEventListener('pointerup',e=>{if(!magicActive())return;consume(e);if(magicMode!=='draw'||magicPointer!==e.pointerId)return;const now=performance.now();if(now>=magicDeadline){magicCancel('Conjuration expired.');return;}magicAppend(e);magicRecognize(now);},true);
 cv.addEventListener('pointercancel',e=>{if(magicPointer===e.pointerId){consume(e);magicCancel('Drawing interrupted.');}},true);
 cv.addEventListener('lostpointercapture',e=>{if(magicPointer===e.pointerId)magicCancel('Drawing interrupted.');});
 window.addEventListener('blur',()=>magicCancel('Conjuration interrupted.'));
 window.addEventListener('resize',()=>magicCancel('Conjuration interrupted.'));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)magicCancel('Conjuration interrupted.');});
}
