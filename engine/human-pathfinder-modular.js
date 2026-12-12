/* B5.2L: independently authored vector pieces in source-space (96px).
   Not a cutout of the original. Each layer includes joint underpainting.
   Palette and silhouette reference the original Pathfinder. */
(function(root){'use strict';
const D=root.PathfinderRigData,R=root.PathfinderRig;
const ink='#201b1a',dark='#332923',gold='#a98750';
function shape(g,d,colors,width=1.4){const p=new Path2D(d);if(Array.isArray(colors)){const a=g.createLinearGradient(22,8,78,88);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));g.fillStyle=a;}else g.fillStyle=colors;g.fill(p);if(width){g.strokeStyle=ink;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.stroke(p);}}
function line(g,d,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(new Path2D(d));}
function dot(g,x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill();}
const leather=['#a87b50','#765137','#473329'],cloth=['#858549','#515735','#303c2b'],metal=['#e3d7bd','#a49d8d','#655c53'];
const pieces={
cape(g){shape(g,'M55 23 Q67 22 74 32 Q84 46 89 64 L78 60 72 70 66 57 60 61 49 37 Z',cloth);shape(g,'M60 29 Q73 39 79 57 L70 51 66 57 57 34Z','#454d31',0);line(g,'M65 29 Q78 43 84 61','#939154',1.5);line(g,'M58 34 L68 56','#9b9357',1);},
thighR(g){shape(g,'M53 51 Q62 50 67 58 L75 70 Q75 77 67 80 Q59 80 55 73 L51 61Z',['#756047','#4d3a2d']);line(g,'M58 60 L65 73','#ab8964',2);},
shinR(g){shape(g,'M65 69 Q72 68 75 74 L83 84 Q83 89 76 90 L70 87 63 78Z',leather);shape(g,'M64 73 Q69 70 74 75 L77 79 69 82Z',metal);line(g,'M70 82 L77 85','#c19a70',1.5);},
footR(g){shape(g,'M72 80 L81 81 84 86 89 89 Q90 93 84 94 L74 94 69 90 70 85Z',leather);line(g,'M74 85 L82 86 M73 89 L85 91','#c19a70');},
thighL(g){shape(g,'M36 50 Q44 49 51 55 L48 67 Q45 76 39 78 Q31 76 31 70 L34 59Z',leather);line(g,'M38 59 L36 68','#cb9d73',2);},
shinL(g){shape(g,'M34 69 Q40 67 45 73 L39 81 35 88 26 88 25 83 30 76Z',leather);shape(g,'M31 72 Q37 67 43 72 L40 79 32 80Z',metal);line(g,'M29 81 L36 83 M27 85 L34 86','#c7a17a',1.4);},
footL(g){shape(g,'M26 80 L35 82 37 87 35 92 22 94 16 92 17 88 23 85Z',leather);line(g,'M21 89 L32 90 M26 84 L34 85','#c19a70',1.2);},
torso(g){shape(g,'M34 28 Q45 22 58 27 L66 35 61 49 65 57 60 69 49 65 42 71 34 64 31 52 32 40Z',leather);shape(g,'M38 33 L48 32 54 45 48 54 35 48Z','#765437');shape(g,'M52 29 L61 34 58 47 51 47 47 36Z','#49382a');line(g,'M36 38 L44 41 48 47 M39 35 L42 37 M53 33 L57 39','#c39662',1.3);shape(g,'M34 50 L63 51 64 56 34 56Z','#3c2b23');shape(g,'M45 50 L52 50 53 57 46 58Z',metal);shape(g,'M47 52 L50 52 50 55 47 55Z','#493b2a',.5);shape(g,'M34 56 L42 57 41 66 35 64Z','#5c432e');shape(g,'M53 56 L62 55 61 64 55 66Z','#777847');line(g,'M46 29 L39 39 52 51','#2d241d',4);line(g,'M46 29 L39 39 52 51','#ac8859',1.6);dot(g,42,39,1.3,'#d6b57b');dot(g,54,42,1.1,gold);},
armL(g){shape(g,'M35 29 Q41 27 47 32 L44 40 38 47 30 46 29 41Z',leather);shape(g,'M33 30 Q40 26 45 32 L42 37 32 37Z',metal);line(g,'M32 33 L42 31','#e2c9a0',1);},
forearmL(g){shape(g,'M29 40 Q34 38 39 43 L32 52 26 56 21 51 24 46Z',leather);shape(g,'M26 45 L34 47 31 52 24 51Z',metal);shape(g,'M22 48 Q26 46 29 50 L27 55 23 56 20 53Z','#8c6b4b');line(g,'M23 51 L26 53','#d0ae7c',1);},
dagger(g){shape(g,'M9 38 L15 44 24 48 25 52 19 53 11 48 8 42Z',metal);shape(g,'M10 40 L20 49 22 50 16 48Z','#f3e4cc',0);line(g,'M18 47 L22 54','#2e2520',3);line(g,'M19 47 L23 53','#bd9c60',1.4);line(g,'M23 50 L28 54','#473127',3);dot(g,28,54,1.5,gold);},
head(g){shape(g,'M31 13 Q34 7 46 7 Q56 8 59 17 L57 26 52 31 44 34 35 30 31 24 27 22 31 19Z',['#c59a70','#a6754d','#71503a']);shape(g,'M27 16 L24 12 33 9 30 6 41 8 44 4 49 8 55 7 59 11 62 15 57 24 52 25 52 17 45 18 40 15 35 19 32 22Z',['#9a7651','#594334','#332723']);line(g,'M29 13 L39 10 43 12 M39 8 L50 11 M49 13 L57 15','#c29664',1.4);shape(g,'M33 20 L40 19 40 22 33 23Z','#382d27',.6);dot(g,35,21,1,'#efe0b0');line(g,'M31 25 L36 26 41 25','#6a4735',1);shape(g,'M34 27 Q45 32 55 25 L62 32 57 37 43 35 33 33Z',cloth);line(g,'M37 30 Q48 34 57 29','#a5a46a',1.4);},
armR(g){shape(g,'M55 29 Q64 25 70 32 L76 42 72 51 66 50 58 40Z',leather);shape(g,'M56 28 Q65 25 71 32 L69 37 60 35Z',metal);line(g,'M61 29 L68 32','#d8c3a6',1.4);shape(g,'M65 40 L73 40 75 46 68 48Z','#564132');line(g,'M67 41 L73 43','#b48a60',1);},
handR(g){shape(g,'M69 44 L76 45 80 51 78 56 73 59 68 55 66 50Z',leather);line(g,'M70 49 L76 50 M70 53 L75 55','#d2a274',1.2);}
};
function create(){const layers={},counts={};for(const k of D.order){const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');pieces[k](g);const a=g.getImageData(0,0,96,96).data;let n=0;for(let i=3;i<a.length;i+=4)if(a[i])n++;if(!n)throw Error('Empty authored part '+k);counts[k]=n;layers[k]={c};}return {layers,counts};}
let pending=null,result=null;
function prepare(){if(pending)return pending;pending=Promise.resolve().then(()=>{const t=performance.now(),parts=create();result=R.bakeLayers(parts);result.counts=parts.counts;result.bakeMs=performance.now()-t;return result;}).catch(e=>{console.warn('Modular Pathfinder fallback',e);return null;});return pending;}
root.PathfinderModular={prepare,get:k=>result?.clips[k]||null,status:()=>result,create,partNames:Object.keys(pieces)};
})(globalThis);
