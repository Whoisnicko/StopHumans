/* WORLD.CODEX.0 — visual reference only; independent of game state. */
(()=>{
'use strict';
const baseline=window.InfernalCodexLabData,view=document.getElementById('codexView');
if(!view||!baseline)return;
const native=!document.getElementById('labToolbar');
const regional= native ? Object.entries(window.ARMY1_DATA||{}).map(([id,d])=>({
 group:'humans',id:'army-'+id,name:d.name,tag:'Regional special · '+d.region,region:d.region,art:d.kind,symbol:'⚔',
 desc:window.ARMY5_RULES?.notes?.[id]||'Regional special unit.',
 facts:()=>[['Region',d.region],['Base unit',d.kind],['Cast time',d.cast+' s'],['Cooldown',d.cooldown+' s'],['Range',d.range===9999?'Map-wide':String(d.range)+' px']],
 note:'Ability definitions come directly from the current regional army roster; health and attack scaling depend on the campaign and difficulty.',artNote:true
 })) : [];
const data={...baseline,entries:[...baseline.entries,...regional]};
function createCodexMotion(view){
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const profiles=Object.freeze({
  cover:{color:'#d3a5ff',shape:'round',dx:8,dy:-23},
  guardians:{color:'#c4a2ef',shape:'round',dx:12,dy:-17},
  humans:{color:'#e3c69b',shape:'line',dx:24,dy:-5},
  bosses:{color:'#f0a29a',shape:'diamond',dx:10,dy:-24},
  spells:{color:'#c4b4ff',shape:'ring',dx:7,dy:-16},
  cards:{color:'#9fe3cb',shape:'diamond',dx:17,dy:-11},
  relics:{color:'#f3d595',shape:'round',dx:-8,dy:-23},
  heroes:{color:'#b8dff8',shape:'line',dx:20,dy:12},
  regions:{color:'#c1ddb3',shape:'ring',dx:-19,dy:-10}
 });
 const active=new Map(),layers=new Set();
 const allowed=()=>!view.hidden&&!document.hidden&&!reduced.matches&&typeof view.animate==='function';
 function cancel(kind){
  for(const [a,k] of active)if(!kind||k===kind){active.delete(a);a.cancel()}
  if(!kind||kind==='ambient'){for(const layer of layers)layer.remove();layers.clear()}
 }
 function play(node,frames,options,kind,done){
  if(!node||!allowed())return;
  const a=node.animate(frames,options);a.id='ic-motion-'+kind;active.set(a,kind);
  a.onfinish=()=>{active.delete(a);if(done)done()};
  a.oncancel=()=>active.delete(a);
 }
 function enter(mode,chapter){
  cancel();if(!allowed())return;
  const key=mode==='cover'?'cover':chapter,p=profiles[key];if(!p)return;
  const root=view.querySelector(mode==='cover'?'.ic-cover':'.codex-header');
  if(!root)return;
  const title=root.querySelector(mode==='cover'?'.ic-cover-heading':'.ic-chapter-identity');
  play(title,[{opacity:.82,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,easing:'cubic-bezier(.2,.7,.2,1)'},'navigation');
  const layer=document.createElement('div');layer.className='ic-motion-layer';layer.dataset.profile=key;layer.setAttribute('aria-hidden','true');root.append(layer);layers.add(layer);
  for(let i=0;i<6;i++){
   const mote=document.createElement('span');mote.className='ic-motion-mote';mote.dataset.shape=p.shape;
   mote.style.setProperty('--mote-color',p.color);
   mote.style.left=(mode==='cover'?35+i*6:55+i*7)+'%';mote.style.top=(25+(i*17)%59)+'%';
   layer.append(mote);
   const dx=p.dx+(i%3-1)*5,dy=p.dy+(i%2?5:-3);
   play(mote,[{opacity:0,transform:'translate(0,0) scale(.7)'},{opacity:.44,offset:.25,transform:`translate(${dx*.25}px,${dy*.25}px) scale(1)`},{opacity:.32,offset:.65,transform:`translate(${dx*.65}px,${dy*.65}px) scale(1)`},{opacity:0,transform:`translate(${dx}px,${dy}px) scale(.8)`}],{duration:3400+i*120,delay:i*100,easing:'linear'},'ambient',()=>{mote.remove();if(!layer.childElementCount){layers.delete(layer);layer.remove()}});
  }
 }
 function entry(node){
  cancel('detail');if(!allowed())return;
  play(node,[{opacity:.78,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:180,easing:'cubic-bezier(.2,.7,.2,1)'},'detail');
 }
 reduced.addEventListener('change',()=>{if(reduced.matches)cancel()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
 window.addEventListener('pagehide',()=>cancel());
 return {enter,entry,clearDetail:()=>cancel('detail'),stop:()=>cancel()};
}
const motion=createCodexMotion(view);
const $=id=>document.getElementById(id),make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=String(text);return e};
const tabs=$('codexTabs'),search=$('codexSearch'),wave=$('codexWave'),content=$('codexContent'),count=$('codexCount');
view.classList.add('ic-lab');
view.querySelector('h2').textContent='Infernal Codex';
view.querySelector('.codex-header p').textContent='Field intelligence · Read-only reference · No discoveries or rewards are saved.';
view.querySelector('.eyebrow').textContent='STOP HUMANS! · ARCHIVES OF THE UNDERWORLD';
const source=make('small','ic-source',(native?'Verified reference · ':'Reference snapshot · ')+data.source.slice(0,8)+(native?' · Read-only':' · LAB ONLY'));
view.querySelector('.codex-header > div').append(source);
let group='bosses',selected=null,tier=1;
const region=make('select','ic-region');region.id='icRegion';region.setAttribute('aria-label','Region');
const option=(s,v,t)=>{const o=make('option','',t);o.value=v;s.append(o)};
option(region,'','All regions');data.regions.forEach(r=>option(region,r.id,r.name));
const regionLabel=make('label','','Region');regionLabel.append(region);view.querySelector('.codex-tools').append(regionLabel);
wave.replaceChildren();for(let i=1;i<=10;i++)option(wave,i,i);wave.value='5';
const shell=make('div','ic-shell'),list=make('div','ic-list'),detail=make('article','ic-detail');list.setAttribute('aria-label','Reference entries');detail.setAttribute('aria-label','Selected reference');shell.append(list,detail);content.replaceChildren(shell);
const button=(label,fn,cls='ic-button')=>{const b=make('button',cls,label);b.type='button';b.addEventListener('click',e=>{e.stopPropagation();fn()});return b};
const chapters=Object.freeze([
 ['guardians','I','Bestiary of Darkness','Guardians','The creatures of your legion','♟','#b88ee7'],
 ['humans','II','The Mortal Legions','Human Invaders','Study the forces of mankind','⚔','#d6bb8d'],
 ['bosses','III','Nemesis Archives','Bosses','Know the enemies that rule the realms','♛','#e4988e'],
 ['spells','IV','Forbidden Grimoire','Spells','Uncover the secrets of arcane power','✧','#b7a5ff'],
 ['cards','V','Infernal Deck','Cards','Master the tools of your conquest','▤','#92d7c0'],
 ['relics','VI','Treasures of the Abyss','Relics & Artifacts','Discover relics, infusions and blessings','◇','#e7c477'],
 ['heroes','VII','Lords of Darkness','Heroes & Abilities','Explore the powers of your champions','♜','#a8cce6'],
 ['regions','VIII','The Fallen Realms','Regions','Journey through the lands of mankind','✥','#b4cb9b']
]);
const cover=make('section','ic-cover');cover.id='icCover';cover.setAttribute('aria-label','The Forbidden Archives');
const coverArt=make('img','ic-cover-art');coverArt.alt='';coverArt.width=1672;coverArt.height=941;coverArt.decoding='async';coverArt.loading='lazy';
coverArt.addEventListener('load',()=>cover.dataset.artStatus='ready');coverArt.addEventListener('error',()=>{coverArt.hidden=true;cover.dataset.artStatus='fallback'});coverArt.src='assets/ui/codex/forbidden-archives-approved.png';
const heading=make('header','ic-cover-heading');heading.append(make('span','ic-cover-kicker','STOP HUMANS!'),make('h2','','Infernal Codex'),make('p','','The Forbidden Archives'));
const columns=make('div','ic-cover-columns');const left=make('div','ic-cover-column'),right=make('div','ic-cover-column');
const footer=make('footer','ic-cover-footer');footer.append(make('span','','Knowledge is the deadliest weapon.'),make('small','',data.entries.length+' records · '+chapters.length+' chapters · Read-only archive'));
const chapterTitle=make('h2','ic-chapter-title','');
const identity=Object.freeze({
 guardians:['CRYPT BESTIARY','Ancestral stone · violet sigils','W'],
 humans:['MILITARY INTELLIGENCE','Bronze dispatches · mortal steel','pathfinder'],
 bosses:['SEALED DOSSIER','Crimson seals · forbidden encounters','crusader'],
 spells:['ARCANE MANUSCRIPT','Astral ink · ritual geometry','fire'],
 cards:['TACTICAL COLLECTION','Emerald filigree · infernal strategy',null],
 relics:['VAULT INVENTORY','Ancient gold · consecrated treasures','fallenHeart'],
 heroes:['CHAMPION ARCHIVE','Glacial steel · sovereign power','warlord'],
 regions:['CAMPAIGN ATLAS','Spectral terrain · fallen kingdoms','valley']
});
const chapterIdentity=make('div','ic-chapter-identity'),chapterSeal=make('span','ic-chapter-seal'),chapterMeta=make('div','ic-chapter-meta'),chapterEyebrow=make('small','ic-chapter-eyebrow'),chapterSubtitle=make('span','ic-chapter-subtitle'),chapterArt=make('div','ic-chapter-art');
chapterSeal.setAttribute('aria-hidden','true');chapterArt.setAttribute('aria-hidden','true');
chapterMeta.append(chapterEyebrow,chapterSubtitle);chapterIdentity.append(chapterSeal,chapterMeta,chapterArt);
function updateIdentity(id){
 const c=chapters.find(x=>x[0]===id),[kind,subtitle,preferred]=identity[id],entries=data.entries.filter(e=>e.group===id);
 chapterSeal.textContent=c[1];chapterEyebrow.textContent=kind+' · '+entries.length+' RECORDS';chapterSubtitle.textContent=subtitle;
 const representative=entries.find(e=>e.id===preferred)||entries[0];
 chapterArt.replaceChildren();if(representative)chapterArt.append(picture(representative,true));
 for(const b of tabs.querySelectorAll('[data-ic-group]')){const theme=chapters.find(x=>x[0]===b.dataset.icGroup);if(theme)b.style.setProperty('--tab-accent',theme[6])}
}
function selectChapter(id){group=id;search.value='';region.value='';selected=null;tier=1;view.dataset.icMode='chapter';view.dataset.icChapter=id;chapterTitle.textContent=chapters.find(c=>c[0]===id)[2];updateIdentity(id);render();motion.enter('chapter',id);view.querySelector('.ic-chapter-title').focus({preventScroll:true});}
function showCover(focus=false){window.CodexOfficialArt?.stop();view.dataset.icMode='cover';delete view.dataset.icChapter;if(focus)cover.querySelector('[data-ic-cover-chapter]')?.focus({preventScroll:true});document.getElementById('front').scrollTop=0;motion.enter('cover')}
chapters.forEach(([id,roman,title,label,desc,glyph,color],i)=>{const b=button('',()=>selectChapter(id),'ic-chapter-card');b.dataset.icCoverChapter=id;b.style.setProperty('--chapter-accent',color);
 const emblem=make('span','ic-chapter-emblem',glyph);emblem.setAttribute('aria-hidden','true');const text=make('span','ic-chapter-copy');text.append(make('small','ic-chapter-index','CHAPTER '+roman+' · '+data.entries.filter(e=>e.group===id).length+' RECORDS'),make('strong','',title),make('span','ic-chapter-desc',desc));b.setAttribute('aria-label',title+' — '+label);b.append(emblem,text,make('span','ic-chapter-arrow','›'));(i<4?left:right).append(b)});
columns.append(left,right);cover.append(coverArt,heading,columns,footer);view.prepend(cover);
const header=view.querySelector('.codex-header');const headingOld=header.querySelector('h2');headingOld.replaceWith(chapterTitle);chapterTitle.tabIndex=-1;
const returnCover=button('← All chapters',()=>showCover(true));returnCover.classList.add('ic-return-cover');header.append(returnCover);header.querySelector('.ic-source').before(chapterIdentity);
header.querySelector('[data-front="back"]').addEventListener('click',e=>{if(view.dataset.icMode==='chapter'){e.stopImmediatePropagation();e.preventDefault();showCover(true)}});
showCover();

for(const [id,label] of Object.entries(data.groups)){const b=button(label,()=>selectChapter(id));b.dataset.icGroup=id;tabs.append(b)}
function picture(entry,large=false,rank=1){
 const p=make('div','ic-picture'+(large?' ic-large':''));p.setAttribute('aria-hidden','true');
 if(entry.rune){const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'polyline');s.setAttribute('viewBox','0 0 100 100');path.setAttribute('points',entry.rune.map(([x,y])=>x*100+','+y*100).join(' '));path.setAttribute('fill','none');path.setAttribute('stroke',entry.color);path.setAttribute('stroke-width','5');path.setAttribute('stroke-linejoin','round');path.setAttribute('stroke-linecap','round');s.append(path);p.append(s);window.CodexOfficialArt?.upgrade(p,entry,rank);return p}
 const fallback=make('span','ic-symbol',entry.symbol||'◆');p.append(fallback);
 const src=typeof BAKED_ART!=='undefined'?(entry.card?BAKED_ART.cards[entry.card]:BAKED_ART.portraits[entry.art]):null;
 if(src){const img=make('img');img.alt='';img.addEventListener('load',()=>fallback.hidden=true,{once:true});img.addEventListener('error',()=>img.remove(),{once:true});img.src=src;p.append(img)}
 window.CodexOfficialArt?.upgrade(p,entry,rank);return p;
}
function facts(rows){const dl=make('dl','ic-facts');rows.forEach(([label,value])=>{const div=make('div');div.append(make('dt','',label),make('dd','',value));dl.append(div)});return dl}
function description(entry,w){return typeof entry.desc==='function'?entry.desc(w):entry.desc}
function renderDetail(e){
 motion.clearDetail();window.CodexOfficialArt?.stop();detail.replaceChildren();if(!e){detail.append(make('p','ic-empty','No matching entries. Try a different filter.'));return}
 const w=Number(wave.value)||1,head=make('div','ic-detail-head'),meta=make('div');meta.append(make('small','ic-kicker',e.tag),make('h3','',e.name));meta.append(make('span','ic-record-number','RECORD '+String(data.entries.filter(x=>x.group===e.group).findIndex(x=>x.id===e.id)+1).padStart(2,'0')));head.append(picture(e,true),meta);detail.append(head);
 if(e.artNote)detail.append(make('p','ic-subtle','Original regional artwork when available; base portrait fallback.'));
 detail.append(make('p','ic-description',description(e,w)));
 if(e.group==='spells'){
  const controls=make('div','ic-tier-controls');[1,2,3].forEach(n=>{const b=button('Tier '+['I','II','III'][n-1],()=>{tier=n;renderDetail(e);motion.entry(detail.querySelector('.ic-detail-head'));detail.querySelector('[data-tier="'+n+'"]').focus()});b.dataset.tier=n;b.setAttribute('aria-pressed',String(tier===n));controls.append(b)});detail.append(controls);
  detail.append(make('p','ic-description',e.effect(w,tier)));
  if(tier>1){detail.append(make('p','ic-evolution',e.evolutions[tier]),make('p','ic-subtle','Ritual requirement · '+data.mastery[tier].xp+' XP · '+data.mastery[tier].cost+' souls'))}
 }
 detail.append(facts(e.facts(w,tier)));
 if(e.group==='spells'&&window.CodexOfficialArt)detail.append(window.CodexOfficialArt.preview(e,tier,w));
 if(e.group==='guardians'){const gallery=make('div','ic-rank-gallery');[1,2,3].forEach(n=>{const item=make('div','ic-rank-item');item.append(picture(e,true,n),make('small','','Rank '+n));gallery.append(item)});detail.append(gallery)}
 if(e.rankRows){const wrap=make('div','ic-rank-wrap'),table=make('table','ic-ranks'),thead=make('thead'),tr=make('tr');['Rank','HP','ATK','Interval','Reach','Special'].forEach(t=>tr.append(make('th','',t)));thead.append(tr);const body=make('tbody');for(const row of e.rankRows(w)){const rr=make('tr');row.forEach((v,i)=>rr.append(make(i?'td':'th','',v)));body.append(rr)}table.append(thead,body);wrap.append(table);detail.append(wrap)}
 if(e.special){detail.append(make('h4','',e.specialTitle||'Encounter R7'),make('p','ic-subtle',e.specialNote),facts(e.special))}
 if(e.note){detail.append(make('h4','','Field notes'),make('p','ic-note',e.note))}
}
function render(){
 const w=Number(wave.value)||1,q=search.value.trim().toLowerCase(),r=region.value;
 const all=data.entries.filter(e=>e.group===group);
 const filtered=all.filter(e=>(!r||e.region===r)&&[e.name,e.tag,description(e,w),e.note||'',...e.facts(w,tier).flat().map(String),...(e.special||[]).flat().map(String)].join(' ').toLowerCase().includes(q));
 if(!filtered.some(e=>e.id===selected))selected=filtered[0]?.id||null;
 for(const b of tabs.querySelectorAll('button')){b.setAttribute('aria-pressed',String(b.dataset.icGroup===group));b.textContent=data.groups[b.dataset.icGroup]+' · '+data.entries.filter(e=>e.group===b.dataset.icGroup).length}
 region.disabled=!all.some(e=>e.region);
 list.replaceChildren();filtered.forEach(e=>{const b=button('',()=>{selected=e.id;tier=1;render();motion.entry(detail.querySelector('.ic-detail-head'));list.querySelector('[aria-current="true"]')?.focus()},'ic-entry');b.dataset.entry=e.id;b.setAttribute('aria-current',String(e.id===selected));const m=make('span','ic-entry-text');m.append(make('strong','',e.name),make('small','',e.tag));b.append(picture(e),m);list.append(b)});
 count.textContent=filtered.length+' / '+all.length+' entries · Reference wave '+w;
 renderDetail(filtered.find(e=>e.id===selected));
}
search.addEventListener('input',render);wave.addEventListener('change',render);region.addEventListener('change',render);
tabs.replaceChildren(...Array.from(tabs.querySelectorAll('[data-ic-group]')));render();if(native)view.dataset.liveCodex='ready';new MutationObserver(()=>{if(view.hidden){motion.stop();window.CodexOfficialArt?.stop();showCover()}else if(view.dataset.icMode==='cover'){motion.enter('cover')}}).observe(view,{attributes:true,attributeFilter:['hidden']});
})();
