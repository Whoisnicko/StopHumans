/* VIS.UI.1D.E.5C.5 — shared data and renderer for game and real asset comparison lab. */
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
/* E.5C.5 — heavy texture slabs cross a floor occlusion plane; no mid-air dissolve. */
const floorY=22, slabSites=Object.freeze([[-15,-64],[23,-64],[-34,-34],[30,-30],[0,-30],[-31,-4],[29,-3],[0,5],[-26,19],[25,18]]);
function cutPoly(poly,nx,ny,d){
 const result=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=a[0]*nx+a[1]*ny-d,db=b[0]*nx+b[1]*ny-d;
  if(da<=1e-8)result.push(a);
  if((da<0&&db>0)||(da>0&&db<0)){const t=da/(da-db);result.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}
 }return result;
}
const slabs=Object.freeze(slabSites.map(([x,y],i)=>{
 let pts=[[-56,-81],[56,-81],[56,24],[-56,24]];
 for(let j=0;j<slabSites.length;j++){if(i===j)continue;const [u,v]=slabSites[j];pts=cutPoly(pts,u-x,v-y,(u*u+v*v-x*x-y*y)/2);}
 const cx=pts.reduce((s,p)=>s+p[0],0)/pts.length,cy=pts.reduce((s,p)=>s+p[1],0)/pts.length;
 return Object.freeze({pts:Object.freeze(pts.map(Object.freeze)),x:cx,y:cy,radius:Math.max(...pts.map(([u,v])=>Math.hypot(u-cx,v-cy))),height:unit((24-cy)/105),spin:(i%2?1:-1)*(.14+(i%3)*.09)});
}));
function slabPose(f,i,age){
 // Low stone base crosses first; the high blades/crystals are the last to be swallowed.
 const delay=.055+f.height*.075,end=.405+f.height*.115,u=unit((age-delay)/(end-delay)),
 drop=Math.pow(u,1.55),pull=smooth(u),separate=Math.sin(Math.PI*u)*3.8;
 const side=f.x<0?-1:1;
 return {x:f.x*(1-.88*pull)+side*separate,y:f.y+(floorY+f.radius+5-f.y)*drop-2.4*Math.sin(Math.PI*u),
 scale:1-.18*smooth((u-.58)/.42),rotation:f.spin*Math.sin(Math.PI*u),alpha:1,u,
 swallowed:u>=1,delay,end};
}
function chipPose(i,age){
 const delay=.095+(i%5)*.019,u=unit((age-delay)/(.415-delay));
 const side=i%2?1:-1,x0=side*(22+i%4*8),y0=-6-i%6*9;
 const pull=Math.pow(u,1.45),x=x0*(1-.94*pull)+side*5*Math.sin(Math.PI*u),y=y0+(floorY+6-y0)*pull-6*Math.sin(Math.PI*u);
 return {x,y,u,visible:age>=delay&&u<1,size:(2.1+i%4*.85)*(1-.25*pull),rotation:side*(i*.61+u*2.2),ice:i%4!==0};
}
function texturedSlab(c,f,v,assets){
 if(v.swallowed)return;c.save();try{
 c.translate(v.x,v.y);c.rotate(v.rotation);c.scale(v.scale,v.scale);c.translate(-f.x,-f.y);c.globalAlpha=1;
 c.beginPath();f.pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();
 if(assets.throne){c.imageSmoothingEnabled=true;c.drawImage(assets.throne,-56,-81,112,105);}else{c.fillStyle='#526d85';c.fillRect(-56,-81,112,105);}
 }finally{c.restore();}
}
function drawChip(c,v,i,s){
 c.save();try{c.translate(v.x,v.y);c.rotate(v.rotation);const n=v.size;c.globalAlpha=s*Math.min(1,v.u*9);
 // Irregular five-sided chip with separate lit and shaded faces, instead of flat confetti triangles.
 c.beginPath();c.moveTo(-n*.75,-n*.4);c.lineTo(-n*.20,-n*1.15);c.lineTo(n*.80,-n*.65);c.lineTo(n*.62,n*.52);c.lineTo(-n*.38,n*.88);c.closePath();
 c.fillStyle=v.ice?'#4381b5':'#4a515d';c.fill();c.strokeStyle=v.ice?'#9ed9fa':'#929aa4';c.lineWidth=.45;c.stroke();
 c.beginPath();c.moveTo(-n*.75,-n*.4);c.lineTo(-n*.20,-n*1.15);c.lineTo(n*.80,-n*.65);c.lineTo(0,n*.20);c.closePath();c.fillStyle=v.ice?'#b8e8ff':'#a3adb7';c.fill();
 c.beginPath();c.moveTo(0,n*.20);c.lineTo(n*.80,-n*.65);c.lineTo(n*.62,n*.52);c.lineTo(-n*.38,n*.88);c.closePath();c.fillStyle=v.ice?'#24527d':'#323a44';c.fill();
 }finally{c.restore();}
}
function drawAbsorptionV2(c,p,assets,age,intensity=1,reduced=false){
 const q=portalSample(age);if(!q||intensity<=0)return false;
 if(reduced)return drawAbsorption(c,p,assets,age,intensity,true);
 const s=unit(intensity);c.save();try{
 c.translate(p.x,p.y);c.scale(p.scale,p.scale);rift(c,q,s,false);
 if(age<.52){
  if(age<.055){ // Keep the silhouette solid during portal activation; no grid seams.
   c.save();try{c.globalAlpha=1;if(assets.throne)c.drawImage(assets.throne,-56,-81,112,105);else{c.fillStyle='#526d85';c.fillRect(-56,-81,112,105);}}finally{c.restore();}
  }else{
   c.save();try{c.beginPath();c.rect(-116,-145,232,145+floorY);c.clip();
   const poses=slabs.map((f,i)=>({f,v:slabPose(f,i,age)})).sort((a,b)=>a.v.y-b.v.y);
   for(const {f,v} of poses)texturedSlab(c,f,v,assets);
   for(let i=0;i<16;i++){const v=chipPose(i,age);if(!v.visible)continue;
    // Short tapered suction streak, derived from the same trajectory; always behind its shard.
    const prev=chipPose(i,Math.max(0,age-.035));c.globalAlpha=.38*s*Math.min(1,v.u*8);
    c.strokeStyle=v.ice?'#90cce9':'#838b97';c.lineWidth=.65+i%3*.28;c.beginPath();c.moveTo(prev.x,prev.y);c.quadraticCurveTo((prev.x+v.x)*.5,(prev.y+v.y)*.5,v.x,v.y);c.stroke();
    drawChip(c,v,i,s);
   }
   }finally{c.restore();}
  }
  // Low, inward streams of frost dust read against the dark opening rather than flying upward.
  for(let i=0;i<10;i++){const u=unit((age-.12-(i%3)*.025)/.33);if(u<=0||u>=1)continue;const ang=i*2.399+.7*u,r=(42+i%3*7)*(1-u),x=Math.cos(ang)*r,y=floorY+Math.sin(ang)*r*.24;c.globalAlpha=.32*s*Math.sin(Math.PI*u);c.fillStyle='#b0d9ec';ellipsePath(c,x,y,1.6+(1-u)*1.8,.65);c.fill();}
 }
 rift(c,q,s,true);
 }finally{c.restore();}return true;
}
return Object.freeze({maps,options,map,valid,origin,draw,drawShatter,breakSample,breakDuration,drawAbsorption,portalSample,portalDuration,absorptionPose,fragmentCount:fragments.length,drawAbsorptionV2,slabPose,chipPose,slabs,floorY});
})();