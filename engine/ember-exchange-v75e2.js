/* V7.75E.2 — permanent shop; no tactical state mutations. */
let emberExchangePending=null;
function emberExchangeRender(message=''){
 const p=campaignProfileInit(),balance=emberBalance(p),esc=escapeHTML;
 $('#emberExchangeBalance').innerHTML=currencyIcon('ember')+balance;
 const groups=[['Common',8],['Advanced',14],['Special',20]];
 $('#emberExchangeGrid').innerHTML=groups.map(([label,price])=>{
  const cards=Object.entries(EMBER_EXCHANGE_V1).filter(([,cost])=>cost===price).map(([id,cost])=>{
   const c=CARDS[id],owned=emberOwnedCount(p,id),cap=emberExchangeCap(id),full=owned>=cap,poor=balance<cost,pending=emberExchangePending===id;
   const controls=pending&&!full&&!poor?'<div class="ex-confirm"><button type="button" class="btn primary" data-ember-confirm="'+id+'">Confirm '+currencyIcon('ember')+cost+'</button><button type="button" class="btn" data-ember-cancel>Cancel</button></div>':'<button type="button" class="btn ex-buy" data-ember-buy="'+id+'" '+(full||poor?'disabled':'')+'>'+ (full?'Collection limit reached':poor?'Need '+(cost-balance)+' more Embers':'Buy copy · '+currencyIcon('ember')+cost)+'</button>';
   return '<article class="ex-card '+(full?'ex-full':'')+'"><div class="ex-art">'+uiArtCard(id,c)+'</div><div class="ex-info"><h3>'+esc(c.n)+'</h3><p>'+esc(c.d(1))+'</p><span class="ex-owned">Owned '+owned+' · purchase limit '+cap+'</span></div><div class="ex-controls">'+controls+'</div></article>';
  }).join('');
  return '<section class="ex-tier" data-tier="'+price+'"><h3>'+label+' <span>'+currencyIcon('ember')+price+' / copy</span></h3><div class="ex-cards">'+cards+'</div></section>';
 }).join('');
 $('#emberExchangeStatus').textContent=message||'Select a card to purchase. Add owned copies to your next starting deck in Deck Builder.';
}
function emberExchangeOpen(){
 if(!menuOpen||frontCurrent!=='sanctumView'||sandboxActive())return;
 emberExchangePending=null;emberExchangeRender();front('emberExchangeView');$('#emberExchangeView').scrollTop=0;
}
function emberExchangeClick(ev){
 const b=ev.target.closest('[data-ember-open],[data-ember-back],[data-ember-buy],[data-ember-confirm],[data-ember-cancel]');
 if(!b||b.disabled)return;
 if(b.hasAttribute('data-ember-open')){emberExchangeOpen();return;}
 if(!menuOpen||frontCurrent!=='emberExchangeView'||sandboxActive())return;
 if(b.hasAttribute('data-ember-back')){emberExchangePending=null;sanctumOpen();return;}
 if(b.hasAttribute('data-ember-cancel')){emberExchangePending=null;emberExchangeRender('Purchase cancelled.');return;}
 if(b.hasAttribute('data-ember-buy')){
  const id=b.dataset.emberBuy;if(!Object.hasOwn(EMBER_EXCHANGE_V1,id))return;
  emberExchangePending=id;emberExchangeRender('Confirm purchase of '+CARDS[id].n+' for '+EMBER_EXCHANGE_V1[id]+' Embers.');document.querySelector('[data-ember-confirm="'+id+'"]')?.focus();return;
 }
 const id=b.dataset.emberConfirm;if(emberExchangePending!==id)return;
 emberExchangePending=null;const result=emberBuyCard(id);
 if(result.ok){sanctumRender();currencyHomeRender();}
 emberExchangeRender(result.reason);
 document.querySelector('[data-ember-buy="'+id+'"]:not([disabled])')?.focus();
}
if(typeof document!=='undefined')document.addEventListener('click',emberExchangeClick);
