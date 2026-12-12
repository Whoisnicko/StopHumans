'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.CODEX_TEST_URL||'http://127.0.0.1:8766/menu-lab.html';
const ids=['guardians','humans','bosses','spells','cards','relics','heroes','regions'];
const snap=p=>p.evaluate(()=>{const v=document.querySelector('#codexView');return {ids:v.getAnimations({subtree:true}).filter(a=>a.id.startsWith('ic-motion-')).map(a=>a.id),layers:v.querySelectorAll('.ic-motion-layer').length,profile:v.querySelector('.ic-motion-layer')?.dataset.profile||null,motes:v.querySelectorAll('.ic-motion-mote').length,artAnimations:v.querySelector('.ic-cover-art').getAnimations().length}});
async function open(b,viewport,reducedMotion='no-preference'){
 const p=await b.newPage({viewport,reducedMotion}),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(url);await p.locator('#homeView.world-art-ready').waitFor();
 if(viewport.width>850&&await p.locator('#labFullscreenOffer').isVisible())await p.locator('#labFullscreenOffer').getByRole('button',{name:'Continue in window'}).click();
 await p.locator('#homeView [data-front="codex"]').click();await p.locator('#icCover[data-art-status="ready"]').waitFor();
 return {p,errors};
}
async function clickSnap(p,selector){return p.evaluate(sel=>{document.querySelector(sel).click();const v=document.querySelector('#codexView');return {ids:v.getAnimations({subtree:true}).filter(a=>a.id.startsWith('ic-motion-')).map(a=>a.id),layers:v.querySelectorAll('.ic-motion-layer').length,profile:v.querySelector('.ic-motion-layer')?.dataset.profile||null,motes:v.querySelectorAll('.ic-motion-mote').length,artAnimations:v.querySelector('.ic-cover-art').getAnimations().length}},selector)}
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox']});fs.mkdirSync('codex-evidence',{recursive:true});try{
 for(const viewport of [{width:1366,height:768},{width:390,height:844}]){
  const {p,errors}=await open(b,viewport);const s=await snap(p);assert.equal(s.profile,'cover');assert.equal(s.motes,6);assert.equal(s.artAnimations,0);
  for(const id of ids){const x=await clickSnap(p,'[data-ic-cover-chapter="'+id+'"]');assert.equal(x.profile,id);assert.equal(x.layers,1);assert.equal(x.motes,6);assert.ok(x.ids.includes('ic-motion-navigation'));assert.equal(x.ids.filter(v=>v==='ic-motion-ambient').length,6);assert.equal(await p.locator('.ic-motion-layer').evaluate(e=>getComputedStyle(e).pointerEvents),'none');await clickSnap(p,'.ic-return-cover')}
  await clickSnap(p,'[data-ic-cover-chapter="bosses"]');const selection=await clickSnap(p,'.ic-entry[data-entry="huntsman"]');assert.ok(selection.ids.includes('ic-motion-detail'));assert.equal(await p.locator('.ic-entry[data-entry="huntsman"]').getAttribute('aria-current'),'true');
  await p.locator('#codexSearch').fill('Huntsman');assert.ok(!(await snap(p)).ids.includes('ic-motion-detail'),'filter must not retrigger animation');
  await clickSnap(p,'[data-ic-group="spells"]');await clickSnap(p,'.ic-entry[data-entry="fire"]');const tier=await clickSnap(p,'[data-tier="3"]');assert.ok(tier.ids.includes('ic-motion-detail'));assert.ok((await p.locator('.ic-detail').innerText()).includes('85 px'));
  await p.waitForTimeout(1100);await p.screenshot({path:'codex-evidence/motion-'+viewport.width+'-spells.png'});
  await p.locator('.ic-motion-layer').waitFor({state:'detached',timeout:6500});assert.equal((await snap(p)).ids.length,0);
  await clickSnap(p,'[data-ic-group="regions"]');await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>!document.querySelector('.ic-motion-layer'));assert.equal((await snap(p)).ids.length,0);
  await p.emulateMedia({reducedMotion:'no-preference'});await clickSnap(p,'[data-ic-group="humans"]');await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});assert.equal((await snap(p)).layers,0);assert.equal((await snap(p)).ids.length,0);await p.evaluate(()=>delete document.hidden);
  await clickSnap(p,'.ic-return-cover');await p.locator('#worldSharedBack').click();await p.locator('#homeView').waitFor();assert.equal((await snap(p)).layers,0);assert.deepEqual(errors,[]);assert.equal(await p.evaluate(()=>localStorage.length),0);await p.close();
 }
 const {p,errors}=await open(b,{width:1366,height:768},'reduce');assert.equal((await snap(p)).ids.length,0);assert.equal((await snap(p)).layers,0);
 await clickSnap(p,'[data-ic-cover-chapter="spells"]');await clickSnap(p,'.ic-entry[data-entry="fire"]');await clickSnap(p,'[data-tier="3"]');assert.equal((await snap(p)).ids.length,0);assert.equal((await snap(p)).layers,0);assert.equal(await p.locator('.ic-entry').first().evaluate(e=>getComputedStyle(e).transitionDuration),'0s');assert.ok((await p.locator('.ic-detail').innerText()).includes('85 px'));assert.deepEqual(errors,[]);await p.close();
 console.log('MOTION PASS: 8 profiles, desktop/mobile, rapid navigation, detail/tier, filters, finite lifetime, reduced motion, hidden cleanup, unchanged art');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
