/* B5.2h — experimental layered cutout rig, source-derived, no gameplay changes. */
(function(root){'use strict';
const D=typeof module!=='undefined'?require('./human-pathfinder-rig-data.js'):root.PathfinderRigData;
const tau=Math.PI*2,byId=Object.fromEntries(D.parts.map(p=>[p.id,p]));
const specs={walk:{cell:192,count:12},idle:{cell:192,count:6},attack:{cell:192,count:12}};
function inside(x,y,poly){let v=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])v=!v;}return v;}
function owner(x,y){return D.parts.find(p=>!p.poly||inside(x+.5,y+.5,p.poly)).id;}
function pose(clip,f){const count=specs[clip].count,t=tau*f/count,w=Math.sin(t),v=Math.cos(t),a=D.attack[f]||0;const angles={};let dy=0,dx=0;
 if(clip==='walk'){angles.thighL=.23*w;angles.thighR=-.23*w;angles.shinL=-.21*Math.max(0,v);angles.shinR=-.21*Math.max(0,-v);angles.armL=-.10*w;angles.forearmL=.08*w;angles.armR=.15*w;angles.handR=.06*w;angles.cape=.07*Math.sin(t-.65);angles.torso=.025*w;angles.head=-.015*w;dy=-1.2*Math.abs(w);}
 else if(clip==='idle'){angles.torso=.022*w;angles.head=-.012*w;angles.cape=.045*Math.sin(t-.6);angles.armR=.035*w;angles.armL=-.025*w;}
 else if(clip==='attack'){angles.torso=.12*a;angles.armL=.70*a;angles.forearmL=.32*a;angles.dagger=.12*a;angles.armR=-.20*a;angles.cape=-.12*(D.attack[Math.max(0,f-1)]||0);angles.head=-.05*a;dx=2*a;}
 return {angles,dx,dy};}
function matrix(id,q,memo={}){if(id==='root')return [1,0,0,1,q.dx,q.dy];if(memo[id])return memo[id];const p=byId[id],m=matrix(p.parent,q,memo),[x,y]=p.pivot,a=q.angles[id]||0,c=Math.cos(a),s=Math.sin(a);const r=[c,s,-s,c,x-c*x+s*y,y-s*x-c*y];return memo[id]=[m[0]*r[0]+m[2]*r[1],m[1]*r[0]+m[3]*r[1],m[0]*r[2]+m[2]*r[3],m[1]*r[2]+m[3]*r[3],m[0]*r[4]+m[2]*r[5]+m[4],m[1]*r[4]+m[3]*r[5]+m[5]];}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function split(src){const g=src.getContext('2d',{willReadFrequently:true}),s=g.getImageData(0,0,96,96),layers={},counts={};for(const p of D.parts){const c=canvas(96,96),g=c.getContext('2d'),d=g.createImageData(96,96);layers[p.id]={c,g,d};counts[p.id]=0;}let total=0;
 for(let y=0;y<96;y++)for(let x=0;x<96;x++){const i=(y*96+x)*4;if(!s.data[i+3])continue;const k=owner(x,y);layers[k].d.data.set(s.data.subarray(i,i+4),i);counts[k]++;total++;}
 const neutral=canvas(96,96),ng=neutral.getContext('2d'),n=ng.createImageData(96,96);
 for(const p of D.parts){const l=layers[p.id];l.g.putImageData(l.d,0,0);for(let i=0;i<l.d.data.length;i+=4)if(l.d.data[i+3])n.data.set(l.d.data.subarray(i,i+4),i);}
 ng.putImageData(n,0,0);
 const actual=ng.getImageData(0,0,96,96).data;let exact=true;for(let i=0;i<s.data.length;i+=4)if(s.data[i+3]||actual[i+3])for(let j=0;j<4;j++)if(s.data[i+j]!==actual[i+j])exact=false;
 // One-pixel overlap at cut boundaries reduces seams. Never invent hidden artwork.
 for(const p of D.parts){const l=layers[p.id],out=l.g.createImageData(96,96);out.data.set(l.d.data);for(let y=1;y<95;y++)for(let x=1;x<95;x++){const i=(y*96+x)*4;if(!s.data[i+3]||l.d.data[i+3])continue;if([i-4,i+4,i-384,i+384].some(j=>l.d.data[j+3]))out.data.set(s.data.subarray(i,i+4),i);}l.g.putImageData(out,0,0);}
 return {layers,counts,total,exact};}
function bake(src,splitResult,clip){const spec=specs[clip],c=canvas(spec.cell*spec.count,spec.cell),g=c.getContext('2d');g.imageSmoothingEnabled=false;for(let f=0;f<spec.count;f++){const q=pose(clip,f),m={};g.save();g.translate(f*192+48,48);if((clip==='idle'||clip==='attack')&&(f===0||clip==='attack'&&f===11)){g.drawImage(src,0,0);}else for(const k of D.order){g.save();g.transform(...matrix(k,q,m));g.drawImage(splitResult.layers[k].c,0,0);g.restore();}g.restore();}return c;}
let pending=null,result=null;
function prepare(){if(pending)return pending;pending=(async()=>{const im=new Image();im.src=D.source;await im.decode();if(im.width!==288||im.height!==96)throw Error('Unexpected regional atlas size');const src=canvas(96,96);src.getContext('2d').drawImage(im,0,0,96,96,0,0,96,96);const t=performance.now(),parts=split(src);if(!parts.exact||Object.values(parts.counts).some(n=>n===0))throw Error('Incomplete rig mask');const clips={};for(const clip of Object.keys(specs))clips[clip]={im:bake(src,parts,clip),spec:specs[clip]};result={clips,counts:parts.counts,total:parts.total,exact:parts.exact,bakeMs:performance.now()-t};return result;})().catch(e=>{console.warn('Pathfinder rig fallback',String(e));return null;});return pending;}
function get(clip){return result?.clips[clip]||null;}
const api={inside,owner,pose,matrix,specs,prepare,get,status:()=>result};if(typeof module!=='undefined')module.exports=api;else root.PathfinderRig=api;
})(globalThis);
