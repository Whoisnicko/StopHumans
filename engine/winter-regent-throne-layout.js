/* VIS.UI.1D.E.5C.3 — shared data and renderer for game and real asset comparison lab. */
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
return Object.freeze({maps,options,map,valid,origin,draw,drawShatter,breakSample,breakDuration,fragmentCount:fragments.length});
})();