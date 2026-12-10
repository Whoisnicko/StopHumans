/* GAME.2C.2H — live tuning in Momentum Lab only; H3 remains damage authority. */
const HeavyBlade=(()=>{
 const defaults=Object.freeze({hold:45,shake:2,push:8,flash:90,chain:true,enabled:true});
 const configs=new WeakMap(),chains=new WeakMap(),events=[];
 const bounds={hold:[0,100],shake:[0,6],push:[0,20],flash:[0,180]};
 const lab=()=>!!S?.momentumLab&&S.hero?.classId==='warlord';
 function settings(){if(!lab())return defaults;let c=configs.get(S);if(!c){c={...defaults};configs.set(S,c);}return c;}
 function active(){return lab()&&settings().enabled;}
 function resetChain(h){if(h)chains.delete(h);}
 function chainEnabled(h){return (typeof WR31_COMBO!=='undefined'&&WR31_COMBO.active(h)||active())&&settings().chain;}
 function next(h){if(!chainEnabled(h))return 1;const c=chains.get(h);return c&&S.fightT>=c.at&&S.fightT-c.at<=2.5?c.stage%3+1:1;}
 function complete(h,stage,hit){const combo=typeof WR31_COMBO!=='undefined'&&WR31_COMBO.active(h);if(!hit&&!combo){resetChain(h);return;}if(chainEnabled(h))chains.set(h,{stage,at:S.fightT});}
 function timing(h){const stage=next(h),c=active()?settings():defaults;return {stage,contact:chainEnabled(h)?[.072,.09,.12][stage-1]:.072,hold:active()?c.hold/1000:.045,heavy:chainEnabled(h)&&stage===3};}
 function kind(e){return e.hp<=0?'kill':e.boss?'boss':e.armor?'armor':'light';}
 function impact(h,e,before,stage){if(!active()||before<=Math.max(0,e.hp))return;const c=settings(),type=kind(e);chains.set(h,{stage,at:S.fightT});let pushed=0;
 if(type==='light'&&c.push>0){const dx=e.x-h.x,dy=e.y-h.y,len=Math.hypot(dx,dy);const x=e.x,y=e.y,r=e.r||8;e.x=clamp(x+(len>0?dx/len:1)*c.push,WALL_X+r,worldW()-r);e.y=fieldY(y+(len>0?dy/len:0)*c.push,r,WORLD_H-r);pushed=Math.hypot(e.x-x,e.y-y);}
 if(prefs.effects!=='off'){if(!feelReduced()){feelSync(S);feelShake=Math.max(feelShake,c.shake/Math.max(.25,scale)*feelStrength());}events.push({state:S,e,x:e.x,y:e.y,at:performance.now(),flash:c.flash,type,stage,pushed});if(events.length>16)events.shift();}
 else {events.push({state:S,e,x:e.x,y:e.y,at:performance.now(),flash:0,type,stage,pushed});if(events.length>16)events.shift();}
 renderStatus(stage,type,pushed);
 }
 function sound(e,stage){if(!active())return stage===3&&typeof WR31_COMBO!=='undefined'&&WR31_COMBO.active(S.hero)?'heavyImpact':'clash';const k=kind(e);return k==='armor'?'':k==='boss'||k==='kill'||stage===3?'heavyImpact':'clash';}
 function renderStatus(stage,type,pushed){const el=document.getElementById('heavyBladeStatus');if(el)el.textContent='Hit '+stage+'/3 · '+type.toUpperCase()+' · push '+pushed.toFixed(1)+' px';}
 function draw(){if(!active()||S.phase!=='fight'||prefs.effects==='off')return;const now=performance.now();ctx.save();for(let i=events.length-1;i>=0;i--){const f=events[i],age=now-f.at;if(f.state!==S||age>260){events.splice(i,1);continue;}const col={light:'#e97667',armor:'#e2f4ff',boss:'#ffa55e',kill:'#ffdc91'}[f.type],r=f.e.r||8,fade=1-age/260;ctx.save();ctx.translate(f.x,f.y);if(f.flash>0&&age<f.flash){ctx.globalAlpha=.65*(1-age/f.flash)*feelStrength();ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,-r*.25,r*.85,r*.85,0,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=fade*feelStrength();ctx.strokeStyle=col;ctx.lineWidth=f.stage===3?3:1.6;ctx.beginPath();ctx.ellipse(0,0,r+4+(feelReduced()?0:age*.035),r*.6+3,0,0,Math.PI*2);ctx.stroke();if(f.stage===3&&!feelReduced()){ctx.beginPath();ctx.ellipse(0,0,r+9+age*.065,r*.8+5,0,0,Math.PI*2);ctx.stroke();}ctx.restore();}ctx.restore();}
 function controls(){const el=document.getElementById('heavyBladeTools');if(!el)return;el.hidden=!lab();if(el.hidden)return;const c=settings();for(const input of el.querySelectorAll('[data-heavy]')){const k=input.dataset.heavy;if(input.type==='checkbox')input.checked=!!c[k];else{input.value=c[k];el.querySelector('[data-heavy-value="'+k+'"]').textContent=c[k]+(k==='hold'||k==='flash'?' ms':' px');}}}
 function init(){const el=document.getElementById('heavyBladeTools');el.addEventListener('input',e=>{const k=e.target.dataset.heavy;if(!lab()||!Object.hasOwn(defaults,k))return;const c=settings();if(e.target.type==='checkbox'){c[k]=e.target.checked;resetChain(S.hero);}else{const [lo,hi]=bounds[k];c[k]=clamp(Number(e.target.value)||0,lo,hi);}controls();});el.querySelector('[data-heavy-reset]').addEventListener('click',()=>{if(!lab())return;configs.set(S,{...defaults});resetChain(S.hero);controls();});}
 function status(){const f=events.filter(x=>x.state===S).at(-1);return {settings:{...settings()},stage:chains.get(S.hero)?.stage||0,last:f?{type:f.type,pushed:f.pushed,stage:f.stage,flash:f.flash}:null};}
 return Object.freeze({active,settings,timing,impact,sound,draw,controls,init,status,resetChain,complete,defaults});
})();
