/* GAME.3F.5 — visible, opt-in review of a legal merge/stack. No automatic spending or fusion. */
function mergeGuidePair(state=S){
 if(!state||state!==S||state.phase!=='prep'||state.sandbox||state.drag||state.pendingMerge||state.aim!==null||spinning||!formationVisible(state))return null;
 const units=allMine().filter(u=>!u.temp&&!u.down&&!u.gone&&u.hp>0&&MERGEABLE.includes(u.type)&&u.lvl<3);
 let best=null,score=-Infinity;
 for(const target of units)for(const src of units){
  if(!mergeable(target,src)||!BAL6.mergeAllowed(state,target,src))continue;
  const total=target.pile+src.pile,fuse=total>=state.mods.mergeN;
  // Prefer completed evolution, then field target, then highest rank. No hidden unit modifications.
  const rank=(fuse?1000:0)+(state.units.includes(target)?100:0)+target.lvl*10+total;
  if(rank>score){score=rank;best={target,src,total,fuse};}
 }
 return best;
}
function mergeGuideSync(){
 const b=document.getElementById('mergeGuide');if(!b)return;
 const p=mergeGuidePair();
 if(b.hidden===!!p)b.hidden=!p;
 if(!p)return;
 const text=(p.fuse?'Merge: ':'Stack: ')+NAMES[p.target.type]+' '+('★'.repeat(p.target.lvl))+(p.fuse?' → '+('★'.repeat(p.target.lvl+1)):' '+p.total+'/'+S.mods.mergeN);
 if(b.textContent!==text)b.textContent=text;
 b.title='Review '+(p.fuse?'evolution':'stacking')+' · no action until confirmed. Frees space when evolved.';
}
document.getElementById('mergeGuide').addEventListener('click',()=>{
 const p=mergeGuidePair();if(!p)return;askMergeConfirm(p.target,p.src);mergeGuideSync();
});
