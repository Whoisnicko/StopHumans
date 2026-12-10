/* Permanent skill library and campaign configuration. */
let skillMasteryMode='library';
function skillMasteryAllowed(){return progressionCanWrite()&&menuOpen&&frontCurrent==='skillMasteryView'&&!sandboxActive()&&!(typeof academyActive==='function'&&academyActive());}
function skillMasteryLearn(id){if(!skillMasteryAllowed())return {ok:false,reason:'Skill Mastery unavailable.'};try{const plan=skillPlanLearn(campaignProfileInit(),id);if(!plan.ok)return plan;return campaignProfileCommit(plan.next)?{ok:true}:{ok:false,reason:'Save failed; no points spent.'};}catch(e){return {ok:false,reason:'Profile unavailable.'};}}
function skillMasterySet(i,id){if(!skillMasteryAllowed()||!Number.isInteger(i)||i<0||i>2)return {ok:false,reason:'Invalid slot.'};try{const p=campaignProfileInit(),slots=p.progression.training.slots.slice();const j=slots.indexOf(id);if(j!==-1&&j!==i)slots[j]=slots[i];slots[i]=id;return campaignProfileCommit(skillPlanSlots(p,slots))?{ok:true}:{ok:false,reason:'Save failed; selection unchanged.'};}catch(e){return {ok:false,reason:'Skill not learned or already equipped.'};}}
function skillMasteryReset(){if(!skillMasteryAllowed())return false;try{return campaignProfileCommit(skillPlanSlots(campaignProfileInit(),SKILL_DEFAULT.slice()));}catch(e){return false;}}
function treeMasteryAction(action){
 if(!skillMasteryAllowed()||campaignProfileIssue)return {ok:false,reason:'Skill tree unavailable.'};
 try{const p=campaignProfileInit(),result=action(p),plan=result?.ok===false?result:{ok:true,next:result?.next||result};if(!plan.ok)return plan;return campaignProfileCommit(plan.next)?{ok:true}:{ok:false,reason:'Save failed; no changes applied.'};}catch(e){return {ok:false,reason:'Invalid selection or profile unavailable.'};}
}
let treeRespecConfirm=false,treeSelectedSlot=0,treeBranch='warfare',treeShowFuture=false,treeLaunchBusy=false;
const TREE_ART=Object.freeze({cleave:'cleave',storm:'storm',rend:'cleave',pulse:'storm',provoke:'taunt',cry:'cry',charge:'charge',retaliation:'storm',skin:'skin'});
const TREE_BRANCH_INFO=Object.freeze({warfare:['⚔','Direct damage and execution'],dominion:['✧','Area damage and crowd control'],command:['⚑','Support and strengthen guardians'],mobility:['➤','Movement and positioning'],defense:['⛨','Survival and counterattacks']});
const treeEscape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function treeIcon(id){return TREE_ART[id]?'<span class="tree-ux-icon" aria-hidden="true" style="--tree-art:url(assets/ui/command-deck/skill-'+TREE_ART[id]+'.svg)">'+(combatDef(id)?.kind==='passive'?'P':'✦')+'</span>':'<span class="tree-ux-icon" aria-hidden="true">'+(TREE_BRANCH_INFO[TREE_NODES[id]?.branch]?.[0]||'✦')+'</span>';}
function treeBuild(){return skillMasteryMode==='campaign'?talentPending:{branch:'juggernaut',rank:talentInit().ranks.juggernaut||0};}
function treeStatus(msg){const el=document.getElementById('skillMasteryStatus');if(el)el.textContent=msg;}
function treeBlockReason(){if(!menuOpen||frontCurrent!=='skillMasteryView'||sandboxActive()||(typeof academyActive==='function'&&academyActive()))return 'Return to the Warlord setup screen to continue.';if(!progressionCanWrite())return 'Profile is locked. Close other Stop Humans tabs, then reload. Your existing campaign is safe.';if(campaignProfileIssue)return 'Profile storage is unavailable. Export a backup from the menu and reload before starting a new campaign.';return '';}
function skillMasteryRender(message=''){WarlordControls.sync();
 const p=campaignProfileInit(),t=progressionNormalize(p.progression).training,xp=skillXp(t.receipts),progress=skillLevelProgress(xp),level=progress.level,owned=treeOwned(t),grants=treeGrants(t),el=id=>document.getElementById(id),blocked=campaignProfileIssue||!progressionCanWrite(),build=treeBuild(),slots=combatForBuild(t.tree.combatSlots,build),points=treePoints(t);
 el('skillMasteryLevel').textContent='LEVEL '+level+' / '+SKILL_XP_RULES.maxLevel+' · '+points+' SP available';el('skillMasteryXp').textContent=progress.max?xp+' lifetime XP · Max level':progress.current+' / '+progress.required+' XP to next level';el('skillMasteryFill').style.width=progress.percent+'%';
 el('skillMasteryStatus').textContent=message||(blocked?'Profile is read-only. Close other game tabs or check browser storage before continuing.':'');
 el('skillMasteryContinue').hidden=skillMasteryMode!=='campaign';el('skillMasteryContinue').disabled=treeLaunchBusy;
 el('skillMasteryDoctrine').textContent=(skillMasteryMode==='campaign'?'Doctrine: '+(build.rank?TALENT_BRANCHES[build.branch].name+' · Rank '+build.rank:'Base Warlord'):'Permanent training')+' · '+slots.filter(Boolean).length+'/5 combat slots equipped';
 el('skillMasterySlots').innerHTML=slots.map((id,i)=>'<button type="button" class="tree-ux-slot'+(treeSelectedSlot===i?' selected':'')+'" data-tree-select-slot="'+i+'" '+(id&&!blocked?'draggable="true" data-drag-skill="'+id+'"':'')+' aria-pressed="'+(treeSelectedSlot===i)+'"><span class="tree-slot-number">SLOT '+(i+1)+'</span><kbd>'+WarlordControls.labels()[i]+'</kbd>'+treeIcon(id)+'<strong>'+treeEscape(id?combatDef(id).name:'Empty slot')+'</strong><small>'+(!id?'Choose a learned skill':combatDef(id).kind==='passive'?'Passive · automatic':'Equipped')+'</small></button>').join('');
 el('skillMasteryAssignHint').textContent='Editing slot '+(treeSelectedSlot+1)+' · '+WarlordControls.labels()[treeSelectedSlot]+'. Drag a learned skill here or choose Equip; equipped skills swap positions. Taunt: Defense → Death’s Challenge.';
 el('skillMasteryClear').disabled=blocked||!slots[treeSelectedSlot];el('skillMasteryReset').disabled=blocked;el('skillMasteryRespec').disabled=blocked||!t.tree.learned.length;el('skillMasteryRespec').textContent=treeRespecConfirm?'Confirm respec':'Respec';
 el('skillMasteryLegacy').textContent=t.tree.legacy||t.unlocked.length?'Legacy skills remain permanently learned. Respec refunds only new tree purchases.':'Start with Cleave. Learn Bloodstorm and Shadow Charge at level 2. Empty slots are allowed.';
 const options=Object.keys(COMBAT_DOCTRINE).filter(id=>combatDoctrineAllowed(id,build));
 const card=d=>{const has=owned.includes(d.id)||options.includes(d.id),check=d.ready&&!Object.hasOwn(COMBAT_DOCTRINE,d.id)?treeCanLearn(t,d.id):{ok:false,reason:'Requires the appropriate doctrine.'},req=(d.requires||[]).map(id=>TREE_NODES[id].name).join(' + '),slot=slots.indexOf(d.id),state=!d.ready?'planned':slot>=0?'equipped':has?'owned':check.ok?'available':'locked';
 const meta=d.kind==='entrance'?'Deployment':d.kind==='passive'?'Passive · automatic':d.kind==='mobility'?'Mobility':'Active';
 let detail='';if(d.ready&&d.kind!=='entrance'&&d.kind!=='passive'&&typeof MARTIAL_SKILLS!=='undefined'&&MARTIAL_SKILLS[d.id]){const v=talentSkill(d.id,{build,wave:1,mouseCombat:true});if(Number.isFinite(v.cost)&&Number.isFinite(v.cooldown))detail=v.cost+' Rage · '+v.cooldown+'s cooldown';else if(Number.isFinite(v.cost)&&Number.isFinite(v.cd))detail=v.cost+' Rage · '+v.cd+'s cooldown';}
 let action='';if(!d.ready)action='<span class="tree-ux-meta">Planned · cannot learn</span>';else if(d.kind==='entrance')action='<span class="tree-ux-meta">'+(t.tree.entrance===d.id?'Selected deployment':'Learn to unlock')+'</span>';else if(has)action='<button type="button" class="btn tree-ux-equip" data-tree-equip="'+d.id+'" '+(blocked?'disabled':'')+'>'+(slot===treeSelectedSlot?'Equipped in '+WarlordControls.labels()[slot]:slot>=0?'Move to '+WarlordControls.labels()[treeSelectedSlot]:'Equip in '+WarlordControls.labels()[treeSelectedSlot])+'</button>';else action='<button type="button" class="btn" data-tree-learn="'+d.id+'" '+(!check.ok||blocked?'disabled':'')+'>'+(check.ok?'Learn · '+d.cost+' SP':treeEscape(check.reason))+'</button>';
 return '<article class="tree-ux-card" data-tree-state="'+state+'" '+(has&&d.ready&&d.kind!=='entrance'&&!blocked?'draggable="true" data-drag-skill="'+d.id+'"':'')+'><div class="tree-ux-card-head">'+treeIcon(d.id)+'<div><span class="tree-ux-state">'+(state==='equipped'?'EQUIPPED · '+WarlordControls.labels()[slot]:state==='planned'?'COMING SOON':state==='owned'?'LEARNED':state==='available'?'AVAILABLE':'LOCKED')+'</span><h4>'+treeEscape(d.name)+'</h4><small>'+meta+'</small></div></div><p>'+treeEscape(d.desc)+'</p><small class="tree-ux-meta">'+(d.level?'Level '+d.level+' · '+d.cost+' SP':'Doctrine reward')+(req?' · Requires '+treeEscape(req):'')+(detail?' · '+treeEscape(detail):'')+'</small>'+action+'</article>';};
 el('skillMasteryTabs').innerHTML=TREE_BRANCHES.filter(([id])=>id!=='entrance').map(([id,name])=>{const nodes=Object.values(TREE_NODES).filter(d=>d.branch===id),count=nodes.filter(d=>d.ready).length;return '<button type="button" class="tree-ux-tab'+(treeBranch===id?' selected':'')+'" data-tree-branch-tab="'+id+'" aria-pressed="'+(treeBranch===id)+'"><span>'+TREE_BRANCH_INFO[id][0]+'</span><b>'+treeEscape(name)+'</b><small>'+count+' playable</small></button>';}).join('');
 const list=Object.values(TREE_NODES).filter(d=>d.branch===treeBranch&&(d.ready||treeShowFuture));
 if(treeBranch==='defense')for(const id of options)list.push(COMBAT_DOCTRINE[id]);
 el('skillMasteryBranchText').textContent=TREE_BRANCH_INFO[treeBranch][1]+' · '+list.length+' shown';
 el('skillMasteryGrid').innerHTML=list.length?list.map(card).join(''):'<div class="tree-ux-empty">No implemented skills in this branch yet. Enable planned skills to see the roadmap, or choose Juggernaut doctrine for its existing defense skills.</div>';
 el('skillMasteryFuture').setAttribute('aria-pressed',String(treeShowFuture));el('skillMasteryFuture').textContent=treeShowFuture?'Hide planned skills':'Show planned skills';
 el('skillMasteryEntrances').innerHTML=Object.values(TREE_NODES).filter(d=>d.kind==='entrance'&&(d.ready||treeShowFuture)).map(card).join('');
}
function skillMasteryOpen(mode='library'){if(!menuOpen||sandboxActive())return;skillMasteryMode=mode;treeRespecConfirm=false;treeSelectedSlot=0;treeBranch='warfare';treeShowFuture=false;treeLaunchBusy=false;front('skillMasteryView');skillMasteryRender();const el=document.getElementById('skillMasteryView');el.scrollTop=0;el.querySelector('.tree-ux-content').scrollTop=0;}
function skillMasteryContinue(){
 if(skillMasteryMode!=='campaign'||treeLaunchBusy)return false;
 const reason=treeBlockReason();if(reason){treeStatus(reason);return false;}
 if(validSave(loadedSave)){document.getElementById('confirmHeroName').textContent='The Warlord'+(talentPending.rank?' · '+TALENT_BRANCHES[talentPending.branch].name+' '+talentPending.rank:'');front('confirmView');return true;}
 treeLaunchBusy=true;document.getElementById('skillMasteryContinue').disabled=true;
 try{const launched=launchNew('warlord',talentPending);if(launched!==true){treeStatus(typeof launched==='string'?launched:'Could not start campaign. Check the selected region, difficulty and browser storage.');return false;}return true;}
 catch(error){console.error(error);treeStatus('Could not start campaign. Your profile was not intentionally reset. Return to menu and check storage.');return false;}
 finally{treeLaunchBusy=false;document.getElementById('skillMasteryContinue').disabled=false;}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('#skillMasteryView button');if(!b||b.disabled)return;
 if(b.id==='skillMasteryContinue'){skillMasteryContinue();return;}
 if(b.dataset.treeSelectSlot!==undefined){treeSelectedSlot=Number(b.dataset.treeSelectSlot);skillMasteryRender();return;}
 if(b.dataset.treeBranchTab){treeBranch=b.dataset.treeBranchTab;skillMasteryRender();return;}
 if(b.id==='skillMasteryFuture'){treeShowFuture=!treeShowFuture;skillMasteryRender();return;}
 if(b.id==='skillMasteryRespec'&&!treeRespecConfirm){treeRespecConfirm=true;skillMasteryRender('Confirm respec: refund new skill purchases; legacy skills and active campaign remain unchanged.');return;}
 if(!b.dataset.treeLearn&&!b.dataset.treeEquip&&!['skillMasteryClear','skillMasteryReset','skillMasteryRespec'].includes(b.id))return;
 const r=treeMasteryAction(p=>b.id==='skillMasteryRespec'?treePlanRespec(p):b.id==='skillMasteryReset'?combatPlanReset(p):b.id==='skillMasteryClear'?combatPlanSlot(p,treeSelectedSlot,null,treeBuild()):b.dataset.treeEquip?combatPlanSlot(p,treeSelectedSlot,b.dataset.treeEquip,treeBuild()):treePlanLearn(p,b.dataset.treeLearn));
 treeRespecConfirm=false;skillMasteryRender(r.ok?'Saved for your next campaign.':r.reason);
});
