/* R6 visual-only state machine. No production dependencies. */
(function(root){
'use strict';
const cfg=Object.freeze({idleFps:3,walkCells:12,idleCells:6,stride:39,settleBase:.12,settleExtra:.18});
const wrap=x=>((x%1)+1)%1;
function create(phase=0){return {phase:wrap(phase),frame:0,state:'walk',idleTime:0,settleTime:0,settleFrom:0,settleDelta:0,settleDuration:0};}
function advance(s,dt,distance,rate=1,reduced=false){
dt=Math.max(0,Math.min(.05,dt));rate=Math.max(.25,Math.min(2,rate));
if(distance>1e-5){
 if(s.state==='idle')s.phase=0;
 s.state='walk';s.phase=wrap(s.phase+distance/cfg.stride);s.frame=Math.floor(s.phase*12);
}else{
 if(s.state==='walk'){s.state='settle';s.settleFrom=s.phase;s.settleDelta=s.phase<=.5?-s.phase:1-s.phase;s.settleDuration=cfg.settleBase+Math.abs(s.settleDelta)*cfg.settleExtra;s.settleTime=0;}
 if(s.state==='settle'){s.settleTime+=dt;const q=Math.min(1,s.settleTime/s.settleDuration);s.phase=wrap(s.settleFrom+s.settleDelta*q);s.frame=Math.floor(s.phase*12);if(q>=1){s.phase=0;s.frame=0;s.idleTime=0;s.state='idle';}}
 else if(s.state==='idle'){s.idleTime=(s.idleTime+dt*cfg.idleFps*rate)%cfg.idleCells;s.frame=Math.floor(s.idleTime);}
}
if(reduced)s.frame=0;
return s;
}
const api={cfg,create,advance};if(typeof module!=='undefined')module.exports=api;else root.SoldierIdle=api;
})(typeof globalThis!=='undefined'?globalThis:this);
