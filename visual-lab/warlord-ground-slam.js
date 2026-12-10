/* VIS.UI.1D.G.2 — Ground Slam / lab-only choreography and crystal impact. */
const WR31_GROUND_SLAM=(()=>{
'use strict';
const contact=.12,period=.8,floor=24,range=61,arc=160*Math.PI/180;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=v=>{const u=clamp(v);return u*u*(3-2*u);};
const sheet=Object.freeze({counter:{url:'assets/visual-lab/winter-regent-r31-counter-atlas.webp',w:1536,h:768}});
/* t, sheet, frame, weight shift x, lean about planted feet.
   Original two-handed sword poses. Ground contact uses counter frame 9.
   The sword tip is measured in the original 384×256 cell, not a detached weapon. */
const poses=Object.freeze([
 [0,'guard',0,0,0],[.016,'rend',0,-1,-.015],[.032,'rend',4,-2,-.025],
 [.048,'rend',6,-3,-.035],[.064,'rend',7,-3,-.035],[.079,'rend',5,-1,-.01],
 [.094,'counter',6,1,.035],[.107,'counter',7,3,.09],[.12,'counter',9,4,Math.atan2(4.8,23.7)],
 [.166,'counter',9,4,Math.atan2(4.8,23.7)],[.216,'counter',9,3,.17],
 [.267,'counter',8,2,.10],[.315,'counter',10,1,.035],[.385,'counter',11,0,0],
 [.465,'guard',1,0,0],[.54,'guard',0,0,0],[.8,'guard',0,0,0]
].map(Object.freeze));
const tip=Object.freeze({guard:{0:[40,177],1:[40,170]},rend:{0:[72,196],4:[312,53],6:[287,4],7:[297,1],5:[295,30]},counter:{6:[342,106],7:[316,163],8:[295,169],9:[271,208],10:[82,202],11:[82,202]}});
function pose(age){const t=clamp(Number(age)||0,0,period);let i=0;while(i+1<poses.length&&poses[i+1][0]<=t)i++;const a=poses[i],b=poses[Math.min(i+1,poses.length-1)],u=b[0]>a[0]?smooth((t-a[0])/(b[0]-a[0])):0;return {key:a[1],frame:a[2],x:a[3]+(b[3]-a[3])*u,lean:a[4]+(b[4]-a[4])*u};}
function worldTip(p,xy){const x=(xy[0]-192)*.3,y=(xy[1]-224)*.3,c=Math.cos(p.lean),s=Math.sin(p.lean);return [p.x+x*c-y*s,floor+x*s+y*c];}
function bladeTip(age){const p=pose(age);return worldTip(p,tip[p.key][p.frame]);}
const impact=Object.freeze(bladeTip(contact));
const crystals=Object.freeze(Array.from({length:17},(_,i)=>{
 const a=(i*2.39996323)%Math.PI-Math.PI/2,dist=12+(i%5)*8;
 // Crystal bases occupy the frontal sector, not a damaging 360° ring.
 const x=clamp(impact[0]+Math.cos(a)*dist-13,8,58),y=Math.sin(a)*dist*.44;
 return Object.freeze({x,y,h:11+(i*7%23),w:4+(i*3%7),lean:Math.sin(a)*(.25+(i%3)*.12),delay:.012+dist*.0014,front:y>=0,shade:i%3});
}));
const chips=Object.freeze(Array.from({length:28},(_,i)=>{const a=(i*2.39996323)%Math.PI-Math.PI/2;return Object.freeze({a,v:46+i%7*12,z:48+i%5*17,delay:i%6*.009,size:1.4+i%4*.65,rot:i*1.27});}));
function sampleImpact(age){
 const t=age-contact;if(!Number.isFinite(t)||t<0||t>=.57)return null;
 return {t,flash:Math.max(0,1-t/.065),wave:smooth(t/.24),alpha:1-smooth((t-.31)/.26)};
}
function ellipse(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,Math.PI*2);}
function polygon(c,p,fill,stroke=null,width=.6){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function crystal(c,q,t,alpha){
 const grow=smooth((t-q.delay)/.10);if(grow<=0)return;const fade=alpha*(1-smooth((t-.37)/.20)),w=q.w,h=q.h*grow,lean=q.lean*h;
 c.save();try{c.translate(q.x,floor+q.y);c.globalAlpha=fade*.30;ellipse(c,0,0,w*1.35,w*.38);c.fillStyle='#102b46';c.fill();
 c.globalAlpha=fade;
 const a=[-w*.62,0],b=[-w*.45,-h*.64],d=[lean,-h],e=[w*.66+lean*.22,-h*.42],f=[w*.55,0],m=[lean*.52-w*.1,-h*.37];
 polygon(c,[a,b,d,m],'#70c1e5','#b1e7ff');
 polygon(c,[b,d,e,m],'#b6eaff','#e0f6ff');
 polygon(c,[m,e,f,a],'#28698f','#73c1e9');
 polygon(c,[d,m,a],'#458eb6');
 c.strokeStyle='#e6faff';c.lineWidth=.8;c.beginPath();c.moveTo(d[0],d[1]);c.lineTo(m[0],m[1]);c.lineTo(a[0],a[1]);c.stroke();
 }finally{c.restore();}
}
function ground(c,q){const t=q.t,x=impact[0],y=floor;
 c.save();try{
 // A low, forward-reaching frost shockwave and branched ice fissures.
 const w=6+44*q.wave,h=3+18*q.wave;
 c.globalAlpha=q.alpha*(.34+.30*q.flash);const g=c.createRadialGradient(x,y,1,x,y,w);g.addColorStop(0,'#def8ff');g.addColorStop(.4,'#66badf');g.addColorStop(1,'rgba(53,139,194,0)');
 c.save();c.translate(x,y);c.scale(1,.45);c.translate(-x,-y);c.fillStyle=g;ellipse(c,x,y,w,w);c.fill();c.restore();
 c.globalAlpha=q.alpha*(1-smooth((t-.15)/.29))*.85;c.strokeStyle='#a9e6ff';c.lineWidth=2;ellipse(c,x,y,w,h);c.stroke();
 c.globalAlpha=q.alpha*.68;c.strokeStyle='#4d9fc9';c.lineWidth=.85;
 for(let i=0;i<9;i++){const a=-Math.PI/2+i*Math.PI/8,dx=Math.cos(a),dy=Math.sin(a),r=(14+i%4*9)*q.wave;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx*r*.43,y+dy*r*.25);c.lineTo(x+dx*r*.75,y+dy*r*.34+Math.sin(i*3)*2);c.lineTo(x+dx*r,y+dy*r*.45);c.stroke();}
 }finally{c.restore();}
}
function particles(c,q,front){const t=q.t;
 for(const p of chips){const age=t-p.delay;if(age<=0||age>=.34)continue;const depth=Math.sin(p.a);if((depth>=0)!==front)continue;
 const x=impact[0]+Math.cos(p.a)*p.v*age,y=floor+depth*p.v*age*.40,z=Math.max(0,p.z*age-210*age*age);if(z<=0&&age>.07)continue;
 c.save();try{c.translate(Math.min(66,x),y-z);c.rotate(p.rot+age*6);c.globalAlpha=q.alpha*(1-smooth((age-.16)/.18));const n=p.size;
 polygon(c,[[-n,-n*.4],[-n*.2,-n*1.6],[n,-n*.2],[n*.45,n],[0,n*.3]],'#70bce3','#c7efff',.5);
 polygon(c,[[-n*.2,-n*1.6],[n,-n*.2],[0,n*.3]],'#d7f4ff');c.restore();
 }catch(e){c.restore();throw e;}
 }
}
function trail(c,t){if(t<.075||t>.173)return;const alpha=clamp(1-(t-contact)/.053),points=[bladeTip(.079),bladeTip(.094),bladeTip(.107),bladeTip(contact)];let count=t<.094?1:t<.107?2:t<contact?3:4;if(count<2)return;
 c.save();try{c.globalAlpha=alpha*.30;c.strokeStyle='#68c6f3';c.lineWidth=7;c.lineCap='round';c.beginPath();points.slice(0,count).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.globalAlpha=alpha*.90;c.strokeStyle='#e0f8ff';c.lineWidth=1.5;c.stroke();}finally{c.restore();}}
function drawBody(c,images,p){c.save();try{c.translate(p.x,floor);c.rotate(p.lean);c.translate(0,-floor);c.imageSmoothingEnabled=false;const im=images[p.key];
 if(im)c.drawImage(im,p.frame%4*384,Math.floor(p.frame/4)*256,384,256,-57.6,-43.2,115.2,76.8);
 else if(images.guard)c.drawImage(images.guard,0,0,384,256,-57.6,-43.2,115.2,76.8);
 else{c.fillStyle='#53677c';c.fillRect(-12,-30,24,50);c.strokeStyle='#bce7ff';c.lineWidth=4;c.beginPath();c.moveTo(8,0);c.lineTo(24,24);c.stroke();}
 }finally{c.restore();}}
function draw(c,images,t,effects=true){const p=pose(t),q=effects?sampleImpact(t):null;c.save();try{
 if(q){ground(c,q);for(const v of crystals)if(!v.front)crystal(c,v,q.t,q.alpha);particles(c,q,false);}
 if(effects)trail(c,t);drawBody(c,images,p);
 if(q){for(const v of crystals)if(v.front)crystal(c,v,q.t,q.alpha);particles(c,q,true);
  if(q.flash>0){c.globalAlpha=q.flash*.9;c.fillStyle='#f0fcff';ellipse(c,impact[0],floor,3+q.flash*5,2+q.flash*2);c.fill();}
 }
 }finally{c.restore();}}
return Object.freeze({contact,period,floor,range,arc,sheet,poses,pose,bladeTip,impact,crystals,chips,sampleImpact,draw});
})();