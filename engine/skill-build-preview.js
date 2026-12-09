/* Read-only recommendations and isolated live engine demonstrations. */
const SkillBuildPreview=(()=>{
 const by=id=>document.getElementById(id);
 let dialog=null,source='hero',hero='warlord',owner=null,activeSkill=null,previous=null;
 function element(tag,cls,copy){const e=document.createElement(tag);if(cls)e.className=cls;if(copy)e.textContent=copy;return e;}
 function button(copy,action){const b=element('button','btn',copy);b.type='button';b.addEventListener('click',action);return b;}
 function recommend(id,allowed){const b=SKILL_PREVIEW_DATA.sorcerer.builds.find(x=>x.id===id);return b?DualCasting.normalize(b.order,allowed):[];}
 function apply(id){
  if(source==='doctrine'&&frontCurrent==='talentView'&&talentMode!=='library'){
   const rank=talentMode==='sandbox'?3:talentInit().ranks[id]||0;
   if(rank&&talentPick(id,rank)){dialog.close();return true;}
  }
  if(source==='loadout'&&frontCurrent==='spellLoadoutView'&&loadoutSource==='campaign'){
   const draft=recommend(id,loadoutAllowed());if(!draft.length)return false;loadoutDraft=draft;loadoutRender();dialog.close();return true;
  }return false;
 }
 function render(){
  const d=SKILL_PREVIEW_DATA[hero],body=by('skillPreviewBody');body.replaceChildren();
  by('skillPreviewTitle').textContent=hero==='warlord'?'Warlord · martial builds':'Sorcerer · arcane builds';
  const tabs=element('div','sp3-tabs');for(const [id,label] of [['warlord','Warlord'],['sorcerer','Sorcerer']]){const b=button(label,()=>{hero=id;render();});b.setAttribute('aria-pressed',String(hero===id));tabs.append(b);}if(source==='hero')body.append(tabs);
  const builds=element('div','sp3-grid');
  for(const b of d.builds){const card=element('article','sp3-card');card.append(element('h3','',b.name),element('b','sp3-role',b.role),element('p','',b.why),element('small','',b.trade));
   if(hero==='warlord'){const rank=source==='doctrine'&&talentMode==='sandbox'?3:talentInit().ranks[b.id]||0;card.append(element('p','sp3-status',rank?rank+'/3 ranks learned or available in this lab':'Locked in campaign · base Warlord remains available'));if(source==='doctrine'&&talentMode!=='library'){const pick=button(rank?'Select rank '+rank:'Unlock in Martial Legacy',()=>apply(b.id));pick.disabled=!rank;pick.dataset.sp3Build=b.id;card.append(pick);}}
   else {const available=recommend(b.id,loadoutAllowed());card.append(element('p','sp3-status','Priority: '+b.order.slice(0,5).map(id=>magicDef(id).name).join(' · ')),element('small','',available.length+'/5 currently equippable; locked spells are skipped.'));if(source==='loadout'){const pick=button('Use learned spells',()=>apply(b.id));pick.disabled=!available.length;pick.dataset.sp3Build=b.id;card.append(pick);}}
   builds.append(card);
  }body.append(builds);
  body.append(element('h3','','Live skill previews'),element('p','sp3-note',source==='hero'?'Launch a controlled training encounter. The real engine casts the selected skill with its existing animations, effects and sounds. Returns to main menu after Exit; campaign save is parked.':'For live demonstrations, return to Choose your champion. Your current draft is not changed by viewing this reference.'));
  const skills=element('div','sp3-grid');for(const s of d.skills){const m=hero==='warlord'?MARTIAL_SKILLS[s.id]:SPELL_DATA[s.id],card=element('article','sp3-card');card.append(element('h4','',hero==='warlord'?m.name:magicDef(s.id).name),element('p','',s.why),element('small','sp3-status',(hero==='warlord'?m.cost+' Rage':m.mana+' Mana')+' · '+m.cd+'s base cooldown'));if(source==='hero'){const b=button('Play live demo',()=>launch(hero,s.id));b.dataset.sp3Demo=s.id;card.append(b);}skills.append(card);}body.append(skills);
 }
 function open(from,id){if(!menuOpen||sandboxActive()||dialog.open)return;source=from;hero=id;previous=document.activeElement;render();dialog.showModal();by('skillPreviewClose').focus();}
 function launch(id,skill){
  if(!menuOpen||sandboxActive()||source!=='hero'||frontCurrent!=='heroSelectView'||!SKILL_PREVIEW_DATA[id].skills.some(s=>s.id===skill))return false;
  dialog.close();audioInit();const ok=id==='warlord'?momentumLabOpen():resonanceLabOpen();if(!ok)return false;
  owner=S;activeSkill=skill;by('sp3Lab').hidden=false;by('sp3LabTitle').textContent='LIVE DEMO · '+(id==='warlord'?MARTIAL_SKILLS[skill].name:magicDef(skill).name);by('sp3LabStatus').textContent='Training target, base skill, real costs and cooldowns. Replay resets only the lab.';
  return play();
 }
 function play(){
  if(!owner||S!==owner||!sandboxActive()||!sandboxCanEdit()||!activeSkill)return false;
  const id=activeSkill,w=S.hero.classId==='warlord';
  if(!sandboxLoadEncounter(sandboxEncounter('valley',3),false))return false;
  if(!w){S.spellLoadout=DualCasting.normalize([id,...DualCasting.order],loadoutAllowed(true));magicSync();const m=magicData();m.infinite=false;m.noCooldown=false;}
  else S.martialLab={infinite:false,noCooldown:false};
  sbEl('sandboxPanel').open=false;startFight();if(S.phase!=='fight')return false;
  update(.017);const e=S.enemies.find(x=>x.hp>0);if(!e){by('sp3LabStatus').textContent='No target. Reopen the panel and replay.';return false;}
  const p=heroClampLanding({x:worldW()*.55,y:WORLD_H*.5});
  e.hp=e.maxHp=10000;e.sp=0;e.armor=0;
  let ok=false;
  if(w){const h=S.hero;h.status='descending';h.descentTarget=p;heroLand();e.x=Math.min(worldW()-e.r,p.x+30);e.y=p.y;h.martial.direction={x:1,y:0};h.facing=1;h.martial.rage=100;ok=martialCast(id);}
  else {e.x=p.x;e.y=p.y;const now=performance.now();ok=magicQuickSelect(id,now)&&magicConfirm(e,now+1);}
  by('sp3LabStatus').textContent=ok?'Real skill cast. Open the Test Arena panel to replay or Exit to return to menu.':'Skill unavailable. Reopen the Test Arena panel and replay.';
  return ok;
 }
 function init(){
  dialog=element('dialog','sp3-dialog');dialog.id='skillPreviewDialog';dialog.setAttribute('aria-labelledby','skillPreviewTitle');
  const head=element('header','sp3-head'),title=element('h2');title.id='skillPreviewTitle';const close=button('Close',()=>dialog.close());close.id='skillPreviewClose';head.append(title,close);const body=element('div','sp3-body');body.id='skillPreviewBody';dialog.append(head,body);document.body.append(dialog);
  dialog.addEventListener('close',()=>{if(previous?.isConnected&&!previous.closest('[hidden]'))previous.focus({preventScroll:true});previous=null;});dialog.addEventListener('keydown',e=>e.stopPropagation());dialog.addEventListener('keyup',e=>e.stopPropagation());
  const add=(anchor,from,id,caption)=>{if(!anchor)return;const b=button(caption,()=>open(from,id));b.id='sp3-'+from;b.classList.add('sp3-entry');anchor.before(b);};
  add(by('heroSelectView').querySelector('.hero-shared'),'hero','warlord','Explore builds & live skill demos');
  add(by('talentTree'),'doctrine','warlord','Recommended doctrine builds');
  add(by('spellLoadoutView').querySelector('[data-loadout-list]'),'loadout','sorcerer','Recommended spell builds');
  const panel=element('section','sp3-lab');panel.id='sp3Lab';panel.hidden=true;const labTitle=element('b');labTitle.id='sp3LabTitle';const status=element('p');status.id='sp3LabStatus';status.setAttribute('role','status');const replay=button('Replay demo',play);replay.id='sp3Replay';panel.append(labTitle,status,replay);by('momentumLabTools').before(panel);
  new MutationObserver(()=>{if(owner&&S!==owner){owner=null;activeSkill=null;panel.hidden=true;}}).observe(by('sandboxPanel'),{attributes:true,attributeFilter:['hidden']});
 }
 init();return Object.freeze({recommend,play});
})();
