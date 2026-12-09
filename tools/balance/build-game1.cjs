'use strict';
// GAME.1 generates from the committed BAL.6B bundle, never re-instruments game sources.
const fs=require('node:fs'),read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
function exact(s,a,b){if(s.split(a).length!==2)throw Error('GAME1 anchor: '+a.slice(0,100));return s.replace(a,()=>b);}
function runtime(s,embed){
 if(embed)s=exact(s,'const modules={','const modules={"./hybrid-game1.cjs":function(require,module,exports){\n'+read('tools/balance/hybrid-game1.cjs')+'\n},');
 s=exact(s,"const model=load('./integrated-candidate.cjs').createIntegrated(p=>data[p])","const model=load('./hybrid-game1.cjs').createHybrid(p=>data[p])");
 s=exact(s,"key=wave+'/'+s.biomeId+'/'+s.campaign.difficulty+'/'+(s.balanceLevel||1)","variant=['H1','H2'].includes(s.damageVersion)?s.damageVersion:'J',hybridLevel=Number.isInteger(s.hybridLevel)?Math.max(1,Math.min(20,s.hybridLevel)):1,key=wave+'/'+s.biomeId+'/'+s.campaign.difficulty+'/'+(s.balanceLevel||1)+'/'+variant+'/'+hybridLevel");
 s=exact(s,"model.plan('J',{mode:'regional'","model.plan(variant,{hybridLevel,mode:'regional'");
 s=exact(s," const cast=l.casts[key]||BAL6.model.newCast(id,labPlan);"," const castPlan=labPlan.hybrid&&S.hero.classId==='sorcerer'&&['fire','lightning'].includes(id)?{...labPlan,hybridLevel:[1,10,20][masteryTier(id)-1]||1}:labPlan;\n const cast=l.casts[key]||BAL6.model.newCast(id,castPlan);");
 s=exact(s,"BAL6.model.allocate(labPlan,id,cast,targets)","BAL6.model.allocate(castPlan,id,cast,targets)");
 return s;
}
write('engine/balance-bal6b.js',runtime(read('engine/balance-bal6b.js'),true));
// Preserve an independent build source for later maintainers; original BAL6B generator is archival.
let template=runtime(read('tools/balance/bal6b-runtime.template.js'),false);
write('tools/balance/game1-runtime.template.js',template);
let g=read('engine/game.js');
g=exact(g,"  balContext={balanceVersion:","  const query=new URLSearchParams(location.search),requested=query.get('hybrid'),damageVersion=!sandbox&&maxWaves===5?(requested==='J'?null:requested==='H2'?'H2':'H1'):null;\n  const hybridLevel=damageVersion&&heroId==='warlord'?skillLevel(skillXp(campaignProfileInit().progression.training.receipts)):1;\n  balContext={damageVersion,hybridLevel,balanceVersion:");
g=exact(g,"balanceVersion:balContext.balanceVersion,balanceLevel:1,","balanceVersion:balContext.balanceVersion,damageVersion,hybridLevel,balanceLevel:1,");
write('engine/game.js',g);
let html=read('index.html');
html=exact(html,'content="BAL.6B RC1"','content="GAME.1 Hybrid Preview H1"');
html=html.replace(/(src="engine\/(?:balance-bal6b|game)\.js)\?[^"]+"/g,'$1?v=game1h1"');
write('index.html',html);
console.log('GAME.1 browser candidate generated, J saves preserved; default H1, H2 and J selectable for new runs.');
