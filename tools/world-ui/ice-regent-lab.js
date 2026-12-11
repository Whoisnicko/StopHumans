/* WORLD.UI.2B R1 visual-only chamber. No game engine, storage, or economy writes. */
(()=>{
 const view=document.getElementById('warlordChamberView'),front=document.getElementById('front'),home=document.getElementById('homeWallet');
 if(!view||!front||!home)return;
 const image=new Image();image.src='assets/ui/world2b-ice-regent.webp';
 const stats=[['Level','12'],['Power Score','78,540'],['Health','143,600'],['Attack','24,870'],['Defense','19,430'],['Speed','118'],['Crit','17.5%'],['Frost Affinity','+40.0%']];
 const gear=['Weapon','Crown / Helm','Chest','Legs','Boots','Accessory','Relic / Offhand'];
 const skills=['Ice Shards','Frost Slash','Frozen Legion','Ice Crown','Frost Nova','Bloodfrost'];
 const initial=[3,3,2,2,1,1],ranks=initial.slice();let points=3;
 const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el};
 const stage=make('section');stage.id='world2bStage';stage.setAttribute('aria-label','Warlord Chamber — Ice Regent, visual demo');
 const mobile=make('section');mobile.id='world2bMobile';
 const dialog=make('dialog');dialog.id='world2bDialog';dialog.setAttribute('aria-labelledby','world2bDialogTitle');
 const header=make('header'),title=make('h2');title.id='world2bDialogTitle';const close=make('button','','Close');close.type='button';close.setAttribute('data-dialog-close','');close.addEventListener('click',()=>dialog.close());header.append(title,close);
 const detail=make('div','w2b-detail-list');dialog.append(header,make('p','w2b-muted','Menu Lab · illustrative values only · nothing is saved'),detail);document.body.append(dialog);
 const button=(name,fn)=>{const b=make('button','',name);b.type='button';b.addEventListener('click',e=>{e.stopPropagation();fn()});return b};
 const native=(selector)=>()=>view.querySelector(selector)?.click();
 function open(name,render){title.textContent=name;detail.replaceChildren();render(detail);if(!dialog.open)dialog.showModal()}
 function wallet(){const box=make('div','w2b-wallet');const b=home.querySelector('.ember-wallet').cloneNode(true);b.removeAttribute('aria-describedby');b.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));const icon=b.firstElementChild;icon.innerHTML='<span class="currency-icon currency-ember" aria-hidden="true"><img src="assets/ui/currency-ember-v75e1b.svg" alt="" width="32" height="32"><span class="currency-fallback" hidden>◆</span></span>';const img=icon.querySelector('img');img.onerror=()=>{img.hidden=true;img.nextElementSibling.hidden=false};b.querySelectorAll('span').forEach(e=>{if(e.textContent==='240')e.dataset.w2bBalance=''});b.setAttribute('aria-label','Embers: 240 demo');box.append(b);return box}
 // Reuse actual currency component and one demo balance from the home menu.
 const orig=home.querySelector('#homeEmberIcon');if(orig){orig.innerHTML='<span class="currency-icon currency-ember" aria-hidden="true"><img src="assets/ui/currency-ember-v75e1b.svg" alt="" width="32" height="32"><span class="currency-fallback" hidden>◆</span></span>';const img=orig.querySelector('img');img.onerror=()=>{img.hidden=true;img.nextElementSibling.hidden=false}}
 const pointLabel=make('span','w2b-points');pointLabel.setAttribute('aria-live','polite');
 const rankLabels=skills.map((_,i)=>{const l=make('span','w2b-rank');l.style.setProperty('--x',(63.6+i*5.35)+'%');return l});
 const mobilePoint=make('p','w2b-muted');
 function refresh(){pointLabel.textContent=points;mobilePoint.textContent='Demo skill points: '+points+' · six ability concepts, not six equipped slots';rankLabels.forEach((l,i)=>l.textContent='Lv. '+ranks[i]);document.querySelectorAll('[data-w2b-skill]').forEach(b=>{const i=Number(b.dataset.w2bSkill);b.textContent=skills[i]+' · Lv. '+ranks[i]})}
 function row(label,value){const r=make('div','w2b-detail-row');r.append(make('span','',label),make('strong','',value));return r}
 function skillDetail(i){open(skills[i],root=>{root.append(row('Preview mastery','Level '+ranks[i]),make('p','w2b-muted','Concept icon and sample rank. Final skill mapping and costs will use the real progression system.'),button('Upgrade · 1 demo point',()=>{if(points>0&&ranks[i]<5){points--;ranks[i]++;refresh();skillDetail(i)}}));root.lastChild.disabled=points===0||ranks[i]>=5;root.append(button('Open Skill Mastery',()=>{dialog.close();native('[data-front="skill-mastery"]')()}))})}
 function equipment(i){open(gear[i],root=>{root.append(row('Equipment slot',gear[i]),make('p','w2b-muted','Illustrative equipment. Open Armory to review the existing layout.'),button('Open Armory',()=>{dialog.close();native('[data-front="warlord-armory"]')()}))})}
 function progression(){open('Warlord Progression',root=>{root.append(row('Available demo points',String(points)));skills.forEach((s,i)=>{const r=make('div','w2b-detail-row');r.append(make('span','',s+' · Lv. '+ranks[i]),button('View',()=>skillDetail(i)));root.append(r)});root.append(button('Reset demonstration',()=>{points=3;initial.forEach((n,i)=>ranks[i]=n);refresh();progression()}))})}
 const actions=[['Warlord',()=>open('Warlord Overview',r=>stats.forEach(([k,v])=>r.append(row(k,v))))],['Equipment',native('[data-front="warlord-armory"]')],['Skills',native('[data-front="skill-mastery"]')],['Progression',progression],['Doctrine',native('#talentMenu')],['Appearance',()=>open('Ice Regent',r=>r.append(make('p','','Frozen Throne artwork · selected visual identity. Cosmetic selection is not implemented.')))]];
 function target(name,x,y,w,h,fn){const b=button(name,fn);b.className='w2b-target';for(const [k,v] of Object.entries({x,y,w,h}))b.style.setProperty('--'+k,v+'%');b.setAttribute('aria-label',name);stage.append(b);return b}
 stage.append(make('div','w2b-back-mask'),wallet(),make('span','w2b-demo','MENU LAB · DEMO DATA'));
 actions.forEach(([n,fn],i)=>target(n,.6,16.4+i*5.85,11.2,5.6,fn));
 gear.forEach((n,i)=>target(n,11.45+i*7.12,66.6,5.65,12.4,()=>equipment(i)));
 skills.forEach((n,i)=>target(n,63.5+i*5.35,63.1,4.9,8.8,()=>skillDetail(i)));
 target('Warlord progression',65,48.7,29,7.7,progression);target('Allocate skill points',92.3,58,2.7,3.8,progression);
 target('Upgrade Warlord',66.5,82.3,26.4,9,progression);target('Ice Regent doctrine',9.4,82.1,52.6,11.5,native('#talentMenu'));stage.append(pointLabel,...rankLabels);
 const mh=make('header');mh.append(make('h2','','Warlord Chamber · Ice Regent'),wallet());const art=make('img','w2b-portrait');art.src='assets/ui/world2b-throne.webp';art.alt='Ice Regent on the frozen throne';art.onerror=()=>{art.hidden=true};mobile.append(mh,make('p','w2b-muted','MENU LAB · Demo data'),art);
 const grid=(heading,items)=>{mobile.append(make('h3','',heading));const g=make('div','w2b-grid');items.forEach(i=>g.append(i));mobile.append(g)};
 grid('Overview',stats.map(([k,v])=>{const s=make('div','w2b-stat',k);s.append(make('b','',v));return s}));grid('Equipment',gear.map((n,i)=>button(n,()=>equipment(i))));mobile.append(mobilePoint);grid('Abilities',skills.map((n,i)=>{const b=button(n,()=>skillDetail(i));b.dataset.w2bSkill=i;return b}));grid('Chamber',actions.map(([n,fn])=>button(n,fn)));mobile.append(button('Upgrade Warlord',progression));
 // Keep the native Back and all old native navigation hooks in the DOM.
 const old=[...view.children];old.forEach(el=>el.hidden=true);view.append(stage,mobile);
 function sync(){const active=!view.hidden&&view.classList.contains('world2b-ready');front.classList.toggle('world2b-active',active);document.body.classList.toggle('world2b-on',active);if(active&&dialog.open)dialog.close()}
 function ready(){view.classList.add('world2b-ready');sync()}
 function fallback(){stage.remove();mobile.style.display='grid';view.classList.add('world2b-ready');view.classList.add('world2b-fallback');sync()}
 image.onload=ready;image.onerror=fallback;
 if(image.complete){if(image.naturalWidth)ready();else fallback()}
 new MutationObserver(sync).observe(view,{attributes:true,attributeFilter:['hidden']});
 refresh();
})();
