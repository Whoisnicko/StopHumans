/* GAME.3F.2 — ordinary targeting. No attack-triggered or proximity-triggered pursuit.
   Explicit Challenge may pull briefly but cannot drag invaders across the field. */
const WARLORD_AGGRO_RULES=Object.freeze({tauntDistance:110,tauntTravel:65,contactPadding:3});
function warlordTauntLeashed(e,h){return Math.hypot(e.x-h.x,e.y-h.y)<=WARLORD_AGGRO_RULES.tauntDistance&&(!Number.isFinite(e.heroTauntOriginX)||Math.hypot(e.x-e.heroTauntOriginX,e.y-e.heroTauntOriginY)<=WARLORD_AGGRO_RULES.tauntTravel);}
function warlordForcedTarget(e){
 if(!martialTaunted(e)){delete e.heroTauntOriginX;delete e.heroTauntOriginY;delete e.heroTauntStamp;return null;}
 if(e.heroTauntStamp!==e.heroTauntUntil||!Number.isFinite(e.heroTauntOriginX)){e.heroTauntOriginX=e.x;e.heroTauntOriginY=e.y;e.heroTauntStamp=e.heroTauntUntil;}
 if(warlordTauntLeashed(e,S.hero))return S.hero;
 delete e.heroTauntUntil;delete e.heroTauntOriginX;delete e.heroTauntOriginY;delete e.heroTauntStamp;return null;
}
function warlordEnemyTargets(e,mode){
 const units=S.units;
 if(!heroActive())return units;
 const h=S.hero,d=dist(e,h);
 if(mode==='ranged')return d<=frostRange(e,e.range)?units.concat(h):units;
 if(mode==='melee'&&d<=e.r+radius(h)+WARLORD_AGGRO_RULES.contactPadding)return units.concat(h);
 return units;
}
