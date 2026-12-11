/* B5.2h: original Pathfinder, 96px source coordinates. Hand-authored masks/pivots.
   Polygons describe visible pixels only; hidden anatomy is not reconstructed. */
(function(root){'use strict';
const parts=[
 {id:'dagger',parent:'forearmL',pivot:[25,50],poly:[[0,30],[25,39],[31,49],[25,58],[0,54]]},
 {id:'forearmL',parent:'armL',pivot:[32,44],poly:[[25,39],[39,39],[40,49],[30,57],[24,53]]},
 {id:'armL',parent:'torso',pivot:[40,34],poly:[[33,30],[47,31],[45,43],[37,48],[28,43]]},
 {id:'handR',parent:'armR',pivot:[73,49],poly:[[65,43],[80,45],[85,59],[71,64],[65,55]]},
 {id:'armR',parent:'torso',pivot:[61,33],poly:[[55,28],[71,27],[80,43],[74,51],[64,47],[57,39]]},
 {id:'head',parent:'torso',pivot:[45,30],poly:[[21,0],[61,0],[64,21],[56,32],[38,35],[25,29]]},
 {id:'footL',parent:'shinL',pivot:[30,85],poly:[[18,82],[43,82],[47,96],[12,96]]},
 {id:'footR',parent:'shinR',pivot:[78,85],poly:[[65,82],[90,80],[96,96],[61,96]]},
 {id:'shinL',parent:'thighL',pivot:[39,73],poly:[[22,71],[44,70],[47,96],[13,96],[13,82]]},
 {id:'shinR',parent:'thighR',pivot:[68,75],poly:[[50,73],[78,69],[95,83],[95,96],[48,96]]},
 {id:'thighL',parent:'root',pivot:[43,58],poly:[[31,53],[51,56],[49,72],[37,77],[24,71]]},
 {id:'thighR',parent:'root',pivot:[58,58],poly:[[51,54],[67,53],[82,69],[74,79],[54,74]]},
 {id:'cape',parent:'torso',pivot:[59,26],poly:[[53,20],[75,21],[88,35],[95,65],[83,72],[72,61],[61,47]]},
 {id:'torso',parent:'root',pivot:[49,58]}
];
const order=['cape','thighR','shinR','footR','thighL','shinL','footL','torso','armL','forearmL','dagger','head','armR','handR'];
const attack=[0,.15,.45,.75,.85,.35,-.65,-.78,-.52,-.25,-.08,0];
const legs=Object.freeze([{thigh:'thighL',shin:'shinL',foot:'footL',phase:0},{thigh:'thighR',shin:'shinR',foot:'footR',phase:.5}]);
const api={parts,order,attack,legs,source:'assets/forest-enemies-v40.png',candidate:'assets/visual-lab/pathfinder-b52-walk-W.png',cell:96};
if(typeof module!=='undefined')module.exports=api;else root.PathfinderRigData=api;
})(globalThis);
