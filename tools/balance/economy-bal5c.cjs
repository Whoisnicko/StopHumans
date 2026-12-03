'use strict';
// BAL.5C controlled sensitivity, no changes to game runtime or prior results.
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'../..',p),'utf8');
const base=require('./economy-bal5b.cjs'),B=require('./integrated-candidate.cjs'),E=require('./economy-bal5a.cjs'),J=require('./journey-bal5a.cjs');
function exact(s,a,b){if(s.split(a).length!==2)throw Error('BAL5C anchor: '+a);return s.replace(a,()=>b);}
function create({overflow=3,spend=false,combatPolicy=null,mergePlain=false}={}){
 let s=read('tools/balance/economy-bal5b.cjs');
 s=exact(s,"if(policy==='plain')return;","if(policy==='plain'&&!"+JSON.stringify(mergePlain)+")return;");
 s=exact(s,"if(a.toBench(u))return;S.gold+=3}","if(a.toBench(u))return;S.gold+="+overflow+"}");
 s=exact(s,"policy:policy==='plain'?'novice':'optimized',candidate:'J'","policy:"+ (combatPolicy?JSON.stringify(combatPolicy):"(policy==='plain'?'novice':'optimized')")+",candidate:'J'");
 if(spend){
  s=exact(s,"    for(let i=0;i<S.hand.length;i++)","    if(wave>=2){for(let i=0;i<2&&S.gold>=a.slotCost()+8;i++){if(a.fieldCount()<S.maxUnits||!S.bench.some(Boolean))break;tx('flex-slot',()=>a.buySlot());merge()}for(let i=0;i<3&&S.gold>=a.spinCost()+8;i++){if(a.fieldCount()>=S.maxUnits&&S.bench.every(Boolean))break;tx('flex-spin',()=>a.buySpin());spin()}for(let i=0;i<2&&S.gold>=a.cardCost()+8;i++){const before=S.gold;tx('flex-card',()=>a.buyCard());if(S.gold===before)break}}\n    for(let i=0;i<S.hand.length;i++)");
 }
 const mod={exports:{}};new Function('module','exports','require',s)(mod,mod.exports,require);
 let h={exports:{}};new Function('module','exports',base.adapter(read('tools/balance/headless.cjs')))(h,h.exports);
 const source=p=>{let t=read(p);if(p==='engine/game.js'&&overflow!==3){t=exact(t,"  S.gold += 3;\n  return `No space:","  S.gold += "+overflow+";\n  return `No space:");t=exact(t,"&& !toBench(lu)) S.gold += 3;","&& !toBench(lu)) S.gold += "+overflow+";");}return t};
 return mod.exports.createCampaign(source,h.exports,B,E,J);
}
const profiles={
 reference:{},overflow1:{overflow:1},flexSpend:{spend:true},combined:{overflow:1,spend:true},
 casualMerge:{mergePlain:true},casualCombat:{combatPolicy:'optimized'},casualBoth:{mergePlain:true,combatPolicy:'optimized'}
};
function summarize(rows){
 const map=new Map();for(const r of rows){let k=JSON.stringify([r.profile,r.hero,r.policy,r.difficulty]);if(!map.has(k))map.set(k,[]);map.get(k).push(r);}
 return [...map.entries()].map(([k,a])=>{const [profile,hero,policy,difficulty]=JSON.parse(k),mean=f=>Math.round(a.reduce((n,r)=>n+f(r),0)/a.length*100)/100;
 return {profile,hero,policy,difficulty,n:a.length,wins:a.filter(r=>r.terminal==='win').length,loss:a.filter(r=>r.terminal==='loss').length,timeout:a.filter(r=>r.terminal==='timeout').length,cleared:mean(r=>r.cleared),wall:mean(r=>r.wall),gold:mean(r=>r.gold),preLastGold:mean(r=>r.rows.at(-1).preFightGold),seconds:mean(r=>r.rows.reduce((n,w)=>n+w.seconds,0)),artifacts:mean(r=>r.artifacts),rank3:mean(r=>r.rows.at(-1).prepRoster.rank3),heroDeaths:mean(r=>r.rows.filter(w=>w.heroDead).length),heroShare:mean(r=>r.rows.reduce((n,w)=>n+w.share,0)/r.rows.length)}});
}
function run(n=6){let rows=[],failures=[];for(const [profile,config] of Object.entries(profiles)){const c=create(config);let casual=profile.startsWith('casual');for(const hero of ['warlord','sorcerer'])for(const policy of casual?['plain']:['plain','army','artifact','safe'])for(const difficulty of ['normal','veteran'])for(let i=0;i<n;i++){const spec={seed:3201+i,hero,policy,difficulty,model:'journey2'};try{rows.push({...c.run(spec),profile})}catch(e){failures.push({profile,spec,error:String(e),stack:e.stack});console.error(profile,spec,String(e))}}}
 const summary=summarize(rows);return {runs:rows.length,waves:rows.reduce((n,r)=>n+r.rows.length,0),errors:failures.length,summary,rows,failures};
}
if(require.main===module){const n=process.argv.includes('--smoke')?1:6,out=run(n);fs.writeFileSync('bal5c-sensitivity.json',JSON.stringify(out,null,2));console.log(JSON.stringify({runs:out.runs,waves:out.waves,errors:out.errors,summary:out.summary}));if(out.errors)process.exitCode=1;}
module.exports={create,run,summarize};
