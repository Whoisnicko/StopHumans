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
let treeRespecConfirm=false;
function skillMasteryRender(message=''){
 const p=campaignProfileInit(),t=progressionNormalize(p.progression).training,xp=skillXp(t.receipts),progress=skillLevelProgress(xp),level=progress.level,owned=treeOwned(t),grants=treeGrants(t),el=id=>document.getElementById(id),blocked=campaignProfileIssue||!progressionCanWrite();
 el('skillMasteryLevel').textContent='LEVEL '+level+' / '+SKILL_XP_RULES.maxLevel+' · '+xp+' lifetime XP · '+treePoints(t)+' skill points';el('skillMasteryXp').textContent=progress.max?'Maximum level reached · lifetime XP still recorded':progress.current+' / '+progress.required+' XP to next level';el('skillMasteryFill').style.width=progress.percent+'%';
 el('skillMasteryStatus').textContent=message;el('skillMasteryContinue').hidden=skillMasteryMode!=='campaign';
 el('skillMasteryDoctrine').textContent=(skillMasteryMode==='campaign'?'Selected doctrine: '+(talentPending.rank?TALENT_BRANCHES[talentPending.branch].name+' '+talentPending.rank:'Base Warlord')+'. ':'Choose one doctrine per campaign. ')+'Juggernaut retains its existing taunt, retaliation and G Iron Skin until the defense branch is activated.';
 const card=d=>{const has=owned.includes(d.id),check=treeCanLearn(t,d.id),req=d.requires.map(id=>TREE_NODES[id].name).join(' + '),state=has?(grants.includes(d.id)?'PERMANENT':'LEARNED'):d.ready?(check.ok?'AVAILABLE TO LEARN':'LOCKED'):'COMING SOON';
 return '<article class="sanctum-item skill-mastery-card" data-tree-state="'+(has?'owned':d.ready?'locked':'pending')+'"><div class="tree-kind">'+d.kind.toUpperCase()+' · '+state+'</div><b>'+d.name+'</b><small>'+d.desc+'</small><p>LVL '+d.level+' · '+d.cost+' SP'+(req?' · Requires '+req:'')+'</p>'+(!has&&d.ready?'<small>'+ (check.ok?'Ready to learn':check.reason)+'</small><button class="btn" data-tree-learn="'+d.id+'" '+(!check.ok||blocked?'disabled':'')+' title="'+(check.ok?'Learn skill':check.reason)+'">Learn skill</button>':!d.ready?'<span class="tree-pending">Not yet playable</span>':'')+'</article>';};
 el('skillMasteryGrid').innerHTML=TREE_BRANCHES.filter(([id])=>id!=='entrance').map(([id,name])=>'<section class="tree-branch" data-tree-branch="'+id+'"><h3>'+name+'</h3><div class="tree-branch-nodes">'+Object.values(TREE_NODES).filter(d=>d.branch===id).map(card).join('')+'</div></section>').join('');
 el('skillMasteryEntrances').innerHTML=Object.values(TREE_NODES).filter(d=>d.kind==='entrance').map(card).join('');
 el('skillMasterySlots').innerHTML=t.tree.slots.map((id,i)=>'<label>'+['E','R','F','Space'][i]+'<select class="campaign-length" data-tree-slot="'+i+'" '+(blocked?'disabled':'')+'><option value="" '+(id===null?'selected':'')+'>Empty</option>'+owned.filter(v=>TREE_NODES[v].ready&&TREE_NODES[v].kind===(i===3?'mobility':'active')).map(v=>'<option value="'+v+'" '+(v===id?'selected':'')+'>'+TREE_NODES[v].name+'</option>').join('')+'</select></label>').join('')+'<label>Q · Entrance<select class="campaign-length" data-tree-entrance '+(blocked?'disabled':'')+'>'+owned.filter(v=>TREE_NODES[v].kind==='entrance'&&TREE_NODES[v].ready).map(v=>'<option value="'+v+'" '+(v===t.tree.entrance?'selected':'')+'>'+TREE_NODES[v].name+'</option>').join('')+'</select></label>';
 el('skillMasteryRespec').disabled=blocked||!t.tree.learned.length;el('skillMasteryRespec').textContent=treeRespecConfirm?'Confirm respec · refund new skill points':'Respec · redistribute points';el('skillMasteryReset').disabled=blocked;
 el('skillMasteryLegacy').textContent=t.tree.legacy||t.unlocked.length?'Legacy abilities are preserved permanently. Previously purchased Soul Rend / Dread Pulse retain their original point cost and cannot be reset.':'New Warlords start with Cleave only. Empty slots cannot cast.';
}
function skillMasteryOpen(mode='library'){if(!menuOpen||sandboxActive())return;skillMasteryMode=mode;treeRespecConfirm=false;skillMasteryRender();front('skillMasteryView');document.getElementById('skillMasteryView').scrollTop=0;}
function skillMasteryContinue(){if(!skillMasteryAllowed()||skillMasteryMode!=='campaign')return;if(validSave(loadedSave)){document.getElementById('confirmHeroName').textContent='The Warlord'+(talentPending.rank?' · '+TALENT_BRANCHES[talentPending.branch].name+' '+talentPending.rank:'');front('confirmView');return;}launchNew('warlord',talentPending);}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-tree-learn],#skillMasteryReset,#skillMasteryRespec,#skillMasteryContinue');if(!b||b.disabled)return;
 if(b.id==='skillMasteryContinue'){skillMasteryContinue();return;}
 if(b.id==='skillMasteryRespec'&&!treeRespecConfirm){treeRespecConfirm=true;skillMasteryRender('Confirm to refund new tree purchases. Existing campaign and legacy abilities will remain unchanged.');return;}
 const r=treeMasteryAction(p=>b.id==='skillMasteryRespec'?treePlanRespec(p):b.id==='skillMasteryReset'?treePlan(p,{slots:treeDefaultSlots(p.progression.training)}):treePlanLearn(p,b.dataset.treeLearn));
 treeRespecConfirm=false;skillMasteryRender(r.ok?'Saved for the next campaign.':r.reason);
});
document.addEventListener('change',e=>{
 if(e.target.matches('[data-tree-slot],[data-tree-entrance]')){const r=treeMasteryAction(p=>e.target.matches('[data-tree-entrance]')?treePlanEntrance(p,e.target.value):treePlanSlot(p,Number(e.target.dataset.treeSlot),e.target.value||null));treeRespecConfirm=false;skillMasteryRender(r.ok?'Loadout saved for the next campaign.':r.reason);}
});
