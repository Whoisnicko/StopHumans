/* Run-only merchant. All purchases append deck indices; removal remaps live references. */
const SOUL_CARD_RULES=Object.freeze({maxDeck:12,minDeck:5,removePrice:5,offers:4});
const SOUL_CARD_PRICES=Object.freeze({rugido:7,manos:7,huesos:8,festin:7,aullido:8,ofrenda:6,niebla:7,temblor:10,eclipse:12,murcielagos:8,cripta:10,cosecha:10});
function soulCardCount(state,id){return state.deck.filter(x=>x===id).length;}
function soulCardEligible(state,id){return Object.hasOwn(SOUL_CARD_PRICES,id)&&Object.hasOwn(CARDS,id)&&state.deck.length<SOUL_CARD_RULES.maxDeck&&soulCardCount(state,id)<deckCopyCap(id);}
function soulCardOffers(state){
 const pool=Object.keys(SOUL_CARD_PRICES).filter(id=>id!=='aullido'&&Object.hasOwn(CARDS,id));
 const wave=Math.max(1,Number(state.wave)||1),offset=((wave-1)*3)%pool.length;
 // Stable per wave; opening the shop or undoing a purchase cannot reroll offers.
 return ['aullido',...Array.from({length:SOUL_CARD_RULES.offers-1},(_,j)=>pool[(offset+j)%pool.length])];
}
function soulCardBuyCheck(state,id){
 return soulCardOffers(state).includes(id)&&soulCardEligible(state,id)&&state.gold>=SOUL_CARD_PRICES[id];
}
function soulCardRemoveCheck(state,di){
 return Number.isInteger(di)&&di>=0&&di<state.deck.length&&state.deck.length>SOUL_CARD_RULES.minDeck&&state.gold>=SOUL_CARD_RULES.removePrice&&!howlExhausted(state,di)&&!state.hand.some(c=>c.di===di&&c.used);
}
function soulCardAppend(state,id){if(!soulCardBuyCheck(state,id))return false;state.gold-=SOUL_CARD_PRICES[id];state.deck.push(id);return true;}
function soulCardRemove(state,di){
 if(!soulCardRemoveCheck(state,di))return false;
 state.gold-=SOUL_CARD_RULES.removePrice;state.deck.splice(di,1);
 state.hand=state.hand.filter(c=>c.di!==di).map(c=>({...c,di:c.di>di?c.di-1:c.di}));
 state.exhaustedHowl=(state.exhaustedHowl||[]).filter(x=>x!==di).map(x=>x>di?x-1:x);
 state.aim=null;state.aimP=null;return true;
}
function soulMerchantAvailable(){return shopAvailable()&&!academyActive()&&!$('#ov2').hidden&&!!$('#ov2 .hades-shop')&&!scrollPurchasePending;}
function soulMerchantHTML(){
 if(academyActive())return '';
 const esc=escapeHTML,offers=soulCardOffers(S),rules=SOUL_CARD_RULES;
 const entries=offers.map(id=>{const c=CARDS[id],n=soulCardCount(S,id),cap=deckCopyCap(id),price=SOUL_CARD_PRICES[id],ok=soulCardBuyCheck(S,id);return '<article class="sm-card"><div class="sm-art">'+uiArtCard(id,c)+'</div><div class="sm-info"><h4>'+esc(c.n)+'</h4><small>'+n+'/'+cap+' copies in run · '+(id==='aullido'?'One use per map':'Reusable')+'</small><p>'+esc(c.d(S.wave))+'</p></div><button class="btn" data-act="soulcardbuy" data-id="'+id+'" '+(!ok?'disabled':'')+'>'+(n>=cap?'COPY LIMIT':S.deck.length>=rules.maxDeck?'DECK FULL':'BUY · '+currencyIcon('soul')+' '+price)+'</button></article>';}).join('');
 const removal=S.deck.map((id,di)=>{const spent=howlExhausted(S,di)||S.hand.some(c=>c.di===di&&c.used);return '<li><span>'+esc(CARDS[id].n)+' <small>#'+(di+1)+(spent?' · spent':'')+'</small></span><button class="btn" data-act="soulcardremove" data-i="'+di+'" '+(!soulCardRemoveCheck(S,di)?'disabled':'')+' aria-label="Remove '+esc(CARDS[id].n)+' copy '+(di+1)+'">Remove · '+currencyIcon('soul')+' '+rules.removePrice+'</button></li>';}).join('');
 return '<section class="soul-merchant"><header><h3>Soul Merchant <small>· this map</small></h3><p>Buy a specific copy for your run deck. It enters the draw pool, not your hand. Offers rotate every wave.</p><p>Deck: '+S.deck.length+'/'+rules.maxDeck+' · Purchases use souls, not permanent collection.</p></header><div class="sm-grid">'+entries+'</div><details class="sm-remove"><summary>Remove a card · ◆ '+rules.removePrice+' souls</summary><p>Keep at least '+rules.minDeck+' cards. Spent copies cannot be removed. Removing a card in hand discards that copy.</p><ul>'+removal+'</ul></details></section>';
}
function soulMerchantBuy(id){
 if(!soulMerchantAvailable()||!soulCardBuyCheck(S,id))return false;
 prepUndoRecord('Buy '+CARDS[id].n+' copy');soulCardAppend(S,id);S.confirmFight=false;setResult('Card added',CARDS[id].n+' joins this map deck.');sfx('coin');renderUI();showShop(true);return true;
}
function soulMerchantRemove(di){
 if(!soulMerchantAvailable()||!soulCardRemoveCheck(S,di))return false;
 const name=CARDS[S.deck[di]].n;prepUndoRecord('Remove '+name);soulCardRemove(S,di);S.confirmFight=false;setResult('Card removed',name+' removed from this map deck.');sfx('coin');renderUI();showShop(true);return true;
}
