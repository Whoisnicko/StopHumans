/* HUMAN.BATCH B0: visual clips, separate from gameplay rules. */
(function(root){'use strict';
const dirs=Object.freeze({E:[0,true],SE:[3,true],S:[1,false],SW:[3,false],W:[0,false],NW:[4,false],N:[2,false],NE:[4,true]});
const soldier=Object.freeze({id:'soldado',stride:39,walk:{file:'assets/visual-lab/soldier-faithful-r5-atlas.png',cell:96,count:12},idle:{file:'assets/visual-lab/soldier-idle-r6-atlas.png',cell:96,count:6,fps:3},attack:{file:'assets/visual-lab/soldier-attack-r7-atlas.png',cell:192,count:12,durations:[90,90,100,110,70,45,45,60,90,100,110,90],contact:6},hit:{cell:192,count:6,duration:.15},recovery:{cell:192,count:6,duration:.20},death:{cell:192,count:10,duration:.65}});
// B1 uses the exact original baked atlas pixels. No invented front/rear artwork.
function original(id,style,stride,scale,durations,contact,regional=null){return Object.freeze({id,style,stride,scale,sideOnly:true,sourceArt:true,regional,walk:{cell:96,count:12},idle:{cell:96,count:6,fps:3},attack:{cell:192,count:12,durations,contact},hit:{cell:192,count:6,duration:.15},recovery:{cell:192,count:6,duration:.20},death:{cell:192,count:10,duration:.65}});}
const regional=(id,style,stride,durations,atlas,index)=>original(id,style,stride,1,durations,6,Object.freeze({atlas,index,cells:3}));
const forest='assets/forest-enemies-v40.png',frozen='assets/frozen-enemies-v41.png';
const ashen='assets/ashen-enemies-v43.png',cathedral='assets/cathedral-enemies-v44.png';
const manifest=Object.freeze({sol:soldier,cab:original('caballero','heavy',34,1,[80,90,110,130,90,60,50,60,80,90,130,130],6),bal:original('ballestero','ranged',35,1,[100,120,130,130,100,80,45,100,130,130,150,135],6),jin:original('jinete','mounted',55,1.15,[60,65,75,80,70,50,45,60,80,100,120,195],6),cle:original('clerigo','healer',32,1,[110,100,100,100,80,65,70,100,110,120,130,115],6),ant:original('incendiario','arson',37,1,[60,70,80,90,70,50,45,75,90,100,110,100],6),
pathfinder:regional('forestPathfinder','scout',40,[65,70,85,95,65,45,40,60,80,95,110,115],forest,0),
ranger:regional('forestRanger','ranged',35,[100,110,120,120,100,80,45,90,120,130,140,145],forest,1),
purifier:regional('forestPurifier','fireRanged',35,[100,110,120,130,90,70,50,90,120,130,140,150],forest,2),
frostSentinel:regional('frozenSentinel','heavy',32,[80,90,110,130,90,60,50,60,80,90,130,130],frozen,0),
iceMarksman:regional('frozenMarksman','ranged',35,[100,120,130,130,100,80,45,100,130,130,150,135],frozen,1),
frostHerald:regional('frozenHerald','healer',32,[110,100,100,100,80,65,70,100,110,120,130,115],frozen,2),
ashenVanguard:regional('ashenVanguardArt','heavy',33,[80,90,110,130,90,60,50,60,80,90,130,130],ashen,0),
emberMarksman:regional('emberMarksmanArt','fireRanged',35,[100,110,120,130,90,70,50,90,120,130,140,150],ashen,1),
cinderPriest:regional('cinderPriestArt','healer',32,[110,100,100,100,80,65,70,100,110,120,130,115],ashen,2),
sanctifiedTemplar:regional('catTemplar','heavy',32,[90,100,120,130,80,60,50,60,80,100,130,120],cathedral,0),
holyInquisitor:regional('catInquisitor','ranged',35,[100,120,130,130,100,80,45,100,130,130,150,135],cathedral,1),
divineHierophant:regional('catHierophant','healer',31,[120,120,110,100,80,70,80,110,120,130,140,120],cathedral,2)});
// B6: presentation budgets only; keep original attack/contact and death clips.
const armyTiers=Object.freeze({common:Object.freeze({walkFrames:6,strideVariation:.045,recoil:1.2}),elite:Object.freeze({walkFrames:12,strideVariation:.025,recoil:1.6})});
const eliteKinds=Object.freeze(['cab','jin','frostSentinel','ashenVanguard','sanctifiedTemplar','holyInquisitor','divineHierophant']);
const api={dirs,manifest,armyTiers,eliteKinds};if(typeof module!=='undefined')module.exports=api;else root.HumanAnimData=api;
})(typeof globalThis!=='undefined'?globalThis:this);
