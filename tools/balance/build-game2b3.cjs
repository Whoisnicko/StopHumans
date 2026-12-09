'use strict';
const fs=require('node:fs'),read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
function exact(s,a,b){if(s.split(a).length!==2)throw Error('GAME2B3 anchor '+a.slice(0,120));return s.replace(a,()=>b);}
function patch(p,fn){write(p,fn(read(p)))}
patch('engine/spell-effects.js',s=>{
 s=exact(s,"function spellAdvance(dt){\n spellBurnAdvance(dt);","function spellAdvance(dt){\n cataclysmStep(dt);spellBurnAdvance(dt);");
 s=exact(s,"return e.kind==='frostSentinel'?frostSlowResistance(e,factor):factor;","return Math.min(e.kind==='frostSentinel'?frostSlowResistance(e,factor):factor,cataclysmSpeed(e));");
 s=exact(s,"resonanceAfter('fire',resonanceBefore)","resonanceAfter('fire',resonanceBefore,target)");
 s=exact(s,"  sfx('arcaneShield');return (primary?capacity+' shield HP · '+d.duration+'s.':'Stronger primary shield retained.')+(nearby?' '+nearby+' nearby guardians shielded.':'');","  const reaction=primary||nearby?resonanceAfter('barrier',resonanceCapture(S.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-u.x,e.y-u.y)<=180)),u):'';sfx('arcaneShield');return (primary?capacity+' shield HP · '+d.duration+'s.':'Stronger primary shield retained.')+(nearby?' '+nearby+' nearby guardians shielded.':'')+reaction;");
 s=exact(s,"function spellDraw(){\n if(!S||S.phase!=='fight')return;","function spellDraw(){\n if(!S||S.phase!=='fight')return;cataclysmDraw();");
 return s;
});
patch('engine/game.js',s=>{
 s=exact(s,"function moveHuman(e,dx,dy,dt){ if(!dx&&!dy)return;","function moveHuman(e,dx,dy,dt){ if(!dx&&!dy)return;const ice=cataclysmWall(e,dx);if(ice&&dx<0){dx=Math.max(dx,ice.x+e.r+7-e.x);if(dx>0)dx=0;}");
 s=exact(s,"    if (bossAdvance(e,dt)){","    if(spellTimeLeft(e.arcaneFreezeUntil)>0){frostClearMotion(e);e.kbv=0;continue;}\n    if(cataclysmWallContact(e))continue;\n    if (bossAdvance(e,dt)){");
 // Preserve the original freeze behavior outside the cataclysm-enabled class.
 s=exact(s,"if(spellTimeLeft(e.arcaneFreezeUntil)>0){frostClearMotion(e);e.kbv=0;continue;}","if(cataclysmEnabled()&&cataclysmZones().some(z=>z.id==='frozen')&&spellTimeLeft(e.arcaneFreezeUntil)>0){frostClearMotion(e);e.kbv=0;continue;}");
 return s;
});
patch('engine/spell-loadout.js',s=>exact(s,"(id==='lightning'&&(resonanceMarks(e,now).frost||resonanceMarks(e,now).harvest))","(id==='lightning'&&(resonanceMarks(e,now).frost||resonanceMarks(e,now).harvest))||(id==='barrier'&&resonanceMarks(e,now).frost)"));
patch('index.html',s=>{
 s=exact(s,'content="GAME.2B.2 Dual Casting · H3"','content="GAME.2B.3 Arcane Cataclysms · H3"');
 s=exact(s,'<script src="engine/arcane-resonance.js?v=game2b1"></script>','<script src="engine/cataclysm-rules.js?v=game2b4"></script><script src="engine/cataclysm-runtime.js?v=game2b4"></script><script src="engine/arcane-resonance.js?v=game2b4"></script>');
 s=exact(s,'</head>','<style>#resonanceNotice:not([hidden]){position:fixed!important;z-index:2147483000!important;transform:translate(-50%,-50%);top:50%;left:50%;padding:18px 30px;max-width:94vw;min-width:min(340px,80vw);border:2px solid var(--reaction-color,#8be9ff);background:radial-gradient(ellipse at center,#26344aee,#10131df5);box-shadow:0 0 28px var(--reaction-color,#8be9ff),inset 0 0 20px #ffffff22;pointer-events:none;overflow:hidden}#resonanceNotice strong{color:var(--reaction-color,#8be9ff)!important;font-size:clamp(22px,4.4vw,54px);letter-spacing:.06em;text-shadow:0 0 9px var(--reaction-color,#8be9ff),0 3px 5px #000}#resonanceNotice span{color:white;font-size:clamp(12px,1.8vw,19px);letter-spacing:.07em}#resonanceNotice[data-type="ready"]{min-width:0;padding:9px 16px;box-shadow:0 0 12px #8be9ff66}#resonanceNotice[data-type="ready"] strong{font-size:clamp(17px,2.5vw,27px)}#resonanceNotice[data-type="reaction"].reaction-pop{animation:cataclysm-pop .44s cubic-bezier(.2,.9,.3,1) both}#resonanceNotice[data-type="reaction"]::before{content:"";position:absolute;inset:-100%;background:linear-gradient(105deg,transparent 42%,#fff3 50%,transparent 58%);animation:cataclysm-sweep .85s ease-out both;pointer-events:none}@keyframes cataclysm-pop{0%{transform:translate(-50%,-50%) scale(.72);opacity:.15}60%{transform:translate(-50%,-50%) scale(1.05);opacity:1}100%{transform:translate(-50%,-50%) scale(1);opacity:1}}@keyframes cataclysm-sweep{0%{transform:translateX(-65%)}100%{transform:translateX(65%)}}@media(prefers-reduced-motion:reduce){#resonanceNotice,#resonanceNotice::before{animation:none!important}}body.reduce-motion #resonanceNotice,body.reduce-motion #resonanceNotice::before{animation:none!important}</style></head>');
 s=exact(s,'Frost → Lightning · Grasp → Fire · Harvest → Fire/Lightning.','Frost → Lightning: Glacial Cataclysm · Grasp → Fire: Infernal Maelstrom · Harvest → Lightning: Event Horizon · Harvest → Fire: Soul Nova · Frost → Barrier near marked foes: Frozen Citadel.');
 for(const f of ['resonance-runtime','spell-effects','spell-loadout','game'])s=s.replace(new RegExp('(src="engine/'+f+'\\.js)\\?[^"]+"'),'$1?v=game2b4"');
 return s;
});
console.log('GAME.2B.3 built');
