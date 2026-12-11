/* WORLD.CODEX.0 — read-only reference snapshot extracted from production 2655fae2198b7a2a7b0e919b95c65ab57ce31c58.
 * Only definitions and pure reference functions. No save, combat, grant or purchase code. */
(function(){
'use strict';
const BIOME_DATA=Object.freeze({
 valley:Object.freeze({id:'valley',name:'Valley of Souls',firstWave:1,lastWave:5,terrain:'Existing open battlefield',modifier:'None',bossId:'crusader',backdrop:'valley'}),
 forest:Object.freeze({id:'forest',name:'Cursed Forest',firstWave:1,lastWave:5,terrain:'Cover and tangled ground',modifier:'Cover -25% projectile damage; brambles -30% walking speed',bossId:'huntsman',backdrop:'forest'}),
 frozen:Object.freeze({id:'frozen',name:'Frozen Wasteland',firstWave:1,lastWave:5,terrain:'Ice patches and periodic blizzards',modifier:'Ice changes walking inertia; blizzard −30% ranged reach',bossId:'inquisitor',backdrop:'frozen'}),
 ashen:Object.freeze({id:'ashen',name:'Ashen Kingdom',firstWave:1,lastWave:5,terrain:'Burning ground and periodic ash clouds',modifier:'Burning ground 2% max HP/s; ash clouds −25% projectile damage',bossId:'paladin',backdrop:'ashen'}),
 cathedral:Object.freeze({id:'cathedral',name:'The Fallen Cathedral',firstWave:1,lastWave:5,terrain:'Consecrated ground and Divine Toll',modifier:'Guardian attack −30% in holy zones; human shields every 20 s',bossId:'exorcist',backdrop:'cathedral'})
});
const BOSS_DATA=Object.freeze({
 crusader:Object.freeze({id:'crusader',name:'The Crusader',sprite:'caballero',art:'bossCrusader',kind:'com',wave:5,ability:'Consecrated Sweep',radius:68,triggerRadius:56,windup:1.5,cooldown:8,damageFactor:.8,description:'Armored boss. Consecrated Sweep marks a fixed 68 px circle for 1.5 s, then deals 80% of its basic attack to guardians and the deployed hero inside. Spread out, use ranged guardians or root the boss to interrupt. Never damages the Altar.'}),
 huntsman:Object.freeze({id:'huntsman',name:'The Grand Huntsman',sprite:'ballestero',art:'bossHuntsman',kind:'com',wave:5,ability:'Hunter’s Mark',radius:38,triggerRadius:180,windup:2,cooldown:8,damageFactor:1.4,range:150,hpFactor:.75,damageScale:.8,description:'Ranged boss. Marks the position of the nearest visible guardian or deployed hero within 180 px. After 2 s, a volley hits targets inside the fixed 38 px circle for 140% basic attack. Cover reduces damage; roots interrupt. No special Altar damage.'}),
 inquisitor:Object.freeze({id:'inquisitor',name:'The Frost Inquisitor',sprite:'clerigo',art:'bossInquisitor',kind:'com',wave:5,ability:'Glacial Prison',radius:55,triggerRadius:180,windup:2,cooldown:12,damageFactor:.6,freezeDuration:3,description:'Armored melee boss. Marks the densest nearby cluster of guardians or deployed Warlord. After 2 s, deals 60% basic attack within 55 px and freezes victims for 3 s. Roots interrupt the cast. Never freezes or damages the Altar with this ability.'}),
 paladin:Object.freeze({id:'paladin',name:'The Iron Paladin',sprite:'comandante',art:'bossPaladin',kind:'com',wave:5,ability:'Molten Judgment',radius:65,triggerRadius:80,windup:2,cooldown:12,damageFactor:1.2,burnGround:5,description:'Armored melee boss. After 2 s, strikes a fixed 65 px area for 120% basic attack and leaves burning ground for 5 s. Roots interrupt; the strike and residual ground never damage the Altar.'}),
 exorcist:Object.freeze({id:'exorcist',name:'The High Exorcist',sprite:'clerigo',art:'bossExorcist',ascendedArt:'bossExorcistAscended',kind:'com',wave:5,ability:'Divine Purge',radius:65,triggerRadius:180,windup:2,cooldown:12,damageFactor:1.5,cluster:true,ascension:true,description:'Marks the densest nearby guardian cluster: after 2 s, deals 150% basic attack within 65 px. Roots interrupt. At 50% HP permanently ascends: +25% attack, +20% movement, 8 s cooldown. Never damages the Altar with Divine Purge.'})
});
/* Regional enemies may define exclusive optional art. Counts replace ordinary slots, never add to them. */
const REGIONAL_ENEMIES=Object.freeze({
 pathfinder:Object.freeze({n:'Pathfinder',spr:'soldado',art:'forestPathfinder',hp:.65,dmg:.75,sp:1.65,r:10,region:'forest',firstWave:1,counts:Object.freeze([1,1,1,2,2]),brambleImmune:true,marker:'#e4c78b',badge:'P',description:'Fast scout. Ignores the 30% Brambles walking penalty, but roots and spell slows still apply.'}),
 ranger:Object.freeze({n:'Forest Ranger',spr:'ballestero',art:'forestRanger',hp:.8,dmg:.85,sp:1.05,r:11,range:150,region:'forest',firstWave:2,counts:Object.freeze([0,1,1,2,2]),seekCover:true,coverSearch:115,marker:'#91dba8',badge:'R',description:'Seeks nearby Cover when it can fire from there. Receives the ordinary 25% projectile protection while inside. Does not retreat endlessly or ignore taunts.'}),
 purifier:Object.freeze({n:'Forest Purifier',spr:'incendiario',art:'forestPurifier',hp:1,dmg:.95,sp:.8,r:12,range:120,region:'forest',firstWave:3,counts:Object.freeze([0,0,1,1,2]),ignoreCover:true,marker:'#ffb477',badge:'F',description:'Incendiary ranged attacker. Its flaming bolts ignore Cover protection but not other defenses. Attacks guardians and the Altar normally, without the Arsonist triple damage.'}),
 frostSentinel:Object.freeze({n:'Frost Sentinel',spr:'caballero',art:'frozenSentinel',hp:2.1,dmg:1.05,sp:.65,r:12,armor:true,region:'frozen',firstWave:1,counts:Object.freeze([1,1,1,2,2]),slowResistance:.5,marker:'#a9d8f4',badge:'S',description:'Armored tank. Halves the strength of spell slowing effects; roots and freezes still stop it.'}),
 iceMarksman:Object.freeze({n:'Ice Marksman',spr:'ballestero',art:'frozenMarksman',hp:.8,dmg:.9,sp:.9,r:11,range:150,region:'frozen',firstWave:2,counts:Object.freeze([0,1,1,2,2]),blizzardImmune:true,marker:'#b5f4ff',badge:'I',description:'Ranged specialist. Retains full 150 px reach during a blizzard.'}),
 frostHerald:Object.freeze({n:'Frost Herald',spr:'clerigo',art:'frozenHerald',hp:.9,dmg:.7,sp:.8,r:11,region:'frozen',firstWave:3,counts:Object.freeze([0,0,1,1,2]),pulseRadius:85,pulseCooldown:6,pulseDuration:2,pulseSlow:.3,marker:'#aeb8ff',badge:'H',description:'Melee support. Every 6 s, chills nearby guardians and deployed Warlord within 85 px, reducing walking speed by 30% for 2 s. Does not stack or freeze.'}),
 ashenVanguard:Object.freeze({n:'Ashen Vanguard',spr:'caballero',art:'ashenVanguardArt',hp:1.9,dmg:1.1,sp:.75,r:12,armor:true,region:'ashen',firstWave:1,counts:Object.freeze([1,1,1,2,2]),fireGroundImmune:true,marker:'#e7a376',badge:'V',description:'Armored infantry. Immune to permanent and temporary burning ground, not other fire attacks.'}),
 emberMarksman:Object.freeze({n:'Ember Marksman',spr:'ballestero',art:'emberMarksmanArt',hp:.85,dmg:.9,sp:.95,r:11,range:150,region:'ashen',firstWave:2,counts:Object.freeze([0,1,1,2,2]),burnDuration:3,burnRate:.01,marker:'#ff965c',badge:'E',description:'Ranged incendiary bolts apply a nonstacking burn on damage: 1% maximum HP per second for 3 seconds. No burn on the Altar.'}),
 cinderPriest:Object.freeze({n:'Cinder Priest',spr:'clerigo',art:'cinderPriestArt',hp:.95,dmg:.75,sp:.85,r:11,region:'ashen',firstWave:3,counts:Object.freeze([0,0,1,1,2]),buffRadius:100,buffCooldown:8,buffDuration:4,buffFactor:1.25,marker:'#f4ca87',badge:'C',description:'Melee support. Every 8 s, boosts nearby human allies within 100 px by 25% attack for 4 s. Does not stack or affect itself.'}),
 sanctifiedTemplar:Object.freeze({n:'Sanctified Templar',spr:'caballero',art:'catTemplar',hp:2.0,dmg:1.05,sp:.7,r:12,armor:true,region:'cathedral',firstWave:1,counts:Object.freeze([1,1,1,2,2]),directResist:.25,marker:'#f1d7a4',badge:'T',description:'Armored infantry. Takes 25% less damage from direct Sorcerer spells and damaging Warlord abilities; ordinary attacks and damage over time unaffected.'}),
 holyInquisitor:Object.freeze({n:'Holy Inquisitor',spr:'ballestero',art:'catInquisitor',hp:.85,dmg:.95,sp:.95,r:11,range:150,region:'cathedral',firstWave:2,counts:Object.freeze([0,1,1,2,2]),attackSlow:.2,slowDuration:4,marker:'#d4c2ff',badge:'I',description:'Ranged bolts that deal HP damage reduce the target’s attack rate by 20% for 4 s. Refreshes, never stacks. No effect on the Altar.'}),
 divineHierophant:Object.freeze({n:'Divine Hierophant',spr:'clerigo',art:'catHierophant',hp:1,dmg:.75,sp:.8,r:11,region:'cathedral',firstWave:3,counts:Object.freeze([0,0,1,1,2]),reviveRadius:110,reviveFactor:.4,marker:'#f5d99b',badge:'H',description:'Once per battle, revives a fallen human within 110 px and dead no more than 8 s, with 40% max HP. Cannot revive bosses, Hierophants or previously revived enemies. No duplicate souls or kills.'})
});
const BASE = {
  W:{ hp:144, dmg:6, cd:1.0, range:22,  x:250, guard:110, move:55 },   // zombi: triple de vida y patrulla
  A:{ hp:20,  dmg:5, cd:0.9, range:240, x:170, ranged:true },
  M:{ hp:22,  dmg:8, cd:1.7, range:190, x:105, splash:70, ranged:true },
  N:{ hp:30,  dmg:0, cd:1.2, range:160, x:110, support:true },          // nigromante: área donde raises skeletons (de cualquier humano que muera ahí)
  B:{ hp:28,  dmg:0, cd:2.0, range:120, x:150, support:true },          // banshee: aura que potencia
  L:{ hp:30,  dmg:7, cd:0.8, range:22,  x:0, guard:220, move:90 },
  K:{ hp:66,  dmg:3, cd:0.9, range:22,  x:0, guard:200, move:70 },      // esqueleto levantado: triple de vida, la mitad de daño
};
const NAMES = { W:'Zombie', A:'Wraith', M:'Dragon', N:'Necromancer', B:'Banshee', L:'Werewolf', K:'Skeleton' };
const USPR = { W:'zombi', A:'espectro', M:'dragon', N:'nigromante', B:'banshee', L:'lobo', K:'esqueleto' };
const KIND = {
  sol:{ n:'Soldier',     spr:'soldado',     hp:1,   dmg:1,   sp:1,    r:11 },
  bal:{ n:'Crossbowman',  spr:'ballestero',  hp:.7,  dmg:.8,  sp:1,    r:11, range:150 },
  cab:{ n:'Knight',   spr:'caballero',   hp:2.2, dmg:1.2, sp:.65,  r:12, armor:true },
  jin:{ n:'Rider',      spr:'jinete',      hp:.6,  dmg:.8,  sp:2.1,  r:12 },
  cle:{ n:'Cleric',     spr:'clerigo',     hp:.8,  dmg:.5,  sp:.6,   r:11, healer:true },
  ant:{ n:'Arsonist', spr:'incendiario', hp:.8,  dmg:1,   sp:1.25, r:11, arson:true },
  com:{ n:'The Crusader',  spr:'comandante',  hp:14,  dmg:2.2, sp:.6,   r:22, boss:true },
  ...REGIONAL_ENEMIES,
};
function waveInfo(w){
  const boss = w % 5 === 0;
  const n = boss ? 5 + w : Math.round(6 + w * 2.6);
  const table = [['sol', 6]];
  if (w >= 2) table.push(['cab', w >= 5 ? 2 : 1]);
  if (w >= 3) table.push(['bal', 2], ['cle', 1]);
  if (w >= 4) table.push(['jin', 2]);
  if (w >= 6) table.push(['ant', 1.5]);
  return { boss, n, table, hp:HUM.hp * Math.pow(HUM.grow, Math.min(4,w-1)) * Math.pow(HUM.lateGrow,Math.max(0,w-5)), dmg:HUM.dmg + w * HUM.dmgW, sp:30 + w * 2, armor:2 + Math.floor(w / 3) };
}
const HUM = Object.freeze({ hp:20, grow:1.46, lateGrow:1.32, dmg:6.5, dmgW:1.95 }); // fuerza de los humans (ajustada con partidas simuladas)
const FOE_NOTE = { sol:'Melee', bal:'Range: 150 px', cab:'Armor reduces damage per hit', jin:'Very fast', cle:'Heals nearby humans', ant:'Ignores monsters, ×3 Altar damage', com:'Armored boss',...Object.fromEntries(Object.entries(REGIONAL_ENEMIES).map(([id,d])=>[id,d.description])) };
const TAC_ROLES={W:['Tank · Melee','Intercepts humans in its patrol radius.'],A:['Ranged · Spectral','Fires spectral projectiles.'],M:['Ranged · Area damage','Fireballs damage enemies near the impact.'],N:['Support · Summoner','Raises skeletons when humans fall nearby.'],B:['Support · Aura','Empowers nearby monsters with damage and attack speed.'],L:['Melee · Temporary','Fast hunter summoned for this wave.'],K:['Melee · Temporary','Raised by a necromancer for this wave.']};
const BESTIARY_LORE={
 W:{title:'The restless sentinel',lore:'Once a watchman of the living kingdom, this guardian still remembers the gate it failed to defend. The souls beneath the altar have given its stubborn body a second duty.',tactic:'Place near the front. Its patrol radius is larger than its melee reach.'},
 A:{title:'Echo of a lost soul',lore:'A fragment of a forgotten spirit, bound to the valley by a promise that outlived its name. It has no need of a bow; its anger takes the shape of spectral bolts.',tactic:'Deploy behind sturdy guardians. Its long reach lets it attack from safety.'},
 M:{title:'Ember of the abyss',lore:'Born in the furnaces beneath the underworld, this small dragon carries a coal from the first infernal flame. Even its smallest breath can scatter a human formation.',tactic:'Fireballs damage enemies near their impact. Aim for clustered waves with its positioning.'},
 N:{title:'Keeper of the unquiet dead',lore:'The keeper of forgotten burial rites learned to hear the names of souls that refused to leave. Every fallen invader becomes a possibility rather than an ending.',tactic:'Place where humans are likely to die within its summoning radius.'},
 B:{title:'The mournful chorus',lore:'Her song is the echo of a ruined kingdom. To the living it is a warning; to the dead it is a rallying cry.',tactic:'Cover several attacking guardians with her aura; only the strongest overlapping aura applies.'},
 L:{title:'Hunter of the moonless night',lore:'An ancient curse follows this creature through the valley. The spell of Howl binds its hunger to the altar for the duration of the map.',tactic:'Map-bound melee guardian with wide patrol. Uses no army slots. Two living equal-rank wolves fuse automatically.'},
 K:{title:'Bones in borrowed service',lore:'The bones of the defeated rise under a necromancer’s command. Their former loyalties are dust, their new duty carved into their marrow.',tactic:'Temporary melee summon; its strength depends on the necromancer and the wave.'}
};
const MAGIC_MAX=100,MAGIC_REGEN=2,MAGIC_SLOW=.3,MAGIC_DRAW_MS=4000,MAGIC_AIM_MS=2000,MAGIC_RECOVERY_MS=3000;
const SPELL_DATA=Object.freeze({
 fire:{mana:25,cd:8,r:60,target:'area',damage:28,perTwoWaves:2,implemented:true},barrier:{mana:30,cd:18,r:28,target:'ally',hpFraction:.5,duration:7,implemented:true},
 lightning:{mana:20,cd:6,r:90,target:'enemy',damage:[24,18,12],implemented:true},grasp:{mana:20,cd:12,r:62,target:'area',duration:2.5,implemented:true},
 frost:{mana:30,cd:14,r:80,target:'area',duration:4,slow:.5,implemented:true},harvest:{mana:35,cd:25,r:75,target:'area',duration:5,bonusCap:4,implemented:true}
});
const MASTERY_RULES=Object.freeze({2:{xp:8,cost:15},3:{xp:20,cost:30}});
const MASTERY_EVOLUTIONS=Object.freeze({
 fire:{2:'Hellfire · +30% damage, radius 70',3:'Eternal Inferno · radius 85, burning field: 6 damage/s for 4s'},
 barrier:{2:'Spectral Aegis · +30% absorption',3:'Soul Bastion · nearby guardians gain 25% max HP shields'},
 lightning:{2:'Storm Chain · fourth target (8 damage)',3:'Thunder Requiem · fourth strike deals 18 damage'},
 grasp:{2:'Grave Bind · +0.5s root',3:'Sepulchral Grip · 35% slow for 2s after root'},
 frost:{2:'Deep Winter · +1s slow',3:'Absolute Zero · initial 1s freeze (bosses 0.5s)'},
 harvest:{2:'Soul Collector · up to 5 extra souls',3:'Reaper’s Tribute · up to 6 extra souls'}
});
function masterySpell(id,tier=masteryTier(id)){
 const base=SPELL_DATA[id],d={...base,tier};
 if(tier>=2){
  if(id==='fire'){d.r=70;d.damageScale=1.3;}
  if(id==='barrier')d.hpFraction=base.hpFraction*1.3;
  if(id==='lightning')d.damage=[...base.damage,tier>=3?18:8];
  if(id==='grasp')d.duration=base.duration+.5;
  if(id==='frost')d.duration=base.duration+1;
  if(id==='harvest')d.bonusCap=base.bonusCap+tier-1;
 }
 if(tier>=3){
  if(id==='fire'){d.r=85;d.burnDuration=4;d.burnDps=6;}
  if(id==='barrier'){d.splashShield=.25;d.splashRange=80;}
  if(id==='grasp'){d.afterSlow=.35;d.afterDuration=2;}
  if(id==='frost'){d.freezeDuration=1;d.bossFreezeDuration=.5;}
 }return d;
}
function masteryFireDamage(d,wave){return classDamage(Math.round((d.damage+d.perTwoWaves*Math.floor(Math.max(0,classWave(wave)-1)/2))*(d.damageScale||1)),wave);}
function masteryLightningDamage(d,wave){return d.damage.map(value=>classDamage(value,wave));}
function masteryBurnDamage(d,wave){return Math.round(d.burnDps*classDamageFactor(wave)*10)/10;}
const SPELL_UNLOCKS=Object.freeze({
 fire:{kind:'starter'},
 barrier:{kind:'wave',wave:1},
 lightning:{kind:'wave',wave:3},
 grasp:{kind:'wave',wave:5},
 frost:{kind:'scroll',price:18,title:'Scroll of Eternal Winter'},
 harvest:{kind:'scroll',price:24,title:'Scroll of the Soul Collector'}
});
const GRIMOIRE_LORE=Object.freeze({
 fire:{school:'PYROMANCY',lore:'A spark stolen from the furnaces beneath the world. One breath turns the valley into an inferno.',ink:'#8c3a22',art:'fire'},
 barrier:{school:'SPECTRAL MAGIC',lore:'Bind the wandering dead into a shell of pale light. Let their devotion bear the blows meant for your guardian.',ink:'#17627a',art:'barrier'},
 lightning:{school:'ELECTROMANCY',lore:'Call the storm that never sees the sky. Its hunger leaps from one mortal heartbeat to the next.',ink:'#355d8b',art:'lightning'},
 grasp:{school:'NECROMANCY',lore:'The earth remembers those buried beneath it. Their hands rise to hold the living in place.',ink:'#67447c',art:'grasp'},
 frost:{school:'CRYOMANCY',lore:'A breath from the deepest crypt silences the warmth of flesh. Even the bravest advance becomes a crawl.',ink:'#286682',art:'frost'},
 harvest:{school:'SOUL MAGIC',lore:'Inscribe the debtor’s mark upon the living. When their last breath escapes, the altar collects its due.',ink:'#3d6841',art:'harvest'}
});
function grimoireProperties(id,d,wave=1){
 const stats=[['Mana',d.mana+' MP'],['Cooldown',d.cd+' s'],['Target',d.target==='ally'?'Guardian':d.target==='enemy'?'Human':'Area']];
 let effect='';
 if(id==='fire'){const dmg=masteryFireDamage(d,wave);stats.push(['Radius',d.r+' px'],['Damage',dmg+''],['Armor','Ignored']);if(d.burnDuration)stats.push(['Burn',masteryBurnDamage(d,wave)+' DPS · '+d.burnDuration+'s']);effect='Instant damage to humans in the circle. No friendly fire. Damage increases every two waves, with additional power from wave 4 onward.';}
 if(id==='barrier'){stats.push(['Absorption',Math.round(d.hpFraction*100)+'% max HP'],['Duration',d.duration+' s'],['Recast','Refresh']);effect='A shield absorbs incoming melee and projectile damage before health. Recasting replaces the shield.';}
 if(id==='lightning'){stats.push(['Damage',masteryLightningDamage(d,wave).join(' / ')],['Max targets',String(d.damage.length)],['Jump range',d.r+' px']);effect='Strikes the chosen human and jumps to nearby living enemies. Ignores physical armor. No repeat targets.';}
 if(id==='grasp'){stats.push(['Radius',d.r+' px'],['Root',d.duration+' s'],['Damage','None']);effect='Prevents movement, not attacks or healing. Forced displacement remains possible.';}
 if(id==='frost'){stats.push(['Radius',d.r+' px'],['Slow',Math.round(d.slow*100)+'%'],['Duration',d.duration+' s']);effect='Reduces movement speed. The strongest slow applies; slowing effects do not multiply.';}
 if(id==='harvest'){stats.push(['Radius',d.r+' px'],['Mark',d.duration+' s'],['Bonus cap','+'+d.bonusCap+' souls']);effect='Each marked human that dies grants one extra soul, up to the cap per cast. Overlapping marks replace one another.';}
 return {stats,effect};
}
const RUNE_DEFS=[
{id:'fire',name:'Infernal Fire',color:'#ff9b56',closed:true,points:[[.18,.83],[.5,.17],[.82,.83],[.18,.83]],hint:'Draw a triangle, closing the three sides.'},
{id:'barrier',name:'Soul Barrier',color:'#57def5',closed:true,points:Array.from({length:65},(_,i)=>[.5+.34*Math.sin(i*Math.PI/32),.5-.34*Math.cos(i*Math.PI/32)]),hint:'Draw a circle. Join the ends.'},
{id:'lightning',name:'Chain Lightning',color:'#abdfff',closed:false,points:[[.66,.12],[.28,.46],[.68,.46],[.32,.87]],hint:'Draw a lightning bolt without lifting.'},
{id:'grasp',name:"Death's Grasp",color:'#b8a1ef',closed:false,points:[[.16,.18],[.5,.82],[.84,.18]],hint:'Draw a V in either direction.'},
{id:'frost',name:'Frost Nova',color:'#b7e9ff',closed:true,points:[[.18,.18],[.82,.18],[.82,.82],[.18,.82],[.18,.18]],hint:'Draw a square. Close the four sides.'},
{id:'harvest',name:'Soul Harvest',color:'#91dba5',closed:false,points:Array.from({length:65},(_,i)=>{const t=i/64,a=t*Math.PI*3.1,r=.035+.39*t;return [.5+Math.cos(a)*r,.5+Math.sin(a)*r];}),hint:'Draw a spiral of roughly one and a half turns.'}];
const CLASS_BALANCE=Object.freeze({startAfter:3,damagePerWave:.18,healthPerWave:.12,maxWave:10});
function classWave(w){return Number.isFinite(w)?Math.max(1,Math.min(CLASS_BALANCE.maxWave,Math.floor(w))):1;}
function classDamageFactor(w){return 1+Math.max(0,classWave(w)-CLASS_BALANCE.startAfter)*CLASS_BALANCE.damagePerWave;}
function classDamage(value,w){return Math.round(value*classDamageFactor(w));}
const HUNTSMAN_CONFIG=Object.freeze({
 title:'The Beast of the Blackwood',limit:55,limits:Object.freeze({easy:55,normal:55,veteran:45,hard:35,nightmare:35}),
 transform:.30,arrival:1.5,phaseChange:1,range:122.5,phase2Range:137.5,retreatRange:65,retreatBudget:55,move:1.8,phase2Move:2.1,
 shot:Object.freeze({name:'Hunter Shot',windup:.95,radius:24,damage:.85}),
 pierce:Object.freeze({name:'Piercing Shot',windup:2,radius:9,damage:2.05,secondary:.5}),
 cross:Object.freeze({name:'Crossfire',windup:2.2,radius:28,damage:1.15,offset:55}),
 mark:Object.freeze({name:"Hunter's Mark",windup:2,radius:38,damage:1.55}),
 trap:Object.freeze({name:'Iron Trap',windup:1.25,radius:36,damage:.55,delay:1.0,lifetime:5}),
 veil:Object.freeze({duration:3,period:12,reduction:.65}),
 counter:Object.freeze({name:'Counter Shot',windup:1.65,radius:27,damage:1.65}),
 rapid:Object.freeze({name:'Rapid Volley',windup:1.7,radius:30,damage:1.35,offset:48}),
 hop:Object.freeze({trigger:55,distance:52,duration:.38,period:8,phase2Period:7}),
 duel:Object.freeze({gap:.24,phase2Gap:.20,rest:1.15,phase2Rest:1.0,aim:.12,speed:185,radius:5,damage:.65,offsets:Object.freeze([0,-10,10])}),
 arena:Object.freeze({top:.28,bottom:.78,side:24}),
 snare:Object.freeze({radius:24,delay:.65,lifetime:6,stun:1.2,max:3}),
 hybrid:Object.freeze({minBursts:2,initialDelay:4.5,period:6,phase2Period:5.5,resume:.65}),
 parryWindow:.4,parryRecovery:1.8,perfectRecovery:1,
 attackRecovery:.48,phase2Recovery:.38,markPeriod:8,trapPeriod:10,piercePeriod:7,crossPeriod:11,rapidPeriod:5.5,rageWindup:2.5,rageSpeed:260,siegeWindup:1.6
});
const REGIONAL_RELICS=Object.freeze([
 Object.freeze({id:'fallenHeart',region:'valley',n:'Heart of the Fallen',ic:'♥',regionalArt:0,d:'Once per battle, the first fallen permanent guardian revives at 40% HP.'}),
 Object.freeze({id:'huntersFang',region:'forest',n:"Hunter's Fang",ic:'✦',regionalArt:1,d:'Guardian attacks deal 30% extra damage to enemies below 25% HP.'}),
 Object.freeze({id:'eternalFrost',region:'frozen',n:'Eternal Frost',ic:'❄',regionalArt:2,d:'Every 15 s, slow all humans by 30% for 3 s.'}),
 Object.freeze({id:'emberCrown',region:'ashen',n:'Crown of Embers',ic:'♨',regionalArt:3,d:'Each permanent guardian’s first fall per battle deals 20% of its max HP as area damage within 55 px.'}),
 Object.freeze({id:'fallenHalo',region:'cathedral',n:'The Fallen Halo',ic:'◉',regionalArt:4,d:'Once per battle, at or below 30% Altar HP, living guardians gain 50% damage and attack rate for 8 s.'})
]);
const RELICS = [
  { n:'Volcano Heart', art:0, ic:'✹', d:'Dragons deal +60% damage and have larger explosions.' },
  { n:'Ancient Tomb', art:1,     ic:'✝', d:'Start with a ★★ Zombie.' },
  { n:'Soul Eye', art:2,      ic:'◉', d:'Hold one extra symbol and gain +2 souls per soul line.' },
  { n:'Forbidden Grimoire', art:3,ic:'▤', d:'Draw 4 cards per wave instead of 3.' },
  { n:'Ancestral Altar', art:4,   ic:'⌂', d:'The Altar gains +3 segments and restores 1 after each wave.' },
  { n:'Earth Stone (inactive)', art:5,ic:'▲', d:'Temporarily disabled while terrain is paused.', disabled:true },
  ...REGIONAL_RELICS,
];
const BLESS = [
  { n:'Ectoplasm',      ic:'☁', d:'Wraiths fire 40% faster.' },
  { n:'Tough Flesh',      ic:'✚', d:'Zombies gain 60% more HP.' },
  { n:'Ancient Fire',   ic:'✹', d:'Dragons deal 50% more damage.' },
  { n:'Soul Harvest',ic:'◉', d:'Soul lines grant double souls.' },
  { n:'Full Moon',      ic:'☾', d:'+1 free spin each preparation phase.' },
  { n:'Steady Claws',   ic:'✋', d:'Hold one extra symbol.' },
  { n:'Fortified Altar', ic:'⌂', d:'Altar gains +2 segments and is fully restored.' },
  { n:'Necromancy',     ic:'★', d:'Merges require 2 matching monsters instead of 3.' },
];
const bonesDmg = (wave=S.wave) => 18 + 7 * wave, quakeDmg = (wave=S.wave) => 8 + 3 * wave, batDps = (wave=S.wave) => 6 + 2 * wave;
const CARDS = {
  rugido:  { n:'Dragon Roar', ic:'≫', t:'sup', d:()=>'Your monsters attack twice as fast for 5 s.' },
  manos:   { n:'Earth Hands',ic:'✋', t:'ctl', aim:75, d:()=>'Humans in the area are rooted for 3 s.' },
  huesos:  { n:'Bone Rain',  ic:'✹', t:'atk', aim:60, d:(wave)=>`${bonesDmg(wave)} area damage. Ignores armor.` },
  festin:  { n:'Feast',            ic:'❦', t:'sup', d:()=>'Your monsters heal 60% HP; fallen monsters revive with 40%.' },
  aullido: { n:'Howl',           sp:'lobo', t:'sum', aim:20, d:()=>'Summon a Wolf for this map without using an army slot. Two living wolves of equal rank fuse automatically. Each copy is consumed once per map.' },
  ofrenda: { n:'Offering',           ic:'⌂', t:'sup', d:()=>'The Altar restores 2 segments.' },
  niebla:  { n:'Mist',            ic:'≈', t:'ctl', d:()=>'Humans move 60% slower for 6 s.' },
  temblor: { n:'Earthquake',           ic:'⌁', t:'atk', d:(wave)=>`${quakeDmg(wave)} damage to all humans. Ignores armor.` },
  eclipse: { n:'Eclipse',           ic:'◐', t:'atk', d:()=>'All humans lose 30% of current HP.' },
  murcielagos:{ n:'Bats',    ic:'⋀', t:'atk', aim:65, d:(wave)=>`Deal ${batDps(wave)} damage per second in an area for 5 s.` },
  cripta:  { n:'Expanded Crypt',   ic:'▣', t:'sup', prep:true, d:()=>'Preparation: +1 field capacity for the rest of the run.' },
  cosecha: { n:'Harvest',           sp:'alma', t:'sup', d:()=>'Gain 1 soul for each human on the field.' },
};
const MARTIAL_RULES=Object.freeze({startRage:20,maxRage:100,basicRage:6,damageRage:.25});
const JUGGERNAUT_RULES=Object.freeze({
 taunt:Object.freeze({name:"Death's Challenge",cost:15,cd:12,radius:130,duration:4,bossDuration:2}),
 retaliation:Object.freeze({chance:15,increment:5,maxChance:65,damage:24,radius:55,cd:.65}),
 skin:Object.freeze({name:'Iron Skin',key:'G',code:'KeyG',cost:20,cd:18,duration:5,reduction:.60})
});
const MARTIAL_SKILLS=Object.freeze({
 cleave:Object.freeze({name:"Executioner's Cleave",key:'E',code:'KeyE',cost:20,cd:5,radius:64,arc:Math.PI*2/3,damage:36}),
 storm:Object.freeze({name:'Bloodstorm',key:'R',code:'KeyR',cost:40,cd:12,radius:55,duration:2,interval:.5,damage:10,pulses:4}),
 charge:Object.freeze({name:'Shadow Charge',key:'Space',code:'Space',cost:10,cd:5,distance:100,duration:.22}),
 cry:Object.freeze({name:'War Cry',key:'F',code:'KeyF',cost:30,cd:15,radius:100,duration:6,damageBonus:.25,speedBonus:.20}),
 rend:Object.freeze({name:'Soul Rend',cost:30,cd:8,radius:76,arc:Math.PI*2/3,damage:55,bossMultiplier:1.30}),
 pulse:Object.freeze({name:'Dread Pulse',cost:25,cd:10,radius:78,damage:20,knockback:115,dazeDuration:3,dazeSlow:.35}),
 provoke:JUGGERNAUT_RULES.taunt,
 skin:JUGGERNAUT_RULES.skin
});
/* Canonical baseline functions. Neutral context deliberately excludes all run and profile modifiers.
 * In production the Codex uses this same neutral state. Runtime-only hooks return their neutral values. */
const artifactOwned=(id,state)=>Array.isArray(state?.artifacts)&&state.artifacts.includes(id);
const infusionStats=(st,u)=>st; // no infusion in neutral preview
const guardianForgeStats=st=>st; // no progression in neutral preview
const guardianForgeGuard=base=>base;
const balGuardian=st=>st; // no active regional balance plan in neutral preview
const balHeroStats=d=>d; // no active run
const MERGEABLE = ['W','A','M','N','B'];
const WEREWOLF_MULT=Object.freeze([1,2,4]);
const WEREWOLF_NAMES=Object.freeze(['Wolf','Dire Wolf','Werewolf']);
const LV_MULT = [1, 3.2, 10], LV_CD = [1, .85, .7], LV_RANGE = [1, 1.1, 1.2];
const guardOf = (u,state=S) => guardianForgeGuard(BASE[u.type].guard * [1, 1.15, 1.3][u.lvl - 1],u.type,state);
const bansheeBuff = lvl => [.3, .5, .8][lvl - 1];
const skelCap = lvl => [3, 4, 6][lvl - 1];
const BANSHEE_RANGE = [120, 165, 220];
const GUARDIAN_BALANCE_LEVELS=Object.freeze([50,65,75,100]);
const GUARDIAN_BALANCE_PERCENT=(()=>{const q=typeof location==='undefined'?null:new URLSearchParams(location.search).get('guardianPower');const n=Number(q);return GUARDIAN_BALANCE_LEVELS.includes(n)?n:65;})();
function guardianBalancePercent(){return GUARDIAN_BALANCE_PERCENT;}
function guardianBalanceStats(st){const f=guardianBalancePercent()/100;return {...st,hp:Math.max(1,Math.round(st.hp*f)),dmg:Math.round(st.dmg*f)};}
function guardianTraining(u){return Number.isFinite(u?.train)?Math.max(0,Math.min(3,u.train)):0;}
function stats(type, lvl, u, state=S){
  const b = BASE[type], m = LV_MULT[lvl - 1];
  let hp = b.hp * m, dmg = b.dmg * m, cd = b.cd * LV_CD[lvl - 1], splash = (b.splash || 0), range = b.range * LV_RANGE[lvl - 1];
  if (type === 'K') { const f = [1, 2, 3.5][((u && u.nl) || 1) - 1]; hp = (b.hp + 18 * state.wave) * f; dmg = (b.dmg + .8 * state.wave) * f; }
  if (type === 'B') range = BANSHEE_RANGE[lvl - 1];
  if (type === 'W') hp *= state.mods.warHp;
  if (type === 'A') cd /= state.mods.archSpd;
  if (type === 'M') { dmg *= state.mods.mageDmg; splash *= state.mods.splash; }
  if (type === 'L') { const factor=WEREWOLF_MULT[lvl-1]||1;hp = (b.hp + 10 * state.wave)*factor; dmg = (b.dmg + 2 * state.wave)*factor; }
  if (u && u.train) { const factor=1+.5*guardianTraining(u); hp *= factor; dmg *= factor; } // entrenamiento en la reserva: +50% por oleada
  if (u && u.pile > 1) { hp *= u.pile; dmg *= u.pile; } // una pila de 2 pelea como 2 monsters juntos
  if(artifactOwned("bloodfang",state)) dmg*=1.2;
  if(artifactOwned("boneplate",state)) hp*=1.25;
  if(artifactOwned("hourglass",state) && !b.support) cd/=1.2;
  if(artifactOwned("lens",state) && b.ranged) range*=1.15;
  return balGuardian(guardianForgeStats(guardianBalanceStats(infusionStats({ hp:Math.round(hp), dmg:Math.round(dmg), cd, range, splash },u)),type,state),type,lvl,u,state);
}
const INFUSIONS=Object.freeze({
 veil:{name:'Spectral Veil',icon:'◌',color:'#a8c9e1',cost:12,desc:'Untargetable by direct attacks for the first 5 seconds.'},
 bone:{name:'Bone Armor',icon:'⬡',color:'#e0cda3',cost:8,desc:'20% less incoming damage.',reduction:.20},
 fury:{name:'Infernal Fury',icon:'▲',color:'#f38b42',cost:10,desc:'+25% attack damage.',damage:1.25,attackOnly:true},
 speed:{name:'Soul Acceleration',icon:'ϟ',color:'#eac85c',cost:9,desc:'+20% attack / raise speed.',speed:1.20,notBanshee:true},
 blood:{name:'Blood Pact',icon:'♥',color:'#e45b6e',cost:10,desc:'Heal 15% of actual damage dealt.',leech:.15,attackOnly:true},
 sight:{name:'Far Sight',icon:'◎',color:'#75c4c8',cost:7,desc:'+20% attack reach or ability radius.',range:1.20},
 death:{name:"Death's Protection",icon:'✦',color:'#c4a2ef',cost:14,desc:'Survive one lethal hit per wave with 1 HP.'}
});
function infusionCompatible(u,id){const d=Object.hasOwn(INFUSIONS,id)?INFUSIONS[id]:null;return !!(u&&!u.temp&&BASE[u.type]&&d&&(!d.attackOnly||!BASE[u.type].support)&&(!d.notBanshee||u.type!=='B'));}
const HERO_CLASSES=Object.freeze({
 sorcerer:Object.freeze({id:'sorcerer',name:'The Sorcerer',resource:'Mana',maxResource:100,magic:true,combatReady:true}),
 warlord:Object.freeze({id:'warlord',name:'The Warlord',resource:'Rage',maxResource:100,maxHp:300,damage:18,attackInterval:.8,range:32,moveSpeed:100,magic:false,combatReady:true,radius:17,descentDuration:.65,descentRadius:52,descentDamage:24,descentKnockback:55})
});
function classHealthFactor(w){return 1+Math.max(0,classWave(w)-CLASS_BALANCE.startAfter)*CLASS_BALANCE.healthPerWave;}
const TALENT_BRANCHES=Object.freeze({
 berserker:{name:'Berserker',color:'#e38373',nodes:[{name:'Cruel Edge',desc:'+20% basic and Cleave damage'},{name:'Bloodlust',desc:'+2 rage per basic hit'},{name:'Crimson Tempest',desc:'+40% Bloodstorm damage per pulse'}]},
 juggernaut:{name:'Juggernaut',color:'#a7c8df',nodes:[{name:"Death's Challenge",desc:'+20% maximum health; Death’s Challenge is a separate Defense skill (legacy campaigns retain original War Cry taunt)'},{name:'Retaliation',desc:'Equip Retaliation in a combat slot: 15% counter chance, +5 points per failed eligible hit up to 65%; 24 area damage'},{name:'Iron Skin',desc:'Equip doctrine Iron Skin in a combat slot: 60% damage reduction for 5s'}]},
 commander:{name:'Commander',color:'#e7c27f',nodes:[{name:'Rallying Banner',desc:'+30% War Cry radius'},{name:'Unyielding Legion',desc:'+2s War Cry duration'},{name:'Lord of the Horde',desc:'War Cry +35% damage and +30% attack rate in total'}]}
});
function talentHas(h,id,rank){return h?.build?.branch===id&&h.build.rank>=rank;}
function talentHeroStats(h){
 const d={...HERO_CLASSES.warlord};
 if(talentHas(h,'berserker',1))d.damage=Math.round(d.damage*1.2);
 if(talentHas(h,'juggernaut',1))d.maxHp=Math.round(d.maxHp*1.2);
 d.maxHp=Math.round(d.maxHp*classHealthFactor(h?.wave));d.damage=classDamage(d.damage,h?.wave);d.descentDamage=classDamage(d.descentDamage,h?.wave);
 if(typeof WR31_COMBO!=='undefined'&&WR31_COMBO.active(h))d.range+=WR31_COMBO.rules.rangeBonus;
 return balHeroStats(typeof armoryHeroStats==='function'?armoryHeroStats(d,h):d,h);
}
const SYNERGIES=Object.freeze([
 Object.freeze({id:'boneguard',name:'Boneguard',source:'W',targets:Object.freeze(['A','M']),radius:100,effect:'damageTaken',factor:.85,description:'Wraiths and Dragons within 100 px of a living Zombie take 15% less incoming damage.'}),
 Object.freeze({id:'spectralchoir',name:'Spectral Choir',source:'B',targets:Object.freeze(['A']),radius:'aura',effect:'attackRate',factor:1.15,description:'Wraiths within a living Banshee’s aura attack 15% faster, in addition to the normal aura.'}),
 Object.freeze({id:'ashritual',name:'Ash Ritual',source:'M',targets:Object.freeze(['N']),radius:110,effect:'raiseCooldown',factor:.75,description:'Necromancers within 110 px of a living Dragon have a 25% shorter cooldown after raising a skeleton. The normal summon cap and death-radius requirement remain.'}),
 Object.freeze({id:'graveescort',name:'Grave Escort',source:'W',targets:Object.freeze(['N']),radius:95,effect:'summonAnchor',corpseRadius:90,anchorOffset:28,description:'Skeletons raised near a living, unfrozen Zombie receive a patrol home just behind it, provided the corpse is nearby. They still spawn on the corpse, walk normally and count toward the existing summon cap. Experimental.'})
]);
const BOSS_LAB_CONFIG=Object.freeze({crusader:Object.freeze({
 id:'crusader', title:'The Last Bastion of Mankind', limit:45, limits:Object.freeze({easy:45,normal:45,veteran:35,hard:25,nightmare:25}), transform:.30,
 arrival:1.8, transformation:1.0, shieldDuration:2.2, shieldReduction:.55,
 attackInterval:.95, phase2Interval:.68, moveFactor:1.35, phase2Move:1.65, attackPower:1.20,
 sweep:Object.freeze({name:'Consecrated Sweep',windup:1.5,radius:68,damage:.8}),
 breaker:Object.freeze({name:'Shield Bash',windup:3,radius:42,damage:0,push:100,pushTime:.35,reach:75,phase1Period:15,phase2Period:10}),
 lastSweep:Object.freeze({name:'Last Stand Sweep',windup:1.1,radius:80,damage:1.1}),
 heavy:Object.freeze({name:'Crushing Blow',windup:2,radius:30,damage:2.8,recovery:3.6,phase2Recovery:3.4}),
 interruptFraction:.08, interruptCooldown:3.5, abilityCooldown:3.8,
 siegeWindup:1.6, rageWindup:2.5, rageSpeed:260, parryWindow:.30
})});
const SHOP_ARTIFACTS=Object.freeze({
 bloodfang:{name:'Bloodfang',icon:'⚔',price:8,kind:'Offense',desc:'All damaging monsters deal 20% more damage.'},
 boneplate:{name:'Boneplate',icon:'⛨',price:8,kind:'Defense',desc:'All monsters gain 25% maximum health.'},
 hourglass:{name:'Crypt Hourglass',icon:'⌛',price:10,kind:'Offense',desc:'Attacking monsters attack 20% more often.'},
 lens:{name:'Spectral Lens',icon:'◈',price:9,kind:'Range',desc:'Ranged monsters gain 15% attack range.'},
 altarstone:{name:'Altar Stone',icon:'✧',price:10,kind:'Altar',desc:'Altar gains 2 segments and restores 2.'},
 spincharm:{name:'Fortune Charm',icon:'⟳',price:14,kind:'Economy',desc:'Gain 1 extra spin now and each future preparation phase.'}
});
function guardianRows(id,wave){const b=BASE[id],state={wave,mods:{warHp:1,archSpd:1,mageDmg:1,splash:1},artifacts:[]};
 return [1,2,3].map(rank=>{const lvl=id==='K'?1:rank,u=id==='K'?{temp:true,nl:rank}:null,s=stats(id,lvl,u,state);const special=b.guard?'Patrol '+fmt(guardOf({type:id,lvl},state))+' px':id==='B'?'Aura +'+fmt(bansheeBuff(rank)*100)+'%':id==='N'?'Max '+skelCap(rank)+' summons':s.splash?'Blast '+fmt(s.splash)+' px':'—';return [id==='K'?'Caster '+rank:id==='L'?WEREWOLF_NAMES[rank-1]:'Rank '+rank,s.hp,b.support?'—':s.dmg,id==='B'?'—':fmt(s.cd)+' s',fmt(s.range)+' px',special]});
}
function firstWave(id,k){return k.region?k.firstWave:Array.from({length:10},(_,i)=>i+1).find(w=>k.boss?waveInfo(w).boss:waveInfo(w).table.some(([x])=>x===id))}

const source="2655fae2198b7a2a7b0e919b95c65ab57ce31c58";
const fmt=n=>String(Math.round(n*100)/100);
const regions=Object.values(BIOME_DATA);
const groups={guardians:'Guardians',humans:'Human Invaders',bosses:'Bosses',spells:'Spells',cards:'Cards',relics:'Relics, Artifacts & Blessings',heroes:'Heroes & Abilities',regions:'Regions'};
const entries=[];
function add(group,id,name,tag,desc,facts,extra={}){entries.push({group,id,name,tag,desc,facts,...extra})}
for(const [id,b] of Object.entries(BASE)){
 const l=BESTIARY_LORE[id],rules=SYNERGIES.filter(r=>r.source===id||r.targets.includes(id));
 add('guardians',id,id==='L'?'Wolf / Dire Wolf / Werewolf':NAMES[id],TAC_ROLES[id][0],TAC_ROLES[id][1]+' '+l.lore,()=>[['Reference balance',guardianBalancePercent()+'% HP / ATK']],{art:USPR[id],rankRows:wave=>guardianRows(id,wave),note:l.tactic+(id==='L'?' Howl merges equal ranks to Tier III; map-bound and capacity-exempt. Each copy is spent once per map.':'')+' Neutral Codex reference before training, relics, progression, stacks, infusions and synergies. '+rules.map(r=>r.name+': '+r.description).join(' ')});
}
for(const [id,k] of Object.entries(KIND)){
 if(k.boss)continue;
 add('humans',id,k.n,k.region?BIOME_DATA[k.region].name:'Standard invader',k.description||FOE_NOTE[id],wave=>{const w=waveInfo(wave);return [['First possible wave',firstWave(id,k)],['HP',fmt(w.hp*k.hp)],['Attack',fmt(w.dmg*k.dmg)],['Nominal speed',fmt(w.sp*k.sp)+' px/s'],['Armor',k.armor?w.armor:0],['Reach',k.range?k.range+' px':'Contact'],['Spawn pool',k.region?(k.counts[wave-1]?'Regional · possible':'Not in regional pool'):(w.table.some(([x])=>x===id)?'Possible':'Not in base pool')]]},{art:k.spr,artNote:k.region?'Base unit portrait · regional art pending':'',region:k.region||'',note:'Normal base wave, before difficulty, invasion recipes or encounter modifiers. Ordinary movement speed varies by ±15%.'});
}
for(const d of Object.values(BOSS_DATA)){
 const region=regions.find(x=>x.bossId===d.id);
 const special=d.id==='huntsman'?HUNTSMAN_CONFIG:d.id==='crusader'?BOSS_LAB_CONFIG.crusader:null;
 add('bosses',d.id,d.name,region.name,special?'Legacy definition: '+d.description:d.description,()=>[['Encounter','Wave '+d.wave],[special?'Legacy ability':'Ability',d.ability],['Windup',d.windup+' s'],['Radius',d.radius+' px'],['Cooldown',d.cooldown+' s'],['Damage',fmt(d.damageFactor*100)+'% ATK'],...(d.freezeDuration?[['Freeze',d.freezeDuration+' s']]:[]),...(d.burnGround?[['Burning ground',d.burnGround+' s']]:[]),...(d.ascension?[['Ascension','50% HP · +25% ATK · +20% speed · 8 s cooldown']]:[])],{art:d.sprite,artNote:'Base unit portrait · official encounter artwork pending',region:region.id,note:special?'Encounter runtime is active outside Academy and momentum/resonance labs; legacy values above are not the active encounter.':'Regional baseline; difficulty and run modifiers may apply.',special:special?Object.entries(special).filter(([k,v])=>v&&v.name&&typeof v.damage==='number').map(([k,v])=>[v.name,v.windup+' s · '+v.radius+' px · '+fmt(v.damage*100)+'% ATK'+(v.push?' · push '+v.push+' px':'')]):null,specialTitle:d.id==='huntsman'?'Encounter R7':'Crusader encounter',specialNote:special?'Transformation: '+fmt(special.transform*100)+'% HP · Difficulty timers: '+Object.entries(special.limits).map(([k,v])=>k+' '+v+' s').join(' / '):null});
}
add('bosses','com','The Crusader · Commander reference','Classic/base kind com','Base kind used by regional boss stamping. This is a reference alias, not a sixth regional boss.',wave=>{const k=KIND.com,w=waveInfo(wave);return [['First possible wave',firstWave('com',k)],['HP',fmt(w.hp*k.hp)],['Attack',fmt(w.dmg*k.dmg)],['Nominal speed',fmt(w.sp*k.sp)+' px/s'],['Armor',w.armor],['Reach','Contact'],['Spawn pool',w.boss?'Possible':'Not in base pool']]},{art:KIND.com.spr,note:'The runtime can stamp this kind into a regional or Crusader encounter.'});
for(const r of RUNE_DEFS){
 const u=SPELL_UNLOCKS[r.id],l=GRIMOIRE_LORE[r.id];
 add('spells',r.id,r.name,l.school,l.lore,(wave,tier)=>{const d=masterySpell(r.id,tier),p=grimoireProperties(r.id,d,wave);return [...p.stats,...(d.splashShield?[['Splash shield',fmt(d.splashShield*100)+'% max HP · '+d.splashRange+' px']]:[]),...(d.afterSlow?[['After-root slow',fmt(d.afterSlow*100)+'% · '+d.afterDuration+' s']]:[]),...(d.freezeDuration?[['Freeze',d.freezeDuration+' s · bosses '+d.bossFreezeDuration+' s']]:[])]},{rune:r.points,color:r.color,effect:(wave,tier)=>grimoireProperties(r.id,masterySpell(r.id,tier),wave).effect,evolutions:MASTERY_EVOLUTIONS[r.id],note:r.hint+' '+(u.kind==='starter'?'Starter spell.':u.kind==='wave'?'Learn after surviving wave '+u.wave+' as Sorcerer.':'Scroll: '+u.price+' souls.')});
}
for(const [id,c] of Object.entries(CARDS))add('cards',id,c.n,({atk:'Attack',ctl:'Control',sup:'Support',sum:'Summon'}[c.t]||c.t),wave=>c.d(wave),()=>[['Timing',c.prep?'Preparation':'Combat'],['Target',c.aim?'Aim · '+c.aim+' px marker':'Automatic']],{card:id,symbol:c.ic||'▤'});
for(const [i,r] of RELICS.entries())add('relics',r.id||'relic-'+i,r.n,r.disabled?'Inactive starting relic':r.region?'Regional relic':'Starting relic',r.d,()=>[['Region',r.region?BIOME_DATA[r.region].name:'—']],{symbol:r.ic,region:r.region||''});
for(const [i,b] of BLESS.entries())add('relics','bless-'+i,b.n,'Blessing',b.d,()=>[],{symbol:b.ic});
add('heroes','summoner',HERO_CLASSES.sorcerer.name,'Summoner · Mana','Draw learned runes and aim spells during combat.',()=>[['Mana',MAGIC_MAX],['Regeneration',MAGIC_REGEN+' / s'],['Cast','Q']],{symbol:'✧',note:'Spell costs and tiers are listed separately.'});
add('heroes','warlord',HERO_CLASSES.warlord.name,'Hero · Rage','Deploy once per wave; legacy movement WASD or arrow keys. Current mouse combat can use a different loadout.',wave=>{const h=talentHeroStats({wave,build:{branch:'none',rank:0}});return [['HP',h.maxHp],['Basic damage',h.damage],['Attack interval',h.attackInterval+' s'],['Movement',h.moveSpeed+' px/s'],['Descent damage',h.descentDamage],['Deploy','Q'],['Starting rage',MARTIAL_RULES.startRage],['Maximum rage',MARTIAL_RULES.maxRage]]},{symbol:'⚔',note:'Neutral reference, without talents, equipment or active balance plan.'});
for(const [id,d] of Object.entries(MARTIAL_SKILLS))add('heroes',id,d.name,'Warlord skill','Base skill definition; talents and equipment may modify it.',wave=>[['Rage',d.cost],['Cooldown',d.cd+' s'],...(d.key?[['Key',d.key]]:[]),...(d.damage!==undefined?[['Damage'+(d.pulses?' / pulse':''),classDamage(d.damage,wave)]]:[]),...(d.pulses?[['Pulses',d.pulses]]:[]),...(d.radius?[['Radius',d.radius+' px']]:[]),...(d.duration?[['Duration',d.duration+' s']]:[]),...(d.distance?[['Dash distance',d.distance+' px']]:[]),...(d.damageBonus?[['Damage bonus','+'+fmt(d.damageBonus*100)+'%'],['Attack rate','+'+fmt(d.speedBonus*100)+'%']]:[]),...(d.reduction?[['Damage reduction',fmt(d.reduction*100)+'%']]:[])],{symbol:'⚔',note:id==='skin'?'Requires Juggernaut rank 3.':id==='charge'?'Briefly invulnerable while dashing.':'Base skill; active loadout and talents may modify it.'});
for(const [id,a] of Object.entries(SHOP_ARTIFACTS))add('relics','artifact-'+id,a.name,'Artifact · '+a.kind,a.desc,()=>[['Base price',a.price+' souls']],{symbol:a.icon,note:'Run-local; route discounts and balance restrictions may apply.'});
for(const [id,d] of Object.entries(INFUSIONS))add('relics','infusion-'+id,d.name,'Guardian infusion',d.desc,()=>[['Base price',d.cost+' souls'],['Compatible',Object.keys(BASE).filter(type=>infusionCompatible({type,temp:!MERGEABLE.includes(type)},id)).map(type=>NAMES[type]).join(', ')]],{symbol:d.icon,note:'One infusion per guardian or stack. Route discounts may apply.'});
for(const [id,b] of Object.entries(TALENT_BRANCHES))for(const [i,n] of b.nodes.entries())add('heroes','talent-'+id+'-'+(i+1),n.name,'Warlord talent · '+b.name+' '+(i+1),n.desc,()=>[['Rank',i+1]],{symbol:'✦'});
for(const r of regions)add('regions',r.id,r.name,'Campaign region',r.terrain,()=>[['Waves',r.firstWave+'–'+r.lastWave],['Regional boss',BOSS_DATA[r.bossId].name],['Modifier',r.modifier]],{symbol:'♜',region:r.id,note:'Reference biome definition.'});
window.InfernalCodexLabData=Object.freeze({source,groups,entries,regions,mastery:MASTERY_RULES,guardianRows});
})();
