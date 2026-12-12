/* GAME.3F.3A — reward for preserving deployed guardians in regional invasions.
   JSON-safe per-wave ledger; no changes to base kill rewards or combat. */
const PERFECT_DEFENSE_RULES=Object.freeze({souls:2,types:Object.freeze(['W','A','M','N','B','L'])});
function perfectDefenseGuardian(u){return !!u&&!u.temp&&PERFECT_DEFENSE_RULES.types.includes(u.type);}
function perfectDefenseEnabled(state=S){return !!state&&(state.sandbox?state===S&&!!globalThis.ArmyLab?.managed()&&!state.sandboxGod&&!state.magic?.infinite&&!state.magic?.noCooldown&&!state.army5Run?.finished:state.campaign?.maxWaves===5&&invasionVersion(state)===1);}
function perfectDefenseBegin(state=S){
 const troops=state.units.filter(perfectDefenseGuardian);
 state.perfectDefense=perfectDefenseEnabled(state)?{wave:state.wave,eligible:troops.some(u=>u.hp>0&&!u.down&&!u.gone)&&troops.every(u=>u.hp>0&&!u.down&&!u.gone),fallen:false,paid:false,reward:0}:null;
}
function perfectDefenseFall(u,state=S){const p=state.perfectDefense;if(state.phase==='fight'&&p?.wave===state.wave&&!p.paid&&perfectDefenseGuardian(u))p.fallen=true;}
function perfectDefenseAward(state=S){
 const p=state.perfectDefense;
 if(!perfectDefenseEnabled(state)||state.phase!=='fight'||state.wallHp<=0||state.queue.length||state.enemies.some(e=>e.hp>0)||!p||p.wave!==state.wave||!p.eligible||p.fallen||p.paid||state.units.some(u=>perfectDefenseGuardian(u)&&(u.down||u.hp<=0||u.gone)))return 0;
 p.paid=true;p.reward=PERFECT_DEFENSE_RULES.souls;state.gold+=p.reward;return p.reward;
}
function perfectDefenseNotice(done,state=S){const p=state.perfectDefense;return p?.paid&&p.wave===done&&p.reward===PERFECT_DEFENSE_RULES.souls?' · Perfect Defense: +2 souls':'';}
