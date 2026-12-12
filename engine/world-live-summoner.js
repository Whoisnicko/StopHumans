/* WORLD.UI.LIVE.3 — native Summoner presentation. Actual equipment, mastery and economy. */
(()=>{
 const view=document.getElementById('summonerChamberView'),front=document.getElementById('front');
 if(!view||!front)return;
 const head=view.querySelector('.hc-head'),layout=view.querySelector('.hc-layout'),loadout=view.querySelector('.hc-loadout'),library=view.querySelector('.hc-library'),foot=view.querySelector('.hc-foot'),list=document.getElementById('hcSpellList'),mana=view.querySelector('.hc-mana-guide');
 if(!head||!layout||!loadout||!library||!foot||!list||!mana)return;
 const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
 const stage=make('section');stage.id='world2cStage';stage.setAttribute('aria-label','Summoner Chamber — The Forbidden Grimoire');
 const heading=head.firstElementChild;heading.classList.add('w2c-heading');heading.querySelector('h2').textContent='Summoner Chamber';heading.querySelector('.eyebrow').textContent='STOP HUMANS!';heading.querySelector('p').textContent='The Forbidden Grimoire';heading.querySelector('p').className='w2c-sub';
 const left=make('div','w2c-left'),hero=make('section','w2c-panel w2c-hero'),art=make('div','w2c-hero-art');art.setAttribute('role','img');art.setAttribute('aria-label','Arcane chamber with a floating grimoire and magical energy');const cap=make('div','w2c-hero-caption','The Living Grimoire');cap.append(make('small','','SIX SCHOOLS · ONE WILL'));art.append(cap);hero.append(art,mana);left.append(hero,loadout);layout.insertBefore(left,library);
 const wallet=head.querySelector('.hc-wallet'),old=wallet.querySelector('.hc-ember'),original=document.querySelector('#homeWallet .ember-wallet');
 if(old&&original){const b=original.cloneNode(true);b.removeAttribute('aria-describedby');b.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));const icon=b.firstElementChild;if(icon){icon.innerHTML='<span class="currency-icon currency-ember" aria-hidden="true"><img src="assets/ui/currency-ember-v75e1b.svg" alt="" width="32" height="32"><span class="currency-fallback" hidden>◆</span></span>';const img=icon.querySelector('img');img.onerror=()=>{img.hidden=true;img.nextElementSibling.hidden=false}}const value=b.querySelector('span:nth-child(2)');if(value)value.dataset.liveSummonerBalance='';old.replaceWith(b)}
 foot.append(make('span','w2c-lab-tag','REAL CAMPAIGN PROFILE'));view.dataset.liveSummoner='ready';
 stage.append(head,layout,foot);view.append(stage);view.classList.add('world2c-ready');
 // Approved VIS.T3.2 atlas rectangles; actual gameplay artwork, not invented spell icons.
 const frames={fire:[795,729,741,247],barrier:[884,509,652,515],lightning:[1007,180,529,682],grasp:[885,302,651,554],frost:[929,0,607,716],harvest:[936,232,600,578]};
 const images=new Map(),requested=new Set();
 function decorate(){for(const card of list.querySelectorAll('.hc-spell')){const id=card.dataset.spell,summary=card.querySelector('summary'),label=summary?.querySelector('.hc-spell-name');if(!summary||!label||!frames[id])continue;
  if(!label.querySelector('.w2c-tier'))label.append(make('span','w2c-tier','MASTERY I · II · III'));
  if(summary.querySelector('.w2c-art')||!images.has(id))continue;
  const im=images.get(id),[x,y,w,h]=frames[id],canvas=make('canvas','w2c-art');canvas.width=160;canvas.height=138;canvas.setAttribute('aria-hidden','true');const ctx=canvas.getContext('2d');if(!ctx)continue;
  const k=Math.min(152/w,130/h),dw=w*k,dh=h*k,dx=(160-dw)/2,dy=(138-dh)/2;
  ctx.save();if(id==='frost'){ctx.beginPath();[[.32,0],[1,0],[1,1],[0,1],[0,.66],[.19,.43],[.32,.23]].forEach(([u,v],i)=>i?ctx.lineTo(dx+u*dw,dy+v*dh):ctx.moveTo(dx+u*dw,dy+v*dh));ctx.closePath();ctx.clip()}ctx.drawImage(im,x,y,w,h,dx,dy,dw,dh);ctx.restore();summary.prepend(canvas);
 }}
 function warm(){for(const id of Object.keys(frames)){if(requested.has(id))continue;requested.add(id);const im=new Image();im.onload=()=>{if(im.naturalWidth===1536&&im.naturalHeight===1024){images.set(id,im);decorate();slotArt()}};im.onerror=()=>{};im.src='assets/visual-lab/summoner-tier3/'+id+'.png'}}
 
 // WORLD.UI.2C R2: real controls over the original approved artwork, no game state changes.
 const nav=make('nav','r2-nav'),right=make('div','r2-right'),overview=make('section','r2-panel'),up=make('section','r2-panel'),rows=make('div','r2-rows'),values=make('div','r2-stats'),note=make('p','r2-note');
 nav.setAttribute('aria-label','Summoner navigation');note.setAttribute('aria-live','polite');
 const btn=(label,fn)=>{const b=make('button','r2-btn',label);b.type='button';b.addEventListener('click',fn);return b};
 const data=Array.from({length:4},(_,i)=>['✧','Slot '+(i+1),'Real spell mastery',0,0,n=>String(n)]);
 const rank=[0,0,0,0];
 const top=make('div','r2-level'),learned=make('strong'),mastered=make('b');top.append(learned,make('span','','Mastered spells'),mastered);
 overview.append(make('h3','','♛ Arcane Overview'),top,values);up.append(make('h3','','✧ Spell Mastery'),rows,note);
 const statRows=()=>[['Spell damage','Per spell'],['Mana capacity',String(MAGIC_MAX)+' MP'],['Mana regeneration','+'+MAGIC_REGEN+' MP/s'],['Cooldown','Per spell']];
 function nativeState(){const allowed=loadoutAllowed();for(let i=0;i<4;i++){const id=chamberDraft[i];data[i][1]=magicDef(id)?.name||'Empty slot';data[i][2]=id&&allowed.includes(id)?'Mastery '+masteryTier(id)+'/3 · '+masteryRecord(id).xp+'/20 XP':'Equip a learned spell';rank[i]=id&&allowed.includes(id)?masteryTier(id):0}learned.textContent=allowed.length+'/6 learned';mastered.textContent=String(allowed.filter(id=>masteryTier(id)===3).length);for(const v of view.querySelectorAll('[data-live-summoner-balance]'))v.textContent=String(emberBalance())}
 function spendUpgrade(i){const id=chamberDraft[i];if(!id||!loadoutAllowed().includes(id))return false;const native=document.createElement('button');native.type='button';native.dataset.hcPractice=id;native.hidden=true;view.append(native);native.click();native.remove();return true}
 const reset=btn('Open Grimoire',()=>{const id=chamberDraft.find(x=>loadoutAllowed().includes(x));if(id)spendUpgrade(chamberDraft.indexOf(id))});reset.classList.add('r2-reset');
 const cta=btn('⇈ UPGRADE',()=>{tab('Mastery');rows.querySelector('button:not(:disabled)')?.focus()});cta.classList.add('r2-cta');
 function draw(){nativeState();rows.replaceChildren();values.replaceChildren();statRows().forEach(([k,v])=>{const stat=make('div','r2-stat');stat.append(make('span','',k),make('b','',v));values.append(stat)});data.forEach(([icon,name,desc],i)=>{const row=make('div','r2-row'),label=make('div','r2-label'),track=make('div','r2-tiers');label.append(make('strong','',name),make('small','',desc));['I','II','III'].forEach((n,j)=>track.append(make('span',rank[i]===j+1?'r2-selected':'',n)));const plus=btn('+',()=>spendUpgrade(i));plus.setAttribute('aria-label','Practice '+name);plus.disabled=rank[i]===0;row.append(make('span','r2-icon',icon),label,track,plus);rows.append(row)});note.textContent='Mastery earned through real spell use'}
 function tab(name){const lib=name==='Loadout'||name==='Spells';stage.dataset.r2Tab=name;nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===name)));library.hidden=!lib;overview.hidden=lib;up.hidden=lib;cta.hidden=lib;reset.hidden=name!=='Mastery';loadout.classList.toggle('r2-edit',lib)}
 for(const [name,symbol] of [['Summoner','♜'],['Loadout','⚔'],['Spells','✦'],['Mastery','◎'],['Codex','▤']]){const b=btn(symbol+' '+name,()=>{if(name==='Codex'){if(chamberDraft.join()!==chamberSaved.join()&&!window.confirm('Discard unsaved spell loadout changes?'))return;codexOpen()}else tab(name)});b.dataset.tab=name;nav.append(b)}
 // WORLD.UI.2C R3: preserve functional R2 and open the exact uploaded reference separately.
 const reference=make('a','r2-btn','◇ Original artwork');reference.href='summoner-reference.html';reference.title='Open the original supplied mockup';reference.style.cssText='display:block;text-decoration:none;white-space:normal;text-align:left';nav.append(reference);
 const portrait=make('div','r2-portrait');portrait.setAttribute('role','img');portrait.setAttribute('aria-label','Summoner from the approved original main menu');art.replaceChildren(portrait);art.setAttribute('aria-label','Original Summoner portrait');hero.prepend(nav);mana.hidden=true;right.append(overview,up,cta,reset,library);layout.append(right);
 loadout.querySelector('strong').textContent='Active Spells · next campaign';
 const combos=document.getElementById('hcComboSummary'),resonanceDetails=make('details','live-resonance-details');resonanceDetails.dataset.liveResonances='';resonanceDetails.append(make('summary','','Resonance combinations'));combos.before(resonanceDetails);resonanceDetails.append(combos);
 const res=make('div','r2-resonance');res.append(make('strong','','◎ Spell Resonances'),make('span','','Align your elements and combine your spells.'),make('b','','✦ ϟ ❄ ☽ ⊕ ♢'));left.append(res);
 const names={'Infernal Fire':'fire','Chain Lightning':'lightning','Frost Nova':'frost',"Death's Grasp":'grasp','Soul Barrier':'barrier','Soul Harvest':'harvest'},tierFor=id=>id&&loadoutAllowed().includes(id)?masteryTier(id):0;
 function slotArt(){for(const slot of loadout.querySelectorAll('.hc-slot')){const id=names[slot.querySelector('small')?.textContent];if(!id)continue;if(!slot.querySelector('.r2-tiers')){const t=make('span','r2-tiers');t.setAttribute('aria-label','Mastery tier '+tierFor(id));['I','II','III'].forEach((n,i)=>t.append(make('span',tierFor(id)===i+1?'r2-selected':'',n)));slot.append(t)}if(!slot.querySelector('canvas')&&images.has(id)){const im=images.get(id),[x,y,w,h]=frames[id],cv=make('canvas','r2-slot-art');cv.width=220;cv.height=125;cv.setAttribute('aria-hidden','true');const ctx=cv.getContext('2d');if(!ctx)continue;const k=Math.min(220/w,125/h),dw=w*k,dh=h*k;ctx.drawImage(im,x,y,w,h,(220-dw)/2,(125-dh)/2,dw,dh);slot.insertBefore(cv,slot.querySelector('small'))}}}
 new MutationObserver(slotArt).observe(document.getElementById('hcLoadoutSlots'),{childList:true});draw();tab('Summoner');slotArt();
 const style=make('style');style.textContent=`
 #world2cStage{padding:1.2cqw 4.5cqw 2cqw;gap:.6cqw;background:radial-gradient(ellipse at 32% 35%,#4c1c71,#211438 48%,#080b17 85%);font-family:Georgia,serif}
 #world2cStage .hc-head .eyebrow{color:#e9dcff;letter-spacing:.04em}#world2cStage .hc-head .w2c-sub{color:#ead5ff}
 #world2cStage .hc-layout{grid-template-columns:minmax(0,60fr) minmax(0,40fr)!important;gap:1cqw!important}
 #world2cStage .w2c-left{grid-template-rows:minmax(0,1fr) auto auto;gap:.6cqw}
 #world2cStage .w2c-hero{grid-template-columns:23% minmax(0,1fr);grid-template-rows:1fr;isolation:isolate;background:transparent!important;border:0!important;box-shadow:none}
 #world2cStage .w2c-hero::after{display:none}#world2cStage .w2c-hero-art{grid-column:2;background:radial-gradient(ellipse,#6f2da77a,transparent 75%),url('assets/ui/world2a-arcane-chamber.svg') center/cover no-repeat}
 #world2cStage .w2c-hero-art::before{background:linear-gradient(0deg,#130c24,transparent 25%);z-index:2}
 #world2cStage .r2-portrait{position:absolute;inset:0;background:url('assets/ui/world-approved-menu.png') right 38%/315% auto no-repeat;mask-image:linear-gradient(90deg,transparent,#000 12%,#000 96%,transparent);clip-path:polygon(8% 18%,25% 5%,65% 0,65% 12%,95% 12%,100% 35%,100% 100%,0 100%,0 42%)}
 #world2cStage .r2-nav{grid-column:1;grid-row:1;display:flex;flex-direction:column;gap:3px;padding-top:1cqw;z-index:3}
 #world2cStage .r2-btn{font:700 clamp(11px,.96cqw,19px) Georgia;color:#f5eaff;border:1px solid #8f73b0;background:linear-gradient(125deg,#30203e,#121523);cursor:pointer;padding:.5cqw;min-height:26px}
 #world2cStage .r2-nav button{text-align:left;padding:.75cqw .45cqw;white-space:nowrap}
 #world2cStage .r2-btn:hover,#world2cStage .r2-btn[aria-pressed=true]{border-color:#e4b8ff;box-shadow:inset 0 0 10px #a94dff,0 0 12px #a94dff66;background:#48116d}
 #world2cStage .r2-btn:disabled{opacity:.4;cursor:not-allowed}
 #world2cStage .r2-right{display:flex;flex-direction:column;gap:.65cqw;min-width:0;min-height:0}
 #world2cStage .r2-panel,#world2cStage .hc-loadout,#world2cStage .hc-library{border:1px solid #bfa0db!important;background:linear-gradient(145deg,#171323,#090e18)!important;box-shadow:inset 0 0 0 3px #291c39,0 0 12px #8e45d544;padding:.7cqw!important;border-radius:4px}
 #world2cStage .r2-panel h3{font:700 clamp(15px,1.4cqw,28px) Georgia;margin:0 0 .5cqw;padding-bottom:.3cqw;border-bottom:1px solid #9e86b9;color:#eee5ff}
 #world2cStage .r2-level{display:flex;align-items:center;justify-content:space-around;gap:5px;padding:.2cqw 0 .6cqw;border-bottom:1px solid #6d557a}
 #world2cStage .r2-level strong{font-size:clamp(18px,1.6cqw,32px);background:#581128;border:1px solid #a75b70;padding:.4cqw .9cqw}
 #world2cStage .r2-level b{color:#7cecff;font-size:clamp(17px,1.6cqw,32px)}
 #world2cStage .r2-stats{display:grid;grid-template-columns:1fr 1fr;gap:.5cqw;padding-top:.6cqw}
 #world2cStage .r2-stat{display:flex;align-items:center;justify-content:space-between;gap:4px;font-size:clamp(10px,.84cqw,17px)}#world2cStage .r2-stat b{color:#7cecff;white-space:nowrap}
 #world2cStage .r2-rows{display:grid;gap:0}#world2cStage .r2-row{display:grid;grid-template-columns:1.25cqw minmax(0,1fr) auto 1.9cqw;align-items:center;gap:.45cqw;padding:.65cqw 0;border-bottom:1px solid #655277}
 #world2cStage .r2-icon{color:#82deff;font-size:1.4cqw;text-shadow:0 0 8px #56d4ff}
 #world2cStage .r2-label strong,#world2cStage .r2-label small{display:block}#world2cStage .r2-label strong{font-size:clamp(11px,1cqw,20px)}#world2cStage .r2-label small{font:italic clamp(10px,.7cqw,14px) Georgia;color:#cdbfda}
 #world2cStage .r2-tiers{display:flex;justify-content:center;gap:.3cqw}#world2cStage .r2-tiers span{border:1px solid #89739e;padding:.15cqw .36cqw;color:#ddd0f2;font:clamp(10px,.75cqw,15px) Georgia;background:#161122}
 #world2cStage .r2-tiers .r2-selected{border-color:#f5c6ff;color:#fff;background:#550a80;box-shadow:0 0 9px #c943ff}
 #world2cStage .r2-row button{padding:0;font-size:1.2cqw;min-height:1.8cqw}
 #world2cStage .r2-note{font-size:clamp(10px,.75cqw,15px);color:#bfb0d5;margin:.4cqw 0 0}
 #world2cStage .r2-cta{width:88%;margin:auto auto 0;border:2px solid #f0c4ff;background:linear-gradient(135deg,#2b054a,#8c19ce,#33084f);box-shadow:inset 0 0 15px #eeb3ffbb;clip-path:polygon(7% 0,93% 0,100% 50%,93% 100%,7% 100%,0 50%);font-size:clamp(19px,2cqw,40px);min-height:3.7cqw}
 #world2cStage .r2-reset{align-self:center}
 #world2cStage .hc-loadout:not(.r2-edit) :is(#hcLoadoutCaption,#hcLoadoutStatus,#hcSaveLoadout,#hcResetLoadout,#hcComboSummary,.hc-note){display:none!important}
 #world2cStage #hcLoadoutSlots{gap:.5cqw!important;margin:.4cqw 0!important}
 #world2cStage .hc-slot{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.15cqw;padding:.25cqw!important;overflow:hidden}
 #world2cStage .hc-slot kbd{position:absolute;left:4px;top:4px;z-index:2}#world2cStage .hc-slot:has(canvas) svg{display:none}
 #world2cStage .r2-slot-art{width:100%;height:4.9cqw;object-fit:contain}#world2cStage .hc-slot small{font:700 clamp(10px,.9cqw,18px) Georgia;text-align:center}
 #world2cStage .r2-resonance{display:flex;align-items:center;gap:.5cqw;justify-content:space-between;background:#110d20;border:1px solid #a48ac0;padding:.5cqw;color:#eee7ff;font-size:clamp(10px,.75cqw,15px)}
 #world2cStage .r2-resonance strong,#world2cStage .r2-resonance b{white-space:nowrap}#world2cStage .r2-resonance b{color:#6de9ff}#world2cStage .r2-resonance span{font-style:italic}
 #world2cStage .hc-library{flex:1}
 #world2cStage .hc-foot>button,#world2cStage .hc-foot>span:not(.w2c-lab-tag){display:none}
 #world2cStage [hidden]{display:none!important}
 #world2cStage button:focus-visible{outline:2px solid #8ef0ff;outline-offset:2px}
 @media(max-width:850px),(max-aspect-ratio:5/4){#world2cStage{padding:12px;gap:10px}#world2cStage .hc-layout{grid-template-columns:1fr!important}#world2cStage .w2c-left{grid-template-rows:auto auto auto;gap:10px}#world2cStage .w2c-hero{grid-template-columns:1fr;grid-template-rows:auto 240px}#world2cStage .r2-nav{grid-column:1;grid-row:1;flex-direction:row;flex-wrap:wrap;padding:0}#world2cStage .r2-nav button{flex:1;padding:8px;font-size:12px}#world2cStage .w2c-hero-art{grid-column:1;grid-row:2}#world2cStage .r2-right{gap:10px}#world2cStage .r2-row{grid-template-columns:18px minmax(0,1fr) auto 30px;gap:6px;padding:9px 0}#world2cStage .r2-icon{font-size:18px}#world2cStage .r2-row button{font-size:18px;min-height:30px}#world2cStage .r2-tiers span{padding:3px 5px}#world2cStage .r2-cta{min-height:44px}#world2cStage .r2-slot-art{height:56px}#world2cStage .r2-resonance{flex-wrap:wrap;padding:8px}#world2cStage .r2-panel{padding:10px!important}#world2cStage .r2-stat{font-size:12px}#world2cStage .r2-stats{gap:7px}#world2cStage .hc-library{min-height:300px}}
 `;document.head.append(style);
 


 // WORLD.UI.2C R4 — original complete composition with live DOM controls.
 // All positions are normalized to the verified 1821x864 reference. No destructive cropping.
 stage.classList.add('world2c-r4');
 reference.remove();
 const scene=make('section','r4-scene');scene.setAttribute('aria-label','Interactive Forbidden Grimoire');scene.hidden=true;stage.append(scene);
 const backdrop=make('img','r4-backdrop');backdrop.alt='';backdrop.width=1821;backdrop.height=864;backdrop.draggable=false;scene.append(backdrop);
 const desktop=matchMedia('(min-width: 851px) and (min-aspect-ratio: 5/4)');
 const pos=(el,x,y,w,h)=>{Object.assign(el.style,{left:x/1753*100+'%',top:y/832*100+'%',width:w/1753*100+'%',height:h/832*100+'%'});return el};
 const overlay=(cls,x,y,w,h)=>{const el=make('div','r4-region '+cls);scene.append(pos(el,x,y,w,h));return el};
 const hit=(name,x,y,w,h,action)=>{const el=make('button','r4-hit');el.type='button';el.setAttribute('aria-label',name);el.title=name;el.addEventListener('click',action);scene.append(pos(el,x,y,w,h));return el};
 const back=hit('Back',7,12,115,43,()=>document.getElementById('worldSharedBack')?.click());
 const nbuttons=new Map();
 // A link with button semantics, rather than a game button: global button skins cannot repaint the original artwork.
 for(const [i,name] of ['Summoner','Loadout','Spells','Mastery','Codex'].entries()){
  const el=make('a','r4-nav-target');el.href='#';el.setAttribute('role','button');el.setAttribute('aria-label',name);el.dataset.r4Nav=name;
  const activate=e=>{e.preventDefault();if(name==='Codex'){if(chamberDraft.join()!==chamberSaved.join()&&!window.confirm('Discard unsaved spell loadout changes?'))return;codexOpen();return}tab(name);refreshR4()};
  el.addEventListener('click',activate);el.addEventListener('keydown',e=>{if(e.key===' '){activate(e)}});
  // Inline important properties also defend against global UI style rules.
  for(const [k,v] of Object.entries({background:'transparent','background-image':'none',color:'transparent',border:'0','box-shadow':'none','text-shadow':'none',padding:'0',margin:'0',transform:'none',filter:'none',display:'block'}))el.style.setProperty(k,v,'important');
  scene.append(pos(el,96,138+i*49,180,49));nbuttons.set(name,el);
 }
 const loadoutAnchor=document.createComment('native loadout anchor'),libraryAnchor=document.createComment('native library anchor');
 loadout.before(loadoutAnchor);library.before(libraryAnchor);
 const drawer=make('section','r4-drawer');drawer.hidden=true;drawer.setAttribute('aria-label','Campaign spell editor');
 const drawerHead=make('div','r4-drawer-head'),drawerTitle=make('h3','',''),drawerClose=make('button','r4-drawer-close','Close ×');drawerClose.type='button';drawerClose.addEventListener('click',()=>{tab('Summoner');refreshR4();nbuttons.get('Summoner').focus()});
 drawerHead.append(drawerTitle,drawerClose);const drawerBody=make('div','r4-drawer-body'),codexNote=make('p','r4-codex-note','Open the Infernal Codex from the navigation.');drawer.append(drawerHead,drawerBody);scene.append(pos(drawer,1064,124,584,498));
 function restoreNative(){if(loadout.parentNode!==loadoutAnchor.parentNode)loadoutAnchor.after(loadout);if(library.parentNode!==libraryAnchor.parentNode)libraryAnchor.after(library)}
 function updateDrawer(on){const name=stage.dataset.r2Tab,show=on&&['Loadout','Spells','Codex'].includes(name);
  if(!show){drawer.hidden=true;restoreNative();return}
  drawerTitle.textContent=name;
  if(name==='Codex'){restoreNative();if(codexNote.parentNode!==drawerBody)drawerBody.append(codexNote)}
  else{codexNote.remove();if(loadout.parentNode!==drawerBody)drawerBody.append(loadout);if(library.parentNode!==drawerBody)drawerBody.append(library);library.hidden=false}
  drawer.hidden=false;
 }
 const walletView=overlay('r4-wallet',1501,12,180,43);
 // Preserve the real wallet icon and actual lab value, not a second currency state.
 const liveWallet=wallet.querySelector('.ember-wallet');
 if(liveWallet){const copy=liveWallet.cloneNode(true);copy.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));copy.removeAttribute('id');copy.addEventListener('click',()=>liveWallet.click());walletView.append(copy)}
 const fields=[
  overlay('r4-value',1250,234,80,24),overlay('r4-value r4-mana',1248,269,80,24),
  overlay('r4-value',1560,234,71,24),overlay('r4-value',1560,270,71,24)
 ];
 const liveTag=overlay('r4-live-tag',270,8,165,25);liveTag.textContent='LIVE PROFILE';const liveCount=overlay('r4-live-count',205,481,275,30);const liveCooldown=overlay('r4-live-cooldown',1390,268,162,25);liveCooldown.textContent='Cooldown';const tracks=[],plus=[],masteryLabels=[];const liveLearned=overlay('r4-live-caption',1064,160,570,60);const liveMasteryHeading=overlay('r4-live-caption',1064,322,570,40);liveMasteryHeading.textContent='Spell mastery · equipped slots';
 for(let i=0;i<4;i++){
  masteryLabels.push(overlay('r4-live-mastery-label',1080,373+i*59,320,50));const t=overlay('r4-track',1402,373+i*59,177,50);
  for(const n of ['I','II','III']){const d=make('span','r4-diamond');d.append(make('b','',n));t.append(d)}
  tracks.push(t);
  plus.push(hit('Practice '+data[i][1],1589,379+i*59,38,38,()=>spendUpgrade(i)));
 }
 const pointNote=overlay('r4-points',1090,624,530,24);
 const slots=[];const slotX=[190,413,634,845];
 for(let i=0;i<4;i++){
  const el=hit('Active spell '+(i+1),slotX[i],521,184,158,()=>{tab('Loadout');refreshR4();loadout.querySelector('[data-hc-slot="'+i+'"]')?.click()});el.classList.add('r4-slot');slots.push(el);
 }
 const upgrade=hit('Open spell mastery',1131,663,448,94,()=>{tab('Mastery');refreshR4();plus.find(b=>!b.disabled)?.focus()});const liveUpgrade=overlay('r4-live-upgrade',1278,686,235,48);liveUpgrade.textContent='MASTERY';
 const resetR4=hit('Open Grimoire',1340,628,285,30,()=>reset.click());resetR4.classList.add('r4-reset');resetR4.textContent='Open Grimoire';
 
 const css=make('style');css.textContent=String.raw`
 #world2cStage.world2c-r4 .hc-mana-guide[hidden]{display:none!important}
 #world2cStage.world2c-r4 .r4-scene[hidden]{display:none!important}
 #world2cStage.world2c-r4 .r4-scene{position:absolute;inset:0;isolation:isolate;overflow:hidden;container-type:inline-size;background:#080710;z-index:10}
 #world2cStage .r4-backdrop{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;pointer-events:none}
 #world2cStage .r4-region,#world2cStage .r4-hit,#world2cStage .r4-original{position:absolute;box-sizing:border-box;margin:0;min-width:0;min-height:0}
 #world2cStage .r4-hit{border:1px solid transparent;background:transparent;color:transparent;padding:0;border-radius:4px;cursor:pointer;font:700 1.05cqw Georgia;box-shadow:none;transform:none}
 #world2cStage .r4-hit:hover,#world2cStage .r4-hit:focus-visible{outline:0;border-color:#f2bdff;box-shadow:inset 0 0 10px #a32eff80,0 0 10px #c848ff}
 #world2cStage .r4-hit:disabled{cursor:not-allowed;background:#05071180;box-shadow:none;border-color:transparent}
 #world2cStage .r4-nav-hit{white-space:nowrap;text-align:left}
 #world2cStage .r4-value{display:flex;align-items:center;justify-content:flex-end;background:#0b101a;color:#75f1ff;font:700 1.12cqw/1 Georgia;white-space:nowrap;padding-right:.25cqw;text-shadow:0 1px #000}
 #world2cStage .r4-mana{color:#f0e8e2}
 #world2cStage .r4-track{display:flex;align-items:center;justify-content:space-around;background:#080d17;padding:0 .45cqw;gap:.48cqw}
 #world2cStage .r4-track::before{content:'';position:absolute;left:14%;right:14%;height:1px;background:#65a4c0;z-index:-1}
 #world2cStage .r4-diamond{width:1.22cqw;height:1.22cqw;display:grid;place-items:center;border:1px solid #7794b3;transform:rotate(45deg);background:#101c2b;color:#d8e9ff;position:relative;z-index:1}
 #world2cStage .r4-diamond b{transform:rotate(-45deg);font:700 .8cqw Georgia}
 #world2cStage .r4-diamond.is-unlocked{border-color:#9defff;box-shadow:0 0 5px #4bcaff;background:#123750}
 #world2cStage .r4-diamond.is-current{border-color:#fff;box-shadow:0 0 8px #dc60ff,0 0 12px #a544ff;background:#64148b;color:white}
 #world2cStage .r4-points{font:italic .83cqw Georgia;color:#e1cce9;padding:.12cqw .4cqw;text-shadow:0 1px 4px #000;pointer-events:none}
 #world2cStage .r4-reset{color:#e9ccff;background:#100b20;border-color:#a176be;font-size:.85cqw}
 #world2cStage .r4-original{font:700 .7cqw Georgia;color:#e8d4f8;text-align:right;text-decoration:underline;text-shadow:0 1px 4px #000}
 #world2cStage .r4-wallet{background:#100c0b;border:1px solid #9e773a;border-radius:4px;display:grid;place-items:center}
 #world2cStage .r4-wallet .ember-wallet{width:100%;height:100%;border:0!important;background:transparent!important;font:700 1.1cqw Georgia;justify-content:center;padding:0 .3cqw;gap:.3cqw}
 #world2cStage .r4-slot.r4-changed{color:#fff4e8;background:linear-gradient(#20132e,#090d19);border:1px solid #bb9c90;display:flex;flex-direction:column;align-items:center;justify-content:space-around;padding:.25cqw;gap:.12cqw;overflow:hidden}
 #world2cStage .r4-slot.r4-changed canvas{display:block;width:95%;height:64%;object-fit:contain;pointer-events:none}
 #world2cStage .r4-slot.r4-changed .r4-slot-name{font:700 .95cqw Georgia}
 #world2cStage .r4-slot.r4-changed .r4-slot-tier{font:700 .78cqw Georgia;color:#dcb2ff}
 #world2cStage.r4-mode{padding:0!important;margin:0!important;display:block!important;background:#080710!important;overflow:hidden!important}
 #world2cStage.r4-mode::before{display:none!important}
 #world2cStage.r4-mode> :not(.r4-scene){visibility:hidden!important;pointer-events:none!important}
 /* R4 desktop view size is owned by the shared Menu Lab frame (WORLD.UI.3A.2). */
 body.r4-overview #worldSharedBack{opacity:0!important;pointer-events:none!important}
 #world2cStage:not(.r4-mode) .w2c-hero{background:transparent!important;border:0!important}

 /* R4.2: isolate invisible hit targets from inherited game button skins. */
 #front #summonerChamberView #world2cStage .r4-scene button.r4-hit:not(.r4-reset):not(.r4-changed){appearance:none!important;background:transparent!important;background-image:none!important;color:transparent!important;border:1px solid transparent!important;box-shadow:none!important;outline:none!important;text-shadow:none!important;filter:none!important;transform:none!important;padding:0!important;min-height:0!important}
 #front #summonerChamberView #world2cStage .r4-scene button.r4-hit:not(.r4-reset):not(.r4-changed)::before,#front #summonerChamberView #world2cStage .r4-scene button.r4-hit:not(.r4-reset):not(.r4-changed)::after{content:none!important;display:none!important}
 #front #summonerChamberView #world2cStage .r4-scene button.r4-hit:not(.r4-reset):not(.r4-changed):hover{box-shadow:inset 0 0 7px #bf57ff55!important;border-color:#d9a7f9a0!important}
 #front #summonerChamberView #world2cStage .r4-scene button.r4-hit:not(.r4-reset):not(.r4-changed):focus-visible{outline:2px solid #e5baff!important;outline-offset:-2px!important}
 #front #summonerChamberView #world2cStage .r4-scene button.r4-hit:not(.r4-reset):not(.r4-changed):disabled{background:rgba(7,7,17,.48)!important;cursor:not-allowed!important;box-shadow:none!important}
 #front #summonerChamberView #world2cStage[data-r2-tab="Mastery"] .r4-scene button[data-r4-nav="Summoner"]{background:linear-gradient(90deg,#10101a,#151120)!important;color:#f4e7ff!important;text-align:left!important;padding-left:1cqw!important;font:700 1.1cqw Georgia!important;border:1px solid #62506c!important}
 #front #summonerChamberView #world2cStage[data-r2-tab="Mastery"] .r4-scene button[data-r4-nav="Mastery"]{background:linear-gradient(90deg,#350c60,#170d2b)!important;color:#fff0ff!important;text-align:left!important;padding-left:1cqw!important;font:700 1.1cqw Georgia!important;border:1px solid #e5a8ff!important;box-shadow:inset 0 0 12px #a93cf8,0 0 10px #c152ff!important}
 #world2cStage .r4-track{isolation:isolate;background:linear-gradient(180deg,#090e17,#0b101a);padding:0 .55cqw;gap:.55cqw}
 #world2cStage .r4-track::before{z-index:0;background:linear-gradient(90deg,#35536a,#73bdde,#35536a)}
 #world2cStage .r4-diamond{width:1.48cqw;height:1.48cqw}
 #world2cStage .r4-diamond b{font:700 .94cqw Georgia}
 #world2cStage .r4-value{font-size:1.05cqw;padding-right:.1cqw}
 /* R4.3: artwork is the visible navigation; targets do not paint a second button. */
 #world2cStage .r4-nav-target{position:absolute;z-index:2;box-sizing:border-box;cursor:pointer;text-decoration:none!important;outline:none!important;border-radius:3px;overflow:hidden}
 #world2cStage .r4-nav-target::before,#world2cStage .r4-nav-target::after{content:none!important;display:none!important}
 #world2cStage .r4-nav-target:focus-visible{outline:2px solid #e8baff!important;outline-offset:-2px}
 #world2cStage .r4-nav-target:hover{outline:1px solid #d7a2fba0!important;outline-offset:-1px}
 #world2cStage .r4-nav-target[aria-current=page]:not([data-r4-nav=Summoner]){outline:1px solid #e1a8ff!important;outline-offset:-1px}
 #world2cStage .r4-drawer{position:absolute;z-index:5;box-sizing:border-box;display:flex;flex-direction:column;background:linear-gradient(140deg,#180d2c,#0a0e18);border:2px solid #b49abf;box-shadow:inset 0 0 0 3px #332442,0 0 15px #9e3cdb80;padding:.7cqw;overflow:hidden;color:#f1e5ff}
 #world2cStage .r4-drawer-head{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #b59bc9;margin-bottom:.5cqw;padding-bottom:.35cqw}
 #world2cStage .r4-drawer-head h3{font:700 1.5cqw Georgia;margin:0}
 #world2cStage .r4-drawer-close{background:#241238;color:#f5e5ff;border:1px solid #b38cce;padding:.35cqw .6cqw;font:700 .95cqw Georgia;cursor:pointer}
 #world2cStage .r4-drawer-body{display:flex;flex-direction:column;gap:.5cqw;overflow:auto;min-height:0;flex:1}
 #world2cStage .r4-drawer .hc-loadout,#world2cStage .r4-drawer .hc-library{flex:none;overflow:visible}
 #world2cStage .r4-drawer #hcSpellList{overflow:visible}
 #world2cStage .r4-drawer .r4-codex-note{font:1.1cqw/1.5 Georgia;padding:1cqw}
 @media(prefers-reduced-motion:reduce){#world2cStage .r4-hit{transition:none}}
 `;document.head.append(css);const liveStyle=make('style');liveStyle.textContent='#world2cStage .r4-live-caption,#world2cStage .r4-live-mastery-label{display:flex;align-items:center;justify-content:center;background:linear-gradient(#151329,#0b101a);color:#f3eaff;font:700 1.08cqw Georgia;border:1px solid #5d4b78;z-index:1;text-align:center} #world2cStage .r4-live-mastery-label{justify-content:flex-start;padding:.3cqw .5cqw} #world2cStage .r4-points{background:#0b101a} #world2cStage .r4-live-tag,#world2cStage .r4-live-count,#world2cStage .r4-live-cooldown,#world2cStage .r4-live-upgrade,#world2cStage .r4-live-original-mask{display:flex;align-items:center;justify-content:center;background:#100e1b;color:#f3eaff;font:700 1cqw Georgia;pointer-events:none;z-index:2} #world2cStage .r4-live-tag{font:.65cqw system-ui;border:1px solid #735a8c} #world2cStage .r4-live-count{justify-content:flex-start;padding-left:.3cqw;font-size:1.3cqw} #world2cStage .r4-live-cooldown{justify-content:flex-start} #world2cStage .r4-live-upgrade{background:linear-gradient(#6920a1,#380568);font-size:1.8cqw} #world2cStage .r4-live-original-mask{background:linear-gradient(90deg,#16112e,#110d1e)}'+' #world2cStage .r4-drawer-body{display:grid;grid-template-rows:auto minmax(0,1fr);overflow:hidden!important} #world2cStage .r4-drawer .hc-loadout{min-height:0;overflow:visible!important} #world2cStage .r4-drawer .hc-library{display:grid!important;grid-template-rows:auto auto minmax(0,1fr)!important;min-height:0;overflow:hidden!important} #world2cStage .r4-drawer #hcSpellList{overflow:auto!important;min-height:0;grid-template-columns:1fr!important} #world2cStage .r4-drawer .hc-loadout > .hc-note{display:none!important} #world2cStage .live-resonance-details summary{cursor:pointer;color:#dfc2ff;padding:.2cqw;font:700 clamp(10px,.9cqw,16px) Georgia} #world2cStage .r4-drawer .live-resonance-details[open] #hcComboSummary{display:block;max-height:7.2cqw;overflow:auto} #world2cStage .r4-drawer .hc-slot{min-height:0!important}';document.head.append(liveStyle);
 const originals=[];
 function refreshR4(){
  const on=stage.classList.contains('r4-art-ready')&&desktop.matches&&!view.hidden&&!front.hidden;
  scene.hidden=!on;stage.classList.toggle('r4-mode',on);front.classList.toggle('r4-mode-parent',on);document.body.classList.toggle('r4-overview',on);
  for(const child of [head,layout,foot])child.inert=on;
  updateDrawer(on);
  if(!on)return;
  nativeState();liveCount.textContent='Active Spells ('+chamberDraft.length+'/4)';liveLearned.textContent=learned.textContent+' · '+mastered.textContent+' mastered';const stats=statRows();
  data.forEach((d,i)=>{fields[i].textContent=stats[i][1];masteryLabels[i].textContent=d[1];tracks[i].querySelectorAll('span').forEach((e,j)=>{e.classList.toggle('is-unlocked',j+1<=rank[i]);e.classList.toggle('is-current',j+1===rank[i])});plus[i].disabled=rank[i]===0;plus[i].setAttribute('aria-label','Practice '+d[1])});
  pointNote.textContent='Mastery through real spell use';
  resetR4.hidden=stage.dataset.r2Tab!=='Mastery';
  for(const [name,b] of nbuttons){if(name===stage.dataset.r2Tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
  slots.forEach((b,i)=>{const original=loadout.querySelector('[data-hc-slot="'+i+'"]'),name=original?.querySelector('small')?.textContent||'Empty';b.setAttribute('aria-label','Active spell '+(i+1)+': '+name);b.classList.toggle('r4-changed',name!==originals[i]);b.replaceChildren();if(name===originals[i])return;const id=names[name],im=images.get(id);if(im&&frames[id]){const [x,y,w,h]=frames[id],cv=make('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);b.append(cv)}else b.append(make('span','','✦'));b.append(make('span','r4-slot-name',name),make('span','r4-slot-tier','Tier '+(['I','II','III'][tierFor(id)-1]||'—')))});
 }
 // Observe existing lab state; never duplicate or persist upgrades/loadout.
 new MutationObserver(refreshR4).observe(stage,{attributes:true,attributeFilter:['data-r2-tab']});
 new MutationObserver(refreshR4).observe(rows,{childList:true});
 new MutationObserver(()=>{draw();refreshR4()}).observe(document.getElementById('hcLoadoutSlots'),{childList:true,subtree:true});
 desktop.addEventListener('change',refreshR4);
 let r3Promise=null;
 function warmR3(){
  if(r3Promise)return r3Promise;
  r3Promise=(async()=>{
   const chunks=await Promise.all(Array.from({length:13},(_,i)=>fetch('assets/ui/summoner-reference/r3-'+String(i).padStart(2,'0')+'.b64').then(r=>{if(!r.ok)throw Error('missing source image');return r.text()})));
   const bytes=Uint8Array.from(atob(chunks.map(x=>x.trim()).join('')),x=>x.charCodeAt(0));
   if(bytes.length!==3827581)throw Error('image byte length');
   if(globalThis.crypto?.subtle){const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');if(digest!=='4ed197b595efd0500d90a311865d075484729a7c2a7d36dbc132c55aaf2ae55d')throw Error('image checksum mismatch')}
   const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
   try{backdrop.src=url;await backdrop.decode();if(backdrop.naturalWidth!==1821||backdrop.naturalHeight!==864)throw Error('image dimensions');
    // Full original is retained for desktop; the narrow alternate view uses the existing hero asset.
    stage.classList.add('r4-art-ready');front.style.setProperty('--world-summoner-art','url("'+url+'")');refreshR4();
    window.addEventListener('pagehide',e=>{if(!e.persisted)URL.revokeObjectURL(url)},{once:true});
   }catch(e){URL.revokeObjectURL(url);throw e}
  })().catch(()=>{stage.classList.add('r4-art-fallback');refreshR4()});return r3Promise;
 }
 function sync(){const active=!view.hidden&&!front.hidden;front.classList.toggle('world2c-active',active);document.body.classList.toggle('world2c-on',active);if(active){draw();warm();decorate();slotArt();warmR3()}refreshR4()}
 new MutationObserver(sync).observe(view,{attributes:true,attributeFilter:['hidden']});new MutationObserver(sync).observe(front,{attributes:true,attributeFilter:['hidden']});new MutationObserver(decorate).observe(list,{childList:true});sync();decorate();
})();
