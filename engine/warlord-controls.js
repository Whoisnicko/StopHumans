/* GAME.2C.2I: input preference independent of version-6 skill entitlement. */
const WarlordControls=(()=>{
 const keys=Object.freeze({mouse:Object.freeze(['KeyQ','KeyW','KeyE','KeyR','Space']),keyboard:Object.freeze(['KeyQ','KeyE','KeyR','KeyF','Space'])});
 const mode=()=>prefs.warlordControls==='mouse'?'mouse':'keyboard';
 const mouse=()=>mode()==='mouse';
 const manual=()=>prefs.warlordAttack!=='auto';
 const labels=()=>keys[mode()].map(code=>code==='Space'?'Space':code.slice(3));
 // Legacy and sandbox fixed skill rows keep dash on Space. Version 6 keeps the five stored slot indexes.
 function codes(h){const k=keys[mode()];return h?.mouseCombat?k:[k[0],k[1],k[4],k[2],k[3]];}
 function label(h,i){const code=codes(h)[i];return code==='Space'?'Space':code.slice(3);}
 function skill(h,code){const i=codes(h).indexOf(code);return i<0?null:skillForSlot(h,['cleave','storm','charge','cry','skin'][i]);}
 function description(){return (mouse()?'Q: deploy · Right click: move / lock · S: stop · Q/W/E/R/Space: skills':'Q: deploy · WASD / arrows: move · Q/E/R/F/Space: skills · Right click: lock')+(manual()?' · Left click / hold: strike facing direction · Shift+click: inspect':' · Auto attack');}
 function sync(){for(const b of document.querySelectorAll('[data-warlord-attack]'))b.setAttribute('aria-pressed',String(b.dataset.warlordAttack===(manual()?'manual':'auto')));for(const e of document.querySelectorAll('[data-warlord-control-status]'))e.textContent=(mouse()?'Mouse':'WASD')+' · '+(manual()?'Manual':'Auto');for(const b of document.querySelectorAll('[data-warlord-control]'))b.setAttribute('aria-pressed',String(b.dataset.warlordControl===mode()));const hint=document.getElementById('skillMasteryControlKeys');if(hint)hint.textContent=labels().join(' / ');const desc=document.getElementById('skillMasteryControlHelp');if(desc)desc.textContent=description()+' · Passive skills trigger automatically. Empty slots are allowed.';const hero=document.getElementById('heroWarlordControls');if(hero)hero.textContent=description();}
 function set(value){if(!Object.hasOwn(keys,value))return false;if(mode()!==value){heroClearKeys();if(S?.hero?.classId==='warlord'){WarlordPrecision.clear(S.hero);heroStopMove(S.hero);heroCancelAim(false);}prefs.warlordControls=value;savePrefs();}sync();if(typeof S!=='undefined'&&S?.hero?.classId==='warlord')heroRender();if(menuOpen&&frontCurrent==='skillMasteryView')skillMasteryRender();return true;}
 function attack(value){if(!['manual','auto'].includes(value))return false;if(typeof heroReleaseStrike==='function')heroReleaseStrike();if(S?.hero?.classId==='warlord')WarlordPrecision.clear(S.hero);prefs.warlordAttack=value;savePrefs();sync();if(S?.hero?.classId==='warlord')heroRender();return true;}
 function init(){document.addEventListener('click',e=>{const b=e.target.closest('[data-warlord-control]'),a=e.target.closest('[data-warlord-attack]');if(b)set(b.dataset.warlordControl);if(a)attack(a.dataset.warlordAttack);});sync();}
 return Object.freeze({mode,mouse,manual,labels,codes,label,skill,description,sync,set,attack,init});
})();
