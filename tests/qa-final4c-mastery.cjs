/* QA.FINAL.4C: managed-campaign mastery parity, isolated from actual storage. */
const assert=require('node:assert/strict'),fs=require('node:fs');
const source=fs.readFileSync('engine/spell-mastery.js','utf8');
const fixture=`
const globalThis={ArmyLab:{managed:()=>managed}};
const SPELL_UNLOCKS={fire:{},frost:{}},KNOWLEDGE_VERSION=1;
let managed=true,sessionRunId='classic-run',S={sandbox:true,phase:'fight',wave:1,hero:{classId:'sorcerer'},magic:{},army5Run:{campaign:true,id:'army-test',regionIndex:0,expectedWave:1}},spellKnowledge={learned:['fire'],mastery:{fire:{xp:0,tier:1}},practiceCaps:{}},knowledgeDirty=false,disk=JSON.parse(JSON.stringify(spellKnowledge));
const heroUsesMagic=s=>s?.hero?.classId==='sorcerer',knowledgeLearned=id=>spellKnowledge.learned.includes(id),knowledgeRead=()=>JSON.parse(JSON.stringify(disk)),knowledgeNormalize=v=>v,knowledgeFlush=()=>{disk=JSON.parse(JSON.stringify(spellKnowledge));knowledgeDirty=false;return true;},floatText=()=>{},WALL_X=0,magicDef=id=>({name:id});
`;
const checks=`
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++;};
eq(masteryPracticeRun(S),'army-test-r0');
eq(masteryCredit('fire','a'),true);eq(masteryCredit('fire','a'),false);
eq(masteryCredit('fire','b'),true);eq(masteryCredit('fire','c'),true);eq(masteryCredit('fire','d'),false);
eq(disk.mastery.fire.xp,3);eq(disk.practiceCaps['army-test-r0:1:fire'],3);
masteryClearWave();eq(masteryCredit('fire','a'),false);
S.army5Run.regionIndex=1;masteryClearWave();eq(masteryCredit('fire','a'),true);eq(disk.mastery.fire.xp,4);
eq(disk.practiceCaps['army-test-r1:1:fire'],1);
managed=false;eq(masteryCredit('fire','b'),false);managed=true;
S.sandboxGod=true;eq(masteryCredit('fire','b'),false);S.sandboxGod=false;
S.magic.infinite=true;eq(masteryCredit('fire','b'),false);S.magic.infinite=false;
S.magic.noCooldown=true;eq(masteryCredit('fire','b'),false);S.magic.noCooldown=false;
S.army5Run.finished=true;eq(masteryCredit('fire','b'),false);S.army5Run.finished=false;
S.phase='prep';eq(masteryCredit('fire','b'),false);S.phase='fight';
S.army5Run.expectedWave=2;eq(masteryCredit('fire','b'),false);S.army5Run.expectedWave=1;
eq(masteryCredit('frost','c'),false);eq(disk.mastery.fire.xp,4);
S.sandbox=false;masteryClearWave();eq(masteryCredit('fire','a'),true);eq(disk.practiceCaps['classic-run:1:fire'],1);eq(disk.mastery.fire.xp,5);
return n;`;
console.log('Mastery parity assertions:',new Function('assert',fixture+'\n'+source+'\n'+checks)(assert));
