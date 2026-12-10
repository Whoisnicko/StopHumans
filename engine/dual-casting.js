/* GAME.2B.2 — four distinct equipped spells, shared cooldowns. */
const DualCasting=(()=>{
 const order=Object.freeze(['fire','lightning','frost','grasp','harvest','barrier']),max=4;
 function normalize(raw,allowed){const a=new Set(allowed),out=[];for(const id of Array.isArray(raw)?raw:order)if(a.has(id)&&order.includes(id)&&!out.includes(id)&&out.length<max)out.push(id);return out;}
 function available(id,slots,learned,m,d,ritual=false){return !!(d&&slots.slice(0,max).includes(id)&&learned&&(m.noCooldown||m.cooldowns[id]<=1e-6)&&(ritual||m.infinite||m.mana+1e-6>=d.mana));}
 return Object.freeze({order,max,normalize,available,quickRecovery:500,ritualRecovery:3000});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=DualCasting;
