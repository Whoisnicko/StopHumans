const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx={};vm.createContext(ctx);vm.runInContext(['warlord-combo-choreography','warlord-ground-slam','warlord-combo-polish','warlord-serious-ice','warlord-quick-combo'].map(n=>fs.readFileSync('visual-lab/'+n+'.js','utf8')).join('\n')+'\n;globalThis.Q=WR31_QUICK_COMBO;',ctx);const Q=ctx.Q;
assert.equal(Q.originalCount,112);assert.equal(Q.denseCount,196);assert.equal(Q.grains.length,196);
let originalPeak=0,densePeak=0,extraVisible=0;
for(let ms=0;ms<=600;ms+=5){let a=0,b=0;for(let i=0;i<Q.grains.length;i++){const p=Q.grain(i,ms/1000);if(!p)continue;assert.ok(p.size===1||p.size===2);assert.ok(p.alpha>=0&&p.alpha<=1&&p.z>=0);b++;if(i<112)a++;else extraVisible++;}originalPeak=Math.max(originalPeak,a);densePeak=Math.max(densePeak,b);}
assert.ok(densePeak>originalPeak*1.4);assert.ok(extraVisible>0);
let count=0,depth=0;const grad=()=>({addColorStop(){}}),c=new Proxy({save(){depth++;},restore(){depth--;},drawImage(){},fillRect(x,y,w,h){if((this.fillStyle==='#ffffff'||this.fillStyle==='#e3eff5')&&w<=2&&h<=2)count++;},createRadialGradient:grad,createLinearGradient:grad},{get:(o,k)=>o[k]??(()=>{})});
const images={guard:{},rend:{},counter:{},ice:{},throneIce:{}};
for(let ms=0;ms<=2400;ms+=10){const p=Q.sample(ms/1000);count=0;Q.draw(c,images,p,true,null,true,112);const a=count;count=0;Q.draw(c,images,p,true,null,true,196);assert.ok(count>=a);if(p.n!==3)assert.equal(count,a);assert.equal(depth,0);}
console.log('G.3.3.1 peak visible particles: '+originalPeak+' → '+densePeak);