/* VIS.UI.1D.G.3.2 — Serious Ice Polish. Lab-only. Original throne texture, restrained debris. */
const WR31_SERIOUS_ICE=(()=>{
'use strict';
const P=WR31_COMBO_POLISH,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{const u=clamp(x);return u*u*(3-2*u);};
const sheet=Object.freeze({throneIce:{url:'assets/visual-lab/winter-regent-r31-throne-empty.webp',w:480,h:450}});
/* Interior masks, measured against the real throne atlas; avoid swords and skulls.
   Source coordinates are pixel coordinates, not new artwork. Crops are intentionally
   conservative: only the exposed blade-like ice above the metal overlaps. */
const cuts=Object.freeze([
 {x:249,y:1,w:52,h:83,pts:[[.85,.02],[.98,.82],[.56,.96],[.08,.77],[.35,.46]]},
 {x:189,y:28,w:37,h:60,pts:[[.04,.02],[.96,.66],[.91,.96],[.45,.83],[.18,.48]]},
 {x:281,y:56,w:52,h:62,pts:[[.98,.02],[.79,.67],[.42,.97],[.08,.76],[.28,.48]]},
 {x:380,y:250,w:62,h:67,pts:[[.98,.02],[.71,.70],[.42,.98],[.10,.78],[.19,.37]]}
].map(q=>Object.freeze({...q,pts:Object.freeze(q.pts.map(Object.freeze))})));
function polygon(c,pts){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();}
function ellipse(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,Math.PI*2);}
function cutDraw(c,img,k,w,h){const q=cuts[k%cuts.length];c.save();try{
 const x=-w/2,y=-h;polygon(c,q.pts.map(([u,v])=>[x+u*w,y+v*h]));c.clip();
 if(img){c.imageSmoothingEnabled=true;c.filter='saturate(0.67) brightness(0.91)';c.drawImage(img,q.x,q.y,q.w,q.h,x,y,w,h);}
 else {const g=c.createLinearGradient(-w/2,0,w/2,-h);g.addColorStop(0,'#344a61');g.addColorStop(.47,'#637f98');g.addColorStop(1,'#c6dce7');c.fillStyle=g;c.fillRect(x,y,w,h);}
 }finally{c.restore();}}
function spike(c,q,t,fade,images){
 const u=ease((t-q.delay)/.085);if(u<=0)return;
 const k=Math.abs(Math.round(q.x*13+q.y*7))%cuts.length,h=q.h,w=q.w*1.5,dy=h*(1-u);
 c.save();try{c.translate(q.x,24+q.y);c.globalAlpha=fade*.44;ellipse(c,0,0,w*.78,w*.23);c.fillStyle='#172733';c.fill();
 // Emerge from the ground at a fixed scale rather than stretching the crystal.
 c.globalAlpha=fade;c.beginPath();c.rect(-w*2,-h*1.6,w*4,h*1.6);c.clip();c.translate(0,dy);c.rotate(q.lean*.64);
 cutDraw(c,images.throneIce,k,w,h);
 // A restrained dark base integrates the crop into the floor.
 c.globalAlpha=fade*.26;c.fillStyle='#243948';ellipse(c,0,-1,w*.36,1.1);c.fill();
 }finally{c.restore();}}
const motes=Object.freeze(Array.from({length:68},(_,i)=>{
 const shard=P.shards[i%P.shards.length],a=-1.40+(i*2.399963)%2.80;
 return Object.freeze({x:shard.x,y:shard.y,delay:shard.delay+.018+(i%5)*.008,a,v:10+(i%9)*4,z:25+(i%7)*7,size:i<36?.8+(i%4)*.23:.38+(i%4)*.12,rot:i*1.71,chip:i<36,k:i%cuts.length});
}));
function particle(i,t){const p=motes[i];if(!p)return null;const a=t-p.delay,life=p.chip?.34:.29;if(!Number.isFinite(a)||a<0||a>=life)return null;
 const z=p.z*a-125*a*a;if(z<=0&&a>.04)return null;
 const travel=p.v*a*(1-.65*a);
 return {x:p.x+Math.cos(p.a)*travel,y:24+p.y+Math.sin(p.a)*travel*.43-Math.max(0,z),depth:p.y,alpha:ease(a/.012)*(1-ease((a-.10)/(life-.10))),size:p.size,rot:p.rot+a*(i%2?-5:5),chip:p.chip,k:p.k};
}
function debris(c,q,front,images){for(let i=0;i<motes.length;i++){const p=particle(i,q.age);if(!p||(p.depth>=0)!==front)continue;
 c.save();try{c.translate(p.x,p.y);c.rotate(p.rot);c.globalAlpha=q.fade*p.alpha*(p.chip?.85:.54);
 if(p.chip)cutDraw(c,images.throneIce,p.k,p.size*1.25,p.size*2.8);
 else{c.fillStyle=i%3?'#b4ccd8':'#6d8fa4';c.fillRect(-p.size*.5,-p.size*.5,p.size,p.size);}
 }finally{c.restore();}
 }}
function draw(c,images,n,t,effects=true,cache=null){
 // Hits 1 and 2 use the exact G.3 drawing path. No Aurora layers.
 P.draw(c,images,n,t,effects,cache,n===3?style:null);
}
const style=Object.freeze({spike,debris,flashScale:.60});
return Object.freeze({sheet,cuts,motes,particle,draw,style});
})();