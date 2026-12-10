/* GAME.4C.2: status feedback uses simulation time, not wall clock. */
const COMBAT_STATUS_STYLE=Object.freeze({debuff:'#c19af9',buff:'#82dbad',daze:'#f1cd77',frozen:'#9de8ff'});
function combatDazeFactor(e,state=S){return Number.isFinite(e?.dazeUntil)&&e.dazeUntil>(state?.fightT||0)&&!e.boss&&!KIND[e.kind]?.boss?1-MARTIAL_SKILLS.pulse.dazeSlow:1;}
function combatStatusFlags(u,enemy=false,state=S){
 const now=state.fightT||0,live=k=>Number.isFinite(u[k])&&u[k]>now,daze=enemy&&combatDazeFactor(u,state)<1;
 const frozen=(enemy&&live('arcaneFreezeUntil'))||frostFrozen(u,state);
 const debuff=daze||frozen||live('ashBurnUntil')||live('catSlowUntil')||live('frostChillUntil')||(enemy&&(u.root>0||live('arcaneGraspUntil')||live('arcaneFrostUntil')||live('arcaneAfterSlowUntil')||live('arcaneHarvestUntil')||state.buff?.slow>0));
 const buff=enemy?(live('ashBuffUntil')||live('catShieldUntil')):(martialGuardBuff(u)||u===state.hero&&martialSkinActive(u));
 return {daze,frozen,debuff,buff};
}
function combatStatusDraw(c){
 if(!S||S.phase!=='fight')return;
 c.save();c.lineCap='round';c.lineJoin='round';
 for(const [list,enemy] of [[S.enemies||[],true],[S.units||[],false],[heroActive()?[S.hero]:[],false]]){
  for(const u of list){if(!u||u.hp<=0||u.down||!Number.isFinite(u.x)||!Number.isFinite(u.y))continue;
   const f=combatStatusFlags(u,enemy),keys=['daze','frozen','debuff','buff'].filter(k=>f[k]);if(!keys.length)continue;
   const y=Math.max(11,u.y-Math.max(24,(u.r||radius(u)||12)+17));
   for(let i=0;i<keys.length;i++){
    const k=keys[i],x=u.x+(i-(keys.length-1)/2)*15;c.save();c.translate(x,y);
    c.fillStyle='#121321e8';c.strokeStyle=COMBAT_STATUS_STYLE[k];c.lineWidth=1;c.beginPath();c.arc(0,0,7,0,Math.PI*2);c.fill();c.stroke();c.lineWidth=1.8;
    c.beginPath();
    if(k==='debuff'||k==='buff'){const d=k==='debuff'?1:-1;c.moveTo(0,-4*d);c.lineTo(0,4*d);c.moveTo(-3,1*d);c.lineTo(0,4*d);c.lineTo(3,1*d);}
    if(k==='daze'){const a=(typeof feelReduced==='function'&&feelReduced()?0:S.fightT*6);for(let j=0;j<=30;j++){const p=j/30,angle=a+p*Math.PI*3.5,rad=1+4*p;const xx=Math.cos(angle)*rad,yy=Math.sin(angle)*rad*.85;j?c.lineTo(xx,yy):c.moveTo(xx,yy);}}
    if(k==='frozen'){for(let j=0;j<3;j++){const a=j*Math.PI/3;c.moveTo(-4.5*Math.cos(a),-4.5*Math.sin(a));c.lineTo(4.5*Math.cos(a),4.5*Math.sin(a));}}
    c.stroke();c.restore();
   }
  }
 }
 c.restore();
}
