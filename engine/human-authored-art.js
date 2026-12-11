/* B5.2: explicitly experimental, separately validated authored art. */
(function(root){'use strict';
const entries=Object.freeze({cab:Object.freeze({identity:'caballero',status:'candidate-walk-only',clips:Object.freeze({walk:Object.freeze({file:'assets/visual-lab/knight-b52-walk.png',cell:96,count:12,rows:5})})})});
const loaded=new Map();let pending=null;
const clips=['walk','idle','attack','hit','recovery','death'];
function validate(im,spec){if(im.width!==spec.cell*spec.count||im.height!==spec.cell*spec.rows)return null;const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);let edge=0,empty=0;const unique=new Set(),perRow=[];for(let r=0;r<spec.rows;r++){const row=new Set();for(let f=0;f<spec.count;f++){const d=g.getImageData(f*spec.cell,r*spec.cell,spec.cell,spec.cell).data;let alpha=0,border=false,h=2166136261;for(let i=0;i<d.length;i+=4){if(d[i+3]){alpha++;const x=i/4%spec.cell,y=Math.floor(i/4/spec.cell);if(x===0||y===0||x===spec.cell-1||y===spec.cell-1)border=true;}for(let j=0;j<4;j++)h=Math.imul(h^d[i+j],16777619);}if(!alpha)empty++;if(border)edge++;row.add(h>>>0);unique.add(h>>>0);}perRow.push(row.size);}return {empty,edge,unique:unique.size,perRow,valid:!empty&&!edge&&perRow.every(n=>n===spec.count)};}
function prepare(){if(pending)return pending;pending=Promise.all(Object.entries(entries).map(async([kind,entry])=>{const out={};await Promise.all(Object.entries(entry.clips).map(async([clip,spec])=>{try{const im=new Image();im.src=spec.file+'?human=B52';await im.decode();const audit=validate(im,spec);if(audit?.valid)out[clip]={im,audit,spec};}catch(err){console.warn('Authored candidate fallback',kind,clip,String(err));}}));loaded.set(kind,out);})).then(()=>status());return pending;}
function get(kind,clip){return loaded.get(kind)?.[clip]||null;}
function status(){return Object.entries(entries).map(([kind,e])=>({kind,status:e.status,complete:clips.every(k=>!!get(kind,k)),clips:Object.fromEntries(Object.keys(e.clips).map(k=>[k,get(kind,k)?.audit||null]))}));}
const api={entries,prepare,get,status,validate};root.HumanAuthoredArt=api;
})(globalThis);
