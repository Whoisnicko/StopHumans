/* WORLD.UI.2C R1. Presentation only; reuse the existing four-slot demo, native routing and original art. */
(()=>{
 const view=document.getElementById('summonerChamberView'),front=document.getElementById('front');
 if(!view||!front)return;
 const head=view.querySelector('.hc-head'),layout=view.querySelector('.hc-layout'),loadout=view.querySelector('.hc-loadout'),library=view.querySelector('.hc-library'),foot=view.querySelector('.hc-foot'),list=document.getElementById('hcSpellList'),mana=view.querySelector('.hc-mana-guide');
 if(!head||!layout||!loadout||!library||!foot||!list||!mana)return;
 const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
 const stage=make('section');stage.id='world2cStage';stage.setAttribute('aria-label','Summoner Chamber — The Forbidden Grimoire');
 const heading=head.firstElementChild;heading.classList.add('w2c-heading');heading.querySelector('h2').textContent='Summoner Chamber';heading.querySelector('.eyebrow').textContent='ETERNAL SANCTUM · ARCANE LEGACY';heading.querySelector('p').textContent='The Forbidden Grimoire';heading.querySelector('p').className='w2c-sub';
 const left=make('div','w2c-left'),hero=make('section','w2c-panel w2c-hero'),art=make('div','w2c-hero-art');art.setAttribute('role','img');art.setAttribute('aria-label','Arcane chamber with a floating grimoire and magical energy');const cap=make('div','w2c-hero-caption','The Living Grimoire');cap.append(make('small','','SIX SCHOOLS · ONE WILL'));art.append(cap);hero.append(art,mana);left.append(hero,loadout);layout.insertBefore(left,library);
 const wallet=head.querySelector('.hc-wallet'),old=wallet.querySelector('.hc-ember'),original=document.querySelector('#homeWallet .ember-wallet');
 if(old&&original){const b=original.cloneNode(true);b.removeAttribute('aria-describedby');b.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));const icon=b.firstElementChild;if(icon){icon.innerHTML='<span class="currency-icon currency-ember" aria-hidden="true"><img src="assets/ui/currency-ember-v75e1b.svg" alt="" width="32" height="32"><span class="currency-fallback" hidden>◆</span></span>';const img=icon.querySelector('img');img.onerror=()=>{img.hidden=true;img.nextElementSibling.hidden=false}}old.replaceWith(b)}
 foot.append(make('span','w2c-lab-tag','MENU LAB · DEMO'));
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
 function warm(){for(const id of Object.keys(frames)){if(requested.has(id))continue;requested.add(id);const im=new Image();im.onload=()=>{if(im.naturalWidth===1536&&im.naturalHeight===1024){images.set(id,im);decorate()}};im.onerror=()=>{};im.src='assets/visual-lab/summoner-tier3/'+id+'.png'}}
 function sync(){const active=!view.hidden&&!front.hidden;front.classList.toggle('world2c-active',active);document.body.classList.toggle('world2c-on',active);if(active){warm();decorate()}}
 new MutationObserver(sync).observe(view,{attributes:true,attributeFilter:['hidden']});new MutationObserver(decorate).observe(list,{childList:true});sync();decorate();
})();
