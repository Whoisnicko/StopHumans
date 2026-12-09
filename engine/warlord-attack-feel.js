/* GAME.2C.2F: UI-only enemy hover and basic hit impact. No target or damage changes. */
const WarlordAttackFeel=(()=>{
 let pointer=null,target=null,owner=null;const impacts=[];
 function clear(){pointer=null;target=null;owner=null;cv.classList.remove('warlord-attack-hover');}
 function pick(p,enemies){let best=null,d=Infinity;for(const e of enemies){if(e.hp<=0)continue;const gap=Math.hypot(p.x-e.x,p.y-e.y);if(gap<=e.r+8&&gap<d){best=e;d=gap;}}return best;}
 function track(e){if(e.pointerType==='touch'){clear();return;}pointer={x:e.clientX,y:e.clientY};}
 function tick(){const active=pointer&&heroActive()&&heroCanControl()&&!heroAimActive()&&!magicActive()&&!document.querySelector('dialog[open]')&&!window.infernalCardInspector?.isOpen();let hit=null;if(active){const r=cv.getBoundingClientRect();if(scale>0&&pointer.x>=r.left&&pointer.x<r.right&&pointer.y>=r.top&&pointer.y<r.bottom&&document.elementFromPoint(pointer.x,pointer.y)===cv){const cam=feelCamera();hit=pick({x:(pointer.x-r.left)/scale-cam.x,y:(pointer.y-r.top)/scale-cam.y},S.enemies);}}target=hit;owner=hit?S:null;cv.classList.toggle('warlord-attack-hover',!!hit);}
 function note(h,e,before){const dealt=Math.max(0,before-Math.max(0,e.hp));if(!dealt||prefs.effects==='off')return;const angle=Math.atan2(e.y-h.y,e.x-h.x);impacts.push({state:S,x:e.x,y:e.y,r:e.r,angle,at:performance.now(),kill:e.hp<=0});if(impacts.length>12)impacts.shift();}
 function draw(){if(!S||S.phase!=='fight'||!heroActive())return;const now=performance.now(),reduced=feelReduced(),soft=prefs.effects==='soft';ctx.save();
 if(owner===S&&target&&target.hp>0){const e=target;ctx.strokeStyle='#ff5b61';ctx.lineWidth=1.6;ctx.globalAlpha=.95;ctx.beginPath();ctx.ellipse(e.x,e.y+e.r*.72,e.r+5,Math.max(4,e.r*.37),0,0,Math.PI*2);ctx.stroke();}
 for(let i=impacts.length-1;i>=0;i--){const f=impacts[i],age=(now-f.at)/1000;if(f.state!==S||age>.24){impacts.splice(i,1);continue;}if(prefs.effects==='off')continue;const fade=1-age/.24;ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.angle);ctx.globalAlpha=fade*(soft?.6:1);ctx.strokeStyle='#fff2d4';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(-f.r*.65,-f.r*.65);ctx.lineTo(f.r*.65,f.r*.65);ctx.moveTo(-f.r*.65,f.r*.65);ctx.lineTo(f.r*.65,-f.r*.65);ctx.stroke();ctx.strokeStyle=f.kill?'#ffd78a':'#ff8264';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,f.r+4+(reduced?0:age*48),0,Math.PI*2);ctx.stroke();if(!reduced&&!soft){for(let j=0;j<6;j++){const a=j*Math.PI/3,rad=f.r*.4+age*85;ctx.strokeStyle=j%2?'#ffd6a1':'#ff6554';ctx.beginPath();ctx.moveTo(Math.cos(a)*rad,Math.sin(a)*rad);ctx.lineTo(Math.cos(a)*(rad+5),Math.sin(a)*(rad+5));ctx.stroke();}}ctx.restore();}
 ctx.restore();}
 function init(){cv.addEventListener('pointermove',track,true);cv.addEventListener('pointerleave',clear);cv.addEventListener('pointercancel',clear);window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);}
 function status(){return {hover:owner===S&&target?.hp>0?target:null,impacts:impacts.filter(f=>f.state===S&&performance.now()-f.at<=240).length};}
 return Object.freeze({init,tick,draw,note,pick,status});
})();
