/* VIS.UI.1D.G.3.3.1 — Quick Combo & White Frost. Lab only; no combat state writes. */
const WR31_QUICK_COMBO=(()=>{
'use strict';
const P=WR31_COMBO_POLISH,I=WR31_SERIOUS_ICE;
const original=.8,step=.4,cycle=2.4,active=1.2,recovery=1.2,scale=step/original;
const contacts=Object.freeze([.072,.09,.12].map(t=>t*scale));
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=v=>{const u=clamp(v);return u*u*(3-2*u);};
function sample(t,quick=true,solo=false){
 const span=solo?original:cycle,t0=clamp(Number(t)||0,0,span),dt=quick?step:original;
 const n=solo?3:Math.min(3,Math.floor((t0+1e-9)/dt)+1),elapsed=solo?t0:Math.max(0,t0-(n-1)*dt);
 const cooling=elapsed>=dt,age=Math.min(original,elapsed*(quick?1/scale:1));
 return {n,elapsed,age,cooling,remaining:cooling?Math.max(0,span-t0):0};
}
// The white grains spawn alongside the individual ice formations and at the blade contact.
// All dimensions are in world pixels. No glow, rotation, gradients or neon.
const originalCount=112,denseCount=196;
const baseGrains=Array.from({length:originalCount},(_,i)=>{
 const central=i<28,q=P.shards[(i*11)%P.shards.length],angle=central?-Math.PI*.47+(i*2.399963)% (Math.PI*.94):i*2.399963;
 return Object.freeze({x:central?P.impact[0]+(i%5-2)*.8:q.x,y:central?0:q.y,
 delay:central?(i%7)*.003:q.delay*scale+(i%5)*.004,
 vx:Math.cos(angle)*(24+i%11*6),vy:Math.sin(angle)*(12+i%7*4),
 lift:32+i%9*8,life:.18+i%7*.025,size:i%9===0?2:1,white:i%5!==0});
});
/* Preserve the approved 112 particles exactly. Add 24 impact grains, 36
   outward crystal grains, and 24 delayed fine grains. All remain 1–2px. */
const extraGrains=Array.from({length:denseCount-originalCount},(_,i)=>{
 const central=i<24,residual=i>=60,q=P.shards[(i*13+5)%P.shards.length];
 const angle=central?-Math.PI*.49+(i*2.399963+1.1)%(Math.PI*.98):i*2.399963+1.1;
 const speed=residual?12+i%7*3:36+i%10*6;
 return Object.freeze({x:central?P.impact[0]+(i%7-3)*.65:q.x+(i%3-1)*.8,y:central?0:q.y,
 delay:central?.005+(i%8)*.003:q.delay*scale+(residual?.065+(i%6)*.008:.008+(i%5)*.006),
 vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed*.64,
 lift:residual?29+i%6*6:45+i%8*8,life:residual?.20+i%4*.022:.20+i%6*.023,
 size:!residual&&i%11===0?2:1,white:i%7!==0});
});
const grains=Object.freeze([...baseGrains,...extraGrains]);
function grain(i,elapsed){
 const p=grains[i];if(!p||!Number.isFinite(elapsed))return null;
 const t=elapsed-contacts[2]-p.delay,life=p.life;if(t<0||t>=life)return null;
 const z=p.lift*t-175*t*t;if(z<0)return null;
 const k=t*(1-.8*t),groundY=24+p.y+p.vy*k*.52;
 return {x:Math.round(p.x+p.vx*k),y:Math.round(groundY-z),groundY,z,size:p.size,alpha:(1-ease((t-.10)/(life-.10)))*(.82+.18*(i%3)/2),white:p.white,front:groundY>=24};
}
function frost(c,t,front,count){
 c.save();try{c.imageSmoothingEnabled=false;
 for(let i=0;i<count;i++){const q=grain(i,t);if(!q||q.front!==front||q.alpha<=0)continue;c.globalAlpha=q.alpha;c.fillStyle=q.white?'#ffffff':'#e3eff5';c.fillRect(q.x,q.y,q.size,q.size);}
 }finally{c.restore();}
}
function draw(c,images,pose,effects=true,cache=null,white=true,density=denseCount){
 const n=pose.n,t=pose.age,grainsOn=effects&&white&&n===3,count=density===originalCount?originalCount:denseCount;
 if(grainsOn)frost(c,pose.elapsed,false,count);
 I.draw(c,images,n,t,effects,cache);
 if(grainsOn)frost(c,pose.elapsed,true,count);
}
return Object.freeze({original,step,cycle,active,recovery,scale,contacts,grains,originalCount,denseCount,sample,grain,frost,draw});
})();