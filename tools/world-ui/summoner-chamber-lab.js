/* WORLD.UI.2C R1. Presentation only; reuse the existing four-slot demo, native routing and original art. */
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
 if(old&&original){const b=original.cloneNode(true);b.removeAttribute('aria-describedby');b.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));const icon=b.firstElementChild;if(icon){icon.innerHTML='<span class="currency-icon currency-ember" aria-hidden="true"><img src="assets/ui/currency-ember-v75e1b.svg" alt="" width="32" height="32"><span class="currency-fallback" hidden>◆</span></span>';const img=icon.querySelector('img');img.onerror=()=>{img.hidden=true;img.nextElementSibling.hidden=false}}old.replaceWith(b)}
 foot.append(make('span','w2c-lab-tag','MENU LAB · DEMO DATA'));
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
 const data=[['✧','Spell Damage','Increases all spell damage.',48,8,n=>'+'+n.toFixed(1)+'%'],['♢','Mana Capacity','Increases maximum mana.',1200,100,n=>n.toLocaleString('en-US')],['◎','Mana Regeneration','Regenerates mana over time.',36,4,n=>'+'+n.toFixed(1)+'/s'],['⌛','Spell Cooldown','Reduces spell cooldown.',27,3,n=>'−'+n.toFixed(1)+'%']];
 const rank=[1,1,1,1];let points=4;
 const top=make('div','r2-level');top.append(make('strong','','Lv. 12'),make('span','','Power Score'),make('b','','78,540'));
 overview.append(make('h3','','♛ Arcane Overview'),top,values);up.append(make('h3','','✧ Arcane Upgrades'),rows,note);
 const reset=btn('Reset demo upgrades',()=>{rank.fill(1);points=4;draw()});reset.classList.add('r2-reset');
 const cta=btn('⇈ UPGRADE',()=>{tab('Mastery');rows.querySelector('button:not(:disabled)')?.focus()});cta.classList.add('r2-cta');
 function draw(){rows.replaceChildren();values.replaceChildren();data.forEach(([icon,name,desc,base,step,fmt],i)=>{const stat=make('div','r2-stat');stat.append(make('span','',name),make('b','',fmt(base+(rank[i]-1)*step)));values.append(stat);const row=make('div','r2-row'),label=make('div','r2-label'),track=make('div','r2-tiers');label.append(make('strong','',name),make('small','',desc));['I','II','III'].forEach((n,j)=>track.append(make('span',rank[i]===j+1?'r2-selected':'',n)));const plus=btn('+',()=>{if(points&&rank[i]<3){rank[i]++;points--;draw();rows.children[i]?.querySelector('button')?.focus()}});plus.setAttribute('aria-label','Upgrade '+name);plus.disabled=rank[i]===3||points===0;row.append(make('span','r2-icon',icon),label,track,plus);rows.append(row)});note.textContent=points+' demo points · no Embers spent'}
 function tab(name){const lib=name==='Loadout'||name==='Spells';stage.dataset.r2Tab=name;nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===name)));library.hidden=!lib;overview.hidden=lib;up.hidden=lib;cta.hidden=lib;reset.hidden=name!=='Mastery';loadout.classList.toggle('r2-edit',lib)}
 for(const [name,symbol] of [['Summoner','♜'],['Loadout','⚔'],['Spells','✦'],['Mastery','◎'],['Codex','▤']]){const b=btn(symbol+' '+name,()=>{if(name==='Codex'){const picker=document.getElementById('labScreen');if(picker){picker.value='codexView';picker.dispatchEvent(new Event('change',{bubbles:true}))}}else tab(name)});b.dataset.tab=name;nav.append(b)}
 // WORLD.UI.2C R3: preserve functional R2 and open the exact uploaded reference separately.
 const reference=make('a','r2-btn','◇ Visual Reference · R3');reference.href='summoner-reference.html';reference.title='Open the original supplied mockup';reference.style.cssText='display:block;text-decoration:none;white-space:normal;text-align:left';nav.append(reference);
 const portrait=make('div','r2-portrait');portrait.setAttribute('role','img');portrait.setAttribute('aria-label','Summoner from the approved original main menu');art.replaceChildren(portrait);art.setAttribute('aria-label','Original Summoner portrait');hero.prepend(nav);mana.hidden=true;right.append(overview,up,cta,reset,library);layout.append(right);
 loadout.querySelector('strong').textContent='Active Spells (4/4)';
 const res=make('div','r2-resonance');res.append(make('strong','','◎ Spell Resonances'),make('span','','Align your elements and combine your spells.'),make('b','','✦ ϟ ❄ ☽ ⊕ ♢'));left.append(res);
 const names={'Infernal Fire':'fire','Chain Lightning':'lightning','Frost Nova':'frost',"Death's Grasp":'grasp','Soul Barrier':'barrier','Soul Harvest':'harvest'},tiers={fire:3,lightning:2,frost:2,grasp:3,barrier:1,harvest:1};
 function slotArt(){for(const slot of loadout.querySelectorAll('.hc-slot')){const id=names[slot.querySelector('small')?.textContent];if(!id)continue;if(!slot.querySelector('.r2-tiers')){const t=make('span','r2-tiers');t.setAttribute('aria-label','Illustrative tier '+tiers[id]);['I','II','III'].forEach((n,i)=>t.append(make('span',tiers[id]===i+1?'r2-selected':'',n)));slot.append(t)}if(!slot.querySelector('canvas')&&images.has(id)){const im=images.get(id),[x,y,w,h]=frames[id],cv=make('canvas','r2-slot-art');cv.width=220;cv.height=125;cv.setAttribute('aria-hidden','true');const ctx=cv.getContext('2d');if(!ctx)continue;const k=Math.min(220/w,125/h),dw=w*k,dh=h*k;ctx.drawImage(im,x,y,w,h,(220-dw)/2,(125-dh)/2,dw,dh);slot.insertBefore(cv,slot.querySelector('small'))}}}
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
 

 // WORLD.UI.2C R3 — approved mockup art, live R2 DOM controls. No new game state.
 stage.classList.add('world2c-r3');
 reference.textContent='Original R3';reference.style.cssText='font:700 11px Georgia;text-decoration:none;color:#e4c1ff;white-space:nowrap';
 foot.append(reference);
 let r3Promise=null;
 const r3Style=make('style');r3Style.textContent=`
 #world2cStage.world2c-r3{background:radial-gradient(ellipse at 36% 40%,#3d1069 0%,#190c32 46%,#090614 80%);padding:1.1cqw 4.5cqw 1.2cqw;gap:.75cqw}
 #world2cStage.world2c-r3.r3-art-ready::before{background:var(--r3-left) left center/7% 100% no-repeat,var(--r3-right) right center/7% 100% no-repeat,var(--r3-floor) center bottom/100% 9% no-repeat;opacity:.9}
 #world2cStage.world2c-r3 .hc-head h2{text-shadow:0 0 5px #fff,0 0 13px #af34ff,0 0 24px #7b1dc6!important}
 #world2cStage.world2c-r3 .w2c-sub{color:#fff;text-shadow:0 0 10px #c146ff}
 #world2cStage.world2c-r3 .r2-nav button{border:1px solid #81628f;background:linear-gradient(95deg,#0a0913f5,#160d25e8);box-shadow:inset 0 -1px #c7aab140}
 #world2cStage.world2c-r3 .r2-nav button[aria-pressed=true]{border-color:#f7caff;background:linear-gradient(100deg,#500b87,#260b43);box-shadow:inset 0 0 9px #e352ff,0 0 12px #bc35ff}
 #world2cStage.world2c-r3 .r2-panel,#world2cStage.world2c-r3 .hc-loadout,#world2cStage.world2c-r3 .hc-library{border:2px solid #b8a0ab!important;background:linear-gradient(145deg,#17111f,#090e17 65%)!important;box-shadow:inset 0 0 0 2px #352444,inset 0 0 0 4px #a686a04d,0 0 11px #9c39f560}
 #world2cStage.world2c-r3 .r2-panel h3{color:#fff0e4;border-bottom:1px solid #b6a0ac;text-shadow:0 1px #000}
 #world2cStage.world2c-r3 .r2-level strong{background:linear-gradient(#681624,#2a0814);clip-path:polygon(0 0,100% 0,100% 78%,50% 100%,0 78%);padding-bottom:.65cqw}
 #world2cStage.world2c-r3 .r2-row:nth-child(1) .r2-icon{color:#ff9e50;text-shadow:0 0 10px #ff611a}
 #world2cStage.world2c-r3 .r2-row:nth-child(2) .r2-icon{color:#68e9ff}
 #world2cStage.world2c-r3 .r2-row:nth-child(3) .r2-icon{color:#749fff}
 #world2cStage.world2c-r3 .r2-row:nth-child(4) .r2-icon{color:#eadce6;text-shadow:none}
 #world2cStage.world2c-r3 .r2-tiers span{border-color:#927d94;transform:rotate(0);clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);padding:.28cqw .56cqw;background:linear-gradient(135deg,#927d94,#161122 30%,#161122 70%,#927d94)}
 #world2cStage.world2c-r3 .r2-tiers span.r2-selected{background:radial-gradient(#68258c,#260d43 55%,#e7abff);filter:drop-shadow(0 0 4px #cf40ff)}
 #world2cStage.world2c-r3 .r2-tiers span.r2-selected:nth-child(2){background:radial-gradient(#186a97,#062b4c 55%,#9cffff);filter:drop-shadow(0 0 4px #42dfff)}
 #world2cStage.world2c-r3 .hc-slot{border:1px solid #c3a4a2;background:linear-gradient(0deg,#080c14,#221629);box-shadow:inset 0 0 0 2px #3a2637}
 #world2cStage.world2c-r3 .r2-cta{background:linear-gradient(120deg,#130826,#6902ab 40%,#2a0648 75%,#11071d);border-color:#ffe3ff;box-shadow:inset 0 0 10px #fff,inset 0 0 24px #d528ff,0 0 18px #d528ff}
 #world2cStage.world2c-r3.r3-art-ready .w2c-hero-art{background:radial-gradient(ellipse at 50% 45%,#47116e,#140a29 70%);overflow:hidden}
 #world2cStage.world2c-r3.r3-art-ready .w2c-hero-art::before,#world2cStage.world2c-r3.r3-art-ready .w2c-hero-art::after{display:none}
 #world2cStage.world2c-r3.r3-art-ready .r2-portrait{background:none;mask-image:none;clip-path:none;display:grid;place-items:center;overflow:hidden}
 #world2cStage.world2c-r3 .r3-hero-canvas{display:block;width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain;touch-action:auto}
 #world2cStage.world2c-r3 .r2-slot-art{object-fit:contain;height:5.6cqw}
 #world2cStage.world2c-r3 .hc-foot a{margin-left:auto}
 @media(max-width:850px),(max-aspect-ratio:5/4){#world2cStage.world2c-r3{padding:12px;gap:10px}#world2cStage.world2c-r3 .r2-slot-art{height:56px}#world2cStage.world2c-r3 .r2-tiers span{padding:4px 7px}}
 `;document.head.append(r3Style);
 function cropR3(img,x,y,w,h){const cv=make('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h);return cv}
 function warmR3(){
  if(r3Promise)return r3Promise;
  r3Promise=(async()=>{
   const chunks=await Promise.all(Array.from({length:13},(_,i)=>fetch('assets/ui/summoner-reference/r3-'+String(i).padStart(2,'0')+'.b64').then(r=>{if(!r.ok)throw Error('missing R3 art');return r.text()})));
   const bytes=Uint8Array.from(atob(chunks.map(x=>x.trim()).join('')),x=>x.charCodeAt(0));
   if(bytes.length!==3827581)throw Error('R3 byte length');
   if(globalThis.crypto?.subtle){const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');if(digest!=='4ed197b595efd0500d90a311865d075484729a7c2a7d36dbc132c55aaf2ae55d')throw Error('R3 hash mismatch')}
   const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'})),img=new Image();
   try{img.src=url;await img.decode();if(img.naturalWidth!==1821||img.naturalHeight!==864)throw Error('R3 dimensions');
    const cv=cropR3(img,285,83,815,407);cv.className='r3-hero-canvas';cv.setAttribute('aria-hidden','true');
    // Remove only the baked-in subtitle above the book, not the character or its crown.
    const ctx=cv.getContext('2d');ctx.clearRect(460,0,355,54);
    const fade=ctx.createLinearGradient(0,54,0,68);fade.addColorStop(0,'rgba(20,10,41,1)');fade.addColorStop(1,'rgba(20,10,41,0)');ctx.fillStyle=fade;ctx.fillRect(460,54,355,14);
    portrait.replaceChildren(cv);portrait.setAttribute('aria-label','Summoner artwork from the approved Forbidden Grimoire mockup');art.setAttribute('aria-label','Approved R3 Summoner artwork');
    for(const [name,x,y,w,h] of [['left',0,85,94,779],['right',1732,85,89,779],['floor',0,808,1821,56]])stage.style.setProperty('--r3-'+name,'url("'+cropR3(img,x,y,w,h).toDataURL('image/png')+'")');
    stage.classList.add('r3-art-ready');
   }finally{URL.revokeObjectURL(url)}
  })().catch(()=>{stage.classList.add('r3-art-fallback')});
  return r3Promise;
 }
 function sync(){const active=!view.hidden&&!front.hidden;front.classList.toggle('world2c-active',active);document.body.classList.toggle('world2c-on',active);if(active){warm();decorate();slotArt();warmR3()}}
 new MutationObserver(sync).observe(view,{attributes:true,attributeFilter:['hidden']});new MutationObserver(decorate).observe(list,{childList:true});sync();decorate();
})();
