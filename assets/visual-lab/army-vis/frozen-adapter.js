/* VIS.3A: laboratory-only static candidates. No gameplay registration. */
(function(root){
'use strict';
const profiles=Object.freeze({frost:78,revenant:82,siege:84,icearcher:76,banner:86,conduit:80,binder:80});
function isolate(data,w,h,tolerance){
 const d=data.data, total=w*h, seen=new Uint8Array(total), q=new Int32Array(total), samples=[];
 let transparent=0, border=0, head=0,tail=0;
 function edge(i){border++;if(d[i*4+3]<32)transparent++;else if(samples.length<128 && border%Math.max(1,Math.floor((2*w+2*h)/100))===0)samples.push([d[i*4],d[i*4+1],d[i*4+2]]);}
 for(let x=0;x<w;x++){edge(x);edge((h-1)*w+x);}
 for(let y=1;y<h-1;y++){edge(y*w);edge(y*w+w-1);}
 const existing=transparent>border*.5;
 function matches(i){const k=i*4;if(d[k+3]<32)return true;if(existing)return false;return samples.some(s=>(d[k]-s[0])**2+(d[k+1]-s[1])**2+(d[k+2]-s[2])**2<=tolerance*tolerance);}
 function visit(i){if(seen[i])return;seen[i]=1;if(matches(i))q[tail++]=i;}
 for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x);}
 for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1);}
 while(head<tail){let i=q[head++],x=i%w,y=Math.floor(i/w);d[i*4+3]=0;if(x)visit(i-1);if(x<w-1)visit(i+1);if(y)visit(i-w);if(y<h-1)visit(i+w);}
 let minX=w,minY=h,maxX=-1,maxY=-1,opaque=0;
 for(let i=0;i<total;i++)if(d[i*4+3]>32){let x=i%w,y=Math.floor(i/w);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);opaque++;}
 return {minX,minY,maxX,maxY,opaque,existing,removed:tail};
}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function build(im,crop,id,tolerance=38,height=profiles[id]){
 const [x,y,w,h]=crop;
 // Limit working resolution for interactive mask recalculation.
 const factor=Math.min(1,480/Math.max(w,h)),sw=Math.max(1,Math.round(w*factor)),sh=Math.max(1,Math.round(h*factor));
 const src=canvas(sw,sh),g=src.getContext('2d',{willReadFrequently:true});g.drawImage(im,x,y,w,h,0,0,sw,sh);
 const data=g.getImageData(0,0,sw,sh),b=isolate(data,sw,sh,tolerance);g.putImageData(data,0,0);
 const out=canvas(96,96),o=out.getContext('2d');
 if(b.opaque<10)return {canvas:out,valid:false,reason:'Máscara vacía; ajustar tolerancia.'};
 const bw=b.maxX-b.minX+1,bh=b.maxY-b.minY+1,scale=Math.min(86/bw,height/bh),dw=Math.max(1,Math.round(bw*scale)),dh=Math.max(1,Math.round(bh*scale));
 o.imageSmoothingEnabled=true;o.imageSmoothingQuality='high';o.drawImage(src,b.minX,b.minY,bw,bh,Math.round((96-dw)/2),90-dh,dw,dh);
 return {canvas:out,valid:true,reason:b.existing?'Alfa original conservado':'Máscara automática de borde; revisar residuos y detalles',bounds:b};
}
root.FrozenAdapter={profiles,isolate,build};
})(typeof window==='undefined'?globalThis:window);
