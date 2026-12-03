'use strict';
// Controlled early/late artifact acquisition, not merchant availability or final price optimization.
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'../..',p),'utf8');
const base=require('./economy-bal5b.cjs'),B=require('./integrated-candidate.cjs'),E=require('./economy-bal5a.cjs'),J=require('./journey-bal5a.cjs'),config=require('./economy-candidate-bal5c.json');
function exact(s,a,b){if(s.split(a).length!==2)throw Error('BAL5C marginal anchor '+a);return s.replace(a,()=>b);}
function create(id,w){
 let s=read('tools/balance/economy-bal5b.cjs'),overflow=config.economy.overflowSouls;
 s=exact(s,"if(a.toBench(u))return;S.gold+=3}","if(a.toBench(u))return;S.gold+="+overflow+"}");
 if(id)s=exact(s,"    function spin(){","    if(wave==="+w+"){const id="+JSON.stringify(id)+",d=a.SHOP_ARTIFACTS[id];check(d.price==="+config.economy.artifactPrices[id]+",'price drift');if(S.gold>=d.price)tx('forced-artifact:'+id,()=>{S.gold-=d.price;S.artifacts.push(id);d.apply?.();if(id==='boneplate')a.allMine().forEach(a.refreshHp)})}\n    function spin(){");
 const mod={exports:{}};new Function('module','exports','require',s)(mod,mod.exports,require);
 let h={exports:{}};new Function('module','exports',base.adapter(read('tools/balance/headless.cjs')))(h,h.exports);
 const source=p=>{let t=read(p);if(p==='engine/game.js'){t=exact(t,"  S.gold += 3;\n  return `No space:","  S.gold += "+overflow+";\n  return `No space:");t=exact(t,"&& !toBench(lu)) S.gold += 3;","&& !toBench(lu)) S.gold += "+overflow+";");}return t};
 return mod.exports.createCampaign(source,h.exports,B,E,J);
}
const avg=(a,f)=>a.length?Math.round(a.reduce((n,r)=>n+f(r),0)/a.length*1000)/1000:null;
function run(n=4){
 const rows=[],failures=[],controls=new Map(),summary=[];
 const execute=(c,spec,artifact,wave)=>{try{const r=c.run(spec);rows.push({...r,artifact,acquireWave:wave});return r}catch(e){failures.push({spec,artifact,wave,error:String(e),stack:e.stack});console.error(spec,artifact,wave,String(e));return null}};
 const specs=[];for(const hero of ['warlord','sorcerer'])for(const difficulty of ['veteran','nightmare'])for(let i=0;i<n;i++)specs.push({seed:4501+i,hero,difficulty,model:'journey2',policy:'safe'});
 const key=s=>[s.hero,s.difficulty,s.seed].join('/');
 const control=create(null,0);for(const s of specs){let r=execute(control,s,null,0);if(r)controls.set(key(s),r)}
 for(const id of Object.keys(config.economy.artifactPrices))for(const wave of [2,5]){
  const c=create(id,wave),pairs=[];let attempts=0,acquired=0;
  for(const spec of specs){const r=execute(c,spec,id,wave),b=controls.get(key(spec));if(!r||!b)continue;attempts++;if(!r.rows.some(w=>w.receipt.some(x=>x.kind==='forced-artifact:'+id)))continue;acquired++;pairs.push({r,b});}
  const win=r=>Number(r.terminal==='win'),duration=r=>r.rows.reduce((n,w)=>n+w.seconds,0),last=r=>r.rows.at(-1),wall=r=>last(r).wall/last(r).prepRoster.wallMax;
  summary.push({id,wave,price:config.economy.artifactPrices[id],attempts,acquired,baselineWins:pairs.filter(x=>win(x.b)).length,treatmentWins:pairs.filter(x=>win(x.r)).length,deltaGold:avg(pairs,x=>x.r.gold-x.b.gold),deltaWallFraction:avg(pairs,x=>wall(x.r)-wall(x.b)),deltaCleared:avg(pairs,x=>x.r.cleared-x.b.cleared),deltaSecondsBothWin:avg(pairs.filter(x=>win(x.r)&&win(x.b)),x=>duration(x.r)-duration(x.b)),deltaRank3:avg(pairs,x=>last(x.r).prepRoster.rank3-last(x.b).prepRoster.rank3),deltaSpins:avg(pairs,x=>x.r.rows.reduce((n,w)=>n+w.spins,0)-x.b.rows.reduce((n,w)=>n+w.spins,0)),deltaHeroDeaths:avg(pairs,x=>x.r.rows.filter(w=>w.heroDead).length-x.b.rows.filter(w=>w.heroDead).length)});
 }
 return {runs:rows.length,waves:rows.reduce((n,r)=>n+r.rows.length,0),errors:failures.length,summary,rows,failures,limitations:['Forced paid purchase if affordable, bypasses merchant schedule solely for marginal test','Safe route policy, no competing spending decisions; not a price optimum','Four seeds per hero/difficulty, paired; conditional acquisition selection','Time delta only pairs both winning']};
}
if(require.main===module){const d=run(process.argv.includes('--smoke')?1:4);fs.writeFileSync('bal5c-artifacts.json',JSON.stringify(d,null,2));console.log(JSON.stringify({runs:d.runs,waves:d.waves,errors:d.errors,summary:d.summary}));if(d.errors)process.exitCode=1;}
module.exports={create,run};
