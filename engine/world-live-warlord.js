/* WORLD.UI.LIVE.2 — native Ice Regent presentation. All stats and progression from the real profile. */
(()=>{
 const view=document.getElementById('warlordChamberView'),front=document.getElementById('front'),home=document.getElementById('homeWallet');
 if(!view||!front||!home)return;
 const image=new Image();image.src='assets/ui/world2b-ice-regent.webp';
 const gear=['Weapon','Crown / Helm','Armor','Legs','Boots','Ring','Aura'],gearKeys=['weapon',null,'armor',null,null,'ring','aura'];
 const skills=Array.from({length:6},(_,i)=>i===5?'Skill Mastery':'Slot '+(i+1));
 const statNames=['Level','Lifetime XP','Health','Attack','Damage reduction','Speed','Attack interval','Max Rage'];
 let stats=statNames.map(k=>[k,'—']),points=0,slots=[],equipmentMap={};
 function profile(){
  const p=campaignProfileInit(),t=progressionNormalize(p.progression).training,build=talentBuild(null);
  const snapshot=progressionSnapshot(p,'warlord',false,2,build),h={classId:'warlord',wave:1,build,armoryBonuses:armoryBonuses(armoryEquipment(snapshot))},d=talentHeroStats(h);
  const fmt=n=>Number.isFinite(n)?String(Math.round(n*100)/100):'—';
  const xp=skillXp(t.receipts);points=treePoints(t);slots=combatForBuild(t.tree.combatSlots,build);
  equipmentMap=armoryEquipment(snapshot);
  stats=[['Level',fmt(skillLevel(xp))],['Lifetime XP',fmt(xp)],['Health',fmt(d.maxHp)],['Attack',fmt(d.damage)],['Damage reduction',fmt(100*armoryBonus(h,'reduction'))+'%'],['Speed',fmt(d.moveSpeed)],['Attack interval',fmt(d.attackInterval)+' s'],['Max Rage',fmt(armoryMaxRage(h))]];
 }
 const skillName=i=>i===5?'Skill Mastery':combatDef(slots[i])?.name||'Empty slot';
 const gearName=i=>!gearKeys[i]?'Not a game slot':PROGRESSION_CATALOG[equipmentMap[gearKeys[i]]]?.name|| (equipmentMap[gearKeys[i]]||'Empty').replace('warlord.','');
 const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el};
 const stage=make('section');stage.id='world2bStage';stage.setAttribute('aria-label','Warlord Chamber — Ice Regent');
 const mobile=make('section');mobile.id='world2bMobile';
 const dialog=make('dialog');dialog.id='world2bDialog';dialog.setAttribute('aria-labelledby','world2bDialogTitle');
 const header=make('header'),title=make('h2');title.id='world2bDialogTitle';const close=make('button','','Close');close.type='button';close.setAttribute('data-dialog-close','');close.addEventListener('click',()=>dialog.close());header.append(title,close);
 const detail=make('div','w2b-detail-list');dialog.append(header,make('p','w2b-muted','Base Warlord · wave 1 · current permanent equipment. Choose doctrine in native setup.'),detail);document.body.append(dialog);
 const button=(name,fn)=>{const b=make('button','',name);b.type='button';b.addEventListener('click',e=>{e.stopPropagation();fn()});return b};
 const native=(selector)=>()=>view.querySelector(selector)?.click();
 function open(name,render){title.textContent=name;detail.replaceChildren();render(detail);if(!dialog.open)dialog.showModal()}
 function wallet(){const box=make('div','w2b-wallet');const b=home.querySelector('.ember-wallet').cloneNode(true);b.removeAttribute('aria-describedby');b.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));const icon=b.firstElementChild;icon.innerHTML='<span class="currency-icon currency-ember" aria-hidden="true"><img src="assets/ui/currency-ember-v75e1b.svg" alt="" width="32" height="32"><span class="currency-fallback" hidden>◆</span></span>';const img=icon.querySelector('img');img.onerror=()=>{img.hidden=true;img.nextElementSibling.hidden=false};const value=b.querySelector('span:nth-child(2)');if(value)value.dataset.w2bBalance='';b.removeAttribute('aria-label');box.append(b);return box}
 // Reuse the actual currency component and synchronize the current balance.
 const orig=null;if(orig){orig.innerHTML='<span class="currency-icon currency-ember" aria-hidden="true"><img src="assets/ui/currency-ember-v75e1b.svg" alt="" width="32" height="32"><span class="currency-fallback" hidden>◆</span></span>';const img=orig.querySelector('img');img.onerror=()=>{img.hidden=true;img.nextElementSibling.hidden=false}}
 const pointLabel=make('span','w2b-points');pointLabel.setAttribute('aria-live','polite');
 const rankLabels=skills.map((_,i)=>{const l=make('span','w2b-rank');l.style.setProperty('--x',(63.6+i*5.35)+'%');return l});
 const mobilePoint=make('p','w2b-muted');
 function refresh(){profile();pointLabel.textContent=points;mobilePoint.textContent='Available skill points: '+points+' · five combat slots';rankLabels.forEach((l,i)=>l.textContent=i===5?'Skill tree':slots[i]?'Equipped':'Empty');
 for(const b of view.querySelectorAll('[data-w2b-skill]')){const i=Number(b.dataset.w2bSkill);b.textContent=skillName(i);b.setAttribute('aria-label',skillName(i))}
 for(const b of view.querySelectorAll('[data-w2b-balance]'))b.textContent=String(emberBalance());
 for(const b of view.querySelectorAll('[data-live-stat]'))b.textContent=stats[Number(b.dataset.liveStat)][1];
 for(const b of view.querySelectorAll('[data-live-gear]')){const i=Number(b.dataset.liveGear);b.replaceChildren(make('span','w2b-live-gear-label',gear[i]),make('span','w2b-live-gear-state',gearName(i)));b.setAttribute('aria-label',gear[i]+': '+gearName(i))}
 for(const b of view.querySelectorAll('[data-live-skill]')){const i=Number(b.dataset.liveSkill);b.replaceChildren();if(i<5&&slots[i]){const art=make('span','tree-ux-icon');art.innerHTML=treeIcon(slots[i]);b.append(art)}b.append(make('span','',skillName(i)));b.setAttribute('aria-label',skillName(i))}
 const progress=skillLevelProgress(skillXp(progressionNormalize(campaignProfileInit().progression).training.receipts));progressText.textContent='Level '+progress.level+' / '+SKILL_XP_RULES.maxLevel+' · '+(progress.max?'Max level':progress.current+' / '+progress.required+' XP');progressFill.style.width=progress.percent+'%';
 }
 function row(label,value){const r=make('div','w2b-detail-row');r.append(make('span','',label),make('strong','',value));return r}
 function skillDetail(i){if(i===5){native('[data-front="skill-mastery"]')();return}open(skillName(i),root=>{const d=combatDef(slots[i]);root.append(row('Combat slot',String(i+1)),make('p','w2b-muted',d?.desc||'Assign a learned skill in Skill Mastery.'),button('Open Skill Mastery',()=>{dialog.close();native('[data-front="skill-mastery"]')()}))})}
 function equipment(i){open(gear[i],root=>{root.append(row('Equipment slot',gear[i]),row('Equipped',gearName(i)),button('Open Armory',()=>{dialog.close();native('[data-front="warlord-armory"]')()}))})}
 function progression(){open('Warlord Progression',root=>{root.append(row('Available skill points',String(points)),row('Lifetime XP',stats[1][1]),button('Open Skill Mastery',()=>{dialog.close();native('[data-front="skill-mastery"]')()}))})}
 const actions=[['Warlord',()=>open('Warlord Overview',r=>stats.forEach(([k,v])=>r.append(row(k,v))))],['Equipment',native('[data-front="warlord-armory"]')],['Skills',native('[data-front="skill-mastery"]')],['Progression',progression],['Doctrine',native('#talentMenu')],['Appearance',()=>open('Ice Regent',r=>r.append(make('p','','Frozen Throne artwork · selected visual identity. Cosmetic selection is not implemented.')))]];
 function target(name,x,y,w,h,fn){const b=button(name,fn);b.className='w2b-target';for(const [k,v] of Object.entries({x,y,w,h}))b.style.setProperty('--'+k,v+'%');b.setAttribute('aria-label',name);stage.append(b);return b}
 stage.append(make('div','w2b-back-mask'),wallet(),make('span','w2b-demo','BASE WARLORD · WAVE 1'));
 actions.forEach(([n,fn],i)=>target(n,.6,16.4+i*5.85,11.2,5.6,fn));
 gear.forEach((n,i)=>{const b=target(n,11.45+i*7.12,66.6,5.65,12.4,()=>equipment(i));b.dataset.liveGear=i;b.classList.add('w2b-live-gear')});
 skills.forEach((n,i)=>{const b=target(n,63.5+i*5.35,63.1,4.9,8.8,()=>skillDetail(i));b.dataset.liveSkill=i;b.classList.add('w2b-live-skill')});
 target('Warlord progression',65,48.7,29,7.7,progression);target('Allocate skill points',92.3,58,2.7,3.8,progression);
 target('Upgrade Warlord',66.5,82.3,26.4,9,progression);target('Ice Regent doctrine',9.4,82.1,52.6,11.5,native('#talentMenu'));stage.append(pointLabel,...rankLabels);
 const liveStats=make('div','w2b-live-stats');statNames.forEach((k,i)=>{const r=row(k,'—');r.lastChild.dataset.liveStat=i;liveStats.append(r)});stage.append(liveStats);
 const abilitiesLabel=make('span','w2b-live-abilities-label','Combat slots (5)');stage.append(abilitiesLabel);const progressWrap=make('div','w2b-live-progress'),progressText=make('span'),progressTrack=make('div','w2b-live-track'),progressFill=make('span');progressTrack.append(progressFill);progressWrap.append(progressText,progressTrack);stage.append(progressWrap);
 view.dataset.liveWarlord='ready';
 const mh=make('header');mh.append(make('h2','','Warlord Chamber · Ice Regent'),wallet());const art=make('img','w2b-portrait');art.src='assets/ui/world2b-throne.webp';art.alt='Ice Regent on the frozen throne';art.onerror=()=>{art.hidden=true};mobile.append(mh,make('p','w2b-muted','Base Warlord · wave 1 · permanent equipment'),art);
 const grid=(heading,items)=>{mobile.append(make('h3','',heading));const g=make('div','w2b-grid');items.forEach(i=>g.append(i));mobile.append(g)};
 grid('Overview',stats.map(([k,v],i)=>{const s=make('div','w2b-stat',k),b=make('b','',v);b.dataset.liveStat=i;s.append(b);return s}));grid('Equipment',gear.map((n,i)=>{const b=button(n,()=>equipment(i));b.dataset.liveGear=i;return b}));mobile.append(mobilePoint);grid('Abilities',skills.map((n,i)=>{const b=button(n,()=>skillDetail(i));b.dataset.w2bSkill=i;return b}));grid('Chamber',actions.map(([n,fn])=>button(n,fn)));mobile.append(button('Upgrade Warlord',progression));
 // Keep the native Back and all old native navigation hooks in the DOM.
 const old=[...view.children];old.forEach(el=>el.hidden=true);view.append(stage,mobile);
 function sync(){const active=!view.hidden&&!front.hidden&&view.classList.contains('world2b-ready');front.classList.toggle('world2b-active',active);document.body.classList.toggle('world2b-on',active);if(active){refresh();if(dialog.open)dialog.close()}else if(dialog.open)dialog.close()}
 function ready(){view.classList.add('world2b-ready');sync()}
 function fallback(){stage.remove();mobile.style.display='grid';view.classList.add('world2b-ready');view.classList.add('world2b-fallback');sync()}
 image.onload=ready;image.onerror=fallback;
 if(image.complete){if(image.naturalWidth)ready();else fallback()}
 new MutationObserver(sync).observe(view,{attributes:true,attributeFilter:['hidden']});
 new MutationObserver(sync).observe(front,{attributes:true,attributeFilter:['hidden']});
 if(!view.hidden)refresh();
})();
