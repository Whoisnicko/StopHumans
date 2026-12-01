/* V7.79 — hand inspection is a UI-only modal. The engine loop owns the pause.
   Original useCard remains the only path that plays/aims a card. */
(()=>{
 'use strict';
 const root=document.documentElement,params=new URLSearchParams(location.search);
 if(params.get('interior')==='classic'||params.get('commanddeck')==='classic'||!root.classList.contains('hudq'))return;
 const assets=[['interior-atlas-v79.png',1280,1000],['action-frame-v79.png',180,42]];
 function load([name,w,h]){return new Promise((resolve,reject)=>{
  const im=new Image(),timer=setTimeout(()=>finish(false),10000);
  function finish(ok){clearTimeout(timer);im.onload=im.onerror=null;ok?resolve():reject(Error(name));}
  im.onload=()=>finish(im.naturalWidth===w&&im.naturalHeight===h);im.onerror=()=>finish(false);
  im.src='assets/ui/command-deck/'+name;
 });}
 const types={atk:'ATTACK',ctl:'CONTROL',sup:'SUPPORT',sum:'SUMMON'};
 Promise.all(assets.map(load)).then(()=>{
  const hand=document.getElementById('hand'),title=document.getElementById('handTitle');
  if(!hand||!title||typeof HTMLDialogElement==='undefined'||typeof HTMLDialogElement.prototype.showModal!=='function')return;
  const dialog=document.createElement('dialog');dialog.id='ciDialog';dialog.setAttribute('aria-labelledby','ciHeading');
  dialog.innerHTML='<div class="ci-head"><div><span class="ci-pause">GAME PAUSED</span><h2 id="ciHeading">Your hand</h2><p class="ci-count" aria-live="polite"></p></div><button type="button" data-ci="close" aria-label="Close hand gallery">Close · Esc</button></div><div class="ci-gallery" aria-label="All cards in your hand"></div><p class="ci-gallery-note">Select a card action to play or aim and resume. Closing does not consume a card.</p>';
  document.body.appendChild(dialog);
  const hover=document.createElement('div');hover.id='ciHover';hover.hidden=true;hover.setAttribute('role','tooltip');document.body.appendChild(hover);
  const q=s=>dialog.querySelector(s);
  let owner=null,selected=0,entries=[],returnFocus=null,hoverCard=null;
  function state(){return typeof S==='undefined'?null:S;}
  function canInspect(){
   const s=state();
   return !!s&&Array.isArray(s.hand)&&s.hand.length>0&&['prep','fight'].includes(s.phase)&&!menuOpen&&!spinning&&!s.drag&&!s.pendingMerge&&$('#ov').hidden&&$('#ov2').hidden&&!$('#unitBestiary')?.open&&!$('#runePractice')?.open&&!(typeof magicActive==='function'&&magicActive())&&!(typeof heroAimActive==='function'&&heroAimActive());
  }
  function playable(s,c){
   return !!c&&!c.used&&['prep','fight'].includes(s.phase)&&usableNow(c.id)&&!howlExhausted(s,c.di)&&(c.id!=='aullido'||werewolfCanSummon())&&!(sandboxActive()&&c.id==='cripta'&&s.maxUnits>=SANDBOX_MAX_UNITS);
  }
  function info(s,c){
   const C=CARDS[c.id],ok=playable(s,c);
   const status=c.used?'Used':howlExhausted(s,c.di)?'Spent this map':ok?'Ready':isPrepCard(c.id)?'Preparation only':s.phase!=='fight'?'Available during combat':'Currently unavailable';
   return {C,ok,status,kind:types[C.t]||'CARD',rules:String(C.d()).replace(/<[^>]*>/g,''),meta:[isPrepCard(c.id)?'Preparation':'Combat',C.aim?'Targeted effect':'Instant effect',c.free?'Free card':c.fresh?'New card':''].filter(Boolean).join(' · ')};
  }
  function hideHover(){hover.hidden=true;hoverCard=null;}
  function showHover(card){
   if(dialog.open||!card||!canInspect())return;
   const s=state(),c=s.hand[Number(card.dataset.cardi)];if(!c||!CARDS[c.id])return;
   const v=info(s,c);hover.replaceChildren();
   const b=document.createElement('b'),t=document.createElement('span'),m=document.createElement('small');
   b.textContent=v.C.n;t.textContent=v.rules;m.textContent=v.status+' · Click to inspect';
   hover.append(b,t,m);hover.hidden=false;hoverCard=card;
   const r=card.getBoundingClientRect(),w=hover.offsetWidth,h=hover.offsetHeight;
   hover.style.left=Math.max(6,Math.min(innerWidth-w-6,r.left+(r.width-w)/2))+'px';
   hover.style.top=Math.max(6,r.top-h-8)+'px';
  }
  function render(){
   if(!owner||owner!==state()||!owner.hand.length)return false;
   entries=owner.hand.slice();
   selected=Math.max(0,Math.min(entries.length-1,selected));
   const gallery=q('.ci-gallery');gallery.replaceChildren();
   let ready=0;
   entries.forEach((c,i)=>{
    if(!c||!CARDS[c.id])return;
    const v=info(owner,c);if(v.ok)ready++;
    const article=document.createElement('article');article.className='ci-gallery-item '+v.C.t;
    article.dataset.ciIndex=String(i);article.tabIndex=0;
    article.setAttribute('aria-label',v.C.n+' · '+v.status);
    article.innerHTML='<div class="ci-card-visual"><div class="ci-card-title"></div><div class="ci-card-art"></div><div class="ci-card-type"></div><div class="ci-card-state"></div></div><div class="ci-detail"><p class="ci-meta"></p><p class="ci-rules"></p><p class="ci-state"></p><button type="button" class="ci-play" data-ci="play"></button></div>';
    const a=s=>article.querySelector(s);
    a('.ci-card-visual').classList.add(v.C.t);
    a('.ci-card-title').textContent=v.C.n;
    a('.ci-card-art').innerHTML=battleArtHTML(GOTHIC_DATA.cards[c.id],v.C.ic);
    a('.ci-card-type').textContent=v.kind;
    a('.ci-card-state').textContent=v.status;
    a('.ci-meta').textContent=v.meta;
    a('.ci-rules').textContent=v.rules;
    a('.ci-state').textContent=v.ok&&v.C.aim?'Choose a target after resuming.':v.status;
    const action=a('.ci-play');action.dataset.ciIndex=String(i);action.disabled=!v.ok;
    action.textContent=!v.ok?v.status:owner.aim===i&&v.C.aim?'Cancel aim & resume':v.C.aim?'Aim & resume':'Play & resume';
    action.setAttribute('aria-label',action.textContent+' · '+v.C.n);
    if(i===selected)article.classList.add('ci-selected');
    gallery.appendChild(article);
   });
   q('.ci-count').textContent=entries.length+' cards · '+ready+' playable';
   return true;
  }
  function choose(i,focus=false){
   selected=Math.max(0,Math.min(entries.length-1,i));
   const cards=q('.ci-gallery').querySelectorAll('.ci-gallery-item');
   cards.forEach(c=>c.classList.toggle('ci-selected',Number(c.dataset.ciIndex)===selected));
   const card=Array.from(cards).find(c=>Number(c.dataset.ciIndex)===selected);
   if(focus&&card){card.focus();card.scrollIntoView({block:'nearest',inline:'nearest'});}
  }
  function open(i=0,origin=title){
   if(dialog.open||!canInspect())return false;
   hideHover();owner=state();selected=Number.isInteger(i)?i:0;returnFocus=origin;
   if(!render()){owner=null;entries=[];return false;}
   heroClearKeys();tacticalHide();
   try{dialog.showModal();q('[data-ci="close"]').focus();}catch(e){owner=null;entries=[];return false;}
   return true;
  }
  function close(){if(dialog.open){dialog.close();heroClearKeys();last=performance.now();}}
  function play(i){
   const s=state(),c=entries[i];
   if(!dialog.open||s!==owner||!c||s.hand[i]!==c||!playable(s,c)){if(dialog.open)render();return;}
   close();useCard(i);
  }
  dialog.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(b?.dataset.ci==='play'){if(!b.disabled)play(Number(b.dataset.ciIndex));return;}
   if(b?.dataset.ci==='close'){close();return;}
   const card=e.target.closest('.ci-gallery-item');
   if(card){choose(Number(card.dataset.ciIndex));return;}
   if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  dialog.addEventListener('close',()=>{if(dialog.open)return;heroClearKeys();last=performance.now();const back=returnFocus?.isConnected?returnFocus:title;owner=null;entries=[];returnFocus=null;back?.focus();});
  // Window capture precedes the game's document-level hero, spell, Escape and undo handlers.
  window.addEventListener('keydown',e=>{
   if(!dialog.open){
    if(!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&['Enter',' '].includes(e.key)){
     const card=e.target.closest?.('#hand [data-cardi]');
     if(card||e.target===title){e.preventDefault();e.stopImmediatePropagation();open(card?Number(card.dataset.cardi):0,card||title);}
    }
    return;
   }
   e.stopImmediatePropagation();
   if(e.key==='Escape'){e.preventDefault();close();}
   else if(e.key==='ArrowLeft'){e.preventDefault();choose(selected-1,true);}
   else if(e.key==='ArrowRight'){e.preventDefault();choose(selected+1,true);}
   else if(!['Tab','Enter',' ','ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(e.key))e.preventDefault();
  },true);
  window.addEventListener('keyup',e=>{if(dialog.open)e.stopImmediatePropagation();},true);
  title.setAttribute('role','button');title.tabIndex=0;title.setAttribute('aria-label','Inspect your hand and pause the game');
  title.addEventListener('click',()=>open(0,title));
  title.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopImmediatePropagation();open(0,title);}});
  hand.addEventListener('click',e=>{if(e.target===hand)open(0,title);});
  hand.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const c=e.target.closest('[data-cardi]');if(c&&c!==hoverCard)showHover(c);});
  hand.addEventListener('pointerout',e=>{if(hoverCard&&!hoverCard.contains(e.relatedTarget))hideHover();});
  hand.addEventListener('focusin',e=>{const c=e.target.closest('[data-cardi]');if(c)showHover(c);});
  hand.addEventListener('focusout',hideHover);
  new MutationObserver(()=>{if(hoverCard&&!hoverCard.isConnected)hideHover();}).observe(hand,{childList:true});
  window.addEventListener('resize',hideHover);window.addEventListener('scroll',hideHover,true);
  window.infernalCardInspector=Object.freeze({open,isOpen:()=>dialog.open});
  root.classList.add('interior-ready');
  if(state()&&!menuOpen&&['prep','fight'].includes(state().phase))renderHand();
 }).catch(()=>{/* Keep the original hand, play gesture and skin when assets fail. */});
})();
