'use strict';
const fs=require('node:fs'),read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
function exact(s,a,b){if(s.split(a).length!==2)throw Error('GAME2A anchor: '+a.slice(0,120));return s.replace(a,()=>b)}
function patch(p,fn){write(p,fn(read(p)))}
patch('engine/balance-bal6b.js',s=>{
 s=exact(s,"function plan(s){if(!active(s))return null;","function plan(s){if(s?.sandbox&&s.momentumLab)return model.plan('H3',{mode:'regional',region:s.biomeId,difficulty:'normal',wave:Math.max(1,Math.min(5,s.wave)),hero:'warlord',level:1,hybridLevel:1});if(!active(s))return null;");
 s=exact(s," const result=BAL6.model.allocate(castPlan,id,cast,targets);"," const momentumBefore=momentumEnabled(S)&&heroActive()?targets.map(a=>a.e.hp):null;\n const result=BAL6.model.allocate(castPlan,id,cast,targets);");
 s=exact(s,"else hitEnemy(a.e,raw,a.c,a.o);}\n}","else hitEnemy(a.e,raw,a.c,a.o);}\n if(momentumBefore)momentumHit(id,targets,momentumBefore,token);\n}");
 return s;
});
patch('engine/game.js',s=>{
 s=exact(s,"balanceVersion:balContext.balanceVersion,damageVersion,hybridLevel,balanceLevel:1,","balanceVersion:balContext.balanceVersion,damageVersion,hybridLevel,momentumVersion:damageVersion==='H3'&&heroId==='warlord'&&query.get('momentum')!=='off'?1:0,balanceLevel:1,");
 s=exact(s,"  S.queue = S.nextQueue.map(q => ({ ...q })); S.curQueue = S.nextQueue;","  S.queue = S.nextQueue.map(q => S.momentumLab&&labPlan?BAL6.model.enemy(labPlan,q):({ ...q })); S.curQueue = S.momentumLab?S.queue.map(q=>({...q})):S.nextQueue;");
 s=exact(s,"initHeroControls();talentInitUI();","initHeroControls();talentInitUI();momentumInit();");
 return s;
});
patch('engine/martial-skills.js',s=>{
 s=exact(s,"function martialNew(h=null){return {rage:","function martialNew(h=null){return {momentum:CombatMomentum.fresh(),rage:");
 s=exact(s,"m.storm={left,pulses:Math.max(pulses,Math.min(4,1+Math.floor((2-left)/.5)))};","m.storm={left,pulses:Math.max(pulses,Math.min(4,1+Math.floor((2-left)/.5))),momentumResolved:storm.momentumResolved===true};if(typeof storm.balCastKey==='string'&&/^object:\\d+$/.test(storm.balCastKey))m.storm.balCastKey=storm.balCastKey;");
 s=exact(s,"dx:dir.x,dy:dir.y};\n }\n return m;","dx:dir.x,dy:dir.y,momentumDistance:martialClamp(charge.momentumDistance,0,200)};\n }\n return m;");
 s=exact(s,"  if(c.left<=1e-7)m.charge=null;","  if(momentumEnabled(S))c.momentumDistance=(c.momentumDistance||0)+Math.hypot(h.x-x,h.y-y);\n  if(c.left<=1e-7){if(momentumEnabled(S))momentumApply(h,{kind:'dash',distance:c.momentumDistance||0});m.charge=null;}");
 return s;
});
patch('engine/heroes.js',s=>{
 s=exact(s,"h.martial=martialNormalize(old.martial,h.facing,h);","h.martial=martialNormalize(old.martial,h.facing,h);h.martial.momentum=CombatMomentum.normalize(old.martial?.momentum,state.fightT||0);");
 s=exact(s,"martialRender(h);\n if(typeof warlordHudFitSchedule","martialRender(h);momentumRender(h);\n if(typeof warlordHudFitSchedule");
 return s;
});
patch('engine/sandbox.js',s=>{
 s=exact(s," const p=sandboxParked;sandboxParked=null;"," const wasMomentumLab=S.momentumLab;const p=sandboxParked;sandboxParked=null;");
 s=exact(s," $('#saveStatus').textContent=p.status;renderSandbox();"," if(wasMomentumLab){labPlan=null;if(S?.phase==='fight')balBegin(S,true);}\n $('#saveStatus').textContent=p.status;renderSandbox();");
 s=exact(s,"function sandboxResetBattle(message='Battle reset.'){\n if(!sandboxActive())return;","function sandboxResetBattle(message='Battle reset.'){\n if(!sandboxActive())return;if(S.momentumLab){labPlan=null;delete S.balLedger;}");
 s=exact(s,"function renderSandbox(){","function renderSandbox(){\n momentumLabControls();");
 return s;
});
patch('index.html',s=>{
 s=exact(s,'content="GAME.1B Hybrid Preview H3"','content="GAME.2A Combat Momentum Preview"');
 s=exact(s,'<script src="engine/balance-bal6b.js?v=game1b-h3"></script>','<script src="engine/combat-momentum.js?v=game2a1"></script><script src="engine/momentum-runtime.js?v=game2a1"></script><script src="engine/balance-bal6b.js?v=game2a1"></script>');
 s=exact(s,'<div id="heroRageFill"></div></div></div>','<div id="heroRageFill"></div></div><div id="momentumHud" hidden title="3 damaging hits in 4s, then an offensive skill refunds 8 Rage. Dash primes the next hit."><meter min="0" max="3" value="0" aria-label="Combat momentum"></meter><span>Momentum 0/3</span></div></div>');
 s=exact(s,'<section id="academyTask" hidden>','<div id="momentumLabTools" hidden><b>COMBAT MOMENTUM LAB · H3</b><button type="button" data-momentum="wave">Wave 3</button><button type="button" data-momentum="boss">Boss</button><button type="button" data-momentum="toggle">Momentum: ON</button><small>Deploy Q · basic hits build 3 points · use an offensive skill to refund Rage.</small></div><section id="academyTask" hidden>');
 s=exact(s,'<nav class="g61-home-secondary" aria-label="Training and settings">','<nav class="g61-home-secondary" aria-label="Training and settings"><button type="button" class="g61-button" data-g61-art="choose" id="momentumLabOpen"><span class="g61-picture"><span class="g61-label">Momentum Lab</span></span></button>');
 s=exact(s,'</head>','<style>#momentumHud:not([hidden]){display:flex;gap:4px;align-items:center;flex-wrap:wrap;font:700 10px/1.15 system-ui,sans-serif;color:#ead19c}#momentumHud meter{width:42px;height:8px;accent-color:#c59a56}#momentumHud meter::-webkit-meter-optimum-value{background:#c59a56}#momentumLabTools:not([hidden]){display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:7px;color:#e4c894;background:#211d19}#momentumLabTools small{flex:1 1 100%}#momentumLabTools button{color:inherit;background:#382f24;border:1px solid #a0814f;border-radius:4px;padding:5px 8px;cursor:pointer}</style></head>');
 for(const f of ['game','heroes','martial-skills','sandbox'])s=s.replace(new RegExp('(src="engine/'+f+'\\.js)\\?[^"]+"'),'$1?v=game2a1"');
 return s;
});
console.log('GAME.2A preview built from unchanged H3 damage model');
