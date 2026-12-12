/* B5: localized stride deformation and precalculated animation clips from the shipped original pixel art.
   Side-view only: vertical headings retain last lateral facing. */
(function(root){'use strict';
const tau=Math.PI*2,cache=new Map();
function sheet(path){if(!cache.has(path))cache.set(path,new Promise(resolve=>{const im=new Image();let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);resolve(ok?im:null);};const timer=setTimeout(()=>finish(false),12000);im.onload=()=>finish(true);im.onerror=()=>finish(false);im.src=path;}));return cache.get(path);}
function crop(im,index){const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const n=index%64;g.drawImage(im,n%8*96,Math.floor(n/8)*96,96,96,0,0,96,96);return c;}
// Small alternating lower-limb displacement on the actual source pixels.
 // This is not a rig or a newly drawn perspective. Keep upper body and gear intact.
function stridePose(source,phase,style){const g=source.getContext('2d',{willReadFrequently:true}),src=g.getImageData(0,0,96,96),a=src.data;let l=96,r=0,t=96,b=0;for(let y=0;y<96;y++)for(let x=0;x<96;x++)if(a[(y*96+x)*4+3]>100){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}if(b<=t||r<=l)return source;
const c=document.createElement('canvas');c.width=c.height=96;const out=c.getContext('2d'),dst=out.createImageData(96,96),d=dst.data;const start=t+(b-t)*(style==='mounted'?.65:.60),center=(l+r)/2,half=Math.max(5,(r-l)*.22),amp=style==='heavy'?2.2:style==='healer'?2:style==='mounted'?3.1:3.0;
for(let y=0;y<96;y++)for(let x=0;x<96;x++){const w=Math.max(0,Math.min(1,(y-start)/Math.max(1,b-start))),side=Math.max(-1,Math.min(1,(x-center)/half)),s=Math.sin(phase)*side;const xx=Math.round(x-w*amp*s),yy=Math.round(y+w*1.8*Math.max(0,s));if(xx<0||xx>=96||yy<0||yy>=96)continue;const from=(yy*96+xx)*4,to=(y*96+x)*4;d[to]=a[from];d[to+1]=a[from+1];d[to+2]=a[from+2];d[to+3]=a[from+3];}out.putImageData(dst,0,0);return c;}
function build(p,frames,clip){const spec=p[clip],n=spec.cell,c=document.createElement('canvas');c.width=n*spec.count;c.height=n;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const style=p.style;
 for(let f=0;f<spec.count;f++){const q=f/Math.max(1,spec.count-1),phase=f/spec.count*tau,w=Math.sin(phase),lift=Math.abs(w),mid=n/2;let frame=0,ox=0,oy=0,rot=0,sx=1,sy=1;
 if(clip==='idle'){frame=0;sy=1+.010*Math.sin(phase);sx=1;}
 else if(clip==='walk'){frame=f<6?4:5;const m=style==='mounted';oy=-lift*(m?1.8:style==='heavy'||style==='healer'?.55:1);rot=w*(m?.025:.012);sx=1;sy=1;}
 else if(clip==='attack'){const k=f<4?f/3:f<7?(6-f)/3:Math.max(0,(11-f)/4);if(style==='healer'){frame=f===0||f===11?0:f<5?8:f<9?10:9;const pulse=Math.sin(q*Math.PI);oy=-2*pulse;rot=-.035*pulse;sy=1+.035*pulse;}else if(style==='arson'){frame=f===0||f===11?0:f<5?8:f<8?10:9;ox=-5*Math.sin(q*Math.PI);rot=-.12*Math.sin(q*Math.PI);oy=-2*Math.sin(q*Math.PI);}else if(style==='ranged'||style==='fireRanged'){frame=f===0||f===11?0:f<6?8:f===6?10:9;ox=f===6?(style==='fireRanged'?4:3):f>=7&&f<11?1.2*k:0;rot=f>=7&&f<11?.045*k:0;}else{frame=f===0||f===11?0:f<5?8:f<8?9:10;ox=f<4?2*k:f<8?-5*Math.sin((f-3)/5*Math.PI):0;rot=f<4?.10*k:f<8?-.13*Math.sin((f-3)/5*Math.PI):-.035*k;oy=style==='mounted'?-Math.abs(ox)*.35:0;}}
 else if(clip==='hit'||clip==='recovery'){const k=clip==='hit'?Math.sin(q*Math.PI/2):Math.cos(q*Math.PI/2);ox=4*k;rot=.11*k;sx=1+.025*k;sy=1-.045*k;}
 else if(clip==='death'){const k=q*q*(3-2*q);ox=8*k;oy=4*k;rot=.47*Math.PI*k;sy=1-.07*k;}
 g.save();g.beginPath();g.rect(f*n,0,n,n);g.clip();g.translate(f*n+mid+ox,mid+oy);g.rotate(rot);g.scale(sx,sy);
 // Idle anchors the bottom edge: no horizontal feet drift.
 if(clip==='idle')g.translate(0,48/sy-48);
 const source=frames[frame]||frames[0];g.drawImage(clip==='walk'?stridePose(source,phase,style):source,-48,-48);g.restore();}
 return c;
}
async function prepare(p){if(p.regional){const r=p.regional,im=await sheet(r.atlas);if(!im||im.width!==96*r.cells||im.height!==96)return null;const offsets=[[0,0],[0,-1],[0,-2],[-2,0],[-4,0]],order=[0,0,1,0,0,2,0,2,0,3,4,3];const poses=offsets.map(([dx,dy])=>{const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,r.index*96,0,96,96,dx,dy,96,96);return c;});if(!poses[0].getContext('2d').getImageData(0,0,96,96).data.some((v,i)=>i%4===3&&v>100))return null;const out={};for(const clip of ['walk','idle','attack','hit','recovery','death'])out[clip]=build(p,order.map(i=>poses[i]),clip);return out;}if(typeof BAKED_ART==='undefined')return null;const ids=BAKED_ART.frames[p.id]?.base;if(!ids)return null;const images=await Promise.all(BAKED_ART.sheets.map((path,i)=>ids.some(id=>Math.floor(id/64)===i)?sheet(path):null));if(ids.some(id=>!images[Math.floor(id/64)]))return null;const frames=ids.map(id=>crop(images[Math.floor(id/64)],id));const out={};for(const clip of ['walk','idle','attack','hit','recovery','death'])out[clip]=build(p,frames,clip);return out;}
root.ForestSpecialistArt={prepare};
})(typeof globalThis!=='undefined'?globalThis:this);
