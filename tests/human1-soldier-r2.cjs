const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true});try{
const p=await b.newPage({viewport:{width:1280,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>{window.r5Draws=[];const orig=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(im?.src?.includes('soldier-faithful-r5-atlas.png')&&this.canvas.id==='inspect'){window.r5Draws.push({sx:args[0],sy:args[1],flip:this.getTransform().a<0});if(window.r5Draws.length>100)window.r5Draws.shift();}return orig.call(this,im,...args);};});
await p.goto('http://127.0.0.1:8765/soldier-master-lab.html');await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('Assets 6/6'),null,{timeout:20000});
assert.equal(await p.evaluate(()=>soldierR2.snapshot.r5Loaded),true);assert.equal(await p.evaluate(()=>soldierR2.snapshot.atlasHeight),480);
assert.equal(await p.evaluate(()=>soldierR2.snapshot.candidateLoaded),false);assert.equal(await p.locator('#art').inputValue(),'new');assert.equal(await p.locator('#references img').count(),3);
await p.click('#play');await p.locator('#frame').evaluate(el=>{el.value=7;el.dispatchEvent(new Event('input'));});
const dirs={E:[0,true],SE:[3,true],S:[1,false],SW:[3,false],W:[0,false],NW:[4,false],N:[2,false],NE:[4,true]};
for(const [d,[row,flip]] of Object.entries(dirs)){
await p.locator('[data-dir="'+d+'"]').click();assert.equal(await p.evaluate(()=>soldierR2.snapshot.selection),d);
const actual=await p.evaluate(d=>{const a=soldierR2.names.indexOf(d)*Math.PI/4;return soldierR2.facing(Math.cos(a),Math.sin(a),'W');},d);assert.equal(actual,d);
await p.waitForFunction(([row,flip])=>{const d=window.r5Draws.at(-1);return d&&d.sx===7*96&&d.sy===row*96&&d.flip===flip;},[row,flip]);
}
const validation=await p.evaluate(async()=>{async function pixels(src,w,h){const im=new Image();im.src=src;await im.decode();const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(im,0,0);return g;}const old=await pixels('assets/visual-lab/soldier-faithful-r4-atlas.png',1152,96),n=await pixels('assets/visual-lab/soldier-faithful-r5-atlas.png',1152,480);const a=old.getImageData(0,0,1152,96).data,bb=n.getImageData(0,0,1152,96).data;const same=a.every((v,i)=>v===bb[i]);const rows=[];for(let r=0;r<5;r++){const unique=new Set();let nonempty=true;for(let f=0;f<12;f++){const d=n.getImageData(f*96,r*96,96,96).data;let sum=0,h=2166136261;for(let i=0;i<d.length;i++){h=Math.imul(h^d[i],16777619);if(i%4===3)sum+=d[i];}nonempty&&=sum>0;unique.add(h>>>0);}rows.push({unique:unique.size,nonempty});}return {same,rows};});
assert.equal(validation.same,true);assert.equal(validation.rows.length,5);for(const r of validation.rows)assert.equal(r.nonempty,true);for(const r of validation.rows.slice(1))assert.equal(r.unique,12);
await p.click('#step');let f=await p.evaluate(()=>soldierR2.snapshot.frame);await p.click('#step');assert.equal(await p.evaluate(()=>soldierR2.snapshot.frame),(f+1)%12);
await p.selectOption('#mode','direction');await p.selectOption('#count','100');await p.waitForFunction(()=>soldierR2.snapshot.units.length===100);await p.waitForTimeout(600);assert.equal(await p.evaluate(()=>soldierR2.snapshot.units.every(u=>u.dir==='NE')),true);
await p.selectOption('#mode','chase');await p.selectOption('#count','8');await p.locator('#field').click({position:{x:300,y:200}});await p.waitForTimeout(400);assert.deepEqual(errors,[]);await p.screenshot({path:'human1-r5-evidence.png',fullPage:true});
console.log('HUMAN.1B R5: eight actual draw mappings, 48 unique new cells, R4 row pixel-identical, 100 units; '+JSON.stringify(validation));}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});
