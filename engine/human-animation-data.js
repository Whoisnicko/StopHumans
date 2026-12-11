/* HUMAN.BATCH B0: visual clips, separate from gameplay rules. */
(function(root){'use strict';
const dirs=Object.freeze({E:[0,true],SE:[3,true],S:[1,false],SW:[3,false],W:[0,false],NW:[4,false],N:[2,false],NE:[4,true]});
const soldier=Object.freeze({id:'soldado',stride:39,walk:{file:'assets/visual-lab/soldier-faithful-r5-atlas.png',cell:96,count:12},idle:{file:'assets/visual-lab/soldier-idle-r6-atlas.png',cell:96,count:6,fps:3},attack:{file:'assets/visual-lab/soldier-attack-r7-atlas.png',cell:192,count:12,durations:[90,90,100,110,70,45,45,60,90,100,110,90],contact:6},hit:{cell:192,count:6,duration:.15},recovery:{cell:192,count:6,duration:.20},death:{cell:192,count:10,duration:.65}});
// B1 uses the exact original baked atlas pixels. No invented front/rear artwork.
function original(id,style,stride,scale,durations,contact){return Object.freeze({id,style,stride,scale,sideOnly:true,sourceArt:true,walk:{cell:96,count:12},idle:{cell:96,count:6,fps:3},attack:{cell:192,count:12,durations,contact},hit:{cell:192,count:6,duration:.15},recovery:{cell:192,count:6,duration:.20},death:{cell:192,count:10,duration:.65}});}
const manifest=Object.freeze({sol:soldier,cab:original('caballero','heavy',34,1,[80,90,110,130,90,60,50,60,80,90,130,130],6),bal:original('ballestero','ranged',35,1,[100,120,130,130,100,80,45,100,130,130,150,135],6),jin:original('jinete','mounted',55,1.15,[60,65,75,80,70,50,45,60,80,100,120,195],6),cle:original('clerigo','healer',32,1,[110,100,100,100,80,65,70,100,110,120,130,115],6),ant:original('incendiario','arson',37,1,[60,70,80,90,70,50,45,75,90,100,110,100],6)});
const api={dirs,manifest};if(typeof module!=='undefined')module.exports=api;else root.HumanAnimData=api;
})(typeof globalThis!=='undefined'?globalThis:this);
