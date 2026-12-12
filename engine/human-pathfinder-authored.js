/* B5.2O: source upper body + newly authored raster limbs.
   Original pixels are never stretched. New contours use palette sampled from source material.
   This is an experimental artist-programmer draft, not certified hand-painted production art. */
(function(root){'use strict';
const D=typeof module!=='undefined'?require('../assets/visual-lab/pathfinder-b52o-poses.js'):root.PathfinderAuthoredPoses;
const R=root.PathfinderRig, M=root.PathfinderFidelity;
const counts={walk:12,attack:12,death:10};
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function poly(g,points,color){g.fillStyle=color;const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);for(let y=Math.floor(Math.min(...ys));y<=Math.ceil(Math.max(...ys));y++)for(let x=Math.floor(Math.min(...xs));x<=Math.ceil(Math.max(...xs));x++)if(R.inside(x+.5,y+.5,points))g.fillRect(x,y,1,1);}
function segment(a,b,w1,w2){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;return [[a[0]+nx*w1,a[1]+ny*w1],[b[0]+nx*w2,b[1]+ny*w2],[b[0]-nx*w2,b[1]-ny*w2],[a[0]-nx*w1,a[1]-ny*w1]];}
function palette(src,ids){const a=src.getContext('2d').getImageData(0,0,96,96).data,colors=[];for(let y=0;y<96;y++)for(let x=0;x<96;x++){const i=(y*96+x)*4;if(a[i+3]<220||!ids.includes(R.owner(x,y)))continue;const c=[a[i],a[i+1],a[i+2]];colors.push({c,l:c[0]*.2126+c[1]*.7152+c[2]*.0722});}colors.sort((a,b)=>a.l-b.l);return [.08,.36,.58,.81,.94].map(q=>{const v=colors[Math.floor((colors.length-1)*q)]?.c||[72,49,35];return 'rgb('+v.join(',')+')';});}
function band(g,a,b,w,p,far){poly(g,segment(a,b,w,w-.6),p[0]);poly(g,segment(a,b,w-1,w-1.7),p[far?1:2]);const m=[(a[0]+b[0])*.5,(a[1]+b[1])*.5];poly(g,segment(a,m,Math.max(1,w-2),Math.max(1,w-2.5)),p[far?2:3]);}
function pelvis(g,l,r,p){const [lx,ly]=l,[rx,ry]=r;const cx=(lx+rx)/2,top=Math.min(ly,ry)-11;poly(g,[[cx-10,top],[cx+10,top],[rx+6,ry+3],[rx-5,ry+5],[lx+4,ly+5],[lx-6,ly+3]],p[0]);poly(g,[[cx-8,top+1],[cx+8,top+1],[rx+4,ry+2],[rx-4,ry+3],[lx+3,ly+3],[lx-4,ly+1]],p[2]);poly(g,[[cx-7,top+2],[cx+3,top+2],[cx+2,top+6],[cx-7,top+7]],p[3]);}
function leg(g,arr,p,far=false){const h=arr.slice(0,2),k=arr.slice(2,4),a=arr.slice(4,6);const w=far?5:6;
 // Continuous newly authored contour, layered shin and boot, no transformed source limb.
 poly(g,segment(h,k,w,w-1),p[0]);poly(g,segment(k,a,w-1,4),p[0]);poly(g,[[k[0]-w+1,k[1]-3],[k[0]+w-1,k[1]-3],[k[0]+w-1,k[1]+3],[k[0]-w+1,k[1]+3]],p[0]);
 band(g,h,k,w,p,far);band(g,k,a,w-1,p,far);
 poly(g,[[k[0]-4,k[1]-3],[k[0]+3,k[1]-3],[k[0]+4,k[1]+1],[k[0],k[1]+4],[k[0]-4,k[1]+1]],p[0]);
 poly(g,[[k[0]-3,k[1]-2],[k[0]+2,k[1]-2],[k[0]+2,k[1]+1],[k[0],k[1]+2],[k[0]-3,k[1]]],p[far?2:4]);
 const [x,y]=a;poly(g,[[x-4,y-4],[x+4,y-4],[x+5,y+5],[x-9,y+5],[x-10,y+2],[x-7,y-1]],p[0]);poly(g,[[x-3,y-3],[x+2,y-3],[x+3,y+3],[x-8,y+3],[x-8,y+1],[x-4,y-1]],p[far?1:2]);poly(g,[[x-7,y+1],[x+1,y+1],[x+1,y+2],[x-7,y+2]],p[far?2:3]);}
function arm(g,h,k,a,p){band(g,h,k,5,p,false);band(g,k,a,4.5,p,false);poly(g,[[a[0]-3,a[1]-3],[a[0]+3,a[1]-3],[a[0]+4,a[1]+2],[a[0],a[1]+5],[a[0]-4,a[1]+2]],p[0]);poly(g,[[a[0]-2,a[1]-2],[a[0]+2,a[1]-2],[a[0]+2,a[1]+2],[a[0]-2,a[1]+3]],p[3]);}
function filter(src,fn){const c=canvas(96,96),g=c.getContext('2d'),a=src.getContext('2d').getImageData(0,0,96,96);for(let y=0;y<96;y++)for(let x=0;x<96;x++)if(!fn(R.owner(x,y),x,y))a.data[(y*96+x)*4+3]=0;g.putImageData(a,0,0);return c;}
function bounds(g,offset,n){const a=g.getImageData(offset,0,n,n).data;let l=n,r=-1,t=n,b=-1;for(let i=0;i<n*n;i++)if(a[i*4+3]){const x=i%n,y=Math.floor(i/n);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}return {l,r,t,b};}
function build(src,clip,upper,armed,blade,p,ap){const n=128,count=counts[clip],im=canvas(n*count,n),g=im.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;const rects=[],groundShifts=[];
for(let f=0;f<count;f++){const frame=canvas(n,n),fg=frame.getContext('2d',{willReadFrequently:true});fg.imageSmoothingEnabled=false;fg.translate(16,16);
if((clip==='attack'&&(f===0||f===11))||(clip==='death'&&f===0)){fg.drawImage(src,0,0);}
else if(clip==='walk'){const [l,r,dx,dy]=D.walk[f];leg(fg,r,p,true);leg(fg,l,p);pelvis(fg,l,r,p);fg.drawImage(upper,dx,dy);}
else if(clip==='attack'){const [sx,sy,ex,ey,gx,gy,dx,dy,angle]=D.attack[f];const l=[45+dx,59+dy,39,72,31,86],r=[58+dx,59+dy,65,72,76,86];leg(fg,r,p,true);leg(fg,l,p);pelvis(fg,l,r,p);fg.drawImage(armed,dx,dy);arm(fg,[sx,sy],[ex,ey],[gx,gy],ap);fg.save();fg.translate(gx,gy);fg.rotate(angle);fg.drawImage(blade,-25,-50);fg.restore();}
else{const [a,dx,dy,...legs]=D.death[f];fg.translate(49+dx,58+dy);fg.rotate(a);fg.translate(-49,-58);const l=legs.slice(0,6),r=legs.slice(6);leg(fg,r,p,true);leg(fg,l,p);pelvis(fg,l,r,p);fg.drawImage(upper,0,0);}
fg.setTransform(1,0,0,1,0,0);const b=bounds(fg,0,n);const shift=clip==='death'&&f>0?Math.max(-b.t+2,Math.min(n-3-b.b,107-b.b)):0;g.drawImage(frame,f*n,shift);groundShifts.push(shift);const z=bounds(g,f*n,n);if(z.r<0)throw Error('empty authored frame');rects.push(Object.freeze({sx:f*n+z.l,sy:z.t,w:z.r-z.l+1,h:z.b-z.t+1,dx:z.l-n/2,dy:z.t-n/2}));}
return {im,spec:{cell:n,count},rects,groundShifts};}
let result=null,pending=null;
function prepare(){if(pending)return pending;pending=(async()=>{const im=new Image();im.src=D.source;await im.decode();if(im.width!==288||im.height!==96)throw Error('Unexpected atlas');const src=canvas(96,96);src.getContext('2d').drawImage(im,0,0,96,96,0,0,96,96);const t=performance.now();const base=await M.prepare();if(!base?.exact)throw Error('original fallback missing');
const legs=new Set(['thighL','thighR','shinL','shinR','footL','footR']);
const upper=filter(src,(id,x,y)=>!legs.has(id)&&y<76);
const armed=filter(src,(id,x,y)=>!legs.has(id)&&y<76&&id!=='dagger'&&id!=='forearmL'&&(id!=='armL'||y<37));
const blade=filter(src,id=>id==='dagger');
const p=palette(src,[...legs]),ap=palette(src,['armL','forearmL','handR']);
const clips={...base.clips};for(const k of Object.keys(counts))clips[k]=build(src,k,upper,armed,blade,p,ap);
result={clips,exact:true,authoredFrames:34,sourceFrames:18,atlasBytes:Object.values(clips).reduce((n,v)=>n+v.im.width*v.im.height*4,0),bakeMs:performance.now()-t,sourcePalette:{legs:p,arms:ap}};return result;
})().catch(e=>{console.warn('Authored Pathfinder fallback',e);return null;});return pending;}
root.PathfinderAuthored={prepare,get:k=>result?.clips[k]||null,status:()=>result,cycle:D.cycle};
})(globalThis);
