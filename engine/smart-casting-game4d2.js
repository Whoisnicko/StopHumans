/* GAME.4D.2 — bounded, deterministic targeting. No writes to simulation state. */
const SmartCasting=(()=>{
'use strict';
const rules=Object.freeze({areaShift:24,enemyAssist:32,allyAssist:36,nearLimit:12,lightningContact:20,epsilon:.0001});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const living=e=>!!e&&e.hp>0&&!e.down&&!e.gone&&Number.isFinite(e.x)&&Number.isFinite(e.y);
const bodyRadius=e=>Math.max(0,Number.isFinite(e?.r)?e.r:0);
const touches=(p,r,e)=>dist(p,e)<=r+bodyRadius(e);
// Only marked bodies touching an actual bolt impact qualify; no extra direct damage.
function lightningContacts(chain,enemies,eligible){if(!chain.length)return [];return enemies.filter(e=>living(e)&&eligible(e)&&(chain.includes(e)||chain.some(p=>touches(p,rules.lightningContact,e))));}
function area(p,d,enemies,valid,exact=false){
 const live=enemies.filter(living),hits=c=>live.filter(e=>touches(c,d.r,e)),base=hits(p);
 let best={point:p,hits:base,shift:0};if(exact)return best;
 const near=live.filter(e=>dist(e,p)<=d.r+bodyRadius(e)+rules.areaShift).sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,rules.nearLimit);
 function candidate(x,y){const dx=x-p.x,dy=y-p.y,len=Math.hypot(dx,dy),k=len?Math.min(1,rules.areaShift/len):0,c={x:p.x+dx*k,y:p.y+dy*k};if(!valid(c))return;const shift=dist(c,p),found=hits(c);if(found.length>best.hits.length||found.length===best.hits.length&&shift+rules.epsilon<best.shift)best={point:c,hits:found,shift};}
 for(let i=0;i<16;i++){const a=i*Math.PI/8;candidate(p.x+Math.cos(a)*rules.areaShift,p.y+Math.sin(a)*rules.areaShift);candidate(p.x+Math.cos(a)*rules.areaShift/2,p.y+Math.sin(a)*rules.areaShift/2);}
 for(const e of near){const len=dist(e,p),step=Math.max(0,len-d.r-bodyRadius(e)+.5);if(len&&step<=rules.areaShift)candidate(p.x+(e.x-p.x)*step/len,p.y+(e.y-p.y)*step/len);candidate(e.x,e.y);}
 if(near.length)candidate(near.reduce((s,e)=>s+e.x,0)/near.length,near.reduce((s,e)=>s+e.y,0)/near.length);
 return best;
}
function entity(p,d,pool,size,chain,barrier,exact=false){
 const live=pool.filter(living),ally=d.target==='ally',r=e=>Math.max(0,Number(size(e))||0);
 const direct=live.filter(e=>dist(p,e)<=r(e)+(exact?12:0)).sort((a,b)=>dist(p,a)-dist(p,b))[0];
 if(direct)return {entity:direct,direct:true};
 if(exact)return null;
 const reach=ally?rules.allyAssist:rules.enemyAssist;
 const candidates=live.filter(e=>dist(p,e)<=r(e)+reach).sort((a,b)=>dist(p,a)-dist(p,b)).slice(0,rules.nearLimit);
 let best=null,score=-Infinity;
 for(const e of candidates){const gap=Math.max(0,dist(p,e)-r(e));let quality;
  if(ally){const plan=barrier(e,d);if(!plan.length)continue;const need=1-Math.max(0,Math.min(1,e.hp/Math.max(1,e.maxHp)));quality=(plan.some(a=>a.ally===e)?1.0:0)+need*.8+Math.min(4,plan.length)*.12;}
  else quality=chain(e,d).length*.48;
  const s=quality-gap/reach;if(s>score){score=s;best=e;}
 }
 return best?{entity:best,direct:false}:null;
}
function resolve(id,p,d,api,exact=false){
 if(!p||!d||!api.valid(p))return null;
 if(d.target==='area'){const a=area(p,d,api.enemies,api.valid,exact),target={...a.point,entity:null};return {target,hits:api.area(target,d.r),shields:[],assisted:a.shift>rules.epsilon,origin:p};}
 const pick=entity(p,d,d.target==='ally'?api.allies:api.enemies,d.target==='ally'?api.allyRadius:e=>e.r,api.chain,api.barrier,exact);if(!pick)return null;
 const e=pick.entity,target={x:e.x,y:e.y,entity:e},shields=d.target==='ally'?api.barrier(e,d):[],hits=d.target==='enemy'?api.chain(e,d):[];
 return {target,hits,shields,assisted:!pick.direct,origin:p};
}
return Object.freeze({rules,touches,bodyRadius,lightningContacts,area,entity,resolve});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=SmartCasting;
