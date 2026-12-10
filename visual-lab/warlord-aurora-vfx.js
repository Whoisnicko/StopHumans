/* VIS.UI.1D.G.3.1 — Aurora Combo VFX. Lab only; G.3 sprite sheets unchanged. */
const WR31_AURORA=(()=>{
'use strict';
const P=WR31_COMBO_POLISH,TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{const u=clamp(x);return u*u*(3-2*u);},mix=(a,b,u)=>a+(b-a)*u;
const themes=Object.freeze({
 aurora:[['58,148,255','96,236,255','225,250,255'],['110,75,238','68,229,211','225,255,244'],['103,72,220','58,174,255','239,251,255']],
 glacial:[['28,104,210','91,190,255','235,250,255'],['44,121,212','90,215,248','235,250,255'],['38,88,193','88,194,255','244,252,255']],
 soul:[['88,54,181','155,120,255','238,221,255'],['58,81,180','83,231,224','226,252,255'],['89,39,172','157,105,246','243,233,255']]
});
const stages=Object.freeze([
 {contact:.072,start:.032,end:.163,life:.15,count:18,width:.42},
 {contact:.09,start:.036,end:.175,life:.16,count:24,width:.48},
 {contact:.12,start:.075,end:.12,life:.13,count:44,width:.54}
].map(Object.freeze));
const rgba=(rgb,a)=>'rgba('+rgb+','+clamp(a)+')';
function ellipse(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);}
function line(c,pts,move=true){if(!pts.length)return;if(move)c.moveTo(...pts[0]);else c.lineTo(...pts[0]);for(let i=1;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])*.5,(a[1]+b[1])*.5);}if(pts.length>1)c.lineTo(...pts[pts.length-1]);}
function poly(c,pts){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();}
function halo(c,x,y,rx,ry,col,alpha){if(alpha<=0)return;c.save();try{c.translate(x,y);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,rgba(col,alpha));g.addColorStop(.35,rgba(col,alpha*.5));g.addColorStop(1,rgba(col,0));c.fillStyle=g;ellipse(c,0,0,1,1);c.fill();}finally{c.restore();}}
function sample(n,t){const s=stages[n-1];if(!s||!Number.isFinite(t)||t<0||t>=.8)return null;const age=t-s.contact;return {age,charge:smooth((t-s.start)/(s.contact-s.start))*(1-smooth(Math.max(0,age)/.035)),flash:age>=0?1-smooth(age/(n===3?.085:.05)):0,fade:age<0?0:1-smooth((age-.25)/(n===3?.38:.16))};}
function ribbon(c,n,t,colors,power){
 const s=stages[n-1],a=Math.max(s.start,t-s.life),b=Math.min(s.end,t);if(b<=a)return;
 const outer=[],inner=[],mid=[],steps=32;
 for(let i=0;i<=steps;i++){const q=i/steps,v=P.world(n,mix(a,b,q)),w=.10+s.width*Math.pow(Math.sin(Math.PI*q),.7);outer.push(v.slice(0,2));inner.push([mix(v[0],v[2],w),mix(v[1],v[3],w)]);mid.push([mix(v[0],v[2],w*.27),mix(v[1],v[3],w*.27)]);}
 const fade=(1-smooth((t-s.end)/s.life))*power,first=outer[0],last=outer[steps];c.save();try{
 c.lineJoin='round';c.lineCap='round';c.globalAlpha=clamp(fade);
 const g=c.createLinearGradient(first[0],first[1],last[0]+.001,last[1]+.001);g.addColorStop(0,rgba(colors[0],0));g.addColorStop(.25,rgba(colors[0],.36));g.addColorStop(.68,rgba(colors[1],.78));g.addColorStop(1,rgba(colors[2],.95));
 c.fillStyle=g;c.beginPath();line(c,outer);line(c,inner.slice().reverse(),false);c.closePath();c.fill();
 c.beginPath();line(c,outer);c.strokeStyle=rgba(colors[0],.22);c.lineWidth=n===3?12:9;c.stroke();c.strokeStyle=rgba(colors[1],.48);c.lineWidth=n===3?5:3.7;c.stroke();c.strokeStyle=g;c.lineWidth=n===3?2.4:1.8;c.stroke();
 c.beginPath();line(c,mid.slice(-15));c.strokeStyle=rgba(colors[2],.7);c.lineWidth=1;c.stroke();
 }finally{c.restore();}
}
function particle(n,i,t){
 const s=stages[n-1],delay=(i%7)*.006,age=t-s.contact-delay,life=n===3?.49:.27;if(age<0||age>=life)return null;
 const origin=P.world(n,n===3?s.contact:Math.max(s.start,s.contact-(i%9)*.004)),a=-1.48+(i*2.399963)%2.96,dx=Math.cos(a),dy=Math.sin(a),v=(n===3?50:39)+(i%8)*9,dist=v*(age-.48*age*age),z=Math.max(0,((n===3?94:55)+(i%6)*12)*age-245*age*age);
 if(z===0&&age>.09)return null;
 return {x:origin[0]+dx*dist,y:(n===3?24:origin[1])+dy*dist*.44-z,depth:dy,age,size:(.65+(i%5)*.52)*(n===3?1.3:1),rot:i*1.87+age*(i%2?8:-8),alpha:(1-smooth((age-.055)/(life-.055)))*smooth((age+.008)/.018)};
}
function sparks(c,n,t,colors,power,front){for(let i=0;i<stages[n-1].count;i++){const q=particle(n,i,t);if(!q||(q.depth>=0)!==front)continue;c.save();try{
 c.translate(q.x,q.y);c.rotate(q.rot);const k=q.size;c.globalAlpha=clamp(q.alpha*power);
 if(i%3===0){c.strokeStyle=rgba(colors[1],.65);c.lineWidth=k*.64;c.beginPath();c.moveTo(-k*3.6,0);c.lineTo(0,0);c.stroke();c.strokeStyle=rgba(colors[2],.9);c.lineWidth=.65;c.stroke();}
 else {poly(c,[[-k,-k*.25],[k*.12,-k*1.5],[k*.9,-k*.20],[k*.38,k],[-k*.7,k*.5]]);c.fillStyle=rgba(colors[0],.95);c.fill();poly(c,[[-k,-k*.25],[k*.12,-k*1.5],[k*.9,-k*.20],[0,k*.28]]);c.fillStyle=rgba(i%2?colors[1]:colors[2],.96);c.fill();if(k>1.6){c.strokeStyle=rgba(colors[2],.72);c.lineWidth=.55;c.stroke();}}
 }finally{c.restore();}}}
function shock(c,q,colors,power){
 if(q.age<0||q.age>=.64)return;const a=q.age,x=P.impact[0],y=24;
 halo(c,x+11*smooth(a/.3),y,12+45*smooth(a/.29),4+20*smooth(a/.29),colors[0],.45*q.fade*power);
 halo(c,x,y,9+29*smooth(a/.22),3+13*smooth(a/.22),colors[1],.5*q.fade*power);
 for(let i=0;i<3;i++){const u=(a-i*.035)/.32;if(u<=0||u>=1)continue;const r=5+52*(1-(1-u)**2),ry=r*.39,alpha=(1-u)**1.6*power;c.save();try{c.globalAlpha=clamp(alpha);c.lineCap='round';c.beginPath();c.ellipse(x+u*7,y,r,ry,0,-1.30,1.30);c.strokeStyle=rgba(colors[0],.48);c.lineWidth=6-i;c.stroke();c.strokeStyle=rgba(colors[1],.88);c.lineWidth=2.1-i*.38;c.stroke();c.strokeStyle=rgba(colors[2],.9);c.lineWidth=.75;c.stroke();}finally{c.restore();}}
 for(let i=0;i<12;i++){const u=clamp((a-i%4*.012)/.47);if(u<=0||u>=1)continue;const theta=-1.4+(i*2.399963)%2.8,d=9+u*(30+i%5*5);halo(c,x+Math.cos(theta)*d,y+Math.sin(theta)*d*.43-u*4,4+10*u,2+4*u,i%3===0?colors[0]:colors[1],Math.sin(Math.PI*u)*.20*power);}
}
function fissures(c,q,colors,power){if(q.age<0||q.age>.46)return;const a=q.age,x=P.impact[0],f=smooth(a/.16),alpha=(1-smooth((a-.19)/.27))*power;c.save();try{c.lineCap='round';for(let i=0;i<8;i++){const theta=-1.37+i*2.74/7,dx=Math.cos(theta),dy=Math.sin(theta),r=(29+i%3*10)*f,m=[x+dx*r*.54,24+dy*r*.21],end=[x+dx*r,24+dy*r*.44];c.beginPath();c.moveTo(x,24);c.lineTo(x+dx*r*.24,24+dy*r*.13+Math.sin(i)*1.2);c.lineTo(...m);c.lineTo(...end);c.moveTo(...m);c.lineTo(m[0]+Math.cos(theta+.7)*r*.23,m[1]+Math.sin(theta+.7)*r*.11);c.globalAlpha=clamp(alpha*.6);c.strokeStyle=rgba(colors[0],.9);c.lineWidth=2.7;c.stroke();c.strokeStyle=rgba(colors[1],.9);c.lineWidth=1;c.stroke();}}finally{c.restore();}}
function contactBurst(c,n,q,colors,power){if(q.flash<=0)return;const tip=P.world(n,stages[n-1].contact),x=n===3?P.impact[0]:tip[0],y=n===3?24:tip[1],k=n===3?1.5:1;
 halo(c,x,y,17*k,10*k,colors[0],q.flash*.65*power);halo(c,x,y,10*k,6*k,colors[1],q.flash*.8*power);
 c.save();try{c.translate(x,y);c.globalAlpha=clamp(q.flash*power);const len=6*k*(1+Math.max(0,q.age)*8);for(let i=0;i<(n===3?7:4);i++){const a=i*TAU/(n===3?7:4)+.3;c.save();try{c.rotate(a);poly(c,[[0,-1.1],[len*(i%2?.78:1.2),0],[0,1.1],[-1.5,0]]);c.fillStyle=rgba(colors[2],.88);c.fill();}finally{c.restore();}}c.fillStyle=rgba(colors[2],.97);ellipse(c,0,0,3*k,1.6*k);c.fill();}finally{c.restore();}}
function draw(c,images,n,t,effects=true,cache=null,theme='aurora',power=1){
 if(!effects){P.draw(c,images,n,t,false,cache);return;}
 const colors=(themes[theme]||themes.aurora)[n-1],q=sample(n,t),strength=clamp(Number.isFinite(power)?power:1,.4,1.25);
 if(!q||!colors){P.draw(c,images,n,t,false,cache);return;}
 c.save();try{if(n===3){shock(c,q,colors,strength);fissures(c,q,colors,strength);}if(q.charge>0){const b=P.world(n,t);halo(c,b[0],b[1],8+n*1.5,6+n,colors[1],q.charge*.35*strength);}
 sparks(c,n,t,colors,strength,false);ribbon(c,n,t,colors,strength);
 P.draw(c,images,n,t,n===3,cache);
 sparks(c,n,t,colors,strength,true);contactBurst(c,n,q,colors,strength);
 }finally{c.restore();}
}
return Object.freeze({themes,stages,sample,particle,draw});
})();