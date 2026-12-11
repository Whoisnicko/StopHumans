/* R7: presentation-only attack, no damage or production gameplay. */
(function(root){'use strict';
const durations=Object.freeze([90,90,100,110,70,45,45,60,90,100,110,90]),total=durations.reduce((a,b)=>a+b,0);
const starts=durations.map((_,i)=>durations.slice(0,i).reduce((a,b)=>a+b,0));
function sample(ms){let t=Math.max(0,Math.min(total-.001,ms));let i=0;while(i<11&&t>=starts[i+1])i++;return i;}
function phase(f){return f<4?'anticipación':f<6?'aceleración':f===6?'impacto':f<9?'seguimiento':'recuperación';}
function request(u){if(u.state==='attack'||u.attackQueued)return false;u.attackQueued=true;return true;}
function advance(u,dt,rate,reduced){if(u.state==='attack'){u.attackMs=Math.min(total,u.attackMs+Math.max(0,dt)*1000*rate);u.frame=reduced?0:sample(u.attackMs);if(u.attackMs>=total){u.state='idle';u.frame=0;u.phase=0;u.idleTime=0;u.attackMs=0;}return true;}
if(u.attackQueued){if(u.state==='idle'){u.attackQueued=false;u.state='attack';u.attackMs=0;u.frame=0;}else root.SoldierIdle.advance(u,dt,0,rate,reduced);return true;}return false;}
const api={durations,total,starts,sample,phase,request,advance};if(typeof module!=='undefined')module.exports=api;else root.SoldierAttack=api;
})(typeof globalThis!=='undefined'?globalThis:this);
