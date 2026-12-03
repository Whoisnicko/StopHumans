'use strict';
const fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path');
const read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
function exact(s,a,b){if(s.split(a).length!==2)throw Error('BAL6B anchor: '+a.slice(0,120));return s.replace(a,()=>b)}
function patch(p,fn){write(p,fn(read(p)))}
const integrated=require('../balance/integrated-candidate.cjs').createIntegrated(read);
const ids=['core.cjs','hero-candidate.cjs','integrated-candidate.cjs','journey-bal5a.cjs'],modules='{'+ids.map(id=>JSON.stringify('./'+id)+':function(require,module,exports){\n'+read('tools/balance/'+id)+'\n}').join(',')+'}';
const data=Object.fromEntries(['docs/balance/wave-matrix.csv','tools/balance/config-v1.json'].map(p=>[p,read(p)]));
write('engine/balance-bal6b.js',read('tools/balance/bal6b-runtime.template.js').replace('__BAL_MODULES__',()=>modules).replace('__BAL_DATA__',()=>JSON.stringify(data)));
// Apply the actual lab damage/cast instrumentation, but not the headless browser shims.
for(const p of ['engine/heroes.js','engine/martial-skills.js','engine/spell-effects.js','engine/game.js'])patch(p,s=>integrated.instrument(p,s));
patch('engine/game.js',s=>{
 s=exact(s,"  S = {\n    guardianBalance:","  balContext={balanceVersion:!sandbox&&maxWaves===5?'J-6B':null,sandbox,biomeId:region,wave:1,campaign:{maxWaves,difficulty},progression,balanceLevel:1,hero:{classId:heroId}};labPlan=null;\n  S = {\n    balanceVersion:balContext.balanceVersion,balanceLevel:1,balArtifactWaves:{},guardianBalance:");
 s=exact(s,"  S.progression=progression;","  balContext=null;S.progression=progression;");
 s=exact(s,"routeEconomy:1,emberEconomy:1","routeEconomy:maxWaves===5?2:1,emberEconomy:1");
 s=s.split("S.nextQueue = rollWave(S.wave,biomeId(S),campaignDifficulty(S));").join("S.nextQueue = balQueue(rollWave(S.wave,biomeId(S),campaignDifficulty(S)),S);");
 s=exact(s,"return guardianForgeStats(guardianBalanceStats(infusionStats({ hp:Math.round(hp), dmg:Math.round(dmg), cd, range, splash },u)),type,state);","return balGuardian(guardianForgeStats(guardianBalanceStats(infusionStats({ hp:Math.round(hp), dmg:Math.round(dmg), cd, range, splash },u)),type,state),type,lvl,u,state);");
 s=exact(s,"  S.phase = 'fight'; heroResetWave();","  balBegin(S);S.phase = 'fight'; heroResetWave();");
 s=exact(s,"function altarBreach(e){if(e.hp<=0||e.breached)return;","function altarBreach(e){if(e.hp<=0||e.breached)return;if(labPlan&&e.boss){e.x=WALL_X+e.r+2;if((e.labSiegeNext||0)<=S.fightT){e.labSiegeNext=S.fightT+labPlan.siegeSeconds;hitAltar(1);}return;}");
 s=exact(s,"  hitEnemy(e, d, 'soul', { pierce:true, kb:40 });","  hitEnemy(e, labPlan?d*labPlan.altar*(e.boss?.65:1):d, 'soul', { pierce:true, kb:40 });");
 s=exact(s,"S.enemies.forEach(e => { if (dist(e, z) <= z.r + e.r) damage(e, z.dps * dt, { quiet:true, pierce:true }); });","if(labPlan)labZoneBatch(z,dt);else S.enemies.forEach(e => { if (dist(e, z) <= z.r + e.r) damage(e, z.dps * dt, { quiet:true, pierce:true }); });");
 s=exact(s,"  S.gold += 3;\n  return `No space: ${NAMES[type]} left 3 souls behind`;","  const overflow=BAL6.overflow(S);S.gold += overflow;\n  return `No space: ${NAMES[type]} left ${overflow} souls behind`;");
 s=exact(s,"&& !toBench(lu)) S.gold += 3;","&& !toBench(lu)) S.gold += BAL6.overflow(S);");
 s=exact(s,"function doMerge(target, src, chosenInfusion){","function doMerge(target, src, chosenInfusion){\n  if(!BAL6.mergeAllowed(S,target,src)){setResult('Field full','Stack in reserve or buy a field slot first.');return false;}");
 s=exact(s,"if (!st.ok && st.why === 'ocupado' && mergeable(st.hit, u)) return { kind:'merge', target:st.hit };","if (!st.ok && st.why === 'ocupado' && mergeable(st.hit, u)) return BAL6.mergeAllowed(S,st.hit,u)?{kind:'merge',target:st.hit}:{kind:'bad',msg:'Field full. Stack in reserve or buy a slot.'};");
 s=exact(s,"function endWave(){\n  heroResetWave();","function endWave(){\n  labPlan=null;delete S.balLedger;heroResetWave();");
 s=exact(s,"  S.wave++;\n  // Map-bound wolves","  S.wave++;\n  // Map-bound wolves");
 s=exact(s,"s.hero=heroNormalize(s,v.worldWidth);","balContext=s;try{s.hero=heroNormalize(s,v.worldWidth);}finally{balContext=null;}s.balArtifactWaves=s.balArtifactWaves||{};");
 s=exact(s," S=s;knowledgeFromSave(v,true);"," S=s;labPlan=null;if(S.phase==='fight')balBegin(S,true);knowledgeFromSave(v,true);");
 // Preserve approved production audio hooks, using exact anchors.
 s=exact(s,"  const variant=audio69Pick(name),[pitch,level,length]=AUDIO69.variants[variant];","  if(typeof AUDIO4!=='undefined'&&AUDIO4.play(name,AU,audio68Track))return;\n  const variant=(typeof AUDIO4!=='undefined'?AUDIO4.originalVariant(name):null)??audio69Pick(name),[pitch,level,length]=AUDIO69.variants[variant];");
 return s;
});
patch('engine/warlord-talents.js',s=>exact(s,"return typeof armoryHeroStats==='function'?armoryHeroStats(d,h):d;","return balHeroStats(typeof armoryHeroStats==='function'?armoryHeroStats(d,h):d,h);"));
patch('engine/heroes.js',s=>exact(s,"function heroDamageTarget(u,amount){","function heroDamageTarget(u,amount){\n if(labPlan&&heroIsTarget(u))amount*=labPlan.incomingHero;"));
patch('engine/campaign-save.js',s=>exact(s,"routeEconomy:m.id===id&&m.routeEconomy===1?1:0","routeEconomy:m.id===id&&[1,2].includes(m.routeEconomy)?m.routeEconomy:0"));
patch('engine/journey.js',s=>{
 s=exact(s,"function generate(seed,maxWaves=10){const rand=random(seed);","function generate(seed,maxWaves=10,version=1){if(version===2&&maxWaves===5)return BAL6.routeRows(seed,maxWaves).map(n=>['sanctuary',n.unknown].map((id,k)=>({...types.find(t=>t.id===id),name:k?(n.merchant?'Hades encounter':'Unknown Path'):'Soul Fountain',id:'w'+n.w+'-'+(k?'r':'l'),wave:n.w,side:k,journey2:true,merchant:n.merchant&&k===1})));const rand=random(seed);");
 s=exact(s,"const options=(seed,done,maxWaves=10)=>generate(seed,maxWaves)","const options=(seed,done,maxWaves=10,version=1)=>generate(seed,maxWaves,version)");
 s=exact(s,"S.campaign?.routeEconomy===1","[1,2].includes(S.campaign?.routeEconomy)");
 s=exact(s,"+n.wave*7+n.side*3"," +n.wave*7+(n.journey2?0:n.side*3)");
 s=exact(s,"return n?(ROUTE_REWARDS[n.icon][kind+'Discount']||0):0;","return n?(n.journey2&&kind==='artifact'?0:ROUTE_REWARDS[n.icon][kind+'Discount']||0):0;");
 s=exact(s," const d=ROUTE_REWARDS[n.icon];\n if(d.recruit)"," const d=ROUTE_REWARDS[n.icon];\n if(n.journey2&&n.side===1&&!journeySelected())return n.merchant?'3 Souls · 3 artifacts offered · choose one':'Uncertain reward · no forced damage or cost';\n if(d.recruit)");
 s=exact(s,"+d.overflow+' souls if no space'","+BAL6.overflow(S)+' souls if no space'");
 s=exact(s,"if(d.artifactDiscount)return '+'+d.souls","if(n.journey2&&n.icon==='vault')return '+3 souls · choose one offered artifact';\n if(d.artifactDiscount)return '+'+d.souls");
 s=exact(s,"S.gold+=d.overflow;return '+'+d.overflow","S.gold+=BAL6.overflow(S);return '+'+BAL6.overflow(S)");
 s=exact(s,"Journey.options(S.campaign.seed,journeyDone(),campaignLimit())","Journey.options(S.campaign.seed,journeyDone(),campaignLimit(),S.campaign.routeEconomy)");
 s=exact(s,"Journey.generate(m.seed,limit)","Journey.generate(m.seed,limit,m.routeEconomy)");
 s=exact(s,"Blessings and Hades access remain unchanged.","Blessings, cards and scrolls remain available. Artifact encounters depend on your route.");
 return s;
});
patch('engine/shop.js',s=>{
 s=exact(s,"Object.entries(SHOP_ARTIFACTS).map(([id,a])=>{","Object.entries(SHOP_ARTIFACTS).filter(([id])=>!BAL6.active(S)||BAL6.allowed(S,id)).map(([id,a])=>{");
 s=exact(s,"||artifactOwned(id))return false;","||artifactOwned(id)||!BAL6.allowed(S,id))return false;");
 s=exact(s," S.gold-=price;(S.artifacts??=[]).push(id);"," S.gold-=price;(S.artifacts??=[]).push(id);if(BAL6.active(S))(S.balArtifactWaves??={})[S.wave-1]=id;");
 return s;
});
patch('engine/prep-undo.js',s=>{s=exact(s,"'exhaustedHowl','confirmFight'","'exhaustedHowl','confirmFight','balArtifactWaves'");return exact(s,"key==='exhaustedHowl'?(S[key]||[]):S[key]","key==='exhaustedHowl'?(S[key]||[]):key==='balArtifactWaves'?(S[key]||{}):S[key]");});
// Approved audio, copy assets/visual code without overwriting gameplay. R31 optional atlas has R3 fallback.
cp.execFileSync('git',['checkout','origin/main','--','engine/audio-approved-v4.js','docs/audio/AUDIO-4-PRODUCTION.md','docs/audio/AUDIO-4-PRODUCTION-PLAYBOOK.md']);
cp.execFileSync('git',['checkout','origin/dev/winter-regent','--','engine/winter-regent.js','engine/winter-regent-r31.js','assets/winter-regent-r3.png','assets/visual-lab/winter-regent-r3/atlas.png','assets/visual-lab/winter-regent-r3/manifest.json']);
const visual=cp.execFileSync('git',['show','origin/dev/winter-regent:engine/heroes.js'],{encoding:'utf8'});function drawRange(s){const a=s.indexOf('function heroDraw(h,'),b=s.indexOf('function heroDrawAim()',a);if(a<0||b<0)throw Error('visual anchors');return [a,b]}
patch('engine/heroes.js',s=>{let [a,b]=drawRange(s),[c,d]=drawRange(visual);return s.slice(0,a)+visual.slice(c,d)+s.slice(b)});
patch('engine/renderer.js',s=>{const v=cp.execFileSync('git',['show','origin/dev/winter-regent:engine/renderer.js'],{encoding:'utf8'});const lines=v.split('\n'),i=lines.findIndex(x=>x.includes('WINTER_REGENT.fallen'));if(i<1)throw Error('visual fallen anchor');return exact(s,lines[i-1],lines[i-1]+'\n'+lines[i]);});
patch('index.html',s=>{
 s=exact(s,'<script src="engine/warlord-talents.js?v=8d3a1&release=8d3a1"></script>','<script src="engine/balance-bal6b.js?v=bal6b1"></script><script src="engine/warlord-talents.js?v=bal6b1"></script><script src="engine/winter-regent-r31.js?v=bal6b1"></script><script src="engine/winter-regent.js?v=bal6b1"></script>');
 s=exact(s,'<script src="engine/game.js?v=8d3a1&release=8d3a1"></script>','<script src="engine/audio-approved-v4.js?v=bal6b1"></script><script src="engine/game.js?v=bal6b1"></script>');
 s=s.replace(/(<meta name="game-version" content=")[^"]+/, '$1BAL.6B RC1');
 for(const f of ['heroes','martial-skills','spell-effects','shop','journey','campaign-save','prep-undo','renderer'])s=s.replace(new RegExp('(src="engine/'+f+'\\.js)\\?[^"]+"'),'$1?v=bal6b1"');
 return s;
});
console.log('BAL.6B generated runtime; exact anchors applied.');
