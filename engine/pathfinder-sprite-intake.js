/* Independent sprite intake. Pure pixel validation; no procedural art generation. */
(function(root){'use strict';
const cell=128, sourceOffset=16, specs=Object.freeze({
 walk:{count:12,timing:Array(12).fill(85),maxDetached:.000597372,minUnique:6,anchors:[]},
 idle:{count:6,timing:Array(6).fill(1000/3),maxDetached:0,minUnique:2,anchors:[0]},
 attack:{count:12,timing:[65,70,85,95,65,45,40,60,80,95,110,115],contact:6,maxDetached:.000826902,minUnique:6,anchors:[0,11]},
 hit:{count:6,timing:Array(6).fill(25),maxDetached:.000833102,minUnique:2,anchors:[0]},
 recovery:{count:6,timing:Array(6).fill(200/6),maxDetached:.000833102,minUnique:2,anchors:[5]},
 death:{count:10,timing:Array(10).fill(65),maxDetached:.000278397,minUnique:5,anchors:[0]}
});
function frameData(a,w,f){const out=new Uint8ClampedArray(cell*cell*4);for(let y=0;y<cell;y++)out.set(a.subarray((y*w+f*cell)*4,(y*w+(f+1)*cell)*4),y*cell*4);return out;}
function equal(a,b){if(a.length!==b.length)return false;for(let i=0;i<a.length;i+=4){if(!a[i+3]&&!b[i+3])continue;for(let j=0;j<4;j++)if(a[i+j]!==b[i+j])return false;}return true;}
function neutral(src){if(src.length!==96*96*4)throw Error('Expected official 96px source');const out=new Uint8ClampedArray(cell*cell*4);for(let y=0;y<96;y++)out.set(src.subarray(y*96*4,(y+1)*96*4),((y+sourceOffset)*cell+sourceOffset)*4);return out;}
function metrics(a){const n=cell,mask=new Uint8Array(n*n),queue=new Int32Array(n*n);let area=0,edge=0,bottom=-1,largest=0;
 for(let i=0;i<mask.length;i++){const x=i%n,y=Math.floor(i/n),alpha=a[4*i+3];if(alpha&&(!x||!y||x===n-1||y===n-1))edge++;if(alpha>100){mask[i]=1;area++;bottom=Math.max(bottom,y);}}
 for(let i=0;i<mask.length;i++){if(!mask[i])continue;let h=0,t=1;queue[0]=i;mask[i]=0;while(h<t){const q=queue[h++],x=q%n,y=Math.floor(q/n);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X<0||X>=n||Y<0||Y>=n)continue;const j=Y*n+X;if(mask[j]){mask[j]=0;queue[t++]=j;}}}largest=Math.max(largest,t);}
 return {area,edge,bottom,detached:area?(area-largest)/area:1};
}
function validate(clip,width,height,rgba,source){const s=specs[clip];if(!s)throw Error('Unknown clip');const errors=[],frames=[],unique=[];if(width!==s.count*cell||height!==cell||rgba.length!==width*height*4)return {clip,ok:false,errors:['Expected '+s.count*cell+' × '+cell+' RGBA PNG'],frames,unique:0};const ref=neutral(source);
 for(let i=0;i<s.count;i++){const f=frameData(rgba,width,i),m=metrics(f);frames.push(m);if(!m.area)errors.push('Frame '+(i+1)+' empty');if(m.edge)errors.push('Frame '+(i+1)+' alpha at cell boundary');if(m.detached>s.maxDetached+1e-10)errors.push('Frame '+(i+1)+' disconnected silhouette');if(s.anchors.includes(i)&&!equal(f,ref))errors.push('Frame '+(i+1)+' neutral differs from official source');if(!unique.some(u=>equal(f,u)))unique.push(f);}
 if(unique.length<s.minUnique)errors.push('Insufficient unique poses: '+unique.length+'/'+s.minUnique);
 return {clip,ok:errors.length===0,errors,frames,unique:unique.length,visualAcceptance:'UNREVIEWED'};
}
const api={cell,sourceOffset,specs,neutral,metrics,validate};if(typeof module!=='undefined')module.exports=api;else root.PathfinderSpriteIntake=api;
})(globalThis);
