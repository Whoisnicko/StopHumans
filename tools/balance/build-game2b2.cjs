'use strict';
const fs=require('node:fs'),read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
function exact(s,a,b){if(s.split(a).length!==2)throw Error('GAME2B2 anchor '+a.slice(0,120));return s.replace(a,()=>b)}
function patch(p,fn){write(p,fn(read(p)))}
patch('engine/magic.js',s=>{
 s=exact(s,"let magicOwner=null,","let magicCastStyle='ritual',magicOwner=null,");
 s=exact(s,"function magicAllowed(id){return heroUsesMagic(S)&&(!!S.sandbox||knowledgeLearned(id));}","function magicAllowed(id){return heroUsesMagic(S)&&(!!S.sandbox||knowledgeLearned(id))&&(!dualEnabled(S)||S.spellLoadout?.includes(id));}");
 s=exact(s,"function magicAvailable(id){const m=magicData(),d=SPELL_DATA[id];return !!(m&&d&&magicAllowed(id)&&(m.infinite||m.mana+1e-6>=d.mana)&&(m.noCooldown||m.cooldowns[id]<=1e-6));}","function magicAvailable(id,style=magicCastStyle){const m=magicData(),d=SPELL_DATA[id];return !!(m&&d&&magicAllowed(id)&&(dualEnabled(S)&&style==='ritual'||m.infinite||m.mana+1e-6>=d.mana)&&(m.noCooldown||m.cooldowns[id]<=1e-6));}");
 s=exact(s,"magicReadyAt=performance.now()+MAGIC_RECOVERY_MS;","magicReadyAt=performance.now()+(dualEnabled(S)&&magicCastStyle==='quick'?DualCasting.quickRecovery:MAGIC_RECOVERY_MS);");
 s=exact(s,"if(!Object.keys(SPELL_DATA).some(magicAvailable))","magicCastStyle='ritual';if(!Object.keys(SPELL_DATA).some(id=>magicAvailable(id,'ritual')))");
 s=exact(s,"if(!magicAllowed(id)){magicCancel(d.name+' is sealed. '+knowledgeHint(id));return false;}","if(!magicAllowed(id)){magicCancel(d.name+(dualEnabled(S)&&!S.spellLoadout.includes(id)?' is not equipped.':' is sealed. '+knowledgeHint(id)));return false;}");
 s=exact(s," magicSync();if(!S?.sandbox||academyActive()||!magicCanInteract()||!magicAvailable(id))return false;\n if(!magicActive()&&!magicBegin(now))return false;"," magicSync();if((!dualEnabled(S)&&!S?.sandbox)||academyActive()||!magicCanInteract()||!magicAvailable(id,'quick')||now<magicReadyAt)return false;\n if(!dualEnabled(S)){if(!magicActive()&&!magicBegin(now))return false;}else{audioInit();if(S.aim!==null){S.aim=null;renderHand();}S.aimP=null;S.sel=null;tacticalClearEnemy();tacticalHide();cv.style.cursor='crosshair';}\n magicCastStyle='quick';");
 s=exact(s," · sandbox quick aim · choose a target."," · quick aim · choose a target.");
 s=exact(s,"if(!m.infinite)m.mana=Math.max(0,m.mana-d.mana);","if(!m.infinite&&!(dualEnabled(S)&&magicCastStyle==='ritual'))m.mana=Math.max(0,m.mana-d.mana);");
 s=exact(s,"magicCancel(name+' · '+outcome);","magicCancel(name+' · '+(dualEnabled(S)&&magicCastStyle==='ritual'?'Ritual · 0 MP · ':'')+outcome);");
 s=exact(s,"!Object.keys(SPELL_DATA).some(magicAvailable)","!Object.keys(SPELL_DATA).some(id=>magicAvailable(id,'ritual'))");
 s=exact(s,"active?'TIME ×0.3 · '+","active?(dualEnabled(S)&&magicCastStyle==='quick'?'QUICK AIM · ':'TIME ×0.3 · ')+");
 s=exact(s,"const list=magicEl('magicSpells'),defs=RUNE_DEFS.filter(d=>magicAllowed(d.id)),","const dual=dualEnabled(S);const list=magicEl('magicSpells'),defs=dual?S.spellLoadout.map(magicDef).filter(Boolean):RUNE_DEFS.filter(d=>magicAllowed(d.id)),");
 s=exact(s,"const tag=S.sandbox&&!academyActive()?'button':'span',data=S.sandbox&&!academyActive()?","const tag=(dual||S.sandbox&&!academyActive())?'button':'span',data=(dual||S.sandbox&&!academyActive())?");
 s=exact(s,"title=\"Sandbox: aim '+d.name+' without drawing\"","title=\"Aim '+d.name+' without drawing\"");
 s=exact(s,"'+runeGlyph(d)+'<span><b>'+d.name","'+(dual?'<kbd>'+(S.spellLoadout.indexOf(d.id)+1)+'</kbd>':'')+runeGlyph(d)+'<span><b>'+d.name");
 s=exact(s,"ready=magicAvailable(id);el.classList.toggle('ready',ready);","ready=magicAvailable(id,'quick');el.classList.toggle('ready',ready);el.classList.toggle('combo-ready',dual&&loadoutComboReady(id));");
 s=exact(s,"if(S.sandbox){el.disabled=!ready","if(dual||S.sandbox){el.disabled=!ready");
 s=exact(s," resonanceRender();if(S.sandbox)magicRenderSandbox();"," loadoutFillRender();const equip=document.getElementById('spellLabEquip');if(equip)equip.disabled=S.phase!=='prep';resonanceRender();if(S.sandbox)magicRenderSandbox();");
 s=exact(s,"  if(!magicActive()&&e.key.toLowerCase()!=='q')return;","  if(dualEnabled(S)&&!menuOpen&&!e.target.closest?.('input,select,textarea,[contenteditable],dialog')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^Digit[1-6]$/.test(e.code)){const i=Number(e.code.slice(-1))-1;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.shiftKey){if(magicActive())magicCancel();if(['prep','fight'].includes(S.phase)&&$('#ov').hidden&&$('#ov2').hidden)useCard(i);}else if(i<5&&S.phase==='fight'&&S.spellLoadout[i])magicQuickSelect(S.spellLoadout[i]);return;}\n  if(!magicActive()&&e.key.toLowerCase()!=='q')return;");
 s=exact(s,"consume(e);if(e.button!==0&&e.pointerType==='mouse')return;","consume(e);if(e.button!==0&&e.pointerType==='mouse'){if(e.button===2)magicCancel();return;}");
 return s;
});
patch('engine/game.js',s=>{
 s=exact(s,"  setResult('Choose your relic', '');","  loadoutInitRun(S);setResult('Choose your relic', '');");
 // after campaign metadata initialized: before first UI entry; locate next exact anchor in source
 s=exact(s,"  S.nextQueue = balQueue(rollWave(S.wave,biomeId(S),campaignDifficulty(S)),S);","  loadoutInitRun(S);S.nextQueue = balQueue(rollWave(S.wave,biomeId(S),campaignDifficulty(S)),S);");
 s=exact(s,"knowledgeFromSave(v,true);talentFromSave(v,true);","knowledgeFromSave(v,true);loadoutInitRun(S);talentFromSave(v,true);");
 s=exact(s,"if(magicActive())dt*=MAGIC_SLOW;","if(magicActive()&&!(dualEnabled(S)&&magicCastStyle==='quick'))dt*=MAGIC_SLOW;");
 s=exact(s,"  if (/^[1-6]$/.test(e.key)) { useCard(+e.key - 1); return; }","  if(dualEnabled(S)&&/^Digit[1-6]$/.test(e.code)){if(e.shiftKey)useCard(Number(e.code.slice(-1))-1);return;}\n  if (/^[1-6]$/.test(e.key)) { useCard(+e.key - 1); return; }");
 s=exact(s,"resonanceInit();","resonanceInit();loadoutInit();");
 s=exact(s,"fight ? 'Click a card to cast'","fight ? (dualEnabled(S)?'Click or Shift+1–6 to cast':'Click a card to cast')");
 return s;
});
patch('engine/heroes.js',s=>exact(s," if(validSave(loadedSave)){document.getElementById('confirmHeroName').textContent=HERO_CLASSES[id].name;front('confirmView');return true;}\n launchNew(id);return true;"," loadoutOpen('campaign');return true;"));
patch('engine/resonance-runtime.js',s=>exact(s,"S.resonanceLab=true;S.resonanceMode=true;","S.resonanceLab=true;S.resonanceMode=true;loadoutInitRun(S);"));
patch('index.html',s=>{
 s=exact(s,'content="GAME.2B.1 Resonance Feedback · H3"','content="GAME.2B.2 Dual Casting · H3"');
 s=exact(s,'<script src="engine/arcane-resonance.js?v=game2b1"></script>','<script src="engine/dual-casting.js?v=game2b3"></script><script src="engine/spell-loadout.js?v=game2b3"></script><script src="engine/arcane-resonance.js?v=game2b1"></script>');
 s=exact(s,'<div id="resonanceHud" hidden','<div id="spellFill" hidden></div><div id="resonanceHud" hidden');
 s=exact(s,'<b>ARCANE RESONANCE LAB · H3</b>','<b>ARCANE RESONANCE LAB · H3</b><button type="button" id="spellLabEquip">Choose 5 spells</button>');
 const form='<p class="menu-small">Choose up to five learned spells. Selection is fixed for the campaign; newly learned spells may fill empty slots. 1–5 quick cast · Q ritual, 0 MP · Shift+1–6 cards.</p><div class="loadout-list" data-loadout-list></div><p data-loadout-status role="status"></p><button type="button" class="btn primary" data-loadout-confirm>Confirm spell loadout</button>';
 s=exact(s,'<div class="front-view menu-card" id="talentView"','<div class="front-view menu-card" id="spellLoadoutView" hidden><div class="eyebrow">ARCANE LOADOUT</div><h2>Choose your spells</h2>'+form+'<button class="btn" data-front="back">← Back</button></div><div class="front-view menu-card" id="talentView"');
 s=exact(s,'</head>','<style>.loadout-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.loadout-choice{display:flex;align-items:center;gap:8px;text-align:left;min-width:0}.loadout-choice svg{width:30px;height:30px;flex:none}.loadout-choice small{display:block;font-size:11px}.loadout-choice[aria-pressed=true]{border-color:#d4b77b;background:#384053}.loadout-choice:disabled{opacity:.45}.magic-spell kbd{font-size:11px;color:#ffe0a4}.magic-spell.combo-ready{outline:2px solid #d8bb79;box-shadow:0 0 12px #d8bb7966}.magic-spell.combo-ready small{color:#ffe0a4}#spellLoadoutDialog{max-width:min(92vw,650px);color:#e9e4d8;background:#1d2430;border:1px solid #8b7955;border-radius:10px;padding:20px}#spellLoadoutDialog::backdrop{background:#0009}#spellFill:not([hidden]){display:flex;flex-wrap:wrap;gap:3px}#spellFill button{font-size:10px}</style></head>');
 s=exact(s,'<script src="engine/original-ui-art.js','<dialog id="spellLoadoutDialog"><h2>Resonance Lab · Choose five spells</h2>'+form.replace('Selection is fixed for the campaign; newly learned spells may fill empty slots.','Change your loadout before each test.')+'<button type="button" class="btn" id="spellLoadoutClose">Cancel</button></dialog><script src="engine/original-ui-art.js');
 for(const f of ['game','heroes','magic','resonance-runtime'])s=s.replace(new RegExp('(src="engine/'+f+'\\.js)\\?[^"]+"'),'$1?v=game2b3"');
 return s;
});
console.log('GAME.2B.2 built');
