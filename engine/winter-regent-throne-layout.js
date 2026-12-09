/* VIS.UI.1D.E.5C.4 — shared data and renderer for game and real asset comparison lab. */
const WR31_THRONE_LAYOUT=(()=>{
'use strict';
const maps=Object.freeze({"valley":{"name":"Valley of Souls","map":"assets/battlefield-full-v19.webp","crystal":[0.07181818181818182,0.396,0.27],"a":[0.185,0.27,0.66],"b":[0.22,0.33,0.76],"c":[0.15,0.22,0.53]},"forest":{"name":"Cursed Forest","map":"assets/battlefield-forest-v39.webp","crystal":[0.08,0.415,0.09],"a":[0.172,0.27,0.64],"b":[0.22,0.34,0.74],"c":[0.15,0.2,0.51]},"frozen":{"name":"Frozen Wasteland","map":"assets/battlefield-frozen-v38.webp","crystal":[0.078,0.32,0.18],"a":[0.18,0.26,0.66],"b":[0.22,0.34,0.76],"c":[0.15,0.2,0.53]},"ashen":{"name":"Ashen Kingdom","map":"assets/battlefield-ashen-v43.webp","crystal":[0.089,0.43,0.29],"a":[0.18,0.32,0.64],"b":[0.23,0.37,0.74],"c":[0.15,0.26,0.51]},"cathedral":{"name":"The Fallen Cathedral","map":"assets/battlefield-cathedral-v44.webp","crystal":[0.079,0.37,0.2],"a":[0.195,0.32,0.64],"b":[0.25,0.39,0.74],"c":[0.15,0.26,0.51]}});
const options=Object.freeze({current:'E.5C · Original',a:'A · Upper-left · tamaño original',b:'B · Upper terrace',c:'C · Compact corner'});
const valid=id=>Object.hasOwn(options,id)?id:'a';
function map(id){return maps[Object.hasOwn(maps,id)?id:'valley'];}
function origin(id,variant,width,height,crystal=null){
 const m=map(id),v=valid(variant),q=crystal||{x:width*m.crystal[0],y:height*m.crystal[1]};
 if(v==='current'){const scale=Math.min(1,width/320,height/220);return {x:Math.max(56*scale,Math.min(width-56*scale,q.x+65*scale)),y:Math.max(82*scale,Math.min(height-26*scale,q.y+36*scale)),scale,modern:true};}
 const [nx,ny,base]=m[v],scale=v==='a'?Math.min(1,width/320,height/220):base*Math.min(1,width/550,height/260);
 const half=58*scale,top=81*scale,bottom=24*scale,margin=6;
 // Respect the altar/bar footprint horizontally; no collision or terrain edits.
 const altarRight=q.x+Math.min(68,width*.12)/2+4;
 const x=Math.max(half+margin,Math.min(width-half-margin,Math.max(width*nx,altarRight+half+margin)));
 const y=Math.max(top+margin,Math.min(height-bottom-margin,height*ny));
 return {x,y,scale,modern:true};
}
function draw(c,p,assets,occupied,frame=0){
 c.save();try{c.translate(p.x,p.y);c.scale(p.scale,p.scale);c.imageSmoothingEnabled=true;
 if(assets.throne)c.drawImage(assets.throne,-56,-81,112,105);else{c.fillStyle='#344656';c.fillRect(-33,-58,66,82);c.fillStyle='#779ab6';c.fillRect(-41,-7,82,31);}
 if(occupied){c.imageSmoothingEnabled=false;const f=Math.max(0,Math.floor(frame))%12;if(assets.idle)c.drawImage(assets.idle,f%4*384,Math.floor(f/4)*256,384,256,-57.6,-43.2,115.2,76.8);else{c.fillStyle='#728ca5';c.fillRect(-11,-35,22,58);}}
 }finally{c.restore();}
}
/* Fracture the original empty throne texture into irregular triangular pieces.
   Analytic animation: no particles in simulation state, no random per frame. */
const breakDuration=.48;
const vertices=Array.from({length:4},(_,r)=>Array.from({length:5},(_,i)=>[
 -56+i*28+(i>0&&i<4?Math.sin(r*2.7+i*4.1)*6:0),
 -81+r*35+(r>0&&r<3?Math.cos(i*3.1+r*2.2)*7:0)
]));
const fragments=[];
for(let r=0;r<3;r++)for(let i=0;i<4;i++){
 const a=vertices[r][i],b=vertices[r][i+1],d=vertices[r+1][i],e=vertices[r+1][i+1];
 const triangles=(r+i)%2?[[a,b,d],[b,e,d]]:[[a,b,e],[a,e,d]];
 for(const pts of triangles){const n=fragments.length,x=pts.reduce((s,p)=>s+p[0],0)/3,y=pts.reduce((s,p)=>s+p[1],0)/3;
  fragments.push(Object.freeze({pts,x,y,vx:x*1.15+Math.sin(n*2.399)*19,vy:-64-Math.abs(y+10)*.55-(n%4)*9,spin:(x<0?-1:1)*(.8+(n%5)*.34)}));}
}
function breakSample(age){if(!Number.isFinite(age)||age<0||age>=breakDuration)return null;const u=age/breakDuration;return {u,alpha:Math.min(1,(1-u)/.52),spread:1-Math.pow(1-u,2)};}
function drawShatter(c,p,assets,age,intensity=1){
 const q=breakSample(age);if(!q||intensity<=0)return false;
 const s=Math.max(0,Math.min(1,intensity));c.save();try{
 c.translate(p.x,p.y);c.scale(p.scale,p.scale);
 for(const f of fragments){c.save();try{
 const dx=f.vx*age,dy=f.vy*age+180*age*age;
 c.translate(f.x+dx,f.y+dy);c.rotate(f.spin*age);c.translate(-f.x,-f.y);
 c.globalAlpha=q.alpha;c.beginPath();f.pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();
 if(assets.throne){c.imageSmoothingEnabled=true;c.drawImage(assets.throne,-56,-81,112,105);}else{c.fillStyle='#526d85';c.fillRect(-56,-81,112,105);}
 }finally{c.restore();}}
 // Small crystal fragments and a ground-level frost impulse, all visual only.
 for(let i=0;i<12;i++){const angle=i*2.399+.4,r=10+q.spread*(25+i%4*8),x=Math.cos(angle)*r,y=22+Math.sin(angle)*r*.35-60*q.u*(1-q.u);
 c.globalAlpha=q.alpha*s*.85;c.fillStyle=i%2?'#98d8ff':'#d2efff';c.beginPath();c.moveTo(x,y-4);c.lineTo(x+2.4,y);c.lineTo(x-1,y+5);c.lineTo(x-2.4,y);c.closePath();c.fill();}
 c.globalAlpha=(1-q.u)*s*.6;c.strokeStyle='#afe7ff';c.lineWidth=1.3;c.beginPath();c.ellipse(0,22,8+q.spread*48,3+q.spread*17,0,0,Math.PI*2);c.stroke();
 }finally{c.restore();}return true;
}
/* E.5C.4 — a world-space dark frost rift and analytic absorption of real sprite fragments. */
const portalDuration=.65;
const unit=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const u=unit(x);return u*u*(3-2*u);};
function portalSample(age){
 if(!Number.isFinite(age)||age<0||age>=portalDuration)return null;
 return {age,open:smooth(age/.12)*(1-smooth((age-.52)/.13)),phase:age<.12?'activation':age<.32?'collapse':age<.52?'absorption':'residue',pull:smooth((age-.12)/.40)};
}
function absorptionPose(f,i,age){
 const launch=unit((age-.055)/.20),kick=Math.sin(launch*Math.PI/2),delay=(i%4)*.014,
 pull=smooth((age-.16-delay)/(.36-delay)),scale=1-.98*pull;
 const x=f.x+f.vx*.115*kick,y=f.y+f.vy*.075*kick;
 return {x:x*(1-pull),y:y+(22-y)*pull,scale,rotation:f.spin*.24*kick*(1-pull)+f.spin*.10*pull,alpha:1-smooth((pull-.70)/.30),pull};
}
function ellipsePath(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,Math.PI*2);}
function rift(c,q,s,front){
 const o=q.open;if(o<.001)return;
 const rx=52*o,ry=16*o;
 c.save();try{c.translate(0,22);
 if(!front){
  // Shadow in the terrain plane, not a vertical sci-fi gate.
  c.globalAlpha=.62*o*s;c.fillStyle='#173b50';ellipsePath(c,0,0,rx*1.20,ry*1.35);c.fill();
  c.globalAlpha=.98*o;c.fillStyle='#050b16';ellipsePath(c,0,0,rx,ry);c.fill();
  c.globalAlpha=.8*o*s;c.strokeStyle='#548bad';c.lineWidth=3;ellipsePath(c,0,0,rx,ry);c.stroke();
  c.strokeStyle='#b2e4f7';c.lineWidth=1;ellipsePath(c,0,0,rx*.94,ry*.87);c.stroke();
  // Irregular cracks radiate into the floor.
  for(let i=0;i<9;i++){const a=i*2.399+.2,x=Math.cos(a),y=Math.sin(a);c.globalAlpha=.56*o*s;c.strokeStyle=i%3?'#4a7996':'#9dcde2';c.lineWidth=.8;c.beginPath();c.moveTo(x*rx,y*ry);c.lineTo(x*rx*1.14+Math.sin(i*4)*3,y*ry*1.26);c.lineTo(x*rx*1.27,y*ry*1.47);c.stroke();}
  // Broken runic marks and a dim inward spiral.
  for(let i=0;i<10;i++){const a=i*Math.PI/5+q.age*.42,x=Math.cos(a)*rx*.82,y=Math.sin(a)*ry*.74;c.save();c.translate(x,y);c.rotate(a*.35);c.globalAlpha=.72*o*s;c.strokeStyle='#b4e7f8';c.lineWidth=.9;c.beginPath();c.moveTo(-2,-2);c.lineTo(0,2);c.lineTo(2,-1);c.moveTo(-1,0);c.lineTo(2,0);c.stroke();c.restore();}
  c.globalAlpha=.35*o*s;c.strokeStyle='#76bbde';c.lineWidth=1.15;
  for(let j=0;j<2;j++){c.beginPath();for(let k=0;k<=32;k++){const a=k/32*4.2+q.age*4+j*Math.PI,r=1-k/36,x=Math.cos(a)*rx*.73*r,y=Math.sin(a)*ry*.64*r;k?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
 }else{
  // Front lip masks the final contact and makes fragments read as sinking into the floor.
  c.globalAlpha=.86*o*s;c.strokeStyle='#bce9ff';c.lineWidth=1.4;c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI);c.stroke();
  c.globalAlpha=.36*o*s;c.strokeStyle='#5789a7';c.lineWidth=2.2;c.beginPath();c.ellipse(0,0,rx*1.05,ry*1.12,0,.15,Math.PI-.15);c.stroke();
 }
 }finally{c.restore();}
}
function drawAbsorption(c,p,assets,age,intensity=1,reduced=false){
 const q=portalSample(age);if(!q||intensity<=0)return false;
 const s=unit(intensity);c.save();try{
 c.translate(p.x,p.y);c.scale(p.scale,p.scale);rift(c,q,s,false);
 if(age<.52){
  if(reduced){
   const u=smooth(age/.42);c.save();try{c.beginPath();c.rect(-100,-130,200,152);c.clip();c.translate(0,22*u);c.scale(1-.8*u,1-.8*u);c.globalAlpha=1-u;if(assets.throne)c.drawImage(assets.throne,-56,-81,112,105);else{c.fillStyle='#526d85';c.fillRect(-56,-81,112,105);}}finally{c.restore();}
  }else{
   // Each clipped piece retains the real ice/stone texture. Hide it below the portal plane.
   c.save();try{c.beginPath();c.rect(-115,-150,230,172);c.clip();
   for(let i=0;i<fragments.length;i++){const f=fragments[i],v=absorptionPose(f,i,age);if(v.alpha<=.001)continue;c.save();try{
    c.translate(v.x,v.y);c.rotate(v.rotation);c.scale(v.scale,v.scale);c.translate(-f.x,-f.y);c.globalAlpha=v.alpha;
    c.beginPath();f.pts.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();
    if(assets.throne){c.imageSmoothingEnabled=true;c.drawImage(assets.throne,-56,-81,112,105);}else{c.fillStyle='#526d85';c.fillRect(-56,-81,112,105);}
    if(age>.05&&age<.20){c.globalAlpha=.28*s*Math.sin(Math.PI*unit((age-.05)/.15));c.strokeStyle='#b4e7f7';c.lineWidth=.7;c.stroke();}
   }finally{c.restore();}}
   }finally{c.restore();}
   // Fine frost and dust travel inward rather than scattering forever.
   for(let i=0;i<14;i++){const u=unit((age-.10-(i%4)*.014)/.40);if(u<=0||u>=1)continue;const a=i*2.399+u*1.1,r=(18+i%5*8)*Math.sin(Math.PI*u)*(1-u*.4),x=Math.cos(a)*r,y=22+Math.sin(a)*r*.23-(14+i%4*7)*Math.sin(Math.PI*u);
    c.globalAlpha=s*Math.sin(Math.PI*u)*.75;c.fillStyle=i%3?'#a9dff4':'#8295a3';c.beginPath();c.moveTo(x,y-2.5);c.lineTo(x+1.6,y);c.lineTo(x-1,y+2.5);c.closePath();c.fill();}
  }
 }
 rift(c,q,s,true);
 }finally{c.restore();}return true;
}
return Object.freeze({maps,options,map,valid,origin,draw,drawShatter,breakSample,breakDuration,drawAbsorption,portalSample,portalDuration,absorptionPose,fragmentCount:fragments.length});
})();