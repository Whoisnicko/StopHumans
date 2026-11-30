/* Currency art and display only. No economy mutations. */
const CURRENCY_ART=Object.freeze({soul:'assets/ui/currency-soul-v75e1b.svg',ember:'assets/ui/currency-ember-v75e1b.svg'});
function currencyIcon(kind){
 const id=kind==='ember'?'ember':'soul';
 return '<span class="currency-icon currency-'+id+'" aria-hidden="true"><img src="'+CURRENCY_ART[id]+'" alt="" width="32" height="32" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="currency-fallback" hidden>◆</span></span>';
}
function currencyHomeRender(){
 const balance=document.getElementById('homeEmberAmount'),art=document.getElementById('homeEmberIcon');
 if(!balance||!art)return;balance.textContent=String(emberBalance());if(!art.querySelector('.currency-icon'))art.innerHTML=currencyIcon('ember');
}

// Both locations read the same value. No duplicate state, no writes to game economy.
function currencySoulsRender(gold,unlimited=false){
 const value=unlimited?'∞':String(gold);
 for(const el of document.querySelectorAll('[data-soul-balance]'))if(el.textContent!==value)el.textContent=value;
 for(const el of document.querySelectorAll('[data-soul-art]'))if(!el.querySelector('.currency-icon'))el.innerHTML=currencyIcon('soul');
}
