'use strict';
// Resource-only deterministic model; source snapshot 583c115e75d6d55278c5ceb067dfcb0067aabfe8
const rules={
  "spells": {
    "fire": {
      "mp": 25,
      "cd": 8
    },
    "lightning": {
      "mp": 20,
      "cd": 6
    },
    "frost": {
      "mp": 30,
      "cd": 14
    },
    "grasp": {
      "mp": 20,
      "cd": 12
    },
    "harvest": {
      "mp": 35,
      "cd": 25
    },
    "barrier": {
      "mp": 30,
      "cd": 18
    }
  },
  "maxMana": 100,
  "regen": 2,
  "slow": 0.3,
  "quickRecovery": 0.5,
  "ritualRecovery": 3,
  "markWindow": 10,
  "cap": 4,
  "lock": 8,
  "recipes": [
    {
      "id": "frozen",
      "attack": "lightning",
      "mark": "frost",
      "refund": 0
    },
    {
      "id": "prison",
      "attack": "fire",
      "mark": "grasp",
      "refund": 0
    },
    {
      "id": "citadel",
      "attack": "barrier",
      "mark": "frost",
      "refund": 0
    },
    {
      "id": "soul",
      "attack": "fire",
      "mark": "harvest",
      "refund": 16
    },
    {
      "id": "horizon",
      "attack": "lightning",
      "mark": "harvest",
      "refund": 0
    }
  ]
};
function runLab(R){
 const ids=Object.keys(R.spells),builds=[];for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)for(let c=b+1;c<6;c++)for(let d=c+1;d<6;d++)builds.push([ids[a],ids[b],ids[c],ids[d]]);
 const policies=['quick','direct','reactive','mixed','ritual'],durations=[30,60,90],contacts=[.6,.85,1],skills=[{name:'fast',draw:1,success:.98},{name:'typical',draw:2,success:.9},{name:'learning',draw:3,success:.7}],seeds=10;
 function simulate(slots,policy,horizon,contact,skill,seed){
  let rng=seed>>>0;const rand=()=>{rng=(Math.imul(1664525,rng)+1013904223)>>>0;return rng/4294967296;};
  const recipes=R.recipes.filter(c=>slots.includes(c.mark)&&slots.includes(c.attack)),cd=Object.fromEntries(slots.map(id=>[id,0])),marks={};
  let t=0,w=0,m=R.maxMana,lock=0,n=0,gross=0,refund=0,regen=0,waste=0,base=0,damage=0,utility=0,ritual=0,failed=0,quick=0,direct=0,reactive=0,wait=0,slowTime=0,miss=0,capTime=null;
  const byRecipe=Object.fromEntries(R.recipes.map(c=>[c.id,0]));
  const EPS=1e-8;
  function advance(real,scale=1){const dt=Math.min(real*scale,horizon-t);if(dt<=EPS)return;const gen=R.regen*dt,used=Math.min(R.maxMana-m,gen);regen+=used;waste+=gen-used;m+=used;t+=dt;w+=dt/scale;if(scale<1)slowTime+=dt/scale;}
  function ready(id,style){return cd[id]<=t+EPS&&(style==='ritual'||m+EPS>=R.spells[id].mp);}
  function style(id){return policy==='ritual'||policy==='mixed'&&recipes.some(c=>c.mark===id)?'ritual':'quick';}
  function availableCombo(){return n<R.cap&&t+EPS>=lock;}
  function proc(c,kind){n++;lock=t+R.lock;byRecipe[c.id]++;if(kind==='direct')direct++;else reactive++;if(n===R.cap)capTime=t;const give=Math.min(c.refund,R.maxMana-m);m+=give;refund+=give;}
  function spend(amount){if(m+EPS<amount)throw Error('mana deficit');m-=amount;gross+=amount;}
  let safety=0;
  while(t<horizon-EPS){if(++safety>20000)throw Error('loop');
   let action=null;
   if(policy==='direct'&&availableCombo()){
    const candidates=recipes.filter(c=>ready(c.mark,'quick')&&ready(c.attack,'quick')&&m+EPS>=R.spells[c.mark].mp+R.spells[c.attack].mp);
    candidates.sort((a,b)=>(R.spells[a.mark].mp+R.spells[a.attack].mp-a.refund)-(R.spells[b.mark].mp+R.spells[b.attack].mp-b.refund));if(candidates.length)action={type:'fusion',c:candidates[0]};
   }
   if(!action&&['reactive','mixed','ritual'].includes(policy)&&n<R.cap){
    const follow=recipes.filter(c=>marks[c.mark]>t+EPS&&ready(c.attack,style(c.attack))&&t+EPS>=lock);
    follow.sort((a,b)=>marks[a.mark]-marks[b.mark]);if(follow.length)action={type:'spell',id:follow[0].attack,style:style(follow[0].attack)};
    if(!action){const prep=recipes.filter(c=>!(marks[c.mark]>t+EPS)&&ready(c.mark,style(c.mark))&&cd[c.attack]<=t+R.markWindow&&lock<=t+R.markWindow&&m+EPS>=(style(c.mark)==='quick'?R.spells[c.mark].mp:0)+(style(c.attack)==='quick'?R.spells[c.attack].mp:0));
     prep.sort((a,b)=>(R.spells[a.mark].mp+R.spells[a.attack].mp-a.refund)-(R.spells[b.mark].mp+R.spells[b.attack].mp-b.refund));if(prep.length)action={type:'spell',id:prep[0].mark,style:style(prep[0].mark)};
    }
   }
   if(!action){const options=slots.filter(id=>ready(id,style(id)));if(policy==='direct'&&n<R.cap){const reserve=new Set(recipes.flatMap(c=>[c.mark,c.attack]));const unused=options.filter(id=>!reserve.has(id));if(unused.length)action={type:'spell',id:unused[0],style:style(unused[0])};}else if(options.length){options.sort((a,b)=>cd[a]-cd[b]||slots.indexOf(a)-slots.indexOf(b));action={type:'spell',id:options[0],style:style(options[0])};}}
   if(!action){const delta=Math.min(.25,horizon-t);advance(delta);wait+=delta;continue;}
   const isRitual=action.style==='ritual',isFusion=action.type==='fusion',draw=isRitual?skill.draw:0,aim=isFusion?.65:isRitual?.4:.35,scale=isRitual?R.slow:1;
   if(isRitual){if(t+draw*scale>=horizon-EPS){advance((horizon-t)/scale,scale);break;}advance(draw,scale);ritual++;if(rand()>skill.success){failed++;advance(R.ritualRecovery);continue;}}
   if(t+aim*scale>=horizon-EPS){advance((horizon-t)/scale,scale);break;}advance(aim,scale);
   if(isFusion){const c=action.c;spend(R.spells[c.mark].mp+R.spells[c.attack].mp);cd[c.mark]=t+R.spells[c.mark].cd;cd[c.attack]=t+R.spells[c.attack].cd;proc(c,'direct');}
   else{const id=action.id;if(!isRitual){spend(R.spells[id].mp);quick++;}cd[id]=t+R.spells[id].cd;base++;if(id==='fire'||id==='lightning')damage++;else utility++;
    if(availableCombo()){const eligible=recipes.filter(c=>c.attack===id&&marks[c.mark]>t+EPS);const matched=eligible.find(()=>rand()<contact);if(matched){delete marks[matched.mark];proc(matched,'reactive');}else if(eligible.length)miss++;}
    if(n<R.cap&&recipes.some(c=>c.mark===id))marks[id]=t+R.markWindow;
   }
   advance(isRitual?R.ritualRecovery:R.quickRecovery);
  }
  if(n>R.cap||m<-.00001||m>R.maxMana+.00001||Math.abs(R.maxMana+regen+refund-gross-m)>1e-5)throw Error('invariant');
  return {gross,refund,net:gross-refund,regen,waste,manaEnd:m,base,damage,utility,ritual,failed,quick,direct,reactive,procs:n,cap:n===R.cap?1:0,wall:w,wait,slowTime,miss,perRealMinute:n*60/w,capTime:capTime??horizon,...Object.fromEntries(Object.entries(byRecipe).map(([id,v])=>['proc_'+id,v]))};
 }
 const agg=new Map(),raw=[];
 function accumulate(key,v){let a=agg.get(key);if(!a){a={runs:0};agg.set(key,a);}a.runs++;for(const [k,x] of Object.entries(v))a[k]=(a[k]||0)+x;}
 for(const slots of builds)for(const policy of policies)for(const duration of durations)for(const contact of contacts)for(const skill of skills)for(let seed=1;seed<=seeds;seed++){
  const v=simulate(slots,policy,duration,contact,skill,seed*104729);
  const b=slots.join('+');accumulate('policy|'+policy,v);accumulate('build|'+b+'|'+policy,v);accumulate('scenario|'+duration+'|'+contact+'|'+skill.name+'|'+policy,v);
  if(duration===60&&contact===.85&&skill.name==='typical'){accumulate('reference|'+policy,v);accumulate('referenceBuild|'+b+'|'+policy,v);}
 }
 const rows=[...agg].map(([key,a])=>({key,runs:a.runs,...Object.fromEntries(Object.entries(a).filter(([k])=>k!=='runs').map(([k,v])=>[k,+(v/a.runs).toFixed(4)]))}));
 return {rules:R,config:{policies,durations,contacts,skills,seeds,quickAim:.35,fusionAim:.65,ritualAim:.4},runs:builds.length*policies.length*durations.length*contacts.length*skills.length*seeds,rows};
}
const result=runLab(rules);if(require.main===module)console.log(JSON.stringify(result,null,2));module.exports={rules,runLab};
