'use strict';
const H=require('./headless.cjs'),B=require('./integrated-candidate.cjs'),C=require('./core.cjs');
const fs=require('node:fs'),path=require('node:path');const read=p=>fs.readFileSync(path.join(__dirname,'../..',p),'utf8');
const builds=[
{name:'warlord',hero:'warlord'},
{name:'summoner',hero:'sorcerer'},
{name:'army',hero:'warlord',heroEnabled:false},
{name:'solo-warlord',hero:'warlord',army:false},
{name:'solo-summoner',hero:'sorcerer',army:false},
{name:'altar',hero:'warlord',army:false,heroEnabled:false},
{name:'blood',hero:'warlord',level:20,build:{branch:'berserker',rank:3},equipment:{weapon:'warlord.bloodfang',armor:'warlord.crimsonplate',ring:'warlord.bloodseal',aura:'warlord.bloodlust'},skills:['cleave','storm','rend','pulse',null]},
{name:'tank',hero:'warlord',level:20,build:{branch:'juggernaut',rank:3},equipment:{weapon:'warlord.bastionblade',armor:'warlord.dreadplate',ring:'warlord.ironseal',aura:'warlord.guardiansoath'},skills:['cleave','storm','cry','skin','retaliation']},
{name:'master',hero:'sorcerer',level:20,spellTier:3,spells:['fire','lightning','barrier']},
{name:'utility',hero:'sorcerer',level:20,spellTier:3,spells:['barrier','frost','grasp','harvest','fire','lightning']},
{name:'cards',hero:'sorcerer',spellTier:3,spells:['fire','lightning','barrier'],cards:['huesos','murcielagos','eclipse']},
{name:'army-stacks',hero:'warlord',heroEnabled:false,training:3,pile:2,artifacts:['bloodfang','boneplate','hourglass']}];
function validate(v){if(!Number.isFinite(v.seconds)||v.wallHP<0||Math.abs(v.conservationResidual)>1e-4||v.damage.unknown>1e-5||(v.candidateStats?.maxViolation||0)>1e-7)throw Error('metric '+JSON.stringify(v));if(v.plan.integrated&&v.originalQueue.some(q=>q[0]==='boss')&&v.terminal==='win'&&!v.bossKills)throw Error('boss gate');if(v.plan.integrated&&v.bossBreaches)throw Error('boss disappeared');}
function matched(run,spec,models){let q;return models.map(candidate=>{const v=run({...spec,candidate});validate(v);const queue=JSON.stringify(v.originalQueue||v.queue);if(q&&q!==queue)throw Error('queue mismatch');q=queue;return {name:spec.name,mode:v.mode,region:v.region,difficulty:v.difficulty,wave:v.wave,policy:v.policy,seed:v.seed,candidate,share:v.heroInitialVitalityShare,clean:v.cleanWin,pristine:v.wallHP===10,win:v.terminal==='win',timeout:v.terminal==='timeout',boss:v.bossKills,bossBreach:v.bossBreaches,siege:v.siegeHits||0,wall:v.wallHP,dead:v.heroDeathTime!==null,active:v.heroActiveTime,hp:v.heroMaxHP,seconds:v.seconds,guardianDown:v.guardianDown,damage:v.damage,cardCasts:Object.entries(v.casts).filter(([id])=>id.startsWith('card:')).reduce((n,[id,c])=>n+c,0),shield:v.shieldAbsorbed,control:v.controlEnemySeconds};});}
function summarize(rows,keys){const groups=new Map();for(const r of rows){const k=JSON.stringify(keys.map(x=>r[x]));if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}return [...groups.values()].map(x=>({...Object.fromEntries(keys.map(k=>[k,x[0][k]])),n:x.length,...Object.fromEntries(['share','clean','pristine','win','timeout','boss','bossBreach','siege','wall','dead','active','hp','seconds','guardianDown','cardCasts','shield','control'].map(k=>[k,x.reduce((n,r)=>n+Number(r[k]),0)/x.length])),damage:Object.fromEntries(Object.keys(x[0].damage).map(k=>[k,x.reduce((n,r)=>n+r.damage[k],0)/x.length])),winCI:C.wilson(x.filter(r=>r.win).length,x.length)}));}
function execute({readFile=read,stage='screening'}={}){
 const b=B.createIntegrated(readFile),run=H.buildRunner(readFile,b),rows=[],checks=[];
 const models=stage==='screening'?['E','I','J']:['E','I','J'];const add=(o)=>rows.push(...matched(run,o,models));
 if(stage==='screening'){for(const o of builds.slice(0,6))for(const wave of [1,3,5])for(const policy of ['reference','optimized'])for(let seed=501;seed<=505;seed++)add({...o,wave,policy,seed});}
 else if(stage==='advanced'){for(const o of builds.slice(6))for(const wave of [1,5,10])for(let seed=601;seed<=605;seed++)add({...o,wave,mode:'classic',policy:'optimized',seed});}
 else if(stage==='coverage'){for(const region of ['valley','forest','frozen','ashen','cathedral'])for(const difficulty of ['normal','veteran','nightmare'])for(let wave=1;wave<=5;wave++)for(const o of builds.slice(0,2))add({...o,region,difficulty,wave,policy:'optimized',seed:711});for(let wave=1;wave<=10;wave++)for(const o of builds.slice(0,2))add({...o,wave,mode:'classic',policy:'optimized',seed:711});}
 else if(stage==='holdout'){for(const o of builds.slice(0,2))for(const wave of [1,3,5])for(const policy of ['reference','optimized'])for(let seed=801;seed<=820;seed++)add({...o,wave,policy,seed});}
 else if(stage==='checks'){
 const check=(name,x)=>{if(!x)throw Error(name);checks.push(name);};
 for(const o of [{wave:1},{wave:5,region:'cathedral',difficulty:'nightmare',hero:'sorcerer',spellTier:3,spells:['fire','lightning','barrier'],cards:['huesos','murcielagos','eclipse']},{wave:5,heroEnabled:false,army:false}])for(const candidate of ['I','J']){const v=run({...o,candidate,seed:999}),v2=run({...o,candidate,seed:999});validate(v);check('exact replay '+candidate+JSON.stringify(o),JSON.stringify(v)===JSON.stringify(v2));}
 for(const candidate of ['I','J']){const p=b.plan(candidate,{mode:'regional',region:'valley',wave:5,hero:'sorcerer'}),hard=b.plan(candidate,{mode:'regional',region:'valley',wave:5,hero:'sorcerer',difficulty:'nightmare'});check('difficulty invariant '+candidate,JSON.stringify(p.scales)===JSON.stringify(hard.scales)&&p.hp===hard.hp);
 let cast=b.newCast('bats',p);for(let i=0;i<300;i++){const r=b.allocate(p,'bats',cast,[{id:'soldier',e:{hp:100,maxHp:100},d:15},{id:'boss',e:{hp:1000,maxHp:1000,boss:true},d:15}]);cast=r.cast;check('bats cap '+candidate+' '+i,r.violation<=1e-7);}
 check('shared budget '+candidate,cast.targets.reduce((n,t)=>n+t.raw,0)<=cast.budget+1e-7);
 const boss={kind:'com',boss:true,hp:1000,dmg:20};check('boss remains alive '+candidate,b.enemy(p,boss).hp>0);
 }
 }else throw Error('stage');
 const stats=summarize(rows,stage==='coverage'?['mode','difficulty','name','candidate']:['name','wave','policy','candidate']);return {stage,runs:rows.length,checks,stats,rows};}
if(require.main===module){const stage=process.argv[2]||'screening',out=execute({stage});if(process.argv.includes('--write'))fs.writeFileSync(path.join(__dirname,'../../docs/balance/bal4-'+stage+'.json'),JSON.stringify(out));console.log(JSON.stringify({stage,runs:out.runs,checks:out.checks.length,stats:out.stats},null,2));}
module.exports={execute};
