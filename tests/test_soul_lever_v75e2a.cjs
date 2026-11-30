const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const runtime=read('engine/soul-lever-v75e2a.js'),art=read('engine/soul-lever-art-v75e2a.js'),html=read('index.html'),game=read('engine/game.js'),css=read('ui-soul-lever-v75e2a.css');
const checks=new Function(runtime+`
const o={},s={},out={};
let a=soulLeverState(null,o,true,false,true,false,0);
out.ready=soulLeverPose(a,0).skin==='charged';out.idle=soulLeverPose(soulLeverState(null,o,true,false,false,false,0),0).skin==='idle';
a=soulLeverState(a,o,true,true,false,false,100);
out.start=soulLeverPose(a,100).frame===0;out.frame1=soulLeverPose(a,165).frame===1;out.frame2=soulLeverPose(a,230).frame===2;out.down=soulLeverPose(a,310).frame===3;
out.hold=soulLeverPose(a,1000).delay===null;
const b=soulLeverState(a,o,true,true,false,false,400);out.noRestart=b.started===100;
const c=soulLeverState(b,o,true,false,true,true,820);out.win=soulLeverPose(c,820).skin==='win';out.bounce=soulLeverPose(c,820).frame===4;out.settle=soulLeverPose(c,890).frame===5;out.rest=soulLeverPose(c,970).frame===0;out.expire=soulLeverPose(c,1670).skin==='charged';
out.noRepeat=soulLeverState(c,o,true,false,true,true,900).released===820;
out.miss=soulLeverPose(soulLeverState(a,o,true,false,false,false,820),820).skin==='idle';
out.reduced=soulLeverPose(a,300,true).frame===0&&soulLeverPose(c,820,true).skin==='win';
out.phaseReset=soulLeverPose(soulLeverState(c,o,false,false,false,true,900),900).skin==='idle';
out.ownerReset=soulLeverState(c,s,true,false,true,true,900).released===null;
out.newSpin=soulLeverState(c,o,true,true,false,false,900).released===null;
let calls=[],ctx={clearRect:(...x)=>calls.push(x),drawImage:(...x)=>calls.push(x)};
soulLeverDraw(ctx,{strip:'strip',charged:'red',win:'cyan'},{frame:3,skin:'charged'});
out.canvas=calls[1].join(',')==='strip,192,0,64,200,0,0,64,200'&&calls[2].join(',')==='red,18,79'&&ctx.imageSmoothingEnabled===false;
return out;`)();for(const [k,v] of Object.entries(checks))assert.equal(v,true,k);
const pngs=new Function(art+';return SOUL_LEVER_ART;')();
const expected={lever_base:[64,56],lever_arm:[16,120],skull_idle:[48,48],skull_charged:[48,48],skull_win:[48,48],lever_pull_strip:[384,200]};
for(const [name,[w,h]] of Object.entries(expected)){const b=Buffer.from(pngs[name].split(',')[1],'base64');assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),h);}
assert.ok(html.includes('id="summonLever" class="summon-lever" data-act="spin"'));assert.ok(html.includes('class="lever-track"'));assert.ok(html.includes('id="soulLeverCanvas" width="64" height="200"'));assert.ok(html.indexOf('engine/soul-lever-v75e2a.js')<html.indexOf('engine/game.js?v='));assert.ok(game.includes("lever.disabled=!prep||S.spinsLeft<=0||spinning"));assert.ok(game.includes("if(typeof soulLeverSync==='function')soulLeverSync(S,prep,spinning,!lever.disabled,S.wins.size>0)"));assert.ok(css.includes('image-rendering:pixelated'));assert.ok(css.includes('.wrap.hud-small>.cabinet'));assert.ok(css.includes('#summonLever .lever-art-slot{display:none}'));
const fallback=new Function(runtime+`
let cleared=0;const btn={dataset:{leverArt:'ready'},removeAttribute(k){if(k==='data-lever-art')delete this.dataset.leverArt;}};
const document={getElementById:()=>btn};const clearTimeout=()=>cleared++;
soulLeverTimer=123;soulLeverFallback();return soulLeverFailed&&soulLeverTimer===null&&cleared===1&&!btn.dataset.leverArt;`)();assert.ok(fallback);
console.log('Soul Lever: '+(Object.keys(checks).length+22)+' checks passed');