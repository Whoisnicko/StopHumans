/* Shared drag-and-drop, validates against the current live selection. Click/keyboard controls remain. */
let chamberDrag=null;
function chamberDropSpell(id,i){
 if(!menuOpen||frontCurrent!=='summonerChamberView'||!loadoutAllowed().includes(id)||!Number.isInteger(i)||i<0||i>=DualCasting.max)return false;
 const from=chamberDraft.indexOf(id),to=Math.min(i,chamberDraft.length);
 if(from>=0){if(to===chamberDraft.length){chamberDraft.splice(from,1);chamberDraft.push(id);}else [chamberDraft[from],chamberDraft[to]]=[chamberDraft[to],chamberDraft[from]];}
 else if(to<chamberDraft.length)chamberDraft[to]=id;else if(chamberDraft.length<DualCasting.max)chamberDraft.push(id);else return false;
 chamberSelected=-1;chamberNotice='';chamberRenderSpells();return true;
}
function chamberDropSkill(id,i){
 if(!skillMasteryAllowed()||!Number.isInteger(i)||i<0||i>=5)return false;
 const t=progressionNormalize(campaignProfileInit().progression).training,d=combatDef(id),build=treeBuild();
 if(!d?.ready||d.kind==='entrance'||(!treeOwned(t).includes(id)&&!combatDoctrineAllowed(id,build)))return false;
 const r=treeMasteryAction(p=>combatPlanSlot(p,i,id,build));treeSelectedSlot=i;treeRespecConfirm=false;skillMasteryRender(r.ok?(TEST_MODE?'Temporary skill selection.':'Saved for your next campaign.'):r.reason);return r.ok;
}
function chamberDragClear(){chamberDrag=null;for(const e of document.querySelectorAll('.chamber-drop-target,.chamber-drag-source'))e.classList.remove('chamber-drop-target','chamber-drag-source');}
document.addEventListener('dragstart',e=>{const el=e.target.closest('[data-drag-spell],[data-drag-skill]');if(!el||!menuOpen)return;const kind=el.dataset.dragSpell?'spell':'skill',id=el.dataset.dragSpell||el.dataset.dragSkill;if(!id)return;chamberDrag={kind,id};el.classList.add('chamber-drag-source');e.dataTransfer.setData('text/plain',kind+':'+id);e.dataTransfer.effectAllowed='move';});
function chamberDragTarget(e){if(!chamberDrag)return null;return e.target.closest(chamberDrag.kind==='spell'?'#summonerChamberView [data-hc-slot]':'#skillMasteryView [data-tree-select-slot]');}
document.addEventListener('dragover',e=>{const target=chamberDragTarget(e);if(!target)return;e.preventDefault();e.dataTransfer.dropEffect='move';for(const x of document.querySelectorAll('.chamber-drop-target'))if(x!==target)x.classList.remove('chamber-drop-target');target.classList.add('chamber-drop-target');});
document.addEventListener('dragleave',e=>{const target=chamberDragTarget(e);if(target&&!target.contains(e.relatedTarget))target.classList.remove('chamber-drop-target');});
document.addEventListener('drop',e=>{const target=chamberDragTarget(e);if(!target)return;e.preventDefault();const {kind,id}=chamberDrag;const i=Number(kind==='spell'?target.dataset.hcSlot:target.dataset.treeSelectSlot);chamberDragClear();if(kind==='spell')chamberDropSpell(id,i);else chamberDropSkill(id,i);});
document.addEventListener('dragend',chamberDragClear);
