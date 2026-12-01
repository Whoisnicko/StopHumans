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
  dialog.innerHTML='<div class="ci-head"><div><span class="ci-pause">GAME PAUSED</span><h2 id="ciHeading">Your hand</h2></div><button type="button" data-ci="close" aria-label="Close card inspector">Close · Esc</button></div><div class="ci-rail" aria-label="Cards in hand"></div><div class="ci-main"><div class="ci-card-visual"><div class="ci-card-title"></div><div class="ci-card-art"></div><div class="ci-card-type"></div><div class="ci-card-state"></div></div><div class="ci-detail"><h3></h3><p class="ci-meta"></p><p class="ci-rules"></p><p class="ci-state"></p><button type="button" class="ci-play" data-ci="play">Play card</button></div></div><div class="ci-nav"><button type="button" data-ci="prev">← Previous</button><span class="ci-count" aria-live="polite"></span><button type="button" data-ci="next">Next →</button></div>';
  document.body.appendChild(dialog);
  const hover=document.createElement('div');hover.id='ciHover';hover.hidden=true;hover.setAttribute('role','tooltip');document.body.appendChild(hover);
  const q=s=>dialog.querySelector(s);
  let owner=null,selected=0,entry=null,returnFocus=null,hoverCard=null;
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
   selected=Math.max(0,Math.min(owner.hand.length-1,selected));
   entry=owner.hand[selected];if(!entry||!CARDS[entry.id])return false;
   const v=info(owner,entry),visual=q('.ci-card-visual');
   visual.className='ci-card-visual '+v.C.t;
   q('.ci-card-title').textContent=v.C.n;
   q('.ci-card-art').innerHTML=battleArtHTML(GOTHIC_DATA.cards[entry.id],v.C.ic);
   q('.ci-card-type').textContent=v.kind;
   q('.ci-card-state').textContent=v.status;
   q('.ci-detail h3').textContent=v.C.n;
   q('.ci-meta').textContent=v.meta;
   q('.ci-rules').textContent=v.rules;
   q('.ci-state').textContent=v.status+(v.ok&&v.C.aim?' · Choose a target after resuming.':'');
   q('.ci-play').disabled=!v.ok;
   q('.ci-play').textContent=owner.aim===selected&&v.C.aim?'Cancel aim & resume':v.C.aim?'Aim card & resume':'Play card & resume';
   q('.ci-count').textContent=(selected+1)+' / '+owner.hand.length;
   q('[data-ci="prev"]').disabled=selected===0;q('[data-ci="next"]').disabled=selected===owner.hand.length-1;
   const rail=q('.ci-rail');rail.replaceChildren();
   owner.hand.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.dataset.ciIndex=String(i);
    b.textContent=(CARDS[c.id]?.n||'Card')+(c.used?' · Used':'');b.setAttribute('aria-current',String(i===selected));rail.appendChild(b);});
   return true;
  }
  function open(i=0,origin=title){
   if(dialog.open||!canInspect())return false;
   hideHover();owner=state();selected=Number.isInteger(i)?i:0;returnFocus=origin;
   if(!render()){owner=null;entry=null;return false;}
   heroClearKeys();tacticalHide();
   try{dialog.showModal();q('[data-ci="close"]').focus();}catch(e){owner=null;entry=null;return false;}
   return true;
  }
  function close(){if(dialog.open){dialog.close();heroClearKeys();last=performance.now();}}
  function choose(i){selected=i;render();}
  function play(){
   const s=state(),i=selected,c=entry;
   if(!dialog.open||s!==owner||s.hand[i]!==c||!playable(s,c)){render();return;}
   close();useCard(i);
  }
  dialog.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(b?.dataset.ciIndex!==undefined){choose(Number(b.dataset.ciIndex));q('[data-ci="close"]').focus();return;}
   if(b?.dataset.ci==='play'){play();return;}
   if(b?.dataset.ci==='close'){close();return;}
   if(b?.dataset.ci==='prev'){choose(selected-1);return;}
   if(b?.dataset.ci==='next'){choose(selected+1);return;}
   if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  dialog.addEventListener('close',()=>{if(dialog.open)return;heroClearKeys();last=performance.now();const back=returnFocus?.isConnected?returnFocus:title;owner=null;entry=null;returnFocus=null;back?.focus();});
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
   else if(e.key==='ArrowLeft'){e.preventDefault();choose(selected-1);}
   else if(e.key==='ArrowRight'){e.preventDefault();choose(selected+1);}
   else if(!['Tab','Enter',' '].includes(e.key))e.preventDefault();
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
