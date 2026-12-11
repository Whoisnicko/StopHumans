/* QA.FINAL.3 — bridge durable full-campaign checkpoints to native receipts.
 * A checkpoint is committed first. Replaying its reward plan is idempotent.
 * Old checkpoints earn only from future clears; no retroactive lab rewards. */
(()=>{'use strict';
const J=window.ArmyJourney;if(!J)return;
function sync(checkpoint){
 try{
 if(!checkpoint?.run||!progressionCanWrite())return false;
 const v=J.validate(checkpoint),plan=J.rewardPlan(v.run);
 if(!plan.embers.length)return true;
 const disk=campaignProfileDisk(),p=disk?campaignProfileMerge(disk,campaignProfileInit()):campaignProfileInit();
 const pr=progressionNormalize(p.progression),receipts=skillReceipts(pr.training.receipts,plan.xp),emberReceipts=emberMergeReceipts(p.emberReceipts,plan.embers.filter(raw=>!raw.startsWith('first:')||!normalizeRegionalRewards(p).includes(raw.split(':')[1]))),won=new Set([...normalizeRegionalRewards(p),...plan.regionsWon]),mastery=mergeMastery(p,{mastery:plan.mastery});
 const next={...p,emberReceipts,progression:{...pr,training:{...pr.training,receipts}},regionalRewards:[...won],mastery,forestUnlocked:p.forestUnlocked||won.has('valley'),frozenUnlocked:p.frozenUnlocked||won.has('forest'),ashenUnlocked:p.ashenUnlocked||won.has('frozen'),cathedralUnlocked:p.cathedralUnlocked||won.has('ashen')};
 const changed=JSON.stringify(campaignProfileNormalize(next))!==JSON.stringify(campaignProfileNormalize(p));
 if(changed&&!campaignProfileCommit(next))return false;
 if(plan.heroWins.warlord){talentRecord(Math.min(10,plan.heroWins.warlord));if(talentDirty&&!talentFlush())return false;}
 if(plan.heroWins.sorcerer){knowledgeGrant(knowledgeWaveIds(Math.min(10,plan.heroWins.sorcerer)));if(knowledgeDirty&&!knowledgeFlush())return false;}
 return true;
 }catch(e){console.warn('Campaign rewards pending:',e);return false;}
}
window.ArmyRewards={sync};
})();