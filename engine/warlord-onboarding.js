/* GAME.2C.3A — isolated movement tutorial, real approved sprite atlas, no combat state. */
const WarlordOnboarding=(()=>{
 const $id=id=>document.getElementById(id), root=document.createElement('section');
 root.id='warlordOnboardingView';root.className='front-view menu-card';root.hidden=true;
 root.innerHTML='<header class="wo-head"><div><div class="eyebrow">WARLORD · STEP 1 / 3</div><h2>Choose how you move</h2><p>Watch both movement styles, then try them yourself. Choose the controls that feel natural.</p></div><button class="btn" data-front="back" type="button">← Back</button></header><div class="wo-grid"><article class="wo-option"><h3>Mouse movement</h3><canvas id="woMouse" width="480" height="210" aria-label="Mouse movement practice: right click a destination"></canvas><div class="wo-mouse"><span class="wo-mouse-icon"><i></i><i id="woRight"></i></span><b>Right click to move</b><kbd id="woStop">S</kbd><span>Stop</span></div><p>Right click an empty spot to move; right click an enemy to lock on. S stops movement. With Automatic attack selected, nearby enemies are attacked automatically.</p><div class="wo-attack-status" id="woAutoStatus">AUTO ATTACK · approaches enemy</div><button class="btn" data-warlord-control="mouse" type="button">Choose mouse</button></article><article class="wo-option"><h3>Keyboard movement</h3><canvas id="woKeys" width="480" height="210" aria-label="Keyboard movement practice"></canvas><div class="wo-keyboard"><kbd data-wo-key="KeyW">W</kbd><div><kbd data-wo-key="KeyA">A</kbd><kbd data-wo-key="KeyS">S</kbd><kbd data-wo-key="KeyD">D</kbd></div></div><p>Hold W A S D or arrow keys to move. Active movement keys turn red. In manual attack mode, left click to strike.</p><div class="wo-attack-status"><span class="wo-mouse-icon" aria-hidden="true"><i id="woLeft"></i><i></i></span><b id="woManualStatus">LEFT CLICK · attack</b></div><button class="btn" data-warlord-control="keyboard" type="button">Choose WASD</button></article></div><div class="wo-bottom"><div><b>Attack style (independent of movement)</b><div class="warlord-control-picker attack-picker"><button type="button" class="btn" data-warlord-attack="manual">Left-click attack</button><button type="button" class="btn" data-warlord-attack="auto">Automatic attack</button></div></div><button type="button" class="btn" id="woReplay">Replay movement</button><button type="button" class="btn primary" id="woContinue">Continue to doctrine →</button></div>';
 $id('heroSelectView').after(root);
 const walk=new Image(),guard=new Image(),field=new Image();walk.src='assets/winter-regent-r31-walk-atlas.png';guard.src='assets/visual-lab/winter-regent-r31-guard.png';field.src='assets/battlefield-full-v19.webp';
 const state={mouse:{x:100,y:110,tx:100,ty:110,face:1},keys:{x:100,y:110,face:1}};
 const held=new Set(),alias={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'},motion=['KeyW','KeyA','KeyS','KeyD'];
 let frame=0,begin=0,last=0,mouseStrikes=0,keyStrikes=0,manualMouse=false,manualKeys=false,clickAt=-Infinity,stopAt=-Infinity,leftAt=-Infinity;
 const visible=()=>!root.hidden&&menuOpen&&frontCurrent===root.id;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const reset=()=>{if(frame)clearTimeout(frame);frame=0;held.clear();Object.assign(state.mouse,{x:100,y:110,tx:100,ty:110,face:1});Object.assign(state.keys,{x:100,y:110,face:1});manualMouse=manualKeys=false;mouseStrikes=keyStrikes=0;$id('woMouse').dataset.strikes='0';$id('woKeys').dataset.strikes='0';clickAt=stopAt=leftAt=-Infinity;state.mouse.attackAt=state.keys.attackAt=-Infinity;begin=last=performance.now();};
 function sprite(c,p,move,t){
  const age=(t-(p.attackAt??-Infinity))/1000,attack=age>=0&&age<.28,im=!attack&&move&&walk.naturalWidth===1536?walk:guard,ok=im.naturalWidth===1536&&im.naturalHeight===768;
  c.save();c.translate(p.x,p.y);c.scale(p.face,1);
  if(ok){const n=attack?WINTER_REGENT_R31.previewAttackFrame(age):move&&im===walk?Math.floor(t/80)%12:0;c.imageSmoothingEnabled=false;c.drawImage(im,(n%4)*384,Math.floor(n/4)*256,384,256,-75,-78,150,100);}
  else {c.fillStyle='#7bb8cb';c.beginPath();c.arc(0,-16,13,0,Math.PI*2);c.fill();c.fillStyle='#d6aa6d';c.fillRect(8,-30,5,27);}
  c.restore();
 }
 function draw(canvas,p,move,t,target){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;c.fillStyle='#12212a';c.fillRect(0,0,w,h);
  if(field.naturalWidth){c.globalAlpha=.65;c.drawImage(field,0,0,w,h);c.globalAlpha=1;}
  c.fillStyle='#0c151e55';c.fillRect(0,0,w,h);c.fillStyle='#0007';c.beginPath();c.ellipse(p.x,p.y+9,22,7,0,0,Math.PI*2);c.fill();
  if(target){c.strokeStyle='#ffd18a';c.lineWidth=2;c.beginPath();c.ellipse(p.tx,p.ty+8,13,7,0,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(p.tx-6,p.ty-3);c.lineTo(p.tx+6,p.ty+9);c.moveTo(p.tx+6,p.ty-3);c.lineTo(p.tx-6,p.ty+9);c.stroke();}
  const targetX=395,targetY=110;
  c.fillStyle='#b06358';c.beginPath();c.arc(targetX,targetY-13,12,0,Math.PI*2);c.fill();c.strokeStyle='#d4a391';c.stroke();c.fillStyle='#f6dfc0';c.font='10px system-ui';c.textAlign='center';c.fillText('TRAINING TARGET',targetX,targetY+25);
  sprite(c,p,move,t);canvas.dataset.attacking=String(t-(p.attackAt??-Infinity)<280);canvas.dataset.position=p.x.toFixed(1)+','+p.y.toFixed(1);
 }
 function tick(t){
  t=performance.now();frame=0;if(!visible()){held.clear();return;}
  const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;const elapsed=Math.max(0,t-begin),auto=!reduced(),m=state.mouse,k=state.keys;
  if(!manualMouse&&auto){const u=elapsed%8000,goal=u<4500?350:100,from=goal===350?100:350,progress=clamp((u<4500?u:u-4500)/2200,0,1);if(m.tx!==goal){m.tx=goal;m.ty=110;clickAt=t;}m.x=from+(goal-from)*progress;m.y=110;m.face=goal>from?1:-1;}
  let dx=m.tx-m.x,dy=m.ty-m.y,d=Math.hypot(dx,dy),move=d>2;if(move&&manualMouse){const step=Math.min(d,dt*115);m.x+=dx/d*step;m.y+=dy/d*step;if(Math.abs(dx)>1)m.face=Math.sign(dx);}
  let keys=held;if(!manualKeys&&auto){const seq=['KeyD',null,'KeyA','KeyW'];const code=seq[Math.floor(elapsed/2300)%4];keys=new Set(code?[code]:[]);}
  dx=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));dy=Number(keys.has('KeyS'))-Number(keys.has('KeyW'));d=Math.hypot(dx,dy);if(d){k.x=clamp(k.x+dx/d*dt*115,45,435);k.y=clamp(k.y+dy/d*dt*115,75,170);if(dx)k.face=Math.sign(dx);}
  if(Math.hypot(m.x-395,m.y-110)<66&&!move&&(auto||manualMouse)&&t-(m.attackAt??-Infinity)>900){m.attackAt=t;m.face=1;$id('woMouse').dataset.strikes=String(++mouseStrikes);}
  if(!manualKeys&&auto&&Math.floor(elapsed/2300)%4===1&&t-(k.attackAt??-Infinity)>900){k.attackAt=t;leftAt=t;k.face=1;$id('woKeys').dataset.strikes=String(++keyStrikes);}
  $id('woLeft').classList.toggle('pressed',t-leftAt<500);
  $id('woAutoStatus').textContent=t-(m.attackAt??-Infinity)<280?'AUTO ATTACK · striking':'AUTO ATTACK · when in range';
  $id('woManualStatus').textContent=t-leftAt<500?'LEFT CLICK · striking':'LEFT CLICK · attack';
  for(const el of root.querySelectorAll('[data-wo-key]'))el.classList.toggle('pressed',keys.has(el.dataset.woKey));
  $id('woRight').classList.toggle('pressed',t-clickAt<350);$id('woStop').classList.toggle('pressed',t-stopAt<350);
  draw($id('woMouse'),m,move,t,move);draw($id('woKeys'),k,!!d,t,false);
  frame=setTimeout(()=>tick(performance.now()),25);
 }
 function start(){if(!frame){last=performance.now();tick(last);}}
 function open(){reset();front(root.id);WarlordControls.sync();start();}
 function key(e,down){if(!visible())return;const id=alias[e.code]||e.code||({w:'KeyW',a:'KeyA',s:'KeyS',d:'KeyD'}[e.key?.toLowerCase()]);if(!motion.includes(id))return;e.preventDefault();e.stopImmediatePropagation();manualKeys=true;if(down)held.add(id);else held.delete(id);for(const el of root.querySelectorAll('[data-wo-key]'))el.classList.toggle('pressed',held.has(el.dataset.woKey));if(down&&id==='KeyS'&&manualMouse){state.mouse.tx=state.mouse.x;state.mouse.ty=state.mouse.y;stopAt=performance.now();}}
 window.addEventListener('keydown',e=>key(e,true),true);window.addEventListener('keyup',e=>key(e,false),true);window.addEventListener('blur',()=>held.clear());
 function mouseMove(e){e.preventDefault();const r=e.currentTarget.getBoundingClientRect();manualMouse=true;state.mouse.tx=clamp((e.clientX-r.left)*480/r.width,45,435);state.mouse.ty=clamp((e.clientY-r.top)*210/r.height,75,170);clickAt=performance.now();$id('woRight').classList.add('pressed');}
 $id('woMouse').addEventListener('pointerdown',e=>{if(e.button===2){e.stopPropagation();mouseMove(e);}});
 $id('woMouse').addEventListener('contextmenu',e=>{e.stopPropagation();mouseMove(e);});
 $id('woKeys').addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();manualKeys=true;state.keys.attackAt=leftAt=performance.now();$id('woKeys').dataset.strikes=String(++keyStrikes);const r=e.currentTarget.getBoundingClientRect();state.keys.face=(e.clientX-r.left)*480/r.width<state.keys.x?-1:1;$id('woLeft').classList.add('pressed');});
 $id('woReplay').addEventListener('click',()=>{reset();start();});
 $id('woContinue').addEventListener('click',()=>{if(visible())talentOpen('campaign');});
 new MutationObserver(()=>{if(visible())start();else{if(frame)clearTimeout(frame);frame=0;held.clear();}}).observe(root,{attributes:true,attributeFilter:['hidden']});
 // Reorganize the existing skill screen, preserving all IDs, buttons, and action handlers.
 const view=$id('skillMasteryView'),content=view.querySelector('.tree-ux-content'),heading=[...content.querySelectorAll(':scope > .tree-ux-heading')],progress=content.querySelector('.tree-ux-progress'),pickers=[...content.querySelectorAll(':scope > .warlord-control-picker')];
 const columns=document.createElement('div');columns.className='wo-loadout-grid';const left=document.createElement('section'),right=document.createElement('section');left.className='wo-equipped';right.className='wo-library';
 const step=(n,title,copy)=>{const e=document.createElement('div');e.className='wo-step';e.innerHTML='<span>'+n+'</span><div><b>'+title+'</b><small>'+copy+'</small></div>';return e;};
 left.append(step('1','Select a combat slot','Choose the key you want to configure.'),heading[0],$id('skillMasterySlots'),heading[1],...pickers,$id('skillMasteryControlHelp'));
 right.append(step('2','Choose a skill','Learn a skill or equip an already learned one.'),heading[2],$id('skillMasteryTabs'),$id('skillMasteryBranchText'),$id('skillMasteryGrid'));
 const details=content.querySelector(':scope > details');columns.append(left,right);content.replaceChildren(progress,columns,details);
 view.querySelector('.tree-ux-header .eyebrow').textContent='WARLORD · STEP 3 / 3 · SKILL MASTERY';
 return Object.freeze({open});
})();
