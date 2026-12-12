/* Menu Lab: presentation only. No engine, persistence, fetch or combat. */
(() => {
 const $=id=>document.getElementById(id), front=$('front'), views=[...front.querySelectorAll(':scope > .front-view')];
 const labels={homeView:'Main Menu',heroChambersView:'Hero Chambers',warlordChamberView:'Warlord Chamber',summonerChamberView:'Summoner Chamber',sanctumView:'Eternal Sanctum',codexView:'Infernal Codex',treasuryView:'Infernal Treasury',scoresView:'Leaderboard',academyView:'Academy',settingsView:'Settings',creditsView:'Credits',skillMasteryView:'Skill Mastery',warlordArmoryView:'Warlord Armory',guardianForgeView:'Guardian Forge',emberExchangeView:'Ember Exchange',deckBuilderView:'Deck Builder',sandboxLaunchView:'Sandbox Setup',campaignMapView:'Campaign Map',newGameView:'New Game Setup',heroSelectView:'Hero Selection',spellLoadoutView:'Spell Loadout',talentView:'Doctrines',continueControlsView:'Continue Controls',confirmView:'Confirm New Game'};
 const routes={home:'homeView',continue:'continueControlsView',new:'campaignMapView',campaign:'campaignMapView',sanctum:'sanctumView',codex:'codexView',treasury:'treasuryView',scores:'scoresView',settings:'settingsView',credits:'creditsView','campaign-sandbox':'sandboxLaunchView','deck-builder':'deckBuilderView','new-confirm':'heroSelectView','warlord-armory':'warlordArmoryView','skill-mastery':'skillMasteryView','guardian-forge':'guardianForgeView','sanctum-talents':'talentView'};
 let current='homeView',history=[],selected=-1,filter='all',status='';
 const picker=$('labScreen');
 // Include newly added production front views automatically; never invoke their game handlers.
 for(const view of views)if(!labels[view.id])labels[view.id]=view.querySelector('h2')?.textContent.trim()||view.id;
 const seed=$('settingsView');if(seed){for(const id of ['volume','musicLevel','sfxLevel']){const el=$(id);if(el)el.value='70'}for(const id of ['musicOpt','soundOpt','mergeConfirmOpt']){const el=$(id);if(el)el.checked=true}}

 for(const [id,label] of Object.entries(labels)){if($(id)){const o=document.createElement('option');o.value=id;o.textContent=label;picker.append(o)}}
 function go(id,push=true){if(!$(id)||!labels[id])return;if(push&&current!==id)history.push(current);if(id==='homeView')history=[];current=id;views.forEach(v=>v.hidden=v.id!==id);front.scrollTop=0;picker.value=id;$('labStatus').textContent=labels[id];}
 function back(){go(history.pop()||'homeView',false)}
 function note(message){$('labMessage').textContent=message;clearTimeout(note.timer);note.timer=setTimeout(()=>$('labMessage').textContent='',3500);}
 const spells=[{id:'fire',name:'Infernal Fire',color:'#ff9b56',role:'Destruction',shape:'M12 49L32 10 52 49Z'},{id:'barrier',name:'Soul Barrier',color:'#57def5',role:'Protection',shape:'M32 10a22 22 0 1 1 0 44a22 22 0 1 1 0-44'},{id:'lightning',name:'Chain Lightning',color:'#abdfff',role:'Destruction',shape:'M41 8L18 30H41L21 55'},{id:'grasp',name:"Death's Grasp",color:'#b8a1ef',role:'Control',shape:'M11 11L32 52 53 11'},{id:'frost',name:'Frost Nova',color:'#b7e9ff',role:'Control',shape:'M12 12H52V52H12Z'},{id:'harvest',name:'Soul Harvest',color:'#91dba5',role:'Support',shape:'M32 32q0-13 13-13q17 0 17 17q0 24-28 24Q3 60 3 30'}];
 const initial=['fire','lightning','frost','grasp'];let slots=initial.slice(),saved=slots.slice();
 const rune=d=>'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#111827" stroke="'+d.color+'" opacity=".65"/><path d="'+d.shape+'" fill="none" stroke="'+d.color+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/></svg>';
 function renderSpells(){
  $('hcLoadoutSlots').innerHTML=slots.map((id,i)=>{const d=spells.find(s=>s.id===id);return '<button class="hc-slot" type="button" data-hc-slot="'+i+'" aria-pressed="'+(selected===i)+'"><kbd>'+(i+1)+'</kbd>'+rune(d)+'<small>'+d.name+'</small></button>'}).join('');
  const open=new Set([...$('hcSpellList').querySelectorAll('details[open]')].map(d=>d.dataset.spell));
  const visible=spells.filter((d,i)=>filter==='all'||(filter==='known'&&i<5)||(filter==='locked'&&i===5)||filter===d.role);
  $('hcSpellList').innerHTML=visible.map(d=>'<details class="hc-spell" data-spell="'+d.id+'" '+(open.has(d.id)?'open':'')+'><summary draggable="true" data-drag-spell="'+d.id+'">'+rune(d)+'<span class="hc-spell-name"><b>'+d.name+'</b><small>'+d.role+' · sample data</small></span><span class="hc-status" data-equipped="'+slots.includes(d.id)+'">'+(slots.includes(d.id)?'Equipped':d.id==='harvest'?'Locked':'Learned')+'</span></summary><div class="hc-detail"><div class="hc-rune-card">'+rune(d)+'<b>Ritual · Q</b></div><div><div class="hc-action-row"><strong>Visual sample</strong><button type="button" class="btn" data-lab-equip="'+d.id+'">Equip preview</button></div><p>Demo content for layout review only. No combat statistics or progression changes.</p></div></div></details>').join('')||'<p class="hc-note">No spells match.</p>';
  $('hcLoadoutCaption').textContent='Four equipped spells · Demo';
  $('hcLibraryCount').textContent=visible.length+' spells · Demo';
  $('hcLoadoutStatus').textContent=status;
  $('hcSaveLoadout').disabled=slots.join()===saved.join();$('hcResetLoadout').disabled=$('hcSaveLoadout').disabled;
  document.querySelectorAll('[data-hc-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hcFilter===filter)));
 }
 function equip(id,index=selected){if(!spells.some(s=>s.id===id))return;let i=index<0?0:index,other=slots.indexOf(id);if(other>=0&&other!==i)[slots[i],slots[other]]=[slots[other],slots[i]];else slots[i]=id;selected=-1;status='Preview selection changed';renderSpells();}
 $('hcLoadoutSlots').addEventListener('dragover',e=>e.preventDefault());$('hcLoadoutSlots').addEventListener('drop',e=>{e.preventDefault();const b=e.target.closest('[data-hc-slot]');if(b)equip(e.dataTransfer.getData('text/plain'),Number(b.dataset.hcSlot));});
 $('hcSpellList').addEventListener('dragstart',e=>{const b=e.target.closest('[data-drag-spell]');if(b)e.dataTransfer.setData('text/plain',b.dataset.dragSpell)});
 for(const el of document.querySelectorAll('[data-hc-embers]'))el.textContent='240';$('homeEmberAmount').textContent='240';document.querySelector('[data-hc-spell-count]').textContent='5/6 spells learned · Demo';
 $('continueBtn').disabled=false;document.querySelectorAll('[data-build-version]').forEach(e=>e.textContent='MENU LAB');$('continueInfo').textContent='Preview only';
 if($('hcComboSummary'))$('hcComboSummary').innerHTML='<h4>Resonance combinations</h4><span class="hc-combo-chip">Sample synergy</span>';
 const placeholders={treasuryGrid:'Regional relics',codexContent:'Field reference',sanctumBody:'Permanent progression',academyLessons:'Training exercises',skillMasteryGrid:'Skill mastery cards',armoryGrid:'Equipment cards',forgeGrid:'Guardian upgrades',emberExchangeGrid:'Ember exchange',deckBuilderBody:'Starting deck cards',talentTree:'Martial doctrines',cmNodes:'Campaign regions'};
 for(const [id,label] of Object.entries(placeholders)){const el=$(id);if(el&&!el.children.length){const p=document.createElement('p');p.className='lab-placeholder';p.textContent=label+' · dynamic content not rendered in this visual-only build.';el.append(p)}}
 // WORLD.UI.3A: viewport mode only affects the decorative margins, never interactive geometry.
 const toolbar=$('labToolbar'),frameControls=document.createElement('div');frameControls.className='lab-frame-controls';
 const offer=document.createElement('div');offer.id='labFullscreenOffer';offer.setAttribute('aria-label','Display mode');offer.hidden=true;
 const enter=document.createElement('button'),windowed=document.createElement('button');enter.type=windowed.type='button';enter.textContent='Enter fullscreen';windowed.textContent='Continue in window';offer.append(enter,windowed);document.body.append(offer);
 const desktopOffer=matchMedia('(min-width:851px) and (min-aspect-ratio:5/4)');let offerDismissed=false;
 function syncOffer(){offer.hidden=offerDismissed||!desktopOffer.matches||!document.fullscreenEnabled||Boolean(document.fullscreenElement)||current!=='homeView'}
 function dismissOffer(){offerDismissed=true;syncOffer()}
 windowed.addEventListener('click',dismissOffer);desktopOffer.addEventListener('change',syncOffer);
 new MutationObserver(syncOffer).observe($('homeView'),{attributes:true,attributeFilter:['hidden']});
 const frameButton=document.createElement('button'),fullscreenButton=document.createElement('button');frameButton.type=fullscreenButton.type='button';
 function frameMode(immersive){document.body.classList.toggle('lab-immersive',immersive);frameButton.textContent=immersive?'Frame: Immersive':'Frame: Cinema';frameButton.setAttribute('aria-pressed',String(immersive))}
 frameButton.id='labFrameMode';frameButton.addEventListener('click',()=>frameMode(!document.body.classList.contains('lab-immersive')));frameMode(true);
 const homeFullscreen=document.createElement('button');homeFullscreen.id='homeFullscreen';homeFullscreen.type='button';$('homeView').querySelector('.world-dev').append(homeFullscreen);
 fullscreenButton.id='labFullscreen';function syncFullscreen(){const active=Boolean(document.fullscreenElement);fullscreenButton.textContent=active?'Exit fullscreen':'Fullscreen';fullscreenButton.disabled=!document.fullscreenEnabled;homeFullscreen.textContent=active?'⛶ Exit fullscreen':'⛶ Fullscreen';homeFullscreen.setAttribute('aria-pressed',String(active));homeFullscreen.hidden=!document.fullscreenEnabled;syncOffer()}
 async function toggleFullscreen(){dismissOffer();try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{note('Fullscreen is unavailable in this browser; F11 may work.')}finally{syncFullscreen()}}
 fullscreenButton.addEventListener('click',toggleFullscreen);enter.addEventListener('click',toggleFullscreen);homeFullscreen.addEventListener('click',toggleFullscreen);
 document.addEventListener('fullscreenchange',syncFullscreen);syncFullscreen();frameControls.append(frameButton,fullscreenButton);toolbar.append(frameControls);
 front.addEventListener('load',e=>{const im=e.target;if(im?.classList?.contains('r4-backdrop')&&im.src)front.style.setProperty('--lab-summoner-art','url("'+im.src+'")')},true);
 renderSpells();picker.addEventListener('change',()=>go(picker.value));$('labHome').addEventListener('click',()=>go('homeView'));$('labBack').addEventListener('click',back);
 document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled||b.closest('#labToolbar,#labFullscreenOffer')||b.id==='homeFullscreen'||b.id==='worldSharedBack')return;
 let dest=null;const d=b.dataset;
 if(d.chamber)dest={hub:'heroChambersView',warlord:'warlordChamberView',summoner:'summonerChamberView'}[d.chamber];
 else if(d.front==='back'||b.hasAttribute('data-ember-back')||d.db==='cancel'||b.id==='slBack'){e.preventDefault();back();return}
 else if(d.front)dest=routes[d.front];
 else if(b.id==='sandboxEnter')dest='academyView';else if(b.id==='academyFree')dest='sandboxLaunchView';else if(b.id==='talentMenu')dest='talentView';
 else if(b.hasAttribute('data-ember-open'))dest='emberExchangeView';
 else if(b.hasAttribute('data-rune-open'))dest='summonerChamberView';
 else if(b.id==='slGo')dest='heroSelectView';else if(d.heroClass)dest=d.heroClass==='warlord'?'talentView':'spellLoadoutView';
 else if(b.id==='talentProceed'||b.hasAttribute('data-loadout-confirm'))dest='confirmView';
 else if(d.hcFilter){filter=d.hcFilter;renderSpells();return}
 else if(d.hcSlot!==undefined){selected=Number(d.hcSlot);renderSpells();return}
 else if(d.labEquip){equip(d.labEquip);return}
 else if(b.id==='hcSaveLoadout'){saved=slots.slice();status='Saved in temporary demo only';renderSpells();return}
 else if(b.id==='hcResetLoadout'){slots=saved.slice();status='Preview reset';renderSpells();return}
 else if(b.id==='testModeToggle'){const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));b.textContent='DEMO MODE · '+(on?'ON':'OFF');return}
 else if(b.classList.contains('hc-ember-button')){b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'));return}
 else if(d.warlordControl||d.warlordAttack){const attr=d.warlordControl?'data-warlord-control':'data-warlord-attack';b.parentElement.querySelectorAll('['+attr+']').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));return}
 if(dest){e.preventDefault();dismissOffer();go(dest);return}
 if(d.front||b.hasAttribute('data-hc-practice')||b.closest('#front')){e.preventDefault();note('Visual lab: action simulated; no game state is changed.')}
 });
 document.addEventListener('submit',e=>e.preventDefault());
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.fullscreenElement&&$('worldSharedBack')?.hidden!==false&&current!=='homeView'){e.preventDefault();back()}});
 go('homeView',false);
})();
