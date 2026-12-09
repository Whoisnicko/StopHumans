/* E.5C: approved visual helpers, extracted from original labs. No gameplay writes. */
const WR31_LAB_FX=(()=>{
'use strict';
const clamp=x=>Math.max(0,Math.min(1,x)),D={clamp},C={residue:1.2};
const FrostAegis=(()=>{
 const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x));
 function sample(t,count=3,period=1.8,radius=37,remaining=5-t){
  if(!Number.isFinite(t)||t<0||remaining<=0)return [];
  const alpha=clamp(t/.18)*clamp(remaining/.14);
  return Array.from({length:count},(_,i)=>{const a=t/period*tau+i*tau/count-Math.PI/2,depth=Math.sin(a);return {x:Math.cos(a)*radius,y:-5+depth*15,depth,scale:.88+.12*depth,alpha};}).sort((a,b)=>a.depth-b.depth);
 }
 function shield(c,p,strength){if(p.alpha<=0)return;c.save();try{
  c.translate(p.x,p.y);c.scale(p.scale,p.scale);c.globalAlpha=p.alpha*strength;
  const path=(pts,fill,stroke,w=1)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}};
  path([[-9,-12],[0,-15],[9,-12],[8,0],[5,7],[0,12],[-5,7],[-8,0]],'#102c46','#b6eaff',1.4);
  path([[-6.5,-10],[0,-12],[6.5,-10],[5.5,0],[3,5],[0,8],[-3,5],[-5.5,0]],'#3d86af','#85c9e7',.8);
  path([[0,-11],[5,-9],[4.5,0],[0,7]],'#285875');
  path([[0,-7],[3,-2],[0,4],[-3,-2]],'#a2efff','#e3fbff',.7);
  c.strokeStyle='#f2d5a0';c.lineWidth=1.1;c.beginPath();c.moveTo(-6,-10);c.lineTo(0,-12);c.lineTo(6,-10);c.stroke();
 }finally{c.restore();}}
 function draw(c,t,count,period,radius,strength,front,remaining){for(const p of sample(t,count,period,radius,remaining))if((p.depth>=0)===front)shield(c,p,strength);}
 function burst(c,t,strength,radius){if(t<0||t>=.48)return;const u=t/.48,a=(1-u)*strength,r=8+u*(radius+15);c.save();try{
 c.globalAlpha=a;c.strokeStyle='#b7eaff';c.lineWidth=3*(1-u)+.7;c.beginPath();c.ellipse(0,12,r,r*.55,0,0,tau);c.stroke();
 c.strokeStyle='#e5faff';c.lineWidth=1;c.beginPath();c.ellipse(0,12,r*.77,r*.42,0,0,tau);c.stroke();
 for(let i=0;i<16;i++){const angle=i*tau/16,rr=8+u*(radius+9+(i%3)*6),x=Math.cos(angle)*rr,y=5+Math.sin(angle)*rr*.55-u*13;c.fillStyle=i%2?'#a0dbfa':'#e2faff';c.beginPath();c.moveTo(x,y-3);c.lineTo(x+1.8,y);c.lineTo(x,y+3);c.lineTo(x-1.8,y);c.closePath();c.fill();}
 }finally{c.restore();}}
 return Object.freeze({sample,draw,burst});
})();
const CounterBlood=(()=>{
 const start=.085,end=.485,duration=.4,cell=256,width=116,height=82,opacity=.82;
 function sample(t,success=true){if(!success||!Number.isFinite(t)||t<start||t>=end)return null;const u=(t-start)/duration,frame=Math.min(11,Math.floor(u*12));return {frame,sx:frame%4*cell,sy:Math.floor(frame/4)*cell,alpha:Math.min(1,.45+u*8,Math.max(0,(1-u)*5))};}
 function draw(c,im,t,success,strength,front){const p=sample(t,success);if(!im||!p)return false;const half=cell/2;c.save();try{c.globalAlpha=p.alpha*opacity*Math.max(0,Math.min(1,strength));c.imageSmoothingEnabled=true;c.drawImage(im,p.sx,p.sy+(front?half:0),cell,half,-width/2,-height/2+5+(front?height/2:0),width,height/2);}finally{c.restore();}return true;}
 return Object.freeze({start,end,duration,cell,width,height,opacity,sample,draw});
})();
const LaunchImpulse=(()=>{
 const duration=.20,clamp=x=>Math.max(0,Math.min(1,x));
 function sample(t,at){const age=t-at;if(age<0||age>=duration||!Number.isFinite(age))return null;const u=clamp(age/duration);return {age,u,fade:1-u,spread:1-Math.pow(1-u,2)};}
 const stones=Object.freeze(Array.from({length:10},(_,i)=>({angle:i*2.399+.25,r:24+i%4*5,size:2.5+i%3*1.2,height:13+i%4*5,spin:(i%2?1:-1)*(1.2+i%3)})));
 return Object.freeze({duration,sample,stones});})();
function ellipse(c,x,y,rx,ry,fill,stroke){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
let assets={};
function atlas(c,key,f,x,y,w,h,alpha=1){const im=assets[key];if(!im)return false;c.save();try{c.globalAlpha=alpha;c.imageSmoothingEnabled=true;c.drawImage(im,f%4*256,Math.floor(f/4)*256,256,256,x-w/2,y-h*.68,w,h);return true;}finally{c.restore();}}
function cometAmount(p){return p.active&&p.p>=.34?D.clamp((p.p-.34)/.15):0;}
 function lightning(c,pts,alpha){c.save();c.globalAlpha=alpha;c.lineJoin='bevel';c.lineCap='round';for(const [color,width] of [['#847aaf',3.4],['#100b17',2.0]]){c.strokeStyle=color;c.lineWidth=width;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}c.restore();}
 function comet(c,p,s,front){const u=cometAmount(p);if(!u)return;const a=u*s,x=p.x,y=p.y-p.z-8,L=72+60*u;c.save();c.translate(x,y);c.globalAlpha=a;
 if(!front){const g=c.createLinearGradient(0,-L,0,27);g.addColorStop(0,'rgba(101,24,49,0)');g.addColorStop(.28,'rgba(103,27,53,.48)');g.addColorStop(.68,'rgba(27,36,63,.92)');g.addColorStop(1,'rgba(153,209,247,.90)');c.fillStyle=g;c.beginPath();c.moveTo(0,-L);c.bezierCurveTo(-10,-L*.65,-38,-46,-36,-6);c.bezierCurveTo(-34,23,-14,32,0,34);c.bezierCurveTo(28,30,41,7,32,-23);c.bezierCurveTo(21,-64,7,-L*.8,0,-L);c.fill();
 const core=c.createRadialGradient(0,9,2,0,4,39);core.addColorStop(0,'rgba(179,218,244,.95)');core.addColorStop(.52,'rgba(83,125,176,.80)');core.addColorStop(.86,'rgba(28,33,51,.65)');core.addColorStop(1,'rgba(28,33,51,0)');ellipse(c,0,3,42,38,core);
 for(let k=0;k<8;k++){const side=k%2?1:-1,q=((k*.173+p.p*2.7)%1),yy=-L*q,xx=side*(6+23*(1-q))*(.65+.35*Math.sin(k*3.1+p.p*15));c.strokeStyle=k%3?'#9bd5f6':'#a22c48';c.globalAlpha=a*(1-q)*.8;c.lineWidth=1.4+k%3*.65;c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx*.8,yy-12,xx*.5,yy-25);c.stroke();}}
 else {c.globalAlpha=a*.58;const g=c.createLinearGradient(0,-48,0,35);g.addColorStop(0,'rgba(49,59,88,0)');g.addColorStop(.52,'rgba(82,133,185,.22)');g.addColorStop(.83,'rgba(167,219,250,.80)');g.addColorStop(1,'rgba(207,237,255,.16)');ellipse(c,0,5,35,34,g);
 for(let k=0;k<6;k++){const side=k%2?1:-1,shift=(k*.13+p.p*1.8)%1; c.globalAlpha=a*(.45+.3*shift);c.strokeStyle=k%3?'#a9defb':'#a72a49';c.lineWidth=k%3?2:2.6;c.beginPath();c.moveTo(side*(4+shift*10),-L*(.3+shift*.6));c.bezierCurveTo(side*19,-46,side*(38-k%3*4),-5,side*(10+k%3*3),26);c.stroke();}
 if(true){for(let k=0;k<3;k++){const side=k%2?1:-1,pts=[];for(let n=0;n<8;n++){const yy=-L*.72+n*L*.13,xx=side*(9+23*Math.sin(n/7*Math.PI))+(Math.sin(n*5.8+k*3.4+Math.floor(p.p*35))*7);pts.push([xx,yy]);}lightning(c,pts,a*.94);}}}
 c.restore();}
 function landingLightning(c,p,s){if(!true||p.age<0||p.age>=.32)return;let u=p.age/.32;c.save();c.translate(p.x,p.y);for(let k=0;k<5;k++){let angle=k*Math.PI*2/5+.2,pts=[[0,0]];for(let n=1;n<=6;n++){let r=n*(5+u*3),a=angle+Math.sin(n*4.6+k*2.8+Math.floor(u*8))*.27;pts.push([Math.cos(a)*r,Math.sin(a)*r*.70]);}lightning(c,pts,s*(1-u));}c.restore();}
function launchGround(c,p,s,front,origin){const q=LaunchImpulse.sample(p.p*.65,0);if(!q)return;const {u,fade,spread}=q;c.save();try{c.translate(origin.x,origin.y+24);
 if(!front){
 if(true){c.globalAlpha=s*fade;c.lineWidth=1.8;c.strokeStyle='#13181e';for(let k=0;k<7;k++){const a=k*Math.PI*2/7+.12,r=8+25*spread;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a+.24)*r*.4,Math.sin(a+.24)*r*.22);c.lineTo(Math.cos(a)*r*.74,Math.sin(a)*r*.42);c.lineTo(Math.cos(a-.18)*r,Math.sin(a-.18)*r*.52);c.stroke();}}
 if(true){for(let k=0;k<8;k++){const a=k*Math.PI/4,r=8+spread*25;c.globalAlpha=s*fade*.38;ellipse(c,Math.cos(a)*r,Math.sin(a)*r*.42-3*spread,5+8*spread,3+4*spread,'#879098');}}
 c.globalAlpha=s*fade*.65;c.lineWidth=1.8;ellipse(c,0,0,8+32*spread,4+13*spread,null,'#b7bfc4');
 }
 for(let i=0;i<LaunchImpulse.stones.length;i++){const v=LaunchImpulse.stones[i],depth=Math.sin(v.angle);if((depth>=0)!==front)continue;const r=7+v.r*spread,x=Math.cos(v.angle)*r,y=depth*r*.49-4*v.height*u*(1-u);c.save();c.translate(x,y);c.rotate(v.spin*u);c.globalAlpha=s*Math.min(1,fade*2.8);const n=v.size;c.fillStyle=i%3===0?'#8395a2':'#697078';c.strokeStyle='#282f36';c.lineWidth=.8;c.beginPath();c.moveTo(-n,-n*.5);c.lineTo(-n*.28,-n);c.lineTo(n*.75,-n*.7);c.lineTo(n,n*.3);c.lineTo(n*.15,n*.8);c.lineTo(-n*.8,n*.45);c.closePath();c.fill();c.stroke();c.fillStyle='#b0b6b9';c.beginPath();c.moveTo(-n,-n*.5);c.lineTo(-n*.28,-n);c.lineTo(n*.75,-n*.7);c.lineTo(0,0);c.closePath();c.fill();c.restore();}
 if(true&&front){for(let i=0;i<6;i++){let a=i*2.399+.8,r=9+spread*(22+i%3*5),x=Math.cos(a)*r,y=Math.sin(a)*r*.46-45*u*(1-u);c.globalAlpha=s*fade;c.fillStyle=i%2?'#b9e7ff':'#80b6da';c.beginPath();c.moveTo(x,y-5);c.lineTo(x+2.5,y);c.lineTo(x-1,y+4);c.lineTo(x-2,y);c.closePath();c.fill();}}
 }finally{c.restore();}}
function impact(c,p,dark,s,front,normalIce=false){let a=p.age;if(a<0||a>=C.residue)return;let u=D.clamp(a/.48),fade=Math.max(0,1-a/C.residue),r=12+40*D.clamp(a/.20);c.save();c.translate(p.x,p.y);if(!front){if(dark&&true){c.globalAlpha=s*fade;ellipse(c,0,8,r*1.1,r*.56,'#101019','#472439');}if(true){c.globalAlpha=1;const f= Math.min(11,4+Math.floor(a/C.residue*8));if(!atlas(c,dark&&!normalIce?'dark':'light',f,0,0,124,126,s*fade)){c.globalAlpha=s*fade;ellipse(c,0,0,r,r*.55,null,dark&&!normalIce?'#527ba5':'#b2e6ff');}}if(true){c.globalAlpha=s*fade*.82;c.strokeStyle=dark?'#6a253b':'#7d97ad';c.lineWidth=1.6;for(let j=0;j<8;j++){let q=j*Math.PI/4;c.beginPath();c.moveTo(0,4);c.lineTo(Math.cos(q+.2)*r*.43,Math.sin(q+.2)*r*.28);c.lineTo(Math.cos(q)*r,Math.sin(q)*r*.58);c.stroke();}}}
 if(dark&&true&&a<.48){let f=Math.min(11,Math.floor(a/.48*12));let im=assets.blood;if(im){c.globalAlpha=s*.79*Math.min(1,.4+a*12,(.48-a)*9);c.drawImage(im,f%4*256,Math.floor(f/4)*256+(front?128:0),256,128,-58,-37+(front?41:0),116,41);}else if(front){c.globalAlpha=s*fade;c.strokeStyle='#8a233a';ellipse(c,0,0,r,r*.5,null,'#8a233a');}}
 if(front&&true&&a<.72){for(let j=0;j<13;j++){let q=j*2.399,r2=10+u*(36+j%4*4),x=Math.cos(q)*r2,y=Math.sin(q)*r2*.58-Math.sin(Math.min(1,a/.72)*Math.PI)*(8+j%3*8);c.globalAlpha=s*(1-a/.72);c.fillStyle=dark&&!normalIce?['#375475','#6d96b7','#b2c9d9'][j%3]:['#86bbdf','#b9e7ff','#e1f4ff'][j%3];c.beginPath();c.moveTo(x,y-5);c.lineTo(x+3,y+1);c.lineTo(x-1,y+5);c.lineTo(x-3,y);c.closePath();c.fill();}}
 if(front&&a<.07){c.globalAlpha=s*(1-a/.07)*.72;ellipse(c,0,0,11,6,dark?'#f9b1bd':'#f3faff');}c.restore();}
function landing(c,p,s,front,images){assets=images;try{impact(c,p,true,s,front,true);if(front)landingLightning(c,p,s);}finally{assets={};}}
return Object.freeze({FrostAegis,CounterBlood,launchGround,comet,landing});
})();