'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir='game2c2k1-proportions-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve('.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.stat(p,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),errors=[],checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(String(e.stack||e)));await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});await page.locator('#artLoading').waitFor({state:'detached',timeout:30000});
assert.equal(await page.locator('meta[name=game-version]').getAttribute('content'),'GAME.2C.3A Warlord Onboarding & Loadout UX');
const cases=[[1920,1080],[1584,820],[1366,768],[1024,768],[844,390]];
for(const hero of ['warlord','sorcerer']){
 await page.evaluate(hero=>{closeFront();sessionRunId=uid();runName='HUD Clarity';newGame(false,hero,null,5,'valley','normal');startRun(0);S.spinsLeft=0;startFight();update(.017);},hero);
 for(const [w,h] of cases){
  await page.setViewportSize({width:w,height:h});
  for(const count of [3,6]){
   await page.evaluate(count=>{const hand=S.hand.slice();if(!hand.length)throw Error('missing initial cards');S.hand=Array.from({length:count},(_,i)=>({...hand[i%hand.length],used:false}));renderUI();},count);
   await page.waitForTimeout(320);
   const report=await page.evaluate(()=>{
    const r=e=>e.getBoundingClientRect().toJSON(),visible=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden',inside=(a,b)=>a.left>=b.left-2&&a.right<=b.right+2&&a.top>=b.top-2&&a.bottom<=b.bottom+2&&a.width>0&&a.height>0;
    const range=e=>{const range=document.createRange();range.selectNodeContents(e);return range.getBoundingClientRect().toJSON();};
    const hand=document.getElementById('hand'),hr=r(hand),vp={left:0,top:0,right:innerWidth,bottom:innerHeight},bad=[],cards=[...hand.querySelectorAll('[data-cardi]')];
    for(const card of cards){
     const title=card.querySelector('.cn'),art=card.querySelector('.art'),foot=card.querySelector('.cd'),cr=r(card),nr=r(title),ar=r(art),fr=r(foot);
     if(!inside(cr,hr)||!inside(cr,vp)||!inside(nr,cr)||!inside(ar,cr)||!inside(fr,cr)||(matchMedia('(max-height:500px) and (orientation:landscape)').matches?(ar.right>nr.left+1||ar.right>fr.left+1||nr.bottom>fr.top+1):(nr.bottom>ar.top+1||ar.bottom>fr.top+1))||ar.height<4||title.scrollHeight>title.clientHeight+2||!inside(range(title),nr))bad.push({name:title.textContent,cr,nr,ar,fr,scroll:[title.scrollHeight,title.clientHeight],text:range(title)});
     if(getComputedStyle(card).backgroundImage.includes('atlas'))bad.push({frame:'old atlas'});
     for(const image of art.querySelectorAll('img'))if(visible(image)&&(!image.complete||image.naturalWidth<1||getComputedStyle(image).objectFit!=='contain'||!inside(r(image),ar)))bad.push({image:image.src.slice(0,100),rect:r(image),art:ar,fit:getComputedStyle(image).objectFit});
    }
    const buy=hand.querySelector('.card.buy');
    if(buy){const br=r(buy),ref=r(cards[0]);if(!inside(br,hr)||Math.abs(br.width-ref.width)>2||!inside(range(buy.querySelector('.bt')),br)||!inside(range(buy.querySelector('.bc')),br))bad.push({draw:br,card:ref,title:range(buy.querySelector('.bt')),cost:range(buy.querySelector('.bc'))});}
    const headers=[...document.querySelectorAll('.hand-h,#artifactShelf .bs-count')].filter(visible);
    for(const el of headers){const er=r(el);if(!inside(er,vp)||el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2)bad.push({heading:el.textContent,er,scroll:[el.scrollWidth,el.clientWidth,el.scrollHeight,el.clientHeight]});}
    const heading=document.getElementById('handTitle'),node=[...heading.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(node){const a=document.createRange();a.selectNode(node);const tr=a.getBoundingClientRect().toJSON();if(!inside(tr,r(heading.parentElement)))bad.push({handText:tr,header:r(heading.parentElement)});}
    const skills=[...document.querySelectorAll('#heroHud:not([hidden]) .hero-skill:not([hidden]),#magicHud:not([hidden]) .magic-spell:not([hidden])')].filter(visible);const sr=r(document.querySelector('.hud-class-status'));
    for(const skill of skills)if(!inside(r(skill),vp)||!inside(r(skill),sr))bad.push({skill:skill.textContent,rect:r(skill),panel:sr});
    if(document.querySelector('.wrap').classList.contains('hud3')&&skills.length>1){const rects=skills.map(r).sort((a,b)=>a.left-b.left),first=rects[0];if(rects.some(a=>Math.abs(a.width-first.width)>2||Math.abs(a.height-first.height)>2||Math.abs(a.top-first.top)>2))bad.push({skillAlignment:rects});const gaps=rects.slice(1).map((a,i)=>a.left-rects[i].right);if(gaps.some(g=>Math.abs(g-gaps[0])>2))bad.push({skillGaps:gaps});}
    return {bad,cards:cards.length,headers:headers.length,skills:skills.length,hand:hr,overflow:[hand.scrollWidth-hand.clientWidth,hand.scrollHeight-hand.clientHeight],field:r(document.getElementById('battleViewport'))};
   });
   assert.ok(report.cards===count&&report.headers>0&&report.skills>0&&report.bad.length===0&&report.overflow.every(n=>n<=2)&&report.field.height>35,JSON.stringify({hero,w,h,count,...report}));
   checks.push(hero+' '+w+'x'+h+' '+count+' cards: titles, art, matching draw-card width, headings, equal skill alignment fit');
   await page.screenshot({path:dir+'/'+hero+'-'+w+'x'+h+'-'+count+'.png'});
  }
 }
}
assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({checks:checks.length,errors,details:checks}));
}finally{fs.writeFileSync(dir+'/results.json',JSON.stringify({checks,errors},null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
