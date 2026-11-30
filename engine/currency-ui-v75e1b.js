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
