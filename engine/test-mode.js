/* Seed only the isolated, in-memory document. Planned/unimplemented abilities stay unavailable. */
function testModeSeed(){
 if(!TEST_MODE)return;
 const regions=['valley','forest','frozen','ashen','cathedral'],p=progressionNormalize(undefined);
 const receipts=Array.from({length:60},(_,i)=>'x2:test-xp-'+i+':5:nightmare:5');
 const t={receipts,unlocked:Object.keys(SKILL_LEARN),legacyUnlocked:[],revision:1,slots:SKILL_DEFAULT.slice()};
 t.tree={version:1,legacy:true,revision:1,learned:Object.values(TREE_NODES).filter(d=>d.ready&&d.cost>0&&!['storm','cry','charge',...t.unlocked].includes(d.id)).map(d=>d.id),slots:['cleave','storm','cry','charge'],entrance:'standard',combatSlots:['cleave','storm','cry','provoke','charge']};
 p.training=skillTrainingNormalize(t);
 p.receipts=Object.entries(PROGRESSION_CATALOG).filter(([,d])=>d.kind==='equipment').map(([id,d])=>(d.armory?'p3:':'p1:')+id+':1');
 const profile=campaignProfileNormalize({version:2,progression:p,baseDeck:Object.keys(CARDS).flatMap(id=>Array(deckCopyCap(id)).fill(id)),claims:[],emberReceipts:Array.from({length:240},(_,i)=>'boss:test-ember-'+i),emberPurchases:[],forestUnlocked:true,frozenUnlocked:true,ashenUnlocked:true,cathedralUnlocked:true,regionalRewards:regions,regionalSeals:Object.keys(REGIONAL_CHALLENGES),mastery:Object.fromEntries(regions.map(id=>[id,3]))});
 localStorage.setItem(CAMPAIGN_PROFILE_KEY,JSON.stringify(profile));
 localStorage.setItem(TALENT_KEY,JSON.stringify({version:1,best:10,ranks:{berserker:3,juggernaut:3,commander:3}}));
 localStorage.setItem(KNOWLEDGE_KEY,JSON.stringify({version:1,learned:Object.keys(SPELL_UNLOCKS),mastery:Object.fromEntries(Object.keys(SPELL_UNLOCKS).map(id=>[id,{xp:20,tier:3}]))}));
}
function testModeInstall(){
 const b=document.getElementById('testModeToggle');b.textContent='TEST MODE · '+(TEST_MODE?'ON':'OFF');b.setAttribute('aria-pressed',String(TEST_MODE));
 b.title=TEST_MODE?'Temporary profile · switch OFF to discard all test progress':'Unlock all implemented content in a temporary profile';
 b.addEventListener('click',()=>{if(TEST_MODE&&S&&!confirm('Discard this temporary test campaign and return to your real profile?'))return;const u=new URL(location.href);if(TEST_MODE)u.searchParams.delete('testMode');else u.searchParams.set('testMode','on');location.assign(u.href);});
 if(TEST_MODE){for(const b of document.querySelectorAll('[data-front="export"],[data-front="import"],[data-front="publish"],[data-front="cloud"]')){b.disabled=true;b.title='Unavailable in temporary test mode';}document.getElementById('testModeBanner').hidden=false;}
}
