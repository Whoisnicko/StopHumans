/* QA.FINAL.3 — bridge durable full-campaign checkpoints to native receipts.
 * A checkpoint is committed first. Replaying its reward plan is idempotent.
 * Old checkpoints earn only from future clears; no retroactive lab rewards. */
(()=>{'use strict';
const J=window.ArmyJourney;if(!J)return;
function sync(checkpoint){
 try{
 if(!checkpoint?.run||!progressionCanWrite())return false;
 const v=J.validate(checkpoint),plan=J.rewardPlan(v.run);
 // Purchases are replayed only after their debit is in the validated checkpoint.
 if(v.paidSpellScrolls?.length){knowledgeGrant(v.paidSpellScrolls);if(knowledgeDirty&&!knowledgeFlush())return false;}
 if(v.paidMasteryRituals?.length){masteryRecover(v);if(knowledgeDirty&&!knowledgeFlush())return false;}
 if(!plan.embers.length)return true;
 const disk=campaignProfileDisk(),p=disk?campaignProfileMerge(disk,campaignProfileInit()):campaignProfileInit();
 const pr=progressionNormalize(p.progression),receipts=skillReceipts(pr.training.receipts,plan.xp),emberReceipts=emberMergeReceipts(p.emberReceipts,plan.embers.filter(raw=>!raw.startsWith('first:')||!normalizeRegionalRewards(p).includes(raw.split(':')[1]))),won=new Set([...normalizeRegionalRewards(p),...plan.regionsWon]),mastery=mergeMastery(p,{mastery:plan.mastery});
 const next={...p,emberReceipts,progression:{...pr,training:{...pr.training,receipts}},regionalRewards:[...won],regionalSeals:[...new Set([...normalizeRegionalSeals(p),...plan.seals])],mastery,forestUnlocked:p.forestUnlocked||won.has('valley'),frozenUnlocked:p.frozenUnlocked||won.has('forest'),ashenUnlocked:p.ashenUnlocked||won.has('frozen'),cathedralUnlocked:p.cathedralUnlocked||won.has('ashen')};
 const changed=JSON.stringify(campaignProfileNormalize(next))!==JSON.stringify(campaignProfileNormalize(p));
 if(changed&&!campaignProfileCommit(next))return false;
 if(plan.heroWins.warlord){talentRecord(Math.min(10,plan.heroWins.warlord));if(talentDirty&&!talentFlush())return false;}
 if(plan.heroWins.sorcerer){knowledgeGrant(knowledgeWaveIds(Math.min(10,plan.heroWins.sorcerer)));if(knowledgeDirty&&!knowledgeFlush())return false;}
 return true;
 }catch(e){console.warn('Campaign rewards pending:',e);return false;}
}
/* The terminal card is an optional, durable choice, not an automatic award.
 * Old completed checkpoints have no offers and cannot receive retroactive claims. */
function prepareTerminal(run){
 if(!run?.finished||run.terminalCardOffers||!CampaignSave.validId(run.id+'-end'))return;
 const ids=Object.keys(CARDS),notOwned=ids.filter(id=>!META.deck.includes(id));
 run.terminalCardOffers=[...new Set(shuffle(notOwned).concat(shuffle(ids)))].slice(0,3);
}
function terminalInfo(){
 try{
 const v=J.read(localStorage).value;if(!v?.run.finished||!v.run.terminalCardOffers?.length||!CampaignSave.validId(v.run.id+'-end'))return null;
 const p=campaignProfileDisk();if(!p)return null;
 const id=v.run.id+'-end',claim=p.claims.find(c=>c.runId===id);
 return {v,id,claim,offers:v.run.terminalCardOffers.filter(campaignCardId)};
 }catch(e){return null;}
}
function claimTerminal(cardId){
 try{
 if(!progressionCanWrite())return false;
 const info=terminalInfo();if(!info||info.claim||!info.offers.includes(cardId)||!sync(info.v))return false;
 const p=campaignProfileDisk();if(!p||p.claims.some(c=>c.runId===info.id))return false;
 if(!campaignProfileCommit({...p,claims:[...p.claims,{runId:info.id,cardId}]}))return false;
 return campaignProfileDisk()?.claims.some(c=>c.runId===info.id&&c.cardId===cardId)===true;
 }catch(e){return false;}
}
function terminalHTML(){
 const i=terminalInfo();if(!i)return '';
 const heading=i.claim?'Permanent card received: '+escapeHTML(CARDS[i.claim.cardId].n):'Choose one permanent card for future runs';
 return '<section data-army-terminal><p><b>'+heading+'</b></p>'+(!i.claim?'<div class="cards-row">'+i.offers.map(id=>cardHTML(id,'data-army-end-card="'+escapeHTML(id)+'"')).join('')+'</div><p data-army-terminal-status role="status"></p>':'')+'</section>';
}
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const b=e.target.closest('[data-army-end-card]');if(!b||!b.closest('[data-army-terminal]'))return;
 e.preventDefault();
 if(claimTerminal(b.dataset.armyEndCard)){for(const s of document.querySelectorAll('[data-army-terminal]'))s.outerHTML=terminalHTML();}
 else{const status=b.closest('[data-army-terminal]').querySelector('[data-army-terminal-status]');if(status)status.textContent='Could not claim card. Reopen the campaign menu and retry.';}
});
window.ArmyRewards={sync,prepareTerminal,claimTerminal,terminalHTML};
})();