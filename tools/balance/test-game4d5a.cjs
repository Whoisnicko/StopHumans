'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game4d7a-regression-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.addInitScript(()=>{if(!localStorage.getItem('gs14.settings'))localStorage.setItem('gs14.settings',JSON.stringify({warlordControls:'mouse',warlordAttack:'auto'}));});await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});











const base='http://127.0.0.1:'+server.address().port+'/';
const original=await page.evaluate(()=>{localStorage.setItem('qa-real-profile-marker','preserve');return Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]));});
await page.locator('#testModeToggle').click();await page.waitForURL('**testMode=on');await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
assert.equal(await page.locator('#testModeToggle').textContent(),'TEST MODE · ON');
const unlocks=await page.evaluate(()=>({spells:loadoutAllowed(),mastery:loadoutAllowed().map(id=>masteryTier(id)),regions:campaignMapData().map(r=>r.unlocked),difficulty:EMBER_REGIONS.every(r=>difficultyUnlocked(campaignProfileInit(),r,'nightmare')),talents:talentInit().ranks,skills:treeOwned(campaignProfileInit().progression.training),ready:Object.values(TREE_NODES).filter(d=>d.ready).map(d=>d.id),marker:localStorage.getItem('qa-real-profile-marker'),cards:Object.keys(CARDS).every(id=>META.deck.includes(id)),gear:Object.entries(PROGRESSION_CATALOG).filter(([,d])=>d.kind==='equipment').every(([id])=>progressionRanks(campaignProfileInit().progression.receipts)[id]===1)}));assert.equal(unlocks.spells.length,6);assert.ok(unlocks.mastery.every(x=>x===3)&&unlocks.regions.every(Boolean)&&unlocks.difficulty&&Object.values(unlocks.talents).every(x=>x===3)&&unlocks.ready.every(id=>unlocks.skills.includes(id))&&unlocks.marker===null&&unlocks.cards&&unlocks.gear);checks.push('Isolated profile unlocks all implemented regions, difficulties, spells, doctrines, skills, cards and gear');
await page.locator('[data-chamber="hub"]').click();await page.locator('[data-chamber="summoner"]').click();const slots=page.locator('#hcLoadoutSlots .hc-slot');assert.equal(await slots.count(),4);
assert.equal(await page.locator('#hcComboSummary .hc-combo-catalog').count(),5);assert.match(await page.locator('.hc-mana-guide').textContent(),/2 MP\/s/);await page.locator('[data-spell="harvest"] summary').dragTo(slots.nth(0));assert.match(await slots.nth(0).textContent(),/Soul Harvest/);await slots.nth(0).dragTo(slots.nth(1));assert.match(await slots.nth(1).textContent(),/Soul Harvest/);await page.locator('#hcSaveLoadout').click();assert.equal(await page.evaluate(()=>store.get(SPELL_LOADOUT_KEY,null)[1]),'harvest');checks.push('Actual spell drag replacement and swap');
await page.locator('#summonerChamberView [data-front="back"]').click();await page.locator('[data-chamber="warlord"]').click();await page.locator('#warlordChamberView [data-front="skill-mastery"]').click();await page.locator('[data-tree-branch-tab="defense"]').click();await page.locator('[data-drag-skill="provoke"].tree-ux-card').waitFor({state:'visible'});assert.match(await page.locator('[data-tree-select-slot="3"]').textContent(),/Taunt/);await page.locator('[data-tree-branch-tab="warfare"]').click();const card=page.locator('[data-drag-skill="rend"].tree-ux-card');await card.dragTo(page.locator('[data-tree-select-slot="0"]'));assert.match(await page.locator('[data-tree-select-slot="0"]').textContent(),/Soul Rend/);checks.push('Actual Warlord drag assignment');await page.screenshot({path:dir+'/test-mode-skills.png'});
await page.evaluate(()=>{closeFront();sessionRunId=uid();runName='Temporary QA';newGame(false,'sorcerer',null,5,'cathedral','nightmare');startRun(0);S.gold=12345;persist();if(!validSave(loadedSave))throw Error('temporary campaign invalid');if(S.spellLoadout.length!==4)throw Error('spell cap');showHome();});checks.push('Real Nightmare campaign starts; temporary save only');
const feedback=await page.evaluate(()=>{
 const ok=(c,m)=>{if(!c)throw Error(m);};
 const overlay=b=>b.querySelector('.ability-cooldown-overlay');
 const visible=(el,what)=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();ok(s.display!=='none'&&s.visibility==='visible'&&s.clipPath==='none'&&r.width>8&&r.height>8,what+' visible '+JSON.stringify({display:s.display,clip:s.clipPath,w:r.width,h:r.height}));};
 const verify=(b,n)=>{ok(b.dataset.abilityFeedback==='cooling','cooldown state');ok(overlay(b).lastElementChild.textContent===n,'numeric countdown');visible(overlay(b),'overlay');visible(overlay(b).lastElementChild,'count');const shade=overlay(b).querySelector('.ability-cooldown-shade');visible(shade,'radial shade');ok(getComputedStyle(shade).backgroundImage.includes('conic-gradient'),'real radial paint');};
 const readyVisible=b=>{visible(overlay(b),'recharged overlay');const ring=overlay(b).querySelector('.ability-ready-ring');visible(ring,'white ring');ok(getComputedStyle(ring).animationName==='ability-recharged-white','One shot white animation');ok(getComputedStyle(ring).borderTopColor==='rgb(255, 255, 255)','White perimeter');ok(getComputedStyle(ring).backgroundImage.includes('arcane-electricity-game4d4c2.svg'),'Electric recharge asset');ok(getComputedStyle(ring).animationDuration==='0.75s','Recharge timing');ring.dispatchEvent(new AnimationEvent('animationend',{animationName:'ability-recharged-white',bubbles:true}));ok(getComputedStyle(overlay(b)).display==='none','No persistent ready overlay');};
 closeFront();S.spinsLeft=0;startFight();S.queue=[];S.spawnT=999;
 const m=magicData(),id=S.spellLoadout[0];m.mana=MAGIC_MAX;m.cooldowns[id]=SPELL_DATA[id].cd/2;magicRender();
 const spell=document.querySelector('[data-magic-id="'+id+'"]');verify(spell,String(Math.ceil(SPELL_DATA[id].cd/2)));
 ok(overlay(spell).style.getPropertyValue('--ability-cooldown-turn')==='180.00deg','Summoner half sweep');
 m.cooldowns[id]=0;magicRender();ok(spell.dataset.abilityFeedback==='ready','Summoner ready');readyVisible(spell);
 m.mana=0;magicRender();ok(spell.dataset.abilityFeedback==='idle','No false mana readiness');
 // Six-spell prediction and real confirmation with the same target plan.
 {
 S.spellLoadout=['fire','lightning','barrier','frost'];magicRender();const f=masterySpell('fire'),p={x:250,y:130};
 const enemy=(x,y)=>({kind:'sol',x,y,r:10,hp:10000,maxHp:10000,sp:0,dmg:0,cd:999,range:150,armor:0,root:0,flash:0,kbv:0});
 const one=enemy(p.x+f.r-10,p.y),two=enemy(p.x+f.r+13,p.y),three=enemy(p.x+f.r+27,p.y);S.enemies=[one,two,three];
 const raw=magicPlan('fire',p,true),smart=magicPlan('fire',p);ok(raw.hits.length===1&&smart.hits.length===3,'Bounded area improves real targets');ok(Math.hypot(smart.target.x-p.x,smart.target.y-p.y)<=24.001,'Area adjustment cap');ok(smart.hits.every(e=>spellArea(smart.target,f.r).includes(e)),'Preview matches actual area');
 const beforeHP=S.enemies.map(e=>e.hp);m.mana=100;m.cooldowns.fire=0;magicReadyAt=0;ok(magicQuickSelect('fire'),'Real quick cast aim');magicAim=p;magicDraw(performance.now());ok(magicConfirm(p),'Confirm assisted fire');ok(S.enemies.every((e,i)=>e.hp<beforeHP[i]),'All previewed targets damaged');ok(m.mana===75&&m.cooldowns.fire===8,'Original mana and cooldown');
 const a=enemy(300,130),b2=enemy(365,130),c=enemy(430,130);S.enemies=[a,b2,c];const chain=magicPlan('lightning',{x:300,y:130});ok(chain.target.entity===a&&chain.hits.length===3,'Direct lightning and exact chain');ok(magicPlan('lightning',{x:200,y:130})===null,'No distant auto-target');
 const guardian={...makeUnit('W',1),x:250,y:130,hp:10,maxHp:100,down:false};const healthy={...guardian,x:285,hp:100};S.units=[guardian,healthy];const shield=magicPlan('barrier',{x:250,y:130});ok(shield.target.entity===guardian&&shield.shields.some(z=>z.ally===guardian),'Direct guardian honored and actual shield list');
 const status=magicPlan('frost',{x:300,y:130});ok(status.hits.every(e=>spellArea(status.target,masterySpell('frost').r).includes(e)),'Frost actual targets');
 ok(magicPlan('fire',{x:-10,y:130})===null,'Invalid field rejected');
 // Resonance ring requires current mark, resource and global recovery.
 m.mana=100;m.cooldowns.lightning=0;magicReadyAt=0;S.resonance=ArcaneResonance.fresh();a.resonanceMarks={frost:S.fightT+10};magicRender();
 const bolt=document.querySelector('[data-magic-id="lightning"]');ok(bolt.dataset.comboReady==='true','Eligible follow-up white ring');ok(getComputedStyle(bolt,'::after').animationName==='arcane-combo-spin','White orbit CSS');
 m.mana=0;magicRender();ok(bolt.dataset.comboReady==='false','No ring without mana');m.mana=100;m.cooldowns.lightning=2;magicRender();ok(bolt.dataset.comboReady==='false','No ring during cooldown');m.cooldowns.lightning=0;S.resonance.lockUntil=S.fightT+8;magicRender();ok(bolt.dataset.comboReady==='false','No ring during combo recovery');S.resonance.lockUntil=0;a.resonanceMarks.frost=S.fightT;magicRender();ok(bolt.dataset.comboReady==='false','Expired marks no ring');ok(document.getElementById('magicManaRegen').textContent.includes('+2 MP/s'),'Actual regeneration shown');
 // Real body overlap and a non-chain marked target at a lightning impact.
 const frost=masterySpell('frost'),edge=enemy(p.x+frost.r+9,p.y),outside=enemy(p.x+frost.r+11,p.y);S.enemies=[edge,outside];S.resonance=ArcaneResonance.fresh();
 const contact=magicPlan('frost',p,true);ok(contact.hits.includes(edge)&&!contact.hits.includes(outside),'Exact area includes overlapping body only');spellExecute('frost',{...p,entity:null});ok(resonanceMarks(edge,S.fightT).frost&&!resonanceMarks(outside,S.fightT).frost,'Real edge target marked');
 const ld=masterySpell('lightning'),first=enemy(260,130),others=Array.from({length:ld.damage.length-1},(_,i)=>enemy(260+i+1,130)),halo=enemy(286,130),far=enemy(550,130);
 halo.resonanceMarks={frost:S.fightT+10};far.resonanceMarks={frost:S.fightT+10};S.enemies=[first,...others,halo,far];S.resonance=ArcaneResonance.fresh();
 const lp=magicPlan('lightning',{x:first.x,y:first.y},true);ok(lp.hits.includes(first)&&!lp.hits.includes(halo),'Halo target not a direct bolt');ok(spellLightningContacts(lp.hits).includes(halo)&&!spellLightningContacts(lp.hits).includes(far),'Only nearby marked halo contact');ok(magicPotentialReaction('lightning',lp)==='Glacial Cataclysm','Preview predicts halo reaction');
 const result=spellExecute('lightning',lp.target);ok(result.includes('Glacial Cataclysm')&&S.resonance.procs===1&&halo.resonanceUsed.frost,'Actual halo triggers once');ok(!far.resonanceUsed?.frost,'Distant mark not consumed');ok(!spellLightningContacts(lp.hits).includes(halo),'Consumed contact not reusable');spellExecute('lightning',lp.target);ok(S.resonance.procs===1,'Shared lock preserved');
 // All five fusions use the real engine and shared ledger.
 {
 const recipes=CataclysmRules.combos;
 const reset=()=>{magicCancel();magicReadyAt=0;S.resonance=ArcaneResonance.fresh();S.cataclysmZones=[];S.arcaneBurns=[];m.mana=100;for(const id of Object.keys(SPELL_DATA))m.cooldowns[id]=0;S.units=[];S.enemies=[enemy(280,130),enemy(350,160)];};
 for(const r of recipes){reset();S.spellLoadout=[...new Set([r.mark,r.attack,'fire','lightning','frost','barrier'])].slice(0,4);magicRender();ok(magicQuickSelect(r.attack),'Reverse first key '+r.id);ok(magicQuickSelect(r.mark),'Reverse fusion '+r.id);ok(magicFusion?.id===r.id,'Correct recipe '+r.id);ok(m.mana===100&&m.cooldowns[r.mark]===0&&m.cooldowns[r.attack]===0,'Selection is free');const plan=fusionPlan(r,p);ok(plan&&fusionGuideLines().title.includes(CataclysmRules.defs[r.id].name),'Field preview '+r.id);magicAim=p;magicDraw(performance.now());ok(magicConfirm(p),'Confirm fusion '+r.id);ok(S.resonance.procs===1&&S.resonance.last===r.id&&S.resonance.lockUntil===S.fightT+8,'Shared cap and recovery '+r.id);ok(m.cooldowns[r.mark]===SPELL_DATA[r.mark].cd&&m.cooldowns[r.attack]===SPELL_DATA[r.attack].cd,'Both cooldowns '+r.id);const expected=100-ArcaneFusion.cost(r,SPELL_DATA)+(CataclysmRules.defs[r.id].mana||0);ok(Math.abs(m.mana-expected)<.001,'Full mana and refund '+r.id);ok(!S.arcaneBurns.length&&!S.enemies.some(e=>e.resonanceMarks?.[r.mark]||e.arcaneHarvestId||e.arcaneGraspUntil),'No original spell effects');if(r.id==='citadel'){const z=S.cataclysmZones.find(z=>z.id==='citadel');ok(z.x===plan.target.x&&z.y===plan.target.y&&z.hp>0&&!S.units.length,'Free wall placement without ally');}if(r.id==='frozen')ok(S.enemies.every(e=>e.arcaneFreezeUntil>S.fightT),'Global freeze');}
 reset();S.spellLoadout=['frost','lightning','barrier','fire'];m.mana=35;ok(magicQuickSelect('frost'),'Select affordable first');ok(!magicQuickSelect('lightning')&&!magicFusion&&m.mana===35,'Insufficient combined mana retains first spell');magicCancel();ok(m.mana===35&&m.cooldowns.frost===0,'Cancel free');
 reset();ok(magicQuickSelect('frost')&&magicQuickSelect('lightning'),'Forward recipe');S.resonance.lockUntil=S.fightT+8;ok(!magicConfirm(p)&&m.mana===100&&m.cooldowns.frost===0,'Revalidate recovery at confirmation');
 reset();S.resonance.procs=4;ok(magicQuickSelect('frost')&&!magicQuickSelect('lightning'),'Cap blocks fusion');magicCancel();
 // Actual Nexus DOM, all five direct recipes and both input routes.
 reset();S.spellLoadout=['frost','lightning','barrier','harvest'];magicRender();
 const root=document.getElementById('arcaneNexus'),list=document.getElementById('nexusList'),card=id=>list.querySelector('[data-nexus-fusion="'+id+'"]'),slot=id=>document.querySelector('#magicSpells [data-magic-id="'+id+'"]');
 ok(!root.hidden&&list.children.length===3,'Only three equipped fusions');ok(!card('prison')&&!card('soul'),'Unequipped recipes absent');
 ok(card('frozen').querySelector('.nexus-keypair').textContent==='1+2','Dynamic key pair');ok(card('citadel').querySelector('.nexus-keypair').textContent==='1+3','Correct wall keys');
 ok(magicQuickSelect('frost'),'Single selection');ok(slot('frost').dataset.nexusSelected==='true'&&slot('lightning').dataset.nexusPartner==='true'&&slot('barrier').dataset.nexusPartner==='true'&&slot('harvest').dataset.nexusPartner==='false','Only compatible partners highlighted');ok(card('frozen').dataset.state==='compatible','Recipe highlight');
 card('citadel').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,buttons:1}));card('citadel').click();ok(magicFusion?.id==='citadel'&&magicActive(),'Click switches directly to fusion without cancel');ok(card('citadel').dataset.state==='selected'&&slot('barrier').dataset.nexusSelected==='true','Both selected states');ok(m.mana===100,'Selection is free');ok(magicConfirm(p)&&S.cataclysmZones.some(z=>z.id==='citadel'),'Direct card uses original confirm');
 reset();S.spellLoadout=['harvest','barrier','lightning','frost'];magicRender();ok(card('frozen').querySelector('.nexus-keypair').textContent==='4+3','Keys change with slot order');
 m.mana=39;magicRender();ok(card('frozen').disabled&&card('frozen').textContent.includes('Need 40 MP'),'Combined mana displayed');m.mana=100;m.cooldowns.lightning=2;magicRender();ok(card('frozen').disabled,'Cooldown blocks card');m.cooldowns.lightning=0;S.resonance.lockUntil=S.fightT+8;magicRender();ok(card('frozen').disabled&&card('frozen').textContent.includes('recovering'),'Shared recovery blocks card');S.resonance.lockUntil=0;S.resonance.procs=4;magicRender();ok(card('frozen').disabled,'Wave limit blocks card');
 for(const r of recipes){reset();S.spellLoadout=[...new Set([r.mark,r.attack,'fire','lightning','frost','barrier'])].slice(0,4);magicRender();ok(card(r.id)&&!card(r.id).disabled,'Direct recipe visible '+r.id);card(r.id).click();ok(magicFusion?.id===r.id&&m.mana===100,'Direct recipe selected '+r.id);ok(magicConfirm(p)&&S.resonance.last===r.id,'Direct cast '+r.id);}
 reset();S.spellLoadout=['frost','lightning','barrier','fire'];magicRender();
 reset();ok(magicQuickSelect('frost'),'Toggle single on');ok(magicQuickSelect('frost')&&!magicActive()&&m.mana===100&&magicReadyAt===0,'Toggle single off free');ok(magicQuickSelect('frost'),'Immediate reselect');ok(magicQuickSelect('lightning')&&magicFusion?.id==='frozen','Partner still fuses');ok(magicQuickSelect('lightning')&&!magicActive()&&magicReadyAt===0,'Ingredient toggles fusion off');card('citadel').click();ok(magicFusion?.id==='citadel','Direct fusion on');card('citadel').click();ok(!magicActive()&&m.mana===100&&magicReadyAt===0,'Direct fusion off free');
 reset();S.spellLoadout=['frost','lightning','barrier','fire'];magicRender();nexusEvents=[];ok(magicQuickSelect('frost'),'Prepare marked cast');ok(magicConfirm(p),'Frost confirmed');ok(nexusEvents.some(e=>e.kind==='mark'&&e.detail.includes('[2] Lightning')),'Local mark sign with dynamic key');reset();nexusEvents=[];ok(nexusSelect('citadel')&&magicConfirm(p),'Wall event');ok(nexusEvents.some(e=>e.kind==='reaction'&&e.title==='FROZEN CITADEL'),'Actual cataclysm sign');nexusFieldDraw(performance.now()+120);
 reset();S.spellLoadout=['frost','lightning','barrier','fire'];magicRender();ok(magicQuickSelect('frost'),'Rune selection');ok(document.querySelectorAll('#nexusRunes .nexus-banner-rune svg').length===1,'Actual selected rune glyph');ok(document.getElementById('nexusInstruction').textContent.includes('Activate Lightning (2) for magic fusion — Glacial Cataclysm'),'Explicit instruction and key');ok(document.getElementById('nexusInstruction').textContent.includes('Activate Barrier (3) for magic fusion — Frozen Citadel'),'Second partner instruction');ok(magicQuickSelect('lightning'),'Fusion selection');ok(document.querySelectorAll('#nexusRunes .nexus-banner-rune svg').length===2,'Two actual rune glyphs');ok(document.getElementById('nexusInstruction').textContent.includes('Glacial Cataclysm'),'Result label');magicCancel('Toggle',true);
 // Accepted fusion gets one visual-only morph, contained in the existing slots.
 reset();S.spellLoadout=['frost','lightning','barrier','fire'];magicRender();
 const geometry=()=>{const r=cv.getBoundingClientRect();return JSON.stringify([r.x,r.y,r.width,r.height,cv.width,cv.height,scale]);};
 const beforeGeo=geometry(),frostSlot=slot('frost'),boltSlot=slot('lightning');
 ok(magicQuickSelect('frost'),'Morph first rune');ok(!frostSlot.querySelector('.nexus-morph-fx'),'No morph for single selection');
 ok(magicQuickSelect('lightning'),'Morph second rune');const fx=frostSlot.querySelector('.nexus-morph-fx'),fx2=boltSlot.querySelector('.nexus-morph-fx');
 ok(fx&&fx2&&document.querySelectorAll('#magicSpells .nexus-morph-fx').length===2,'Exactly two ingredient effects');
 ok(getComputedStyle(fx).position==='absolute'&&getComputedStyle(fx).pointerEvents==='none','Clipped effect never intercepts input');
 ok(getComputedStyle(fx).animationName==='nexus-slot-morph'&&getComputedStyle(fx).animationDuration==='0.62s','One 620ms morph');
 ok(getComputedStyle(fx).backgroundImage.includes('arcane-electricity-game4d4c2.svg'),'Actual electricity asset');
 ok(document.getElementById('nexusRunes').classList.contains('nexus-morphing'),'Existing rune pair animates');
 ok(card('frozen').classList.contains('nexus-morph-card'),'Result card pulse');
 magicRender();ok(frostSlot.querySelector('.nexus-morph-fx')===fx,'Render does not restart morph');ok(m.mana===100&&geometry()===beforeGeo,'No resource or canvas geometry change');
 nexusMorphRender(nexusMorph.end+1,'frozen');ok(!document.querySelector('#magicSpells .nexus-morph-fx')&&magicFusion?.id==='frozen','Animation expires without canceling aim');
 ok(magicConfirm(p)&&S.resonance.last==='frozen','Cast remains available after morph');
 reset();S.spellLoadout=['frost','lightning','barrier','fire'];magicRender();card('citadel').click();ok(document.querySelectorAll('#magicSpells .nexus-morph-fx').length===2,'Direct card triggers same morph');ok(magicConfirm(p),'Immediate cast does not wait for animation');ok(!document.querySelector('#magicSpells .nexus-morph-fx'),'Immediate cast clears morph');
 reset();S.spellLoadout=['frost','lightning','barrier','fire'];magicRender();ok(magicQuickSelect('frost')&&magicQuickSelect('lightning'),'Morph cancellation setup');ok(magicQuickSelect('lightning')&&!document.querySelector('#magicSpells .nexus-morph-fx')&&m.mana===100,'Toggle clears morph free');
 reset();S.spellLoadout=['frost','lightning','barrier','fire'];magicRender();document.body.classList.add('reduce-motion');ok(magicQuickSelect('frost')&&magicQuickSelect('lightning'),'Reduced motion fusion');ok(getComputedStyle(slot('frost').querySelector('.nexus-morph-fx')).animationName==='none','Reduced motion disables movement');document.body.classList.remove('reduce-motion');magicCancel('Toggle',true);
 // C.7A actual discounted threshold and all-tier barrier duration.
 reset();S.spellLoadout=['frost','lightning','barrier','fire'];m.mana=40;magicRender();ok(!card('frozen').disabled&&nexusSelect('frozen'),'Discounted exact threshold');ok(magicConfirm(p)&&m.mana===0&&m.cooldowns.frost===14&&m.cooldowns.lightning===6,'40 MP real debit and both cooldowns unchanged');
 reset();for(const tier of [1,2,3]){const d=masterySpell('barrier',tier);ok(d.duration===7&&d.mana===30&&d.cd===18,'Barrier unchanged cost/CD, 7s T'+tier);ok(Math.abs(d.hpFraction-(tier===1?.5:.65))<1e-6,'Unchanged shield capacity T'+tier);ok((d.splashShield||0)===(tier===3?.25:0),'Unchanged splash T'+tier);}
 reset();S.spellLoadout=['frost','lightning','barrier','fire'];const guardian=makeUnit('W',2);guardian.x=p.x;guardian.y=p.y;S.units=[guardian];ok(magicQuickSelect('barrier')&&magicConfirm(p),'Actual barrier cast');ok(guardian.arcaneShieldTime===7&&m.mana===70&&m.cooldowns.barrier===18,'Real shield duration, debit and cooldown');spellAdvance(5.1);ok(guardian.arcaneShieldTime>1.8&&guardian.arcaneShield>0,'Shield remains after previous expiry');spellAdvance(2);ok(!guardian.arcaneShield,'Shield expires at seven seconds');
 // Fusion impact geometry, mastery credit only on effective direct cast.
 {
 const originalCredit=masteryCredit,credits=[];masteryCredit=(id,token)=>{credits.push({id,token});return true;};
 try{
 reset();S.spellLoadout=['grasp','fire','frost','barrier'];magicRender();const r=CataclysmRules.defs.prison.radius,edge=enemy(p.x+r+9,p.y),outside=enemy(p.x+r+11,p.y);S.enemies=[edge,outside];const recipe=CataclysmRules.combos.find(x=>x.id==='prison');
 ok(fusionPlan(recipe,p).hits.includes(edge)&&!fusionPlan(recipe,p).hits.includes(outside),'Fusion preview recognizes body overlap');ok(nexusSelect('prison')&&magicConfirm(p),'Real edge fusion');ok(edge.hp<edge.maxHp&&outside.hp===outside.maxHp,'Actual damage matches edge preview');ok(credits.length===2&&credits.some(x=>x.id==='grasp')&&credits.some(x=>x.id==='fire')&&credits[0].token!==credits[1].token,'Each ingredient earns one independent credit');cataclysmStep(.1);ok(credits.length===2,'Repeated pull no extra credit');
 reset();credits.length=0;S.spellLoadout=['harvest','fire','frost','barrier'];S.enemies=[];magicRender();ok(nexusSelect('soul')&&magicConfirm(p),'Empty Soul Nova remains castable');ok(!credits.length,'Empty burst grants no mastery');
 reset();credits.length=0;S.spellLoadout=['frost','barrier','fire','lightning'];S.enemies=[];magicRender();ok(nexusSelect('citadel')&&magicConfirm(p),'Empty wall placement');ok(!credits.length,'Placement alone grants no mastery');const z=S.cataclysmZones.find(z=>z.id==='citadel'),e=enemy(z.x+17,z.y);e.dmg=10;S.enemies=[e];ok(cataclysmWallContact(e)&&z.hp<z.maxHp,'Actual wall contact');ok(credits.length===2&&credits.some(x=>x.id==='barrier')&&credits.some(x=>x.id==='frost'),'Wall contact credits both ingredients');S.fightT+=1.1;cataclysmWallContact(e);ok(credits.length===2,'No repeat wall mastery');
 reset();credits.length=0;S.enemies=[enemy(p.x,p.y)];cataclysmTrigger('frozen',[],p);ok(!credits.length,'Reactive cataclysm does not duplicate base spell mastery');
 }finally{masteryCredit=originalCredit;}
 }
 reset();ok(magicQuickSelect('frost')&&magicQuickSelect('lightning'),'Cancelable fusion');magicCancel();ok(!magicFusion&&m.mana===100&&m.cooldowns.frost===0,'No spend on cancel');
 reset();ok(magicQuickSelect('frost')&&magicQuickSelect('fire')&&!magicFusion&&magicRune==='fire','Incompatible switches ordinary spell');magicCancel();
 }
 S.enemies=[];S.units=[];
 }

 S.spellLoadout=['frost','lightning','barrier','harvest'];S.queue=[{kind:'sol'}];S.spawnT=999;magicRender();
 S.spellLoadout=['frost','lightning','barrier','harvest'];S.queue=[{kind:'sol'}];S.spawnT=999;magicRender();
 return true;
});assert.equal(feedback,true);
// C.1D acceptance: scrollable catalog is entirely inside the command HUD, not on the battlefield.
await page.evaluate(()=>{S.spellLoadout=['frost','lightning','barrier','harvest'];S.queue=[{kind:'sol'}];S.spawnT=999;magicRender();});
for(const [width,height] of [[1440,900],[1366,768]]){await page.setViewportSize({width,height});await page.waitForTimeout(150);const fit=await page.evaluate(()=>{const n=document.getElementById('arcaneNexus');magicRender();const panel=n.closest('.hud-class-status'),hud=n.closest('#magicHud'),r=n.getBoundingClientRect(),measure=()=>{const b=cv.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,scale,pxW:cv.width,pxH:cv.height};},shown=measure();n.hidden=true;const hidden=measure();n.hidden=false;const p=panel?.getBoundingClientRect();return {ok:!!hud&&!!panel&&!n.closest('#lane')&&getComputedStyle(n).position==='static'&&getComputedStyle(panel).overflowY==='auto'&&n.querySelectorAll('[data-nexus-fusion]').length===3&&JSON.stringify(shown)===JSON.stringify(hidden)&&r.width<=p.width+1,phase:S.phase,shown,hidden};});assert.ok(fit.ok,JSON.stringify({width,height,fit}));await page.screenshot({path:dir+'/hud-'+width+'x'+height+'.png'});}
await page.setViewportSize({width:1440,height:900});checks.push('Scrollable HUD, no battlefield overlay or geometry change');
const warlordFeedback=await page.evaluate(()=>{
 const ok=(c,m)=>{if(!c)throw Error(m);};
 const overlay=b=>b.querySelector('.ability-cooldown-overlay');
 const visible=(el,what)=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();ok(s.display!=='none'&&s.visibility==='visible'&&s.clipPath==='none'&&r.width>8&&r.height>8,what+' visible');};
 const verify=(b,n)=>{ok(b.dataset.abilityFeedback==='cooling','cooldown state');ok(overlay(b).lastElementChild.textContent===n,'numeric countdown');visible(overlay(b),'overlay');visible(overlay(b).lastElementChild,'count');const shade=overlay(b).querySelector('.ability-cooldown-shade');visible(shade,'radial shade');ok(getComputedStyle(shade).backgroundImage.includes('conic-gradient'),'real radial paint');};
 const readyVisible=b=>{visible(overlay(b),'recharged overlay');const ring=overlay(b).querySelector('.ability-ready-ring');visible(ring,'white ring');ok(getComputedStyle(ring).animationName==='ability-recharged-white','One shot white animation');ok(getComputedStyle(ring).borderTopColor==='rgb(255, 255, 255)','White perimeter');ok(getComputedStyle(ring).backgroundImage.includes('arcane-electricity-game4d4c2.svg'),'Electric recharge asset');ok(getComputedStyle(ring).animationDuration==='0.75s','Recharge timing');ring.dispatchEvent(new AnimationEvent('animationend',{animationName:'ability-recharged-white',bubbles:true}));ok(getComputedStyle(overlay(b)).display==='none','No persistent ready overlay');};
 sessionRunId=uid();runName='Warlord Feedback';newGame(false,'warlord',null,5,'valley','normal');startRun(2);S.spinsLeft=0;startFight();S.queue=[];S.spawnT=999;
 const h=S.hero;h.status='active';h.hp=h.maxHp;h.martial.rage=100;
 const slot=['cleave','storm','charge','cry','skin'].find(s=>skillForSlot(h,s)==='rend')||['cleave','storm','charge','cry','skin'].find(s=>MARTIAL_SKILLS[skillForSlot(h,s)]);
 const skill=skillForSlot(h,slot),b=document.getElementById('heroSkill-'+slot),duration=talentSkill(skill,h).cd;
 h.martial.cooldowns[skill]=duration/2;martialRender(h);verify(b,String(Math.ceil(duration/2)));
 ok(overlay(b).style.getPropertyValue('--ability-cooldown-turn')==='180.00deg','Warlord half sweep');
 h.martial.cooldowns[skill]=0;martialRender(h);ok(b.dataset.abilityFeedback==='ready','Warlord ready');readyVisible(b);
 h.martial.rage=0;martialRender(h);ok(b.dataset.abilityFeedback==='idle','No false rage readiness');
 // Exercise separate taunt and real Dread Pulse hit against a common enemy.
 h.build={branch:'juggernaut',rank:1};h.mouseCombat=true;h.skillSlots=['pulse','provoke','cry',null,null];h.martial.rage=100;h.x=250;h.y=130;h.martial.cooldowns.pulse=0;h.martial.cooldowns.provoke=0;
 const e={kind:'sol',x:280,y:130,r:11,hp:10000,maxHp:10000,sp:30,dmg:0,cd:999,range:150,armor:0,root:0,flash:0,kbv:0};
 S.enemies=[e];S.units=[];ok(talentSkill('cry',h).name==='War Cry','War Cry independent of Juggernaut');
 ok(talentSkill('provoke',h).name==="Death's Challenge",'Separate taunt');martialRender(h);ok(document.querySelector('[data-ability-id="provoke"]').style.getPropertyValue('--skill-art').includes('skill-taunt.svg'),'Taunt uses dedicated icon');
 ok(treeOwned(campaignProfileInit().progression.training).includes('provoke'),'Test mode unlocks taunt');
 ok(martialCast('pulse'),'Real Dread Pulse cast');ok(Math.abs(e.dazeUntil-S.fightT-3)<.001,'Daze duration');ok(combatDazeFactor(e)===.65,'Daze movement speed');
 ok(combatStatusFlags(e,true).debuff&&combatStatusFlags(e,true).daze,'Daze and purple debuff markers');
 ok(combatDazeFactor({...e,boss:true})===1,'Boss slow immunity');ok(combatDazeFactor(e,{fightT:e.dazeUntil})===1,'Daze expires');
 h.martial.rage=100;ok(martialCast('provoke'),'Real taunt cast');ok(martialTaunted(e),'Taunt does not require doctrine conversion');
 ok(warlordForcedTarget(e)===h,'Enemy target forced to Warlord');ok(h.martial.cooldowns.provoke>0,'Independent cooldown');
 combatStatusDraw(ctx);
 // User-visible manual direction and hover regression.
 WarlordControls.attack('manual');h.martial.storm=null;h.martial.charge=null;h.cd=0;WarlordPrecision.clear(h);h.martial.direction={x:1,y:0};h.facing=1;
 const front={...e,x:h.x+25,y:h.y,hp:10000,maxHp:10000},back={...e,x:h.x-25,y:h.y,hp:10000,maxHp:10000};
 S.enemies=[front,back];S.aimP={x:back.x,y:back.y};tacticalAllowHover();tacticalTick(performance.now(),true);ok(document.getElementById('unitInspector').hidden,'No enemy popup while Warlord active');
 const before=front.hp;ok(WarlordPrecision.strike({x:back.x,y:back.y}),'Manual attack with cursor behind');
 const swing=WarlordPrecision.visual(h);ok(swing.dir.x>.99&&h.facing===1,'Manual direction does not follow cursor');
 WarlordPrecision.step(h,talentHeroStats(h),swing.timing.contact+.001);ok(front.hp<before&&back.hp===10000,'Only forward enemy hit');
 WarlordPrecision.clear(h);h.cd=0;h.martial.direction={x:1,y:0};S.enemies=[back];ok(WarlordPrecision.strike(),'Empty forward swing allowed');const miss=WarlordPrecision.visual(h);WarlordPrecision.step(h,talentHeroStats(h),miss.timing.contact+.001);ok(back.hp===10000,'No backwards damage');
 // Three empty swings advance the same animation sequence without damage or rage.
 HeavyBlade.resetChain(h);WarlordPrecision.clear(h);S.enemies=[];const rage=h.martial.rage;
 for(let stage=1;stage<=3;stage++){h.cd=0;h.martial.direction={x:1,y:0};ok(WarlordPrecision.strike(),'Empty swing '+stage);const a=WarlordPrecision.visual(h);ok(a.timing.stage===stage,'Correct empty stage '+stage);WarlordPrecision.step(h,talentHeroStats(h),a.timing.contact+.001);ok(!a.hit,'Empty strike no hit');WarlordPrecision.clear(h);}
 ok(HeavyBlade.timing(h).stage===1&&h.martial.rage===rage,'Empty combo loops without rage');
 const d=talentHeroStats(h),near={...e,x:h.x+20,y:h.y+30,hp:10000},rear={...e,x:h.x-20,y:h.y,hp:10000};S.enemies=[near,rear];const assist=WR31_COMBO.assistedDirection(h,S.enemies,d,{x:1,y:0});ok(assist.y>.1&&Math.atan2(assist.y,assist.x)<=25*Math.PI/180+.001,'Limited nearby aim correction');ok(WR31_COMBO.assistedDirection(h,[rear],d,{x:1,y:0}).x===1,'No rear snap');ok(WR31_COMBO.stage(1).arc>110*Math.PI/180&&WR31_COMBO.rules.rangeBonus===18,'Wider cone and reach');
 h.cd=0;h.martial.direction={x:1,y:0};ok(WarlordPrecision.strike(),'Assisted strike');const smart=WarlordPrecision.visual(h);WarlordPrecision.step(h,d,smart.timing.contact+.001);ok(near.hp<10000&&rear.hp===10000,'Assist hits nearby frontal target, not rear');
 // The first strike closes a tiny gap in simulation time before contact.
 HeavyBlade.resetChain(h);WarlordPrecision.clear(h);h.cd=0;h.x=250;h.y=130;h.martial.direction={x:1,y:0};h.facing=1;
 const reach=d.range+d.radius+8,foe={...e,r:8,x:h.x+reach+10,y:h.y,hp:10000,maxHp:10000};S.enemies=[foe];const origin=h.x,rageBefore=h.martial.rage;
 ok(WarlordPrecision.strike(),'Approach strike accepted');const dash=WarlordPrecision.visual(h);ok(dash.approach?.distance===12,'Closes only missing gap plus margin');ok(h.x===origin,'No instant teleport');
 WarlordPrecision.step(h,d,dash.approach.duration/2);ok(h.x>origin&&h.x<origin+12&&foe.hp===10000,'Partial eased movement before impact');
 WarlordPrecision.step(h,d,dash.timing.contact+.001);ok(foe.hp<10000&&h.x-origin<=18&&h.x-origin>=10,'Contact after bounded motion');
 WarlordPrecision.clear(h);h.cd=0;const after=h.x;foe.x=h.x+reach+9;foe.hp=10000;ok(WarlordPrecision.strike(),'Second strike allowed');const second=WarlordPrecision.visual(h);ok(second.timing.stage===2&&!second.approach,'No lunge on second attack');WarlordPrecision.step(h,d,second.timing.contact+.001);ok(h.x===after&&foe.hp===10000,'Second swing cannot bridge distance');
 HeavyBlade.resetChain(h);WarlordPrecision.clear(h);h.cd=0;h.martial.direction={x:1,y:0};foe.x=h.x+reach+30;ok(WarlordPrecision.strike(),'Far target swing allowed');const farSwing=WarlordPrecision.visual(h);ok(!farSwing.approach,'No distant chasing');WarlordPrecision.step(h,d,farSwing.timing.contact+.001);ok(h.x===after,'Far target does not move hero');
 HeavyBlade.resetChain(h);WarlordPrecision.clear(h);h.cd=0;foe.x=h.x+reach-2;ok(WarlordPrecision.strike(),'In range swing');ok(!WarlordPrecision.visual(h).approach,'In range has no lunge');
 // One real pointer press starts all three stages; release ends repetition.
 HeavyBlade.resetChain(h);WarlordPrecision.clear(h);h.cd=0;h.martial.direction={x:1,y:0};S.enemies=[];heroStopMove(h);
 const rect=cv.getBoundingClientRect();cv.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,buttons:1,pointerId:19,clientX:rect.left+250*scale,clientY:rect.top+130*scale}));
 ok(heroHeldStrike?.hero===h,'Held input registered');for(let n=1;n<=3;n++){const a=WarlordPrecision.visual(h);ok(a?.timing.stage===n,'Held stage '+n);WarlordPrecision.step(h,talentHeroStats(h),a.timing.contact+.001);WarlordPrecision.clear(h);h.cd=0;if(n<3)heroAdvance(.001);}
 document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,button:0,buttons:0,pointerId:19}));ok(!heroHeldStrike,'Pointer release clears hold');heroAdvance(.001);ok(!WarlordPrecision.visual(h),'No repeat after release');
 WarlordControls.attack('auto');WarlordPrecision.clear(h);h.status='throne';S.enemies=[back];S.aimP={x:back.x,y:back.y};tacticalAllowHover();ok(tacticalHovered()===back,'Enemy hover still works before deployment');
 showHome();
 return true;
});assert.equal(warlordFeedback,true);checks.push('Both cooldown overlays follow simulation, show time, and gate readiness by resource');
await page.evaluate(()=>{localStorage.setItem('qa-real-profile-marker','wrong');});page.on('dialog',d=>d.accept());await page.locator('#testModeToggle').click();await page.waitForURL(u=>!u.searchParams.has('testMode'));await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
assert.equal(await page.locator('#testModeToggle').textContent(),'TEST MODE · OFF');assert.equal(await page.evaluate(()=>localStorage.getItem('qa-real-profile-marker')),'preserve');assert.equal(await page.evaluate(()=>knowledgeLearned('harvest')),false);const restored=await page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])));for(const [k,v] of Object.entries(original))if(k!=='gs14.settings')assert.equal(restored[k],v,'real storage changed: '+k);checks.push('OFF restores untouched real profile; no test unlock or save leaks');
// Real isolated spell/combination demo, including return to grimoire.
await page.evaluate(()=>chamberOpen('summoner'));await page.locator('[data-spell="fire"] summary').click();await page.locator('[data-spell="fire"] [data-arcane-demo="fire"]').click();await page.locator('#arcaneDemoPanel').waitFor({state:'visible'});await page.waitForFunction(()=>document.getElementById('arcaneDemoInfo').textContent.includes('enemies hit'),{},{timeout:20000});assert.equal(await page.evaluate(()=>S.sandbox),true);await page.locator('[data-demo-arc="exit"]').click();await page.locator('#summonerChamberView').waitFor({state:'visible'});await page.locator('#hcComboSummary [data-arcane-demo="frozen"]').click();await page.waitForFunction(()=>document.getElementById('arcaneDemoInfo').textContent.includes('Glacial Cataclysm'),{},{timeout:20000});await page.screenshot({path:dir+'/real-combo-demo.png'});await page.locator('[data-demo-arc="exit"]').click();assert.equal(await page.evaluate(()=>sandboxActive()),false);checks.push('Actual sandbox spell and combo animation, isolated return');
assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks,errors}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
