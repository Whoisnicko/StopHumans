'use strict';
const fs=require('node:fs'),read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
function exact(s,a,b){if(s.split(a).length!==2)throw Error('GAME2B1 anchor '+a.slice(0,100));return s.replace(a,()=>b);}
let s=read('engine/spell-effects.js');
for(const id of ['grasp','frost','harvest'])s=exact(s,"  spellEvent('arcane"+id[0].toUpperCase()+id.slice(1)+"',target.x,target.y,","  resonancePrime('"+id+"',targets);\n  spellEvent('arcane"+id[0].toUpperCase()+id.slice(1)+"',target.x,target.y,");
s=exact(s,"  if(foe.hp<=0)continue;\n  const x=foe.x,y=foe.y,r=foe.r+6;","  if(foe.hp<=0)continue;\n  resonanceDrawMark(foe);\n  const x=foe.x,y=foe.y,r=foe.r+6;");
write('engine/spell-effects.js',s);
s=read('engine/magic.js');s=exact(s,'function magicFrame(now){\n magicSync();','function magicFrame(now){\n resonanceNoticeTick();magicSync();');write('engine/magic.js',s);
let h=read('index.html');
h=exact(h,'content="GAME.2B Hero Identity · H3"','content="GAME.2B.1 Resonance Feedback · H3"');
h=exact(h,'<section class="lane" id="lane" aria-label="Battlefield">','<section class="lane" id="lane" aria-label="Battlefield"><div id="resonanceNotice" hidden role="status" aria-live="polite" data-type="ready"><strong></strong><span></span></div>');
h=exact(h,'</head>','<style>#resonanceNotice:not([hidden]){position:absolute;z-index:35;pointer-events:none;left:50%;top:14%;transform:translateX(-50%);width:max-content;max-width:90%;box-sizing:border-box;text-align:center;padding:12px 22px;border:1px solid #91b9e9;border-radius:7px;background:rgba(11,20,35,.94);box-shadow:0 3px 18px #000a;color:#d4eaff}#resonanceNotice strong{display:block;font:800 clamp(18px,3vw,36px)/1.15 Georgia,serif;letter-spacing:.045em;color:#d4eaff;text-shadow:0 1px 3px #000}#resonanceNotice span{display:block;margin-top:5px;font:700 clamp(11px,1.5vw,15px)/1.3 system-ui,sans-serif}#resonanceNotice[data-type="reaction"]{border-color:#e4c287;background:rgba(24,21,39,.96)}#resonanceNotice[data-type="reaction"] strong{color:#ffe3a4}#resonanceNotice[data-type="ready"] strong{font-size:clamp(15px,2.2vw,24px)}#resonanceHud:not([hidden]){font-size:12px;line-height:1.4;color:#d5eaff}</style></head>');
h=exact(h,'Aim at the same enemies before the mark expires.','Aim at the same marked enemies within 10 battle seconds. L = Lightning; F = Fire. A large banner confirms each reaction.');
for(const f of ['resonance-runtime','spell-effects','magic'])h=h.replace(new RegExp('(src="engine/'+f+'\\.js)\\?[^"]+"'),'$1?v=game2b2"');
write('index.html',h);
console.log('GAME.2B.1 build: feedback and independent mark window, H3 untouched');
