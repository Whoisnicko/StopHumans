/* VIS.UI.1D.E.5C.2 — shared data and renderer for game and real asset comparison lab. */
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
return Object.freeze({maps,options,map,valid,origin,draw});
})();