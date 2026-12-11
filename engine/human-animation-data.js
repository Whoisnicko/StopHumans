/* HUMAN.BATCH B0: visual clips, separate from gameplay rules. */
(function(root){'use strict';
const dirs=Object.freeze({E:[0,true],SE:[3,true],S:[1,false],SW:[3,false],W:[0,false],NW:[4,false],N:[2,false],NE:[4,true]});
const soldier=Object.freeze({id:'soldado',stride:39,walk:{file:'assets/visual-lab/soldier-faithful-r5-atlas.png',cell:96,count:12},idle:{file:'assets/visual-lab/soldier-idle-r6-atlas.png',cell:96,count:6,fps:3},attack:{file:'assets/visual-lab/soldier-attack-r7-atlas.png',cell:192,count:12,durations:[90,90,100,110,70,45,45,60,90,100,110,90],contact:6},hit:{cell:192,count:6,duration:.15},recovery:{cell:192,count:6,duration:.20},death:{cell:192,count:10,duration:.65}});
const manifest=Object.freeze({sol:soldier});
const api={dirs,manifest};if(typeof module!=='undefined')module.exports=api;else root.HumanAnimData=api;
})(typeof globalThis!=='undefined'?globalThis:this);
