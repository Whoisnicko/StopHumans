/* GAME.2C.2I: input preference independent of version-6 skill entitlement. */
const WarlordControls=(()=>{
 const keys=Object.freeze({mouse:Object.freeze(['KeyQ','KeyW','KeyE','KeyR','Space']),keyboard:Object.freeze(['KeyQ','KeyE','KeyR','KeyF','Space'])});
 const mode=()=>prefs.warlordControls==='keyboard'?'keyboard':'mouse';
 const mouse=()=>mode()==='mouse';
 const labels=()=>keys[mode()].map(code=>code==='Space'?'Space':code.slice(3));
 // Legacy and sandbox fixed skill rows keep dash on Space. Version 6 keeps the five stored slot indexes.
 function codes(h){const k=keys[mode()];return h?.mouseCombat?k:[k[0],k[1],k[4],k[2],k[3]];}
 function label(h,i){const code=codes(h)[i];return code==='Space'?'Space':code.slice(3);}
 function skill(h,code){const i=codes(h).indexOf(code);return i<0?null:skillForSlot(h,['cleave','storm','charge','cry','skin'][i]);}
 function description(){return mouse()?'Q: deploy · Right click: move / attack · S: stop · Q/W/E/R/Space: skills':'Q: deploy · WASD / arrows: move · Q/E/R/F/Space: skills · Right click: lock target';}
 function sync(){for(const b of document.querySelectorAll('[data-warlord-control]'))b.setAttribute('aria-pressed',String(b.dataset.warlordControl===mode()));const hint=document.getElementById('skillMasteryControlKeys');if(hint)hint.textContent=labels().join(' / ');const desc=document.getElementById('skillMasteryControlHelp');if(desc)desc.textContent=description()+' · Passive skills trigger automatically. Empty slots are allowed.';const hero=document.getElementById('heroWarlordControls');if(hero)hero.textContent=description();}
 function set(value){if(!Object.hasOwn(keys,value))return false;if(mode()!==value){heroClearKeys();if(S?.hero?.classId==='warlord'){WarlordPrecision.clear(S.hero);heroStopMove(S.hero);heroCancelAim(false);}prefs.warlordControls=value;savePrefs();}sync();if(typeof S!=='undefined'&&S?.hero?.classId==='warlord')heroRender();if(menuOpen&&frontCurrent==='skillMasteryView')skillMasteryRender();return true;}
 function init(){document.addEventListener('click',e=>{const b=e.target.closest('[data-warlord-control]');if(b)set(b.dataset.warlordControl);});sync();}
 return Object.freeze({mode,mouse,labels,codes,label,skill,description,sync,set,init});
})();
