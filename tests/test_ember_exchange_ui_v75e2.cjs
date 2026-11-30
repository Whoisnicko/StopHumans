const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const src=read('engine/campaign-save.js'),ui=read('engine/ember-exchange-v75e2.js');
const res=new Function("document",src+ui+`
const CARDS=Object.fromEntries(Object.keys(EMBER_EXCHANGE_V1).map(id=>[id,{n:id,d:()=>id+' desc'}])),META={deck:['rugido']};let disk=null,menuOpen=true,frontCurrent='sanctumView';
const localStorage={getItem:()=>disk,setItem:(k,v)=>disk=v},sandboxActive=()=>false,escapeHTML=x=>x,currencyIcon=()=>'<i>ember</i>',uiArtCard=id=>'<i>'+id+'</i>';
const nodes={},$=q=>nodes[q]||(nodes[q]={innerHTML:'',textContent:'',scrollTop:0});const front=id=>frontCurrent=id;let updates=0;const sanctumRender=()=>updates++,currencyHomeRender=()=>updates++,sanctumOpen=()=>frontCurrent='sanctumView';
function click(attrs,dataset={}){emberExchangeClick({target:{closest:()=>({disabled:false,dataset,hasAttribute:n=>attrs.includes(n)})}});}
const out={};const p=campaignProfileInit();campaignProfileCommit({...p,emberReceipts:['boss:r','challenge:r','first:valley:r']});
click(['data-ember-open']);out.open=frontCurrent==='emberExchangeView';out.cards=($('#emberExchangeGrid').innerHTML.match(/class="ex-card /g)||[]).length===12;out.wallet=$('#emberExchangeBalance').innerHTML.includes('13');out.locked=$('#emberExchangeGrid').innerHTML.includes('Need 7 more Embers');
click(['data-ember-buy'],{emberBuy:'rugido'});out.confirm=emberExchangePending==='rugido'&&$('#emberExchangeGrid').innerHTML.includes('data-ember-confirm="rugido"');
click(['data-ember-cancel']);out.cancel=emberExchangePending===null&&emberBalance()===13;
click(['data-ember-confirm'],{emberConfirm:'rugido'});out.noUnconfirmed=emberBalance()===13;
click(['data-ember-buy'],{emberBuy:'rugido'});click(['data-ember-confirm'],{emberConfirm:'rugido'});out.buy=emberBalance()===5&&updates===2&&$('#emberExchangeBalance').innerHTML.includes('5');out.cap=$('#emberExchangeGrid').innerHTML.includes('Collection limit reached');
click(['data-ember-back']);out.back=frontCurrent==='sanctumView';return out;
`)({addEventListener(){},querySelector(){return null}});
for(const [k,v] of Object.entries(res))assert.equal(v,true,k);
const html=read('index.html');assert.ok(html.includes('id="emberExchangeView"'));assert.ok(html.includes('data-ember-open'));assert.ok(html.includes('v22-alpha.7.75E2-preview'));assert.ok(html.indexOf('engine/ember-exchange-v75e2.js')<html.indexOf('engine/game.js?v='));console.log('Ember Exchange UI: '+(Object.keys(res).length+4)+' checks passed');