'use strict';
const fs=require('node:fs'),read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
function exact(s,a,b){if(s.split(a).length!==2)throw Error('GAME2B anchor: '+a.slice(0,120));return s.replace(a,()=>b)}
function patch(p,fn){write(p,fn(read(p)))}
patch('engine/balance-bal6b.js',s=>{
 s=exact(s,"s?.sandbox&&s.momentumLab","s?.sandbox&&(s.momentumLab||s.resonanceLab)");
 s=exact(s,"hero:'warlord',level:1,hybridLevel:1});if(!active(s))","hero:s.hero.classId,level:1,hybridLevel:1});if(!active(s))");
 return s;
});
patch('engine/game.js',s=>{
 s=exact(s,"momentumVersion:damageVersion==='H3'&&heroId==='warlord'&&query.get('momentum')!=='off'?1:0,","momentumVersion:damageVersion==='H3'&&heroId==='warlord'&&query.get('momentum')!=='off'?1:0,resonanceVersion:damageVersion==='H3'&&heroId==='sorcerer'&&query.get('resonance')!=='off'?1:0,");
 s=exact(s,"S.momentumLab&&labPlan?BAL6.model.enemy(labPlan,q)","(S.momentumLab||S.resonanceLab)&&labPlan?BAL6.model.enemy(labPlan,q)");
 s=exact(s,"S.curQueue = S.momentumLab?","S.curQueue = (S.momentumLab||S.resonanceLab)?");
 s=exact(s,"S=s;labPlan=null;","resonanceRestore(s);S=s;labPlan=null;");
 s=exact(s,"momentumInit();","momentumInit();resonanceInit();");
 return s;
});
patch('engine/sandbox.js',s=>{
 s=exact(s,"const wasMomentumLab=S.momentumLab;","const wasMomentumLab=S.momentumLab||S.resonanceLab;");
 s=exact(s,"if(S.momentumLab){labPlan=null;","if(S.momentumLab||S.resonanceLab){labPlan=null;");
 s=exact(s," momentumLabControls();"," momentumLabControls();resonanceLabControls();");
 return s;
});
patch('engine/spell-effects.js',s=>{
 s=exact(s,"S.arcaneHarvestCasts={};S.arcaneHarvestSeq=0;","resonanceClear(S);S.arcaneHarvestCasts={};S.arcaneHarvestSeq=0;");
 s=exact(s,"  if(labPlan)labBatch('fire',targets.map","  const resonanceBefore=resonanceCapture(targets);\n  if(labPlan)labBatch('fire',targets.map");
 s=exact(s,"sfx('arcaneFire');return targets.length+' enemies hit · '+dmg+' damage each.'+(d.burnDuration?' Burning field '+d.burnDuration+'s.':'');","sfx('arcaneFire');return targets.length+' enemies hit.'+(d.burnDuration?' Burning field '+d.burnDuration+'s.':'')+resonanceAfter('fire',resonanceBefore);");
 s=exact(s,"  const power=masteryLightningDamage(d,S.wave);","  const resonanceBefore=resonanceCapture(chain);\n  const power=masteryLightningDamage(d,S.wave);");
 s=exact(s,"sfx('arcaneLightning');return chain.length+' enemies struck · '+power.slice(0,chain.length).join(' / ')+' damage.';","sfx('arcaneLightning');return chain.length+' enemies struck.'+resonanceAfter('lightning',resonanceBefore);");
 return s;
});
patch('engine/magic.js',s=>exact(s," if(S.sandbox)magicRenderSandbox();"," resonanceRender();if(S.sandbox)magicRenderSandbox();"));
patch('index.html',s=>{
 s=exact(s,'content="GAME.2A Combat Momentum Preview"','content="GAME.2B Hero Identity · H3"');
 s=exact(s,'<script src="engine/combat-momentum.js?v=game2a1"></script>','<script src="engine/arcane-resonance.js?v=game2b1"></script><script src="engine/resonance-runtime.js?v=game2b1"></script><script src="engine/combat-momentum.js?v=game2a1"></script>');
 s=exact(s,'<div id="magicSpells" class="magic-spells"','<div id="resonanceHud" hidden title="Frost + Lightning, Grasp + Fire, Harvest + offensive spell. Four reactions per wave.">Resonance 0/4</div><div id="magicSpells" class="magic-spells"');
 s=exact(s,'<section id="academyTask" hidden>','<div id="resonanceLabTools" hidden><b>ARCANE RESONANCE LAB · H3</b><button type="button" data-resonance="wave">Wave 3</button><button type="button" data-resonance="boss">Boss</button><button type="button" data-resonance="toggle">Resonance: ON</button><small>Frost → Lightning · Grasp → Fire · Harvest → Fire/Lightning. Aim at the same enemies before the mark expires.</small></div><section id="academyTask" hidden>');
 s=exact(s,'<nav class="g61-home-secondary" aria-label="Training and settings">','<nav class="g61-home-secondary" aria-label="Training and settings"><button type="button" class="g61-button" data-g61-art="choose" id="resonanceLabOpen"><span class="g61-picture"><span class="g61-label">Resonance Lab</span></span></button>');
 s=exact(s,'</head>','<style>#resonanceHud:not([hidden]){font:700 11px/1.3 system-ui,sans-serif;color:#bcd7ff;padding:3px 8px;overflow-wrap:anywhere}#resonanceLabTools:not([hidden]){display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:7px;color:#c3dbff;background:#181e2a}#resonanceLabTools small{flex:1 1 100%}#resonanceLabTools button{color:inherit;background:#24354a;border:1px solid #6988af;border-radius:4px;padding:5px 8px;cursor:pointer}</style></head>');
 for(const f of ['game','balance-bal6b','sandbox','spell-effects','magic'])s=s.replace(new RegExp('(src="engine/'+f+'\\.js)\\?[^"]+"'),'$1?v=game2b1"');
 return s;
});
console.log('GAME.2B built on GAME.2A; H3 damage allocation untouched');
