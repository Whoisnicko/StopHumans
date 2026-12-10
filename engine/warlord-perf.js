/* VIS.UI.1D.E.5E — opt-in live frame telemetry, not a synthetic FPS claim. */
const WR31_PERF=(()=>{
'use strict';
const capacity=600;
function sampler(){
 const intervals=new Float64Array(capacity),renders=new Float64Array(capacity);let count=0,cursor=0,last=null,owner=null;
 function reset(){count=0;cursor=0;last=null;owner=null;}
 function sample(t,ms,key){
  if(!Number.isFinite(t)||!Number.isFinite(ms)||ms<0)return false;
  if(owner!==key||last===null||t<=last||t-last>1000){reset();owner=key;last=t;return false;}
  intervals[cursor]=t-last;renders[cursor]=ms;last=t;cursor=(cursor+1)%capacity;count=Math.min(capacity,count+1);return true;
 }
 function snapshot(){
  if(!count)return {samples:0,fps:null,p95FrameMs:null,p95RenderMs:null,worstFrameMs:null,over33ms:0,over50ms:0};
  const f=Array.from(intervals.subarray(0,count)).sort((a,b)=>a-b),r=Array.from(renders.subarray(0,count)).sort((a,b)=>a-b),p95=a=>a[Math.ceil(a.length*.95)-1],round=v=>Math.round(v*100)/100;
  return {samples:count,fps:round(1000*count/f.reduce((a,b)=>a+b,0)),p95FrameMs:round(p95(f)),p95RenderMs:round(p95(r)),worstFrameMs:round(f[f.length-1]),over33ms:f.filter(v=>v>33.333).length,over50ms:f.filter(v=>v>50).length};
 }
 return Object.freeze({reset,sample,snapshot});
}
let enabled=false;try{enabled=new URLSearchParams(location.search).get('wr31perf')==='1';}catch(_){}
const data=enabled?sampler():null;let panel=null,output=null,lastUI=0,key=null,owner=null,wave=null,phase=null;
function reset(){if(!data)return;data.reset();key=null;owner=null;wave=null;phase=null;lastUI=0;if(output)output.textContent='Esperando combate…';}
function report(){const s=typeof S!=='undefined'?S:null;return {phase:'VIS.UI.1D.E.5E',build:'e5e',...data.snapshot(),region:s&&typeof biomeId==='function'?biomeId(s):null,wave:s?.wave??null,hero:s?.hero?.classId??null,speed:s?.speed??null,effects:typeof prefs==='undefined'?null:prefs.effects,units:s?.units?.length??0,enemies:s?.enemies?.length??0,activeVfx:typeof WR31_LAYERS==='undefined'?null:WR31_LAYERS.status(),audioVoices:typeof AU==='undefined'?null:AU.count?.sfx??null,viewport:[window.innerWidth,window.innerHeight],dpr:window.devicePixelRatio};}
function install(){if(!enabled||panel||!document.body)return;panel=document.createElement('aside');panel.id='wr31-perf';panel.style.cssText='position:fixed;right:8px;top:8px;z-index:1300;max-width:275px;background:#101923e8;color:#eef7ff;border:1px solid #507187;border-radius:8px;padding:8px;font:12px system-ui;';const title=document.createElement('strong');title.textContent='E.5E · Performance';output=document.createElement('div');output.textContent='Esperando combate…';output.style.whiteSpace='pre-line';const row=document.createElement('div');row.style.cssText='display:flex;gap:5px;margin-top:5px';for(const [name,action] of [['Reset',reset],['Copiar',async()=>{const t=JSON.stringify(report(),null,2);try{await navigator.clipboard.writeText(t);output.textContent+='\nInforme copiado.';}catch(_){const area=document.createElement('textarea');area.value=t;area.style.width='100%';panel.append(area);area.select();}}],['Ocultar',()=>{panel.hidden=true;}]]){const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=action;row.append(b);}panel.append(title,output,row);document.body.append(panel);document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});}
function record(start,end){
 if(!enabled)return;const s=typeof S!=='undefined'?S:null;
 if(!s||s.phase!=='fight'||typeof menuOpen!=='undefined'&&menuOpen||document.hidden){if(key!==null)reset();return;}
 if(owner!==s||wave!==s.wave||phase!==s.phase){reset();owner=s;wave=s.wave;phase=s.phase;key={};}
 data.sample(start,end-start,key);
 if(end-lastUI>=1000){lastUI=end;install();if(output){const r=data.snapshot();output.textContent=r.samples?'FPS '+r.fps+' · '+r.samples+' frames\nP95 frame '+r.p95FrameMs+' ms · render '+r.p95RenderMs+' ms\nMáx '+r.worstFrameMs+' ms · >50 ms: '+r.over50ms:'Esperando muestras…';}}
}
if(enabled&&typeof window!=='undefined')window.addEventListener('load',install,{once:true});
return Object.freeze({enabled,sampler,record,reset,report:()=>data?report():null});
})();