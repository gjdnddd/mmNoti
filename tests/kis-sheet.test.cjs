const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const source=html.slice(html.indexOf('let kisSheetLive ='),html.indexOf('function renderSeedFlow()'));
function setup(fail=false){const state={gistToken:'test-token',seed_flow:{cur_kis:100,wash_snapshot:{kis:{now_qty:10}}}};
 const c={state,Date,AbortSignal,renderSeedFlow:()=>{},localStorage:{getItem:k=>k==='gist_id'?'test-gist':null},fetch:async()=>({ok:!fail,json:async()=>({files:{'kis_sheet.json':{content:JSON.stringify({version:1,records:[{asOf:'2026-01-01',quantity:2,average:10,cash:20}]})}}})})};
 vm.createContext(c);vm.runInContext(source,c);return c;}
test('authenticated sheet snapshot displays current holdings without mutating historical wash or seed data',async()=>{
 const c=setup(),before=JSON.stringify(c.state);await c.loadKisSheet();assert.equal(vm.runInContext('kisSheetLive.quantity',c),2);assert.equal(JSON.stringify(c.state),before);});
test('failed private sheet reads show unknown and cannot use a stale wash quantity',async()=>{
 const c=setup(true);await c.loadKisSheet();assert.equal(vm.runInContext('kisSheetLive',c),null);assert.equal(vm.runInContext('kisSheetStatus.ok',c),false);});
