/* Validate pinned production fragments; no production engine is executed. */
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const lab=fs.readFileSync('tools/world-ui/codex-lab-data.js','utf8');
const sha=lab.match(/const source="([0-9a-f]{40})"/)?.[1];
assert.ok(sha,'Missing pinned source SHA');
const cache=new Map(),current=process.argv.includes('--current');
function source(path){if(!cache.has(path))cache.set(path,execFileSync('git',['show',(current?'HEAD':sha)+':'+path],{encoding:'utf8',maxBuffer:8*1024*1024}));return cache.get(path)}
let checked=0;
function match(path,start,end,transform=x=>x){const text=source(path),i=text.indexOf(start),j=text.indexOf(end,i+start.length);assert.ok(i>=0&&j>i,path+' '+start+' missing');const expected=transform(text.slice(i,j).trim());assert.ok(lab.includes(expected),'Pinned source drift: '+path+' '+start);checked++}
function line(path,prefix){const value=source(path).split('\n').find(l=>l.startsWith(prefix));assert.ok(value&&lab.includes(value),'Pinned source drift: '+path+' '+prefix);checked++}
const game='engine/game.js';
match(game,'const BASE =','const UCOL =');
match(game,'const KIND =','/* La oleada');
match(game,'function stats(','const size =');
for(const prefix of ['const HUM =','const FOE_NOTE =','const MERGEABLE =','const WEREWOLF_MULT=','const WEREWOLF_NAMES=','const LV_MULT =','const guardOf =','const bansheeBuff =','const skelCap =','const BANSHEE_RANGE =','const GUARDIAN_BALANCE_LEVELS=','const GUARDIAN_BALANCE_PERCENT=','function guardianBalancePercent(','function guardianBalanceStats(','function guardianTraining(','const bonesDmg ='])line(game,prefix);
match(game,'const CARDS = {','const START_DECK',s=>s.split('\n').map(l=>l.includes(', play(')?l.slice(0,l.indexOf(', play('))+' },':l).join('\n'));
match(game,'const RELICS = [','const BLESS = [',s=>s.split('\n').map(l=>l.includes('a:()=>')&&!l.includes('...REGIONAL_RELICS')?l.slice(0,l.indexOf('a:()=>')).replace(/,\s*$/,'')+' },':l.includes('...REGIONAL_RELICS')?'  ...REGIONAL_RELICS,':l).join('\n'));
match(game,'const BLESS = [','/* ================= Cards',s=>s.split('\n').map(l=>l.includes('a:()=>')?l.slice(0,l.includes('ok:()=>')?l.indexOf('ok:()=>'):l.indexOf('a:()=>')).replace(/,\s*$/,'')+' },':l).join('\n'));
match('engine/biomes-bosses.js','const BIOME_DATA=','function regionalDef');
match('engine/tactical-ui.js','const TAC_ROLES=','let tacState');
match('engine/magic.js','const MAGIC_MAX=','let magicCastStyle');
match('engine/spell-mastery.js','const MASTERY_RULES=','function masteryInt');
match('engine/spell-mastery.js','function masterySpell(','function masteryBurnDamage(');
line('engine/spell-mastery.js','function masteryBurnDamage(');
match('engine/spell-knowledge.js','const SPELL_UNLOCKS=','let spellKnowledge');
match('engine/grimoire-data.js','const GRIMOIRE_LORE=','// Original vector engravings');
match('engine/runes.js','const RUNE_DEFS=','// Template distance');
match('engine/heroes.js','const HERO_CLASSES=','function heroClassId');
for(const prefix of ['const CLASS_BALANCE=','function classWave(','function classDamageFactor(','function classDamage(','function classHealthFactor('])line('engine/heroes.js',prefix);
match('engine/huntsman-encounter.js','const HUNTSMAN_CONFIG=','function huntsmanOwns');
match('engine/boss-encounter-lab.js','const BOSS_LAB_CONFIG=','function bossLabSession');
match('engine/regional-rewards.js','const REGIONAL_RELICS=','const regionalRelicArt');
match('engine/martial-skills.js','const MARTIAL_RULES=','const martialClamp=');
match('engine/shop.js','const SHOP_ARTIFACTS=','const ARTIFACT_ART_ORDER',s=>s.replace(/,apply\(\)\{[^{}]*\}/g,''));
match('engine/infusions.js','const INFUSIONS=','function infusionOf');
line('engine/infusions.js','function infusionCompatible(');
match('engine/warlord-talents.js','const TALENT_BRANCHES=','const talentInt');
line('engine/warlord-talents.js','function talentHas(');
match('engine/warlord-talents.js','function talentHeroStats(','function talentSkill(');
match('engine/synergies.js','const SYNERGIES=','function synergyEligible');
console.log(current?'CURRENT SOURCE PASS':'PINNED SOURCE PASS',current?'HEAD':sha,checked,'fragments');
