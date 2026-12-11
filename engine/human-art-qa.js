/* B5.2b: audit-only; no gameplay dependency. Technical geometry does not approve art. */
(function(root){'use strict';
const required=['walk','idle','attack','hit','recovery','death'];
const roster=Object.freeze({
sol:['Soldier','Ancient Valley','Sword, red cape; anatomical damage and death pending'],
cab:['Knight','Ancient Valley','Lion shield, sword, fixed handedness'],
bal:['Crossbowman','Ancient Valley','Green hood, crossbow, independent aim/fire/reload'],
jin:['Rider','Ancient Valley','Blue plume, horse, four-leg gait and mounted weapon'],
cle:['Cleric','Ancient Valley','White/gold robe, ornate staff, casting'],
ant:['Arsonist','Ancient Valley','Red hood and torch, altar breach'],
pathfinder:['Pathfinder','Cursed Forest','Original scout gear and agile gait'],
ranger:['Forest Ranger','Cursed Forest','Original bow and cover posture'],
purifier:['Forest Purifier','Cursed Forest','Original incendiary equipment'],
frostSentinel:['Frost Sentinel','Frozen Wasteland','Original armor and heavy weapon'],
iceMarksman:['Ice Marksman','Frozen Wasteland','Original ranged weapon'],
frostHerald:['Frost Herald','Frozen Wasteland','Original staff and frost pulse'],
ashenVanguard:['Ashen Vanguard','Ashen Kingdom','Original heavy armor and weapon'],
emberMarksman:['Ember Marksman','Ashen Kingdom','Original ranged incendiary equipment'],
cinderPriest:['Cinder Priest','Ashen Kingdom','Original staff and blessing'],
sanctifiedTemplar:['Sanctified Templar','Fallen Cathedral','Original armor and shield'],
holyInquisitor:['Holy Inquisitor','Fallen Cathedral','Original ranged weapon'],
divineHierophant:['Divine Hierophant','Fallen Cathedral','Original staff and revival']
});
function bounds(pixels,w,h){let l=w,r=-1,t=h,b=-1,n=0,sx=0,sy=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(pixels[(y*w+x)*4+3]>100){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);n++;sx+=x;sy+=y;}}return n?{l,r,t,b,width:r-l+1,height:b-t+1,n,cx:sx/n,cy:sy/n}:null;}
function delta(a,b){if(!a||!b)return null;return {center:Math.hypot(a.cx-b.cx,a.cy-b.cy),feet:Math.abs(a.b-b.b),height:Math.abs(a.height-b.height),area:Math.abs(a.n-b.n)/Math.max(a.n,b.n)};}
function inspectAtlas(im,spec){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const rows=[];for(let r=0;r<spec.rows;r++){let frames=[];for(let i=0;i<spec.count;i++)frames.push(bounds(g.getImageData(i*spec.cell,r*spec.cell,spec.cell,spec.cell).data,spec.cell,spec.cell));const links=frames.map((a,i)=>delta(a,frames[(i+1)%frames.length]));rows.push({frames,links,seam:links.at(-1),maxCenter:Math.max(0,...links.filter(Boolean).map(x=>x.center)),maxFeet:Math.max(0,...links.filter(Boolean).map(x=>x.feet))});}return rows;}
function releaseGate({clips={},review={}}={}){const missing=required.filter(k=>!clips[k]?.valid);const pending=['identity','anatomy','equipment','handedness','continuity'].filter(k=>review[k]!==true);return {ready:!missing.length&&!pending.length,missing,pending};}
function auditRoster(candidateStatus=[]){return Object.entries(roster).map(([kind,[name,region,equipment]])=>{const c=candidateStatus.find(x=>x.kind===kind);const clips=c?.clips||{};return {kind,name,region,equipment,technicalClips:Object.keys(clips).filter(k=>clips[k]?.valid),gate:releaseGate({clips}),status:kind==='sol'?'approved walk / idle / attack; procedural hit & death':c?'candidate, not cleared':'original B5.1; authored clips missing'};});}
const api={required,roster,bounds,delta,inspectAtlas,releaseGate,auditRoster};if(typeof module!=='undefined')module.exports=api;else root.HumanArtQA=api;
})(typeof globalThis!=='undefined'?globalThis:this);
