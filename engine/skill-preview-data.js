/* GAME.2C.3 — recommendations only, not new classes or combat rules. */
const SKILL_PREVIEW_DATA=Object.freeze({
 warlord:{builds:[
  {id:'berserker',name:'Berserker',role:'Frontline damage',why:'Basic strikes and Cleave build pressure; Bloodstorm benefits at rank III.',trade:'Stay close to enemies; no defensive doctrine bonuses.'},
  {id:'juggernaut',name:'Juggernaut',role:'Protection and survival',why:'Taunt enemies and unlock Retaliation and Iron Skin at higher ranks.',trade:'Doctrine skills require their real combat slot and learned rank.'},
  {id:'commander',name:'Commander',role:'Army support',why:'War Cry strengthens nearby fighting guardians; higher ranks improve its reach and effect.',trade:'Position near eligible allies; less useful when fighting alone.'}
 ],skills:[{id:'cleave',why:'Hit enemies in a forward arc.'},{id:'storm',why:'Repeated damage around the Warlord.'},{id:'charge',why:'Dash in the facing direction and reposition.'}]},
 sorcerer:{builds:[
  {id:'elementalist',name:'Elementalist',role:'Damage and reactions',order:['fire','lightning','frost','grasp','harvest','barrier'],why:'Frost → Lightning or Grasp → Fire can trigger reactions in H3.',trade:'Resource-intensive; aim at the same marked enemies.'},
  {id:'controller',name:'Controller',role:'Battlefield control',order:['frost','grasp','barrier','lightning','fire','harvest'],why:'Slow or root enemies and protect guardians with Barrier.',trade:'Less emphasis on Harvest economy.'},
  {id:'harvester',name:'Harvester',role:'Economy and follow-up',order:['harvest','fire','lightning','grasp','frost','barrier'],why:'Mark groups with Harvest and follow with Fire or Lightning in H3.',trade:'Requires setup and timing; omits Barrier when all six spells are learned.'}
 ],skills:[{id:'fire',why:'Area damage.'},{id:'frost',why:'Slow enemies in an area.'},{id:'lightning',why:'Chain damage from a targeted enemy.'}]}
});
