/* V7.75E.2A: visual-only Soul Gacha lever. Game state is read, never mutated. */
const SOUL_LEVER_FRAME=Object.freeze({width:64,height:200,count:6,skulls:Object.freeze([[10,7],[12,22],[15,47],[18,79],[14,33],[10,7]].map(Object.freeze))});
const SOUL_LEVER_TIMING=Object.freeze({start:65,half:130,down:210,bounce:70,settle:150,win:850});
function soulLeverState(prev,owner,prep,busy,ready,won,now){
 const same=!!prev&&prev.owner===owner&&prev.prep&&prep;
 if(!prep)return {owner,prep:false,busy:false,ready:false,started:null,released:null,won:false};
 if(busy)return {owner,prep:true,busy:true,ready:false,started:same&&prev.busy?prev.started:now,released:null,won:false};
 if(same&&prev.busy)return {owner,prep:true,busy:false,ready,started:null,released:now,won:!!won};
 return {owner,prep:true,busy:false,ready,started:null,released:same?prev.released:null,won:same&&prev.won};
}
function soulLeverPose(state,now,reduced=false){
 if(!state?.prep)return {frame:0,skin:'idle',delay:null};
 const T=SOUL_LEVER_TIMING;
 if(state.busy){
  const t=Math.max(0,now-state.started);
  if(reduced)return {frame:0,skin:'charged',delay:null};
  if(t<T.start)return {frame:0,skin:'charged',delay:T.start-t};
  if(t<T.half)return {frame:1,skin:'charged',delay:T.half-t};
  if(t<T.down)return {frame:2,skin:'charged',delay:T.down-t};
  return {frame:3,skin:'charged',delay:null};
 }
 const t=state.released===null?Infinity:Math.max(0,now-state.released);
 const skin=state.won&&t<T.win?'win':state.ready?'charged':'idle';
 let frame=0,delay=skin==='win'?T.win-t:null;
 if(!reduced&&t<T.settle){
  frame=t<T.bounce?4:5;
  const next=(t<T.bounce?T.bounce:T.settle)-t;
  delay=delay===null?next:Math.min(delay,next);
 }
 return {frame,skin,delay};
}
let soulLeverModel=null,soulLeverImages=null,soulLeverLoadStarted=false,soulLeverFailed=false,soulLeverTimer=null,soulLeverPaintKey='';
function soulLeverMotionReduced(){
 return !!(document.documentElement.classList.contains('reduce-motion')||document.body?.classList.contains('reduce-motion')||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches));
}
function soulLeverFallback(){
 soulLeverFailed=true;
 if(soulLeverTimer!==null)clearTimeout(soulLeverTimer);
 soulLeverTimer=null;
 document.getElementById('summonLever')?.removeAttribute('data-lever-art');
}
function soulLeverLoadImage(name,w,h){
 return new Promise((resolve,reject)=>{
  const img=new Image();
  img.onload=()=>img.naturalWidth===w&&img.naturalHeight===h?resolve(img):reject(Error('Unexpected native sprite dimensions'));
  img.onerror=()=>reject(Error('Lever sprite unavailable'));
  img.src=SOUL_LEVER_ART[name];
 });
}
function soulLeverLoad(){
 if(soulLeverLoadStarted||soulLeverFailed)return;
 soulLeverLoadStarted=true;
 if(typeof SOUL_LEVER_ART==='undefined'){soulLeverFallback();return;}
 Promise.all([soulLeverLoadImage('lever_pull_strip',384,200),soulLeverLoadImage('skull_charged',48,48),soulLeverLoadImage('skull_win',48,48)]).then(([strip,charged,win])=>{
  soulLeverImages={strip,charged,win};soulLeverPaint();
 }).catch(soulLeverFallback);
}
function soulLeverDraw(ctx,images,pose){
 const {width:w,height:h,skulls}=SOUL_LEVER_FRAME;
 ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,w,h);
 ctx.drawImage(images.strip,pose.frame*w,0,w,h,0,0,w,h);
 if(pose.skin!=='idle'){
  const [x,y]=skulls[pose.frame];ctx.drawImage(images[pose.skin],x,y);
 }
}
function soulLeverPaint(){
 if(soulLeverTimer!==null)clearTimeout(soulLeverTimer);
 soulLeverTimer=null;
 if(soulLeverFailed||!soulLeverImages||!soulLeverModel)return;
 try{
  const button=document.getElementById('summonLever'),canvas=document.getElementById('soulLeverCanvas');
  if(!button||!canvas){soulLeverFallback();return;}
  const pose=soulLeverPose(soulLeverModel,performance.now(),soulLeverMotionReduced()),key=pose.frame+':'+pose.skin;
  if(key!==soulLeverPaintKey||button.dataset.leverArt!=='ready'){
   const ctx=canvas.getContext('2d');if(!ctx){soulLeverFallback();return;}
   soulLeverDraw(ctx,soulLeverImages,pose);soulLeverPaintKey=key;
   button.dataset.leverArt='ready';button.dataset.leverState=pose.skin;
  }
  if(pose.delay!==null)soulLeverTimer=setTimeout(soulLeverPaint,Math.max(1,Math.ceil(pose.delay)));
 }catch(e){soulLeverFallback();}
}
function soulLeverSync(owner,prep,busy,ready,won){
 if(soulLeverFailed)return;
 try{
  soulLeverModel=soulLeverState(soulLeverModel,owner,prep,busy,ready,won,performance.now());
  soulLeverLoad();soulLeverPaint();
 }catch(e){soulLeverFallback();}
}
