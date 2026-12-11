'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=process.cwd(),out=path.join(root,'menu-lab-dist'),seen=new Set();
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
function add(file){
 const rel=path.normalize(file).replace(/\\/g,'/');if(seen.has(rel)||rel.startsWith('../')||path.isAbsolute(rel))return;
 const full=path.resolve(root,rel);if(!full.startsWith(root+path.sep)||!fs.existsSync(full)||!fs.statSync(full).isFile())return;
 seen.add(rel);const dest=path.join(out,rel);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(full,dest);
 if(/\.(html|css|js)$/i.test(rel)){
  const s=fs.readFileSync(full,'utf8'),base=path.dirname(rel);
  const refs=[...s.matchAll(/url\(\s*["']?([^"'\s)]+)|(?:src|href)=["']([^"']+)["']/gi)].map(m=>m[1]||m[2]);
  for(let target of refs){target=target.split(/[?#]/)[0];if(!target||/^(https?:|data:|blob:|mailto:|\/\/)/i.test(target))continue;add(path.join(base,target.replace(/^\//,'')));}
 }
}
add('menu-lab.html');
add('summoner-reference.html');
for(let i=0;i<13;i++)add('assets/ui/summoner-reference/r3-'+String(i).padStart(2,'0')+'.b64');
for(const asset of ['assets/ui/world-approved-menu.png','assets/ui/world2a-frost-chamber.svg','assets/ui/world2a-arcane-chamber.svg','assets/ui/gothic-controls-v61.webp','assets/ui/gothic-controls-wide-v63.webp','assets/ui/home-primary-v66.webp','assets/ui/home-secondary-v66.webp','assets/ui/campaign-nav-v65.webp','assets/ui/campaign-nav-v66.webp','assets/ui/campaign-cards-v67.webp','assets/ui/region-plaques-v64.webp','assets/ui/map-mask-repair-v64.webp'])add(asset);
fs.copyFileSync(path.join(out,'menu-lab.html'),path.join(out,'index.html'));
fs.writeFileSync(path.join(out,'README.txt'),'STOP HUMANS! Menu Lab\nExtract this folder and open menu-lab.html. No game engine, no persistence. Demo content only.\n');
console.log('Packaged '+seen.size+' source files.');
