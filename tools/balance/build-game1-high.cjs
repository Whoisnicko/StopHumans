'use strict';
const fs=require('node:fs'),read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
function exact(s,a,b){if(s.split(a).length!==2)throw Error('GAME1B anchor '+a.slice(0,100));return s.replace(a,()=>b);}
const old=read('engine/balance-bal6b.js'),start=old.indexOf('"./hybrid-game1.cjs":function(require,module,exports){'),end=old.indexOf('"./core.cjs":function(require,module,exports){',start);
if(start<0||end<0||end<=start)throw Error('hybrid module bundle boundary');
let s=old.slice(0,start)+'"./hybrid-game1.cjs":function(require,module,exports){\n'+read('tools/balance/hybrid-game1.cjs')+'\n},'+old.slice(end);
s=exact(s,"variant=['H1','H2'].includes(s.damageVersion)","variant=['H1','H2','H3','H4'].includes(s.damageVersion)");
write('engine/balance-bal6b.js',s);
let g=read('engine/game.js');
g=exact(g,"(requested==='J'?null:requested==='H1'?'H1':'H2')","(requested==='J'?null:['H1','H2','H3','H4'].includes(requested)?requested:'H3')");
write('engine/game.js',g);
let h=read('index.html');h=exact(h,'content="GAME.1 Hybrid Preview H2"','content="GAME.1B Hybrid Preview H3"');h=h.replaceAll('game1h2','game1b-h3');write('index.html',h);
let t=read('tools/balance/game1-runtime.template.js');t=exact(t,"variant=['H1','H2'].includes(s.damageVersion)","variant=['H1','H2','H3','H4'].includes(s.damageVersion)");write('tools/balance/game1-runtime.template.js',t);
