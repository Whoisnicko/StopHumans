/* WORLD.UI.2A — shared navigation, preserving native routes and save handlers. */
(()=> {
 const front=document.getElementById('front');
 if(!front)return;
 const routes={
 academyView:'[data-front="back"]',treasuryView:'[data-front="back"]',codexView:'[data-front="back"]',
 heroChambersView:'[data-front="back"]',warlordChamberView:'[data-front="back"]',summonerChamberView:'[data-front="back"]',
 sanctumView:'[data-front="back"]',skillMasteryView:'[data-front="back"]',warlordArmoryView:'[data-front="back"]',
 guardianForgeView:'[data-front="back"]',emberExchangeView:'[data-ember-back]',deckBuilderView:'[data-db="cancel"]',
 creditsView:'[data-front="back"]',settingsView:'[data-front="back"]',scoresView:'[data-front="back"]',
 sandboxLaunchView:'#slBack',continueControlsView:'[data-front="back"]',talentView:'[data-front="back"]'
 };
 const button=document.createElement('button');
 button.type='button';button.id='worldSharedBack';button.hidden=true;
 button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 12H4m7-7-7 7 7 7"/></svg><span>Back</span>';
 button.setAttribute('aria-label','Back to previous screen');document.body.append(button);
 let native=null,active=null;
 const hub=document.getElementById('heroChambersView'),war=hub?.querySelector('.hc-martial'),arc=hub?.querySelector('.hc-arcane');
 if(war&&arc&&war.parentNode===arc.parentNode){war.parentNode.insertBefore(war,arc);
  for(const card of [war,arc]){card.addEventListener('click',e=>{if(e.target.closest('button,a,input,select,textarea'))return;card.querySelector('[data-chamber]')?.click();});}}
 function sync(){
  const view=front.hidden?null:[...front.querySelectorAll(':scope > .front-view')].find(v=>!v.hidden);
  const next=view&&routes[view.id]?view.querySelector(routes[view.id]):null;
  if(native!==next){native?.classList.remove('world2-native-back');native=next;native?.classList.add('world2-native-back');}
  const changed=active!==view;active=view;
  const managed=!!native;
  front.classList.toggle('world2-nav',managed);document.body.classList.toggle('world2-nav-active',managed);
  button.hidden=!managed;button.disabled=!!native?.disabled;
  if(changed&&managed){front.scrollTop=0;if(document.activeElement===native)button.focus({preventScroll:true});}
 }
 function goBack(){
  if(!native||native.disabled)return;
  if(active?.id==='summonerChamberView'&&document.getElementById('hcSaveLoadout')?.disabled===false&&!window.confirm('Discard unsaved spell loadout changes?'))return;
  native.click();
 }
 button.addEventListener('click',goBack);
 window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!native||button.hidden)return;
  const dialogs=[...document.querySelectorAll('dialog[open]')];
  const dialog=dialogs.at(-1);
  e.preventDefault();e.stopImmediatePropagation();
  if(dialog){const close=dialog.querySelector('#runeClose,[aria-label="Close bestiary"],[data-dialog-close]');if(close)close.click();else if(typeof dialog.requestClose==='function')dialog.requestClose();else if(dialog.dispatchEvent(new Event('cancel',{cancelable:true})))dialog.close();return;}
  goBack();
 },true);
 const observer=new MutationObserver(sync);
 observer.observe(front,{subtree:true,attributes:true,attributeFilter:['hidden']});
 sync();
})();
