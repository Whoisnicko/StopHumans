/* Data-driven queue construction. No per-unit stat or economy modifications. */
function invasionRequested(sandbox,maxWaves){const mode=new URLSearchParams(location.search).get('invasion');if(mode==='legacy'||mode==='off')return 0;return sandbox?(mode==='director'?1:0):(maxWaves===5?1:0);}
function invasionVersion(state=S){return state?.invasionVersion===1&&!state.momentumLab&&!state.resonanceLab&&!(typeof academyActive==='function'&&academyActive())?1:0;}
function invasionBuild(w,region,difficulty){
 const recipe=INVASION_RECIPES[w-1];if(!recipe)return null;
 const W=waveInfo(w),entries=[];
 recipe.forEach((g,gi)=>g.kinds.forEach((kind,i)=>entries.push({kind,invasionGroup:gi+1,invasionLabel:g.name,invasionGroupStart:i===0,invasionDelay:i===g.kinds.length-1&&gi<recipe.length-1?g.gap:g.interval})));
 // Keep all regional guaranteed slots, replacing ordinary soldiers only, spread across the invasion.
 const available=entries.map((q,i)=>q.kind==='sol'?i:-1).filter(i=>i>=0),regional=regionalSlots(w,region);
 if(regional.length>available.length)throw Error('Invasion regional quota exceeds soldier slots');
 regional.forEach((kind,i)=>{const ix=available[Math.floor((i+.5)*available.length/regional.length)];entries[ix].kind=kind;});
 const diff=DIFFICULTIES[difficultyId(difficulty)];
 return entries.map(q=>{
  const K=KIND[q.kind];let e={...q,hp:W.hp*K.hp,dmg:W.dmg*K.dmg,sp:q.kind==='com'?W.sp*K.sp:rnd(.85,1.15)*W.sp*K.sp,r:K.r,range:K.range||0,armor:K.armor||K.boss?W.armor:0};
  if(q.kind==='com')e={...bossStamp({...e,boss:true},w,region),...q};
  if(q.kind==='bal')e.snipeAllowed=w>=2;
  if(difficulty!=='normal'){e.hp*=diff.hp;e.dmg*=diff.damage;}return e;
 });
}
function invasionSpawnDelay(state,q){
 const d=q.invasionDelay;
 if(Number.isFinite(d)&&d>0&&d<=10){const pace=typeof sbStressGet==='function'?sbStressGet(state).pace:1;return d/pace;}
 return typeof sbStressSpawnDelay==='function'?sbStressSpawnDelay(state,q.kind):(q.kind==='jin'?.45:.7);
}
function invasionGroupMarkup(state){
 const q=state.phase==='fight'?state.curQueue:state.nextQueue;if(!Array.isArray(q)||!q.some(e=>e.invasionGroup))return '';
 const groups=new Map();for(const e of q){if(!e.invasionGroup)continue;const g=groups.get(e.invasionGroup)||{name:e.invasionLabel,n:0};g.n++;groups.set(e.invasionGroup,g);}
 const labels=[...groups].map(([id,g])=>' <span>'+id+' · '+g.name+' ('+g.n+')</span>');
 return '<div class="invasion-plan"><strong>Assault groups</strong>'+labels.join('')+'</div>';
}

/* Whole-currency ledger: carry a half across waves and saved games. No rounding loss. */
function invasionSoulRate(state=S){return invasionVersion(state)===1?.5:1;}
function invasionKillReward(count,state=S){if(invasionSoulRate(state)===1)return count;const halves=(state.soulHalfCarry===1?1:0)+count;state.soulHalfCarry=halves%2;return Math.floor(halves/2);}
function invasionSoulLabel(bonus,state=S){return '+'+(invasionSoulRate(state)+bonus)+' soul'+(invasionSoulRate(state)+bonus===1?'':'s');}
