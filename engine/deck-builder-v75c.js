/* V7.75C — owned collection and independent starting deck. */
const DECK_BUILD_RULES=Object.freeze({min:5,max:8,defaultCopies:2,howlCopies:4});
const DECK_BUILD_KEY='stophumans.deckBuilder.v1';
let deckBuilderDraft=null;
const deckCopyCap=id=>id==='aullido'?DECK_BUILD_RULES.howlCopies:DECK_BUILD_RULES.defaultCopies;
function deckCounts(cards){const m=new Map();for(const id of cards||[])m.set(id,(m.get(id)||0)+1);return m;}
function deckAllowed(id,chosen,owned){return Object.hasOwn(CARDS,id)&&(deckCounts(chosen).get(id)||0)<Math.min(deckCopyCap(id),deckCounts(owned).get(id)||0);}
function deckSanitize(raw,owned){const out=[];for(const id of Array.isArray(raw)?raw:[]){if(out.length>=DECK_BUILD_RULES.max)break;if(deckAllowed(id,out,owned))out.push(id);}return out;}
function deckValid(raw,owned){return Array.isArray(raw)&&raw.length>=DECK_BUILD_RULES.min&&raw.length<=DECK_BUILD_RULES.max&&deckSanitize(raw,owned).length===raw.length;}
function deckDefault(owned){const out=deckSanitize(START_DECK,owned);for(const id of owned){if(out.length>=DECK_BUILD_RULES.min)break;if(deckAllowed(id,out,owned))out.push(id);}return out;}
function deckSelection(owned=META.deck){const stored=store.get(DECK_BUILD_KEY,null);if(stored?.version===1&&deckValid(stored.cards,owned))return stored.cards.slice();const fallback=deckDefault(owned);return fallback.length>=DECK_BUILD_RULES.min?fallback:owned.filter(id=>Object.hasOwn(CARDS,id)).slice(0,DECK_BUILD_RULES.max);}
function deckStore(cards,owned=META.deck){return deckValid(cards,owned)&&durableWrite(DECK_BUILD_KEY,{version:1,cards:cards.slice()});}
function deckRunSnapshot(sandbox=false){return sandbox?META.deck.slice():deckSelection();}
function deckBuilderSummary(){const el=document.getElementById('startingDeckSummary');if(el){const list=deckSelection();el.textContent=list.length+' cards · '+(deckCounts(list).get('aullido')||0)+' Howl';}}
function deckBuilderOpen(){if(!menuOpen||sandboxActive())return;campaignProfileInit();deckBuilderDraft=deckSelection();deckBuilderRender();front('deckBuilderView');}
function deckBuilderRender(message=''){
 const draft=deckBuilderDraft||[],owned=META.deck,have=deckCounts(owned),chosen=deckCounts(draft),valid=deckValid(draft,owned),esc=escapeHTML;
 const body=document.getElementById('deckBuilderBody'),status=document.getElementById('deckBuilderStatus');
 const items=Object.entries(CARDS).map(([id,c])=>{const qty=have.get(id)||0,n=chosen.get(id)||0,cap=Math.min(qty,deckCopyCap(id)),canAdd=draft.length<DECK_BUILD_RULES.max&&n<cap;return '<article class="db-card '+(qty?'':'db-locked')+'"><div class="db-art">'+uiArtCard(id,c)+'</div><div class="db-info"><h3>'+esc(c.n)+'</h3><small>'+esc(id==='aullido'?'MAP SUMMON · ONE USE':isPrepCard(id)?'PREPARATION':'REUSABLE SPELL')+'</small><p>'+esc(c.d(1))+'</p><small>'+(qty?'Owned '+qty+' · Limit '+cap:'Locked · earn a permanent reward')+'</small></div><div class="db-controls"><button type="button" data-db="remove" data-id="'+id+'" aria-label="Remove '+esc(c.n)+'" '+(!n?'disabled':'')+'>−</button><b>'+n+'</b><button type="button" data-db="add" data-id="'+id+'" aria-label="Add '+esc(c.n)+'" '+(!canAdd?'disabled':'')+'>+</button></div></article>';}).join('');
 const list=[...chosen].map(([id,n])=>'<li><span>'+esc(CARDS[id].n)+'</span><b>×'+n+'</b></li>').join('');
 body.innerHTML='<section class="db-collection"><h3>Card collection <small>'+have.size+' unlocked</small></h3><div class="db-grid">'+items+'</div></section><aside class="db-deck"><h3>Starting deck <b>'+draft.length+'/'+DECK_BUILD_RULES.max+'</b></h3><div class="db-slots">'+Array.from({length:DECK_BUILD_RULES.max},(_,j)=>'<i class="'+(j<draft.length?'filled':'')+'"></i>').join('')+'</div><ul>'+list+'</ul><p class="db-hint">Select 5–8 owned copies. Up to 4 Howl and 2 of each other card. Each Howl is spent once per map.</p><div class="db-actions"><button class="btn primary" data-db="save" '+(!valid?'disabled':'')+'>Save deck</button><button class="btn" data-db="reset">Default deck</button><button class="btn" data-db="cancel">Cancel</button></div></aside>';
 status.textContent=message||(valid?'Ready to save. Changes affect new maps only.':'Select at least 5 eligible cards.');
}
function deckBuilderAction(action,id){
 if(!menuOpen||frontCurrent!=='deckBuilderView'||!deckBuilderDraft)return;
 if(action==='add'&&deckBuilderDraft.length<DECK_BUILD_RULES.max&&deckAllowed(id,deckBuilderDraft,META.deck))deckBuilderDraft.push(id);
 else if(action==='remove'){const j=deckBuilderDraft.lastIndexOf(id);if(j>=0)deckBuilderDraft.splice(j,1);}
 else if(action==='reset')deckBuilderDraft=deckDefault(META.deck);
 else if(action==='cancel'){deckBuilderDraft=null;frontBack();deckBuilderSummary();return;}
 else if(action==='save'){if(!deckStore(deckBuilderDraft)){deckBuilderRender('Could not save. Check the deck and browser storage.');return;}deckBuilderDraft=null;frontBack();deckBuilderSummary();if(frontCurrent==='sanctumView')sanctumOpen();return;}
 deckBuilderRender();
}
function deckBuilderImport(selection){if(selection?.version===1&&deckValid(selection.cards,META.deck))return deckStore(selection.cards);return true;}
if(typeof document!=='undefined')document.addEventListener('click',ev=>{const b=ev.target.closest('[data-db]');if(!b||b.disabled)return;ev.preventDefault();deckBuilderAction(b.dataset.db,b.dataset.id);});
