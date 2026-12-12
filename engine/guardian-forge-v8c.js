/* Phase 8C — guardian progression. Only campaign-start snapshots activate bonuses. */
function guardianForgeBonus(state,family,stat){
 if(!state||(state.sandbox&&!state.army5Run?.journeyVersion)||![2,3,4,5,6].includes(state.progression?.version))return 0;
 const id='guardian.'+family+'.'+stat,d=PROGRESSION_CATALOG[id],rank=state.progression.ranks?.[id];
 return d&&Number.isInteger(rank)&&rank>0&&rank<=d.values.length?d.values[rank-1]:0;
}
function guardianForgeActive(state){return !!state&&(!state.sandbox||state.army5Run?.journeyVersion===1)&&[2,3,4,5,6].includes(state.progression?.version)&&Object.keys(state.progression.ranks||{}).some(id=>PROGRESSION_CATALOG[id]?.family&&state.progression.ranks[id]>0);}
function guardianForgeStats(st,family,state){
 const hp=guardianForgeBonus(state,family,'hp'),damage=guardianForgeBonus(state,family,'damage'),reach=PROGRESSION_CATALOG['guardian.'+family+'.reach']?.stat==='range'?guardianForgeBonus(state,family,'reach'):0;
 if(!hp&&!damage&&!reach)return st;
 return {...st,hp:Math.max(1,Math.round(st.hp*(1+hp))),dmg:st.dmg*(1+damage),range:st.range*(1+reach)};
}
function guardianForgeGuard(base,family,state){return PROGRESSION_CATALOG['guardian.'+family+'.reach']?.stat==='patrol'?base*(1+guardianForgeBonus(state,family,'reach')):base;}
function guardianForgePurchase(id,level){
 if(!progressionCanWrite()||!menuOpen||frontCurrent!=='guardianForgeView'||sandboxActive()||(typeof academyActive==='function'&&academyActive()))return {ok:false,reason:'Guardian Forge is only available in the Sanctum.'};
 if(!PROGRESSION_CATALOG[id]?.family)return {ok:false,reason:'Unknown guardian upgrade.'};
 try{const p=campaignProfileInit(),plan=progressionPlanBuy(p,id,level);if(!plan.ok)return plan;if(!campaignProfileCommit(plan.next))return {ok:false,reason:'Purchase could not be saved. Nothing was charged.'};return {ok:true,cost:plan.cost};}catch(e){return {ok:false,reason:'Profile unavailable. No purchase completed.'};}
}
let guardianForgeFamily='W';
function guardianForgeRender(message=''){
 const p=campaignProfileInit(),ranks=progressionRanks(p.progression?.receipts),balance=emberBalance(p);
 const wallet=document.getElementById('forgeWallet'),grid=document.getElementById('forgeGrid'),status=document.getElementById('forgeStatus');
 wallet.textContent=balance+' Embers';status.textContent=message;
 const select=document.getElementById('forgeFamily');select.innerHTML=Object.entries(NAMES).map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('');select.value=guardianForgeFamily;
 grid.innerHTML=Object.entries(PROGRESSION_CATALOG).filter(([,d])=>d.family===guardianForgeFamily).map(([id,d])=>{
 const rank=ranks[id]||0,next=rank+1,cost=d.prices[rank],title=d.stat==='hp'?'Vitality':d.stat==='damage'?'Ferocity':d.stat==='patrol'?'Patrol radius':d.family==='B'?'Aura range':d.family==='N'?'Resurrection range':'Attack range';
 return '<article class="sanctum-item forge-upgrade"><h3>'+title+'</h3><p>Current bonus: <b>+'+(rank*5)+'%</b></p><div class="forge-tiers">'+d.values.map((v,i)=>'<span class="'+(i<rank?'owned':'')+'">'+['I','II','III'][i]+' · +'+Math.round(v*100)+'%<small>'+d.prices[i]+' Embers</small></span>').join('')+'</div><button type="button" class="btn" data-forge-id="'+id+'" data-forge-level="'+next+'" '+(rank===3||balance<cost||!progressionCanWrite()||campaignProfileIssue?'disabled':'')+'>'+(rank===3?'Maximum rank':'Upgrade · '+cost+' Embers')+'</button></article>';}).join('');
}
function guardianForgeOpen(){if(!menuOpen||sandboxActive())return;guardianForgeRender();front('guardianForgeView');document.getElementById('guardianForgeView').scrollTop=0;}
document.addEventListener('change',e=>{if(e.target.id==='forgeFamily'&&Object.hasOwn(NAMES,e.target.value)){guardianForgeFamily=e.target.value;guardianForgeRender();}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-forge-id]');if(!b||b.disabled)return;const result=guardianForgePurchase(b.dataset.forgeId,Number(b.dataset.forgeLevel));if(result.ok){sanctumRender();currencyHomeRender();}guardianForgeRender(result.ok?'Upgrade forged! Applies to new campaigns.':result.reason);});
