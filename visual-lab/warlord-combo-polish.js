/* VIS.UI.1D.G.3 — lab-only motion interpolation, swept blade ribbons and grounded crystal burst.
   Generated in-between cells use a single warped source sprite, not overlapping silhouettes. */
const WR31_COMBO_POLISH=(()=>{
'use strict';
const C=WR31_CHOREOGRAPHY,G=WR31_GROUND_SLAM,TAU=Math.PI*2,W=384,H=256,CW=192,CH=128,cols=8;
const sheet=Object.freeze({ice:{url:'assets/visual-lab/winter-regent-r31-descent-light.webp',w:1024,h:768}});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=v=>{const u=clamp(v);return u*u*(3-2*u);},lerp=(a,b,u)=>a+(b-a)*u;
const sword=Object.freeze({
 guard:[[40,177,175,153],[40,170,175,147],[40,154,166,133],[26,124,160,128],[87,143,200,132],[150,145,252,127],[338,119,267,119],[366,98,273,106],[324,112,254,127],[87,143,195,132],[40,154,166,133],[40,177,175,153]],
 rend:[[72,196,166,170],[65,188,167,166],[60,188,166,168],[39,211,165,163],[312,53,217,119],[295,30,225,109],[287,4,217,97],[297,1,226,93],[285,18,218,107],[308,61,221,130],[321,114,237,137],[70,221,172,181]],
 counter:[[82,202,178,174],[94,204,180,176],[82,202,174,174],[75,176,177,151],[328,125,244,124],[348,100,264,105],[342,106,265,109],[316,163,247,139],[295,169,234,143],[271,208,217,151],[82,202,171,175],[82,202,171,175]]
});
const tracks=Object.freeze([1,2,3].map(n=>Object.freeze((n===3?G.poses.map(([t,k,f,x,l])=>[t,k,f,x,0,l]):C.track(n).poses.map(([t,f,x,y,l])=>[t,'guard',f,x,y,l])).map(Object.freeze))));
function segment(n,t){const a=tracks[n-1],age=clamp(Number(t)||0,0,.8);let i=0;while(i+1<a.length&&a[i+1][0]<=age)i++;const p=a[i],q=a[Math.min(i+1,a.length-1)];return {p,q,u:q[0]>p[0]?ease((age-p[0])/(q[0]-p[0])):0};}
function motion(n,t){
 const {p,q,u}=segment(n,t),a=sword[p[1]][p[2]],b=sword[q[1]][q[2]],src=u<.5?p:q,origin=sword[src[1]][src[2]],hx=lerp(a[2],b[2],u),hy=lerp(a[3],b[3],u);
 const av=[a[0]-a[2],a[1]-a[3]],bv=[b[0]-b[2],b[1]-b[3]],al=Math.hypot(...av),bl=Math.hypot(...bv),aa=Math.atan2(av[1],av[0]),ba=Math.atan2(bv[1],bv[0]),turn=Math.atan2(Math.sin(ba-aa),Math.cos(ba-aa));
 // A projected horizontal blade foreshortens while crossing the body rather than becoming a rubber sword.
 const len=lerp(al,bl,u)*(Math.abs(turn)>1.65?1-.52*Math.sin(Math.PI*u):1),angle=aa+turn*u;
 const target=[hx+len*Math.cos(angle),hy+len*Math.sin(angle),hx,hy];
 return {key:src[1],frame:src[2],source:origin,target,x:lerp(p[3],q[3],u),y:lerp(p[4],q[4],u),lean:lerp(p[5],q[5],u),u};
}
function world(n,t){const m=motion(n,t),c=Math.cos(m.lean),s=Math.sin(m.lean);function xy(x,y){x=(x-192)*.3;y=(y-224)*.3;return [m.x+x*c-y*s,24+m.y+x*s+y*c];}return [...xy(m.target[0],m.target[1]),...xy(m.target[2],m.target[3])];}
function warpPoint(m,x,y){
 const [tx,ty,hx,hy]=m.source,[nx,ny,nhx,nhy]=m.target,dx=tx-hx,dy=ty-hy,ll=dx*dx+dy*dy;
 if(ll<1)return [x,y];const u=((x-hx)*dx+(y-hy)*dy)/ll,v=((y-hy)*dx-(x-hx)*dy)/ll;
 const px=hx+clamp(u,-.08,1.06)*dx,py=hy+clamp(u,-.08,1.06)*dy,dist=Math.hypot(x-px,y-py);
 const weight=1-ease((dist-9)/33),foot=1-ease((y-194)/30),w=weight*foot;
 const ox=nx-nhx,oy=ny-nhy,wx=nhx+u*ox-v*oy,wy=nhy+u*oy+v*ox;
 const torso=Math.exp(-((x-203)**2+(y-125)**2)/2400)*foot*(1-w);
 return [x+w*(wx-x)+torso*clamp((nhx-hx)*.13,-9,9),y+w*(wy-y)+torso*clamp((nhy-hy)*.10,-7,7)];
}
function times(n){const a=tracks[n-1],out=[a[0][0]];for(let i=1;i<a.length;i++){const p=a[i-1],q=a[i],same=p.slice(1).every((v,j)=>v===q[j+1]),steps=same?1:Math.max(1,Math.ceil((q[0]-p[0])*90));for(let j=1;j<=steps;j++)out.push(j===steps?q[0]:lerp(p[0],q[0],j/steps));}return out;}
const timelines=Object.freeze([1,2,3].map(n=>Object.freeze(times(n))));
function nearest(n,t){const a=timelines[n-1];let i=0;while(i+1<a.length&&Math.abs(a[i+1]-t)<=Math.abs(a[i]-t))i++;return i;}
const mesh=[];for(let y=0;y<H;y+=16)for(let x=0;x<W;x+=16){const a=[x,y],b=[Math.min(W,x+16),y],d=[x,Math.min(H,y+16)],e=[b[0],d[1]];mesh.push([a,b,e],[a,e,d]);}
function triangle(c,img,src,dst){
 const [a,b,d]=src,[p,q,v]=dst,ux=b[0]-a[0],uy=b[1]-a[1],vx=d[0]-a[0],vy=d[1]-a[1],det=ux*vy-uy*vx;if(!det)return;
 const jx=q[0]-p[0],jy=q[1]-p[1],kx=v[0]-p[0],ky=v[1]-p[1],A=(jx*vy-kx*uy)/det,B=(jy*vy-ky*uy)/det,D=(kx*ux-jx*vx)/det,E=(ky*ux-jy*vx)/det;
 // Avoid folded triangles at large pose changes. The nearest unwarped source is the fallback.
 if(A*E-B*D<.10)return false;
 c.save();try{const cx=(p[0]+q[0]+v[0])/3,cy=(p[1]+q[1]+v[1])/3;c.beginPath();for(let i=0;i<3;i++){const z=dst[i],x=z[0]+(z[0]-cx)*.035,y=z[1]+(z[1]-cy)*.035;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.clip();c.transform(A,B,D,E,p[0]-A*a[0]-D*a[1],p[1]-B*a[0]-E*a[1]);c.drawImage(img,0,0);}finally{c.restore();}return true;
}
function build(images,create,onProgress=()=>{},schedule=f=>setTimeout(f,0)){
 const atlases=timelines.map(a=>create(cols*CW,Math.ceil(a.length/cols)*CH)),sources=new Map(),counts=timelines.map(a=>a.length),total=counts.reduce((a,b)=>a+b,0);let done=0,n=1,i=0,failed=0,warpedCount=0,originalCount=0,largeJumpCount=0;
 function src(m){const key=m.key+':'+m.frame;if(!images[m.key])return null;if(!sources.has(key)){const c=create(W,H),x=c.getContext('2d');x.drawImage(images[m.key],m.frame%4*W,Math.floor(m.frame/4)*H,W,H,0,0,W,H);sources.set(key,c);}return sources.get(key);}
 return new Promise((resolve,reject)=>{
  function step(){try{let quota=2;while(quota--&&n<=3){const t=timelines[n-1][i],m=motion(n,t),im=src(m),c=atlases[n-1].getContext('2d'),x=i%cols*CW,y=Math.floor(i/cols)*CH;
   c.save();try{c.translate(x,y);c.beginPath();c.rect(0,0,CW,CH);c.clip();c.scale(.5,.5);c.imageSmoothingEnabled=true;
    if(im){const delta=m.source.reduce((a,v,j)=>a+Math.abs(v-m.target[j]),0);if(delta<.01){originalCount++;c.drawImage(im,0,0);}else if(Math.abs(m.target[0]-m.source[0])+Math.abs(m.target[1]-m.source[1])>115){largeJumpCount++;c.drawImage(im,0,0);}else{
     // Validate all triangle orientations before painting; no holes if a warp would fold.
     const warped=mesh.map(tr=>tr.map(([u,v])=>warpPoint(m,u,v)));
     const valid=warped.every(tr=>((tr[1][0]-tr[0][0])*(tr[2][1]-tr[0][1])-(tr[1][1]-tr[0][1])*(tr[2][0]-tr[0][0]))>14);
     if(valid){warpedCount++;for(let j=0;j<mesh.length;j++)triangle(c,im,mesh[j],warped[j]);}else{failed++;c.drawImage(im,0,0);}
    }}else{failed++;c.fillStyle='#53677c';c.fillRect(170,74,55,150);}
   }finally{c.restore();}
   done++;i++;if(i===counts[n-1]){n++;i=0;}}
   onProgress(done,total);if(n<=3)schedule(step);else resolve({atlases,counts,total,failed,warpedCount,originalCount,largeJumpCount});
  }catch(e){reject(e);}}schedule(step);
 });
}
function body(c,images,n,t,cache){const m=motion(n,t);c.save();try{c.translate(m.x,24+m.y);c.rotate(m.lean);c.translate(0,-24);c.imageSmoothingEnabled=true;
 const a=cache?.atlases?.[n-1],i=nearest(n,t);if(a)c.drawImage(a,i%cols*CW,Math.floor(i/cols)*CH,CW,CH,-57.6,-43.2,115.2,76.8);
 else if(images[m.key])c.drawImage(images[m.key],m.frame%4*W,Math.floor(m.frame/4)*H,W,H,-57.6,-43.2,115.2,76.8);
 else if(images.guard)c.drawImage(images.guard,0,0,W,H,-57.6,-43.2,115.2,76.8);else{c.fillStyle='#53677c';c.fillRect(-12,-30,24,50);}
 }finally{c.restore();}}
function curve(c,points){if(!points.length)return;c.moveTo(...points[0]);for(let i=1;i<points.length-1;i++){const a=points[i],b=points[i+1];c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}if(points.length>1)c.lineTo(...points[points.length-1]);}
function ribbon(c,n,t){
 const start=n===1?.037:n===2?.036:.076,end=n===1?.163:n===2?.175:.12,life=n===3?.12:.10,lo=Math.max(start,t-life),hi=Math.min(end,t);if(hi<=lo)return;
 const outer=[],inner=[];for(let i=0;i<=24;i++){const z=lerp(lo,hi,i/24),p=world(n,z),width=(.08+.32*Math.sin(Math.PI*i/24))*(n===3?1.25:1);outer.push(p.slice(0,2));inner.push([lerp(p[0],p[2],width),lerp(p[1],p[3],width)]);}
 const fade=1-ease((t-end)/life);c.save();try{const first=outer[0],last=outer[outer.length-1],g=c.createLinearGradient(first[0],first[1],last[0]+.01,last[1]+.01);g.addColorStop(0,'rgba(44,126,188,0)');g.addColorStop(.48,'rgba(69,164,225,.30)');g.addColorStop(1,'rgba(202,241,255,.82)');c.globalAlpha=fade;c.fillStyle=g;c.beginPath();curve(c,outer);c.lineTo(...inner[inner.length-1]);for(let i=inner.length-2;i>=0;i--)c.lineTo(...inner[i]);c.closePath();c.fill();
 c.lineCap='round';c.lineJoin='round';c.strokeStyle='rgba(62,151,222,.22)';c.lineWidth=n===3?9:6;c.beginPath();curve(c,outer);c.stroke();c.strokeStyle=g;c.lineWidth=n===3?3:2;c.stroke();c.strokeStyle='#edfaff';c.globalAlpha=fade*.85;c.lineWidth=.85;c.beginPath();curve(c,outer.slice(-10));c.stroke();
 }finally{c.restore();}
}
const impact=Object.freeze(world(3,.12).slice(0,2));
const shards=Object.freeze(Array.from({length:21},(_,i)=>{
 const theta=-Math.PI*.45+(i%7)*Math.PI*.15,band=Math.floor(i/7),d=8+band*10+(i%3)*4;
 return Object.freeze({x:clamp(impact[0]+Math.cos(theta)*d-7,8,60),y:Math.sin(theta)*d*.52+(band-1)*2,h:12+((i*17)%21)+(band===1?5:0),w:3.5+(i%4)*1.4,lean:Math.sin(theta)*.26+(i%3-1)*.13,delay:.012+d*.002,front:Math.sin(theta)*d*.52+(band-1)*2>=0});
}).sort((a,b)=>a.y-b.y));
function shape(c,pts,fill,stroke=null){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.55;c.stroke();}}
function oval(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);}
function spike(c,q,t,fade){const u=ease((t-q.delay)/.085);if(u<=0)return;const h=q.h*u,w=q.w,top=[q.lean*h,-h],ridge=[q.lean*h*.55,-h*.4],a=[-w*.7,0],b=[-w*.48,-h*.54],d=[w*.65,-h*.40],e=[w*.72,0];
 c.save();try{c.translate(q.x,24+q.y);c.globalAlpha=fade*.5;oval(c,0,0,w*1.5,w*.45);c.fillStyle='#142a3e';c.fill();c.globalAlpha=fade;
 const left=c.createLinearGradient(-w,0,w,-h);left.addColorStop(0,'#285779');left.addColorStop(.45,'#609fc7');left.addColorStop(1,'#e2faff');
 shape(c,[a,b,top,ridge],left,'#9fd8f4');shape(c,[top,d,e,ridge],'#3a79a7','#8ac7e8');shape(c,[a,ridge,e],'#254e72');shape(c,[b,top,ridge],'rgba(209,242,255,.62)');c.strokeStyle='#e9faff';c.lineWidth=.7;c.beginPath();c.moveTo(...top);c.lineTo(...ridge);c.stroke();
 }finally{c.restore();}}
function fxSample(t){const age=t-.12;if(age<0||age>=.57||!Number.isFinite(age))return null;return {age,fade:1-ease((age-.34)/.23),wave:ease(age/.23),flash:1-ease(age/.075)};}
function ground(c,images,q){
 const a=q.age,x=impact[0],y=24,w=8+45*q.wave;c.save();try{
 c.globalAlpha=q.fade*.48;c.save();try{c.translate(x+4*q.wave,y);c.scale(w,3+21*q.wave);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#d0f2ff');g.addColorStop(.42,'#69b6e6');g.addColorStop(1,'rgba(39,91,144,0)');c.fillStyle=g;oval(c,0,0,1,1);c.fill();}finally{c.restore();}
 // Cracked frost surface and two low shockwave fronts, projected on the ground.
 for(let j=0;j<2;j++){const z=clamp((a-j*.045)/.22);if(z<=0)continue;c.globalAlpha=(1-z)*.8*q.fade;c.strokeStyle=j?'#69b9e7':'#d0f2ff';c.lineWidth=j?1.4:2.2;c.beginPath();c.ellipse(x+5*z,y,5+43*ease(z),2+19*ease(z),0,-Math.PI*.56,Math.PI*.56);c.stroke();}
 for(let i=0;i<11;i++){const ang=-Math.PI*.48+i*Math.PI*.096,dx=Math.cos(ang),dy=Math.sin(ang),r=(22+i%4*9)*q.wave;c.globalAlpha=q.fade*.60;c.strokeStyle='#84c6e9';c.lineWidth=.8;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx*r*.36,y+dy*r*.17);c.lineTo(x+dx*r*.66,y+dy*r*.34+Math.sin(i*4)*2);c.lineTo(x+dx*r,y+dy*r*.42);c.stroke();}
 // Approved Descent ice atlas: use the broad burst/residue cells, not the vertical beam.
 if(images.ice&&a<.45){const frame=4+Math.min(7,Math.floor(a/.45*8));c.globalAlpha=q.fade*(.34+.27*q.flash);c.drawImage(images.ice,frame%4*256,Math.floor(frame/4)*256,256,256,x-58,y-49,116,68);}
 }finally{c.restore();}
}
function debris(c,q,front){for(let i=0;i<36;i++){const a=q.age-(i%7)*.009;if(a<=0||a>.40)continue;const theta=-Math.PI*.49+(i*2.399)% (Math.PI*.98),side=Math.sin(theta);if((side>=0)!==front)continue;const v=43+(i%9)*9,z=Math.max(0,(62+i%6*15)*a-230*a*a),x=impact[0]+Math.cos(theta)*v*a,y=24+side*v*a*.45;if(z===0&&a>.08)continue;
 const size=1.1+(i%5)*.55,alpha=q.fade*(1-ease((a-.21)/.19));c.save();try{c.translate(x,y-z);c.rotate(i*1.9+a*(i%2?-7:7));c.globalAlpha=alpha;shape(c,[[-size,-size*.35],[0,-size*1.6],[size*.8,-size*.3],[size*.5,size],[-size*.4,size*.6]],'#4385b2','#c4eaff');shape(c,[[0,-size*1.6],[size*.8,-size*.3],[0,size*.3],[-size,-size*.35]],'#c8efff');}finally{c.restore();}
 }}
function draw(c,images,n,t,effects=true,cache=null,style=null){const q=n===3&&effects?fxSample(t):null,crystal=style?.spike||spike,particles=style?.debris||debris;c.save();try{
 if(q){ground(c,images,q);for(const s of shards)if(!s.front)crystal(c,s,q.age,q.fade,images);particles(c,q,false,images);}
 if(effects)ribbon(c,n,t);body(c,images,n,t,cache);
 if(q){for(const s of shards)if(s.front)crystal(c,s,q.age,q.fade,images);particles(c,q,true,images);if(q.flash>0){c.globalAlpha=q.flash*.82*(style?.flashScale??1);c.fillStyle='#f1fbff';oval(c,impact[0],24,3+q.flash*7,2+q.flash*2);c.fill();}}
 }finally{c.restore();}}
function impactLayer(c,images,t,style,front){const q=fxSample(t);if(!q)return;const crystal=style?.spike||spike,particles=style?.debris||debris;c.save();try{if(!front)ground(c,images,q);for(const s of shards)if(s.front===front)crystal(c,s,q.age,q.fade,images);particles(c,q,front,images);if(front&&q.flash>0){c.globalAlpha=q.flash*.82*(style?.flashScale??1);c.fillStyle='#f1fbff';oval(c,impact[0],24,3+q.flash*7,2+q.flash*2);c.fill();}}finally{c.restore();}}
return Object.freeze({sheet,tracks,timelines,motion,world,warpPoint,nearest,build,draw,body,ribbon,impactLayer,fxSample,impact,shards,cols,CW,CH});
})();