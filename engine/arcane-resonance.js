/* GAME.2B — pure resonance rules, independent of spell damage. */
const ArcaneResonance=(()=>{
'use strict';
const rules=Object.freeze({maxProcs:4,lock:8,maxTargets:3,mana:16,freeze:.8,bossFreeze:.25,slow:1.5,bossSlow:.5});
const combos=Object.freeze([{id:'frozen',attack:'lightning',mark:'frost'},{id:'prison',attack:'fire',mark:'grasp'},{id:'soul',attack:'fire',mark:'harvest'},{id:'soul',attack:'lightning',mark:'harvest'}].map(Object.freeze));
const bounded=(v,a,b)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):a;
function fresh(){return {procs:0,lockUntil:0,manaRefunded:0,last:''};}
function normalize(raw,now=0){const r=raw||{},n=fresh();n.procs=Math.floor(bounded(r.procs,0,rules.maxProcs));n.lockUntil=bounded(r.lockUntil,0,now+rules.lock);n.manaRefunded=bounded(r.manaRefunded,0,n.procs*rules.mana);n.last=['frozen','prison','soul','horizon','citadel'].includes(r.last)?r.last:'';return n;}
function resolve(raw,attack,targets,now){const s=normalize(raw,now),none={state:s,combo:'',effects:[],mana:0};if(s.procs>=rules.maxProcs||now<s.lockUntil)return none;
 for(const c of combos){if(c.attack!==attack)continue;const matched=targets.filter(t=>t.damage>0&&t.marks?.[c.mark]>now&&t.used?.[c.mark]!==t.marks[c.mark]&&(c.id==='soul'||t.alive)).slice(0,rules.maxTargets);if(!matched.length)continue;
 s.procs++;s.lockUntil=now+rules.lock;s.last=c.id;return {state:s,combo:c.id,mana:c.id==='soul'?rules.mana:0,effects:matched.map(t=>({id:t.id,mark:c.mark,stamp:t.marks[c.mark],freeze:c.id==='frozen'?(t.boss?rules.bossFreeze:rules.freeze):0,slow:c.id==='prison'?(t.boss?rules.bossSlow:rules.slow):0}))};}
 return none;}
return Object.freeze({rules,fresh,normalize,resolve});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ArcaneResonance;
