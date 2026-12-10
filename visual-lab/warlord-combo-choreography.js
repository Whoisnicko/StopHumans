/* VIS.UI.1D.G.1: choreography study only. No gameplay writes, no new sprite artwork.
   All time values are presentation times; contact markers are the approved combo rules. */
const WR31_CHOREOGRAPHY=(()=>{
'use strict';
const period=.8,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=u=>u*u*(3-2*u);
const sheet=Object.freeze({
 guard:{url:'assets/visual-lab/winter-regent-r31-guard.png',w:1536,h:768},
 rend:{url:'assets/visual-lab/winter-regent-r31-rend-atlas.webp',w:1536,h:768}
});
// Time, atlas frame, local weight shift x/y, torso lean (radians). Feet remain at their original scale/pivot.
const tracks=Object.freeze([
 {id:1,name:'Frost Sweep',key:'guard',contact:.072,trail:[.034,.155],poses:[[0,0,0,0,0],[.014,1,-1,0,-.015],[.028,2,-2,1,-.025],[.041,3,-2,1,-.03],[.053,4,0,1,.005],[.063,5,2,0,.025],[.072,6,4,-.5,.035],[.109,7,6,0,.04],[.163,8,4,0,.018],[.25,8,2,0,.01],[.43,8,0,0,0],[.8,8,0,0,0]]},
 {id:2,name:'Iron Return',key:'guard',contact:.09,trail:[.038,.18],poses:[[0,8,0,0,0],[.024,7,2,0,.025],[.044,6,2,1,.015],[.064,5,0,1,-.005],[.09,4,-3,1,-.035],[.126,3,-4,0,-.035],[.175,2,-3,0,-.02],[.24,1,-1,0,-.01],[.32,0,0,0,0],[.8,0,0,0,0]]},
 {id:3,name:'Winter Rupture',key:'rend',contact:.12,trail:[.065,.235],poses:[[0,0,0,0,0],[.023,1,-1,1,-.01],[.048,2,-3,2,-.025],[.073,3,-4,2,-.04],[.098,4,0,0,.01],[.12,5,4,-2,.035],[.17,6,6,-3,.045],[.212,7,6,-2,.035],[.265,8,4,-1,.025],[.32,9,2,0,.012],[.39,10,1,0,0],[.49,11,0,0,0],[.58,11,0,0,0],[.8,11,0,0,0]]}
].map(t=>Object.freeze({...t,trail:Object.freeze(t.trail),poses:Object.freeze(t.poses.map(Object.freeze))})));
const blade=Object.freeze({
 guard:[[40,177,175,153],[40,170,175,147],[40,154,166,133],[26,124,160,128],[87,143,200,132],[150,145,252,127],[338,119,267,119],[366,98,273,106],[324,112,254,127],[87,143,195,132],[40,154,166,133],[40,177,175,153]],
 rend:[[72,196,166,170],[65,188,167,166],[60,188,166,168],[39,211,165,163],[312,53,217,119],[295,30,225,109],[287,4,217,97],[297,1,226,93],[285,18,218,107],[308,61,221,130],[321,114,237,137],[70,221,172,181]]
});
function track(n){return tracks[clamp(Math.floor(n)||1,1,3)-1];}
function sample(n,age){const q=track(n),t=clamp(Number(age)||0,0,period),a=q.poses;let i=0;while(i+1<a.length&&a[i+1][0]<=t)i++;const p=a[i],next=a[Math.min(i+1,a.length-1)],u=next[0]>p[0]?smooth((t-p[0])/(next[0]-p[0])):0;
 // The third strike settles back into the exact opening guard sprite to close the loop.
 const key=n===3&&t>=.60?'guard':q.key,frame=key!==q.key?0:p[1];return {key,frame,x:p[2]+(next[2]-p[2])*u,y:p[3]+(next[3]-p[3])*u,lean:p[4]+(next[4]-p[4])*u};}
function bladeAt(n,t){const q=track(n),a=q.poses;let i=0;while(i+1<a.length&&a[i+1][0]<=t)i++;const p=a[i],b=a[Math.min(i+1,a.length-1)],u=b[0]>p[0]?clamp((t-p[0])/(b[0]-p[0])):0,v=blade[q.key][p[1]],w=blade[q.key][b[1]],s=sample(n,t);
 const f=v.map((x,j)=>x+(w[j]-x)*u),cos=Math.cos(s.lean),sin=Math.sin(s.lean);
 function transform(x,y){x=(x-192)*.3;y=(y-224)*.3+24;return [s.x+x*cos-y*sin,s.y+x*sin+y*cos];}
 return [...transform(f[0],f[1]),...transform(f[2],f[3])];}
function trail(c,n,age){const q=track(n),end=Math.min(q.trail[1],age),life=n===3?.135:n===2?.105:.085,start=Math.max(q.trail[0],age-life);if(end<=start)return;
 const steps=22,col=n===1?'151,214,239':n===2?'79,171,224':'155,223,255';
 c.save();try{c.lineCap='round';c.lineJoin='round';for(let i=0;i<steps;i++){const t=start+(end-start)*i/steps,t2=start+(end-start)*(i+1)/steps,a=bladeAt(n,t),b=bladeAt(n,t2),fade=clamp(1-(age-t)/life),alpha=fade*(n===3?.85:.62);
 // Swept metal edge, not a filled area-of-effect sector. Tip and hilt come from the source poses.
 const k=n===3?.42:.28,inner=p=>[p[0]+(p[2]-p[0])*k,p[1]+(p[3]-p[1])*k],ia=inner(a),ib=inner(b);
 c.fillStyle='rgba('+col+','+alpha*.48+')';c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(ib[0],ib[1]);c.lineTo(ia[0],ia[1]);c.closePath();c.fill();
 c.strokeStyle='rgba('+col+','+alpha*.34+')';c.lineWidth=n===3?6:3;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();
 c.strokeStyle='rgba(231,249,255,'+alpha+')';c.lineWidth=n===3?1.6:1;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();
 }}finally{c.restore();}}
function draw(c,images,n,t,effects=true){const p=sample(n,t),im=images[p.key];c.save();try{if(effects)trail(c,n,t);
 c.translate(p.x,p.y);c.rotate(p.lean);c.imageSmoothingEnabled=false;
 if(im)c.drawImage(im,p.frame%4*384,Math.floor(p.frame/4)*256,384,256,-57.6,-43.2,115.2,76.8);
 else{c.fillStyle='#53677c';c.fillRect(-12,-30,24,50);c.strokeStyle='#bce7ff';c.lineWidth=4;c.beginPath();c.moveTo(8,0);c.lineTo(32,-8);c.stroke();}
 }finally{c.restore();}}
return Object.freeze({period,sheet,tracks,track,sample,bladeAt,draw});
})();