/* CAMPAIGN.UX.1: map-native full campaign launcher. No save schema or combat changes. */
(()=>{
'use strict';
const M=globalThis.CampaignUXModel,P=globalThis.ArmyProgress,J=globalThis.ArmyJourney;
const get=id=>document.getElementById(id),view=get('campaignMapView'),home=get('homeView'),start=get('newGameBtn'),cont=get('continueBtn');
if(!M||!P||!J||!globalThis.ArmyLab||!view||!home||!start||!cont||document.documentElement.dataset.armyEntry!=='production')return;
let mode='full',difficulty='easy',formation='balanced',relicIndex=null,bypass=false,rewardsOK=true,legacyAvailable=false;
const esc=x=>escapeHTML(String(x)),read=()=>J.read(localStorage),progress=()=>P.read(localStorage);
const display=d=>M.level(d)?.label||d,labelRegion=id=>BIOME_DATA[id]?.name||id;
const legacy=()=>!!(loadedSave||(S&&!S.sandbox));
const savedText=v=>display(v.run.difficulty)+' · '+labelRegion(v.run.region)+' · Wave '+Math.min(5,v.run.expectedWave)+'/5';
function syncHome(){
 legacyAvailable=legacy();const cp=read(),v=M.active(cp);
 cont.disabled=!legacyAvailable&&!v;home.classList.toggle('has-save',!cont.disabled);
 if(v){const info=get('continueInfo');info.textContent='Full Campaign · '+savedText(v)+(legacyAvailable?' · Regional save also available':'');cont.title=info.textContent;}
}
function syncRewards(){
 const cp=read();rewardsOK=cp.ok&&(!cp.value||globalThis.ArmyRewards?.sync(cp.value)!==false);
 if(rewardsOK&&cp.value?.run.finished&&!cp.value.run.failed){const p=progress();if(p.ok)rewardsOK=P.write(localStorage,P.award(p.profile,cp.value.run)).ok;}
}
function modes(){return '<div class="cm-detail-tabs cux-modes" role="group" aria-label="Campaign mode"><button type="button" id="armyLaunchFull" data-cux-mode="full" aria-pressed="'+(mode==='full')+'">Full Campaign</button><button type="button" id="armyLaunchClassic" data-cux-mode="regional" aria-pressed="'+(mode==='regional')+'">Regional Conquest</button></div>';}
function heading(full){view.dataset.campaignMode=full?'full':'regional';view.querySelector('.g61-heading h1').textContent=full?'Full Campaign':'Regional Conquest';view.querySelector('.g61-heading p').textContent=full?'The Underworld Journey':'Conquer the Human Kingdom';view.querySelector('[data-cm-pane="detail"]').textContent=full?'Expedition':'Region';view.querySelector('.cm-progress strong').textContent=full?'Expedition Progress':'Campaign Progress';}
function decorateRegional(){if(mode!=='regional')return;heading(false);get('cmDetail').insertAdjacentHTML('afterbegin',modes());}
function open(which='full',resume=false){mode=which;if(which==='full'){syncRewards();const cp=M.active(read());campaignMapSelected=resume&&cp?cp.run.region:'valley';}campaignMapOpen(which==='regional');if(matchMedia('(max-width:1000px)').matches&&which==='full')requestAnimationFrame(()=>{if(!view.hidden)view.querySelector('[data-cm-pane="detail"]').click();});}
function renderFull(){
 if(mode!=='full')return false;heading(true);
 const cp=read(),v=M.active(cp),p=progress();if(!P.unlocked(p.profile,difficulty))difficulty='easy';
 const rows=CAMPAIGN_MAP.map(d=>({...d,def:BIOME_DATA[d.id],mastery:0,conquered:!!v?.run.completedRegions.includes(d.id),unlocked:true,status:v?.run.completedRegions.includes(d.id)?'conquered':'available'}));
 const d=rows.find(x=>x.id===campaignMapSelected)||rows[0];campaignMapSelected=d.id;
 campaignMapRenderNodes(rows,d,rows.filter(r=>r.conquered).length,'Expedition regions completed');
 get('cmProgressText').textContent=v?rows.filter(r=>r.conquered).length+' / 5 · '+display(v.run.difficulty):'No active expedition · 5 regions';
 for(const b of get('cmNodes').querySelectorAll('[data-cm-region]'))b.setAttribute('aria-label',labelRegion(b.dataset.cmRegion)+' · route preview');
 const allowed=RELICS.map((r,i)=>({r,i})).filter(x=>regionalRelicAvailable(x.r));
 if(!allowed.some(x=>x.i===relicIndex))relicIndex=allowed[0]?.i??null;
 const ready=cp.ok&&p.ok&&rewardsOK&&relicIndex!==null;
 const roster=M.roster(d.id,difficulty,'full',REGIONAL_ENEMIES,globalThis.ArmyDirector,globalThis.ARMY1_DATA);
 const boss=BOSS_DATA[d.def.bossId],detail=get('cmDetail');detail.style.setProperty('--accent',d.color);
 const status=!cp.ok?'Checkpoint unreadable. Existing data protected.':!p.ok?'Campaign progress unreadable. Existing data protected.':!rewardsOK?'Permanent rewards pending. Reopen to retry.':v?'Saved expedition: '+savedText(v):'No active expedition.';
 detail.innerHTML=modes()+'<div class="cm-detail-title"><span class="cm-rank">'+d.roman+'</span><div><h2>'+esc(d.def.name)+'</h2><small>Route preview · Region '+d.roman+' / V</small></div></div>'+
 '<div class="cm-detail-body cux-body" id="armyCampaignLauncher"><section class="cux-route"><div class="cm-region-preview" style="--preview:url('+d.image+')" role="img" aria-label="'+esc(d.def.name)+' battlefield"></div><p class="cm-lore">'+esc(d.lore)+'</p><p class="cm-terrain">'+esc(d.def.modifier)+'</p><div class="cm-boss"><div class="cm-portrait">'+campaignMapPortrait({kind:boss.kind,bossId:boss.id})+'</div><div><strong>'+esc(boss.name)+'</strong><span>'+esc(boss.ability)+'</span></div></div><p class="cux-note">'+(roster.length?roster.length+' specialist types eligible at '+display(difficulty)+'. Detailed roster planned for the next phase.':'Base invasion forces in this region.')+'</p></section>'+
 '<section class="cux-setup"><h3 class="cm-section-title" id="armyLaunchTitle">Prepare expedition</h3><p class="cux-note">Five regions · 25 waves including five bosses. Keep your Nexus, army and souls; choose a hero in each region. Start in Valley of Souls.</p>'+
 '<label for="armyLaunchDifficulty">Difficulty</label><select id="armyLaunchDifficulty">'+M.levels.map(x=>'<option value="'+x.id+'" '+(difficulty===x.id?'selected ':'')+(!P.unlocked(p.profile,x.id)?'disabled':'')+'>'+x.label+(!P.unlocked(p.profile,x.id)?' · locked':'')+'</option>').join('')+'</select>'+
 '<small>Win the full expedition to unlock the next difficulty. Regional mastery is separate.</small>'+
 '<label for="armyLaunchFormation">Starting army</label><select id="armyLaunchFormation">'+M.formations.map(x=>'<option value="'+x.id+'" '+(formation===x.id?'selected':'')+'>'+esc(x.label)+'</option>').join('')+'</select>'+
 '<label for="armyLaunchRelic">Starting relic</label><select id="armyLaunchRelic">'+allowed.map(x=>'<option value="'+x.i+'" '+(relicIndex===x.i?'selected':'')+'>'+esc(x.r.n)+'</option>').join('')+'</select>'+
 '<p class="cux-status" id="armyLaunchStatus" role="status">'+esc(status)+'</p><div id="armyLaunchTerminal">'+(globalThis.ArmyRewards?.terminalHTML?.()||'')+'</div></section></div>'+
 '<div class="cm-fixed-actions cux-actions"><button type="button" class="btn cux-primary" id="armyLaunchNew" '+(!ready?'disabled':'')+'>Start full campaign</button><button type="button" class="btn" id="armyLaunchResume" '+(!ready||!v?'disabled':'')+'>Resume full campaign</button>'+
 (legacyAvailable?'<button type="button" class="btn cux-secondary" id="armyLaunchLegacyResume">Resume regional save</button>':'')+
 '<button type="button" class="btn cux-secondary" id="armyLaunchCancel">Main menu</button></div>';
 return true;
}
function launch(resume){
 const status=get('armyLaunchStatus');if(!progressionCanWrite()){status.textContent='Profile locked. Close other game tabs and reload.';return;}
 if(resume&&!M.active(read())){status.textContent='No active expedition.';return;}
 const relic=Number(get('armyLaunchRelic').value);
 if(!regionalRelicAvailable(RELICS[relic])){status.textContent='Select an unlocked relic.';return;}
 const level=get('armyLaunchDifficulty').value,army=get('armyLaunchFormation').value;
 sandboxEnter('sorcerer');if(S?.phase!=='relic')return;startRun(relic);if(S.phase!=='prep')return;
 if(resume)globalThis.ArmyLab.resumeCampaign();else{get('army5campaignLevel').value=level;get('army6formation').value=army;get('army5campaignLoad').click();}
 if(!globalThis.ArmyLab.managed())sandboxExit();
}
view.addEventListener('change',e=>{const id=e.target.id;if(id==='armyLaunchDifficulty'){difficulty=e.target.value;renderFull();get(id)?.focus({preventScroll:true});}if(id==='armyLaunchFormation')formation=e.target.value;if(id==='armyLaunchRelic')relicIndex=Number(e.target.value);});
view.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.cuxMode){mode=b.dataset.cuxMode;if(mode==='full')syncRewards();campaignMapRender();get(mode==='full'?'armyLaunchFull':'armyLaunchClassic')?.focus({preventScroll:true});return;}
 if(b.id==='armyLaunchNew')launch(false);if(b.id==='armyLaunchResume')launch(true);if(b.id==='armyLaunchCancel')showHome();
 if(b.id==='armyLaunchLegacyResume'&&legacy()){showHome();bypass=true;try{cont.click();}finally{bypass=false;}}
});
document.addEventListener('click',e=>{if(bypass||!menuOpen)return;const b=e.target.closest('#newGameBtn,#continueBtn');if(!b||b.disabled)return;if(b===cont&&!M.active(read()))return;e.preventDefault();e.stopImmediatePropagation();open('full',b===cont);},true);
globalThis.CampaignUX=Object.freeze({renderFull,decorateRegional,syncHome,open,get mode(){return mode;}});
syncHome();
})();
