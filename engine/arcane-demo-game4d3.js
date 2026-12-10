/* GAME.4D.3 — actual spell effects, isolated Sandbox; no campaign rewards or saves. */
const ArcaneDemo=(()=>{
 let session=null,panel=null;
 function ensure(){if(panel)return;panel=document.createElement('section');panel.id='arcaneDemoPanel';panel.hidden=true;panel.innerHTML='<b id="arcaneDemoTitle"></b><span id="arcaneDemoInfo"></span><label>Mastery <select id="arcaneDemoTier"><option>1</option><option>2</option><option selected>3</option></select></label><button type="button" data-demo-arc="replay">Replay</button><button type="button" data-demo-arc="exit">Back to Grimoire</button>';document.body.append(panel);panel.addEventListener('click',e=>{const a=e.target.closest('[data-demo-arc]')?.dataset.demoArc;if(a==='replay')replay();else if(a==='exit')exit();});panel.querySelector('select').addEventListener('change',replay);}
 function info(s){document.getElementById('arcaneDemoInfo').textContent=s;}
 function open(id){if(!menuOpen||sandboxActive()||!SPELL_DATA[id]&&!CataclysmRules.defs[id])return false;const draft=chamberDraft.slice(),saved=chamberSaved.slice(),selected=chamberSelected;
  sandboxEnter('sorcerer',null,{relic:0,encounter:sandboxEncounter('valley',3),preset:'empty',god:true,auto:false});
  if(!sandboxActive())return false;S.resonanceLab=true;S.resonanceMode=true;session={owner:S,id,draft,saved,selected,step:0};ensure();panel.hidden=false;replay();return true;
 }
 function replay(){if(!session||session.owner!==S||!sandboxActive())return;const id=session.id,pair=CataclysmRules.combos.find(c=>c.id===id),seq=pair?[pair.mark,pair.attack]:[id];
  if(S.phase==='fight')sandboxResetBattle('Replay spell demonstration.');
  S.spellLoadout=[...new Set([...seq,'fire','lightning','frost','barrier'])].slice(0,4);S.units=[];S.bench=[null,null,null];S.sandboxGod=true;
  const center=Math.max(WALL_X+105,Math.min(worldW()-105,worldW()*.52)),y=fieldY(WORLD_H*.5,35,WORLD_H-35);
  const u=makeUnit('W',2);u.x=center-65;u.y=y;const u2=makeUnit('A',1);u2.x=center-80;u2.y=fieldY(y+42,28,WORLD_H-28);S.units=[u,u2];
  S.nextQueue=[];S.speed=1;startFight();u.x=center-65;u.y=y;u2.x=center-80;u2.y=fieldY(y+42,28,WORLD_H-28);S.queue=[];S.spawnT=999;S.enemies=Array.from({length:5},(_,i)=>{const q=sandboxEnemy('sol',S.wave);return {...q,hp:Math.max(500,q.hp),maxHp:Math.max(500,q.hp),x:Math.min(worldW()-22,center+25+(i%3)*30),y:fieldY(y+(Math.floor(i/3)*2-1)*26,24,WORLD_H-24),sp:5,dmg:Math.max(1,q.dmg),cd:0,flash:0,root:0,ph:i};});
  const m=magicData();m.infinite=true;m.noCooldown=true;m.testTier=Number(document.getElementById('arcaneDemoTier').value)||3;session.seq=seq;session.step=0;session.next=S.fightT+.65;session.center={x:center+48,y};session.guardian=u;session.pair=pair;document.getElementById('arcaneDemoTitle').textContent=pair?CataclysmRules.defs[id].name:magicDef(id).name;info('Real combat animation · isolated sandbox · no rewards');magicRender();renderUI();
 }
 function tick(){if(!session)return;if(session.owner!==S||!sandboxActive()){session=null;if(panel)panel.hidden=true;return;}if(S.phase!=='fight'||menuOpen||session.step>=session.seq.length||S.fightT<session.next)return;
  const id=session.seq[session.step],e=S.enemies.find(e=>e.hp>0),u=S.units.find(u=>!u.down&&u.hp>0);let target;
  if(id==='barrier'){if(!u)return;target={x:u.x,y:u.y,entity:u};}else if(id==='lightning'){if(!e)return;target={x:e.x,y:e.y,entity:e};}else target={...session.center,entity:null};
  if(id==='fire'&&session.pair){const marked=S.enemies.filter(e=>e.hp>0&&resonanceMarks(e,S.fightT)[session.pair.mark]);if(marked.length){target.x=marked.reduce((n,e)=>n+e.x,0)/marked.length;target.y=marked.reduce((n,e)=>n+e.y,0)/marked.length;}}
  if(id==='lightning'&&session.pair){const marked=S.enemies.find(e=>e.hp>0&&resonanceMarks(e,S.fightT)[session.pair.mark]);if(marked)target={x:marked.x,y:marked.y,entity:marked};}
  const result=spellExecute(id,target);if(typeof championRelease==='function')championRelease('spell',id,target.x,target.y,masterySpell(id).r);info(magicDef(id).name+' · '+result);session.step++;session.next=S.fightT+1.45;
 }
 function exit(){if(!session)return;const s=session;session=null;panel.hidden=true;if(s.owner===S&&sandboxActive())sandboxExit();if(menuOpen){chamberOpen('summoner');chamberDraft=s.draft;chamberSaved=s.saved;chamberSelected=s.selected;chamberRenderSpells();}}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-arcane-demo]');if(b&&!b.disabled){e.preventDefault();open(b.dataset.arcaneDemo);}});
 return Object.freeze({open,replay,tick,exit});
})();