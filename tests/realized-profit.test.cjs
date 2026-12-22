const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const source=html.slice(html.indexOf('function profitNumber('),html.indexOf('function usdProfit('));
const c={tradeUsDate:t=>t.usDate,tradeFee:t=>t.fee>0?t.fee:0};
vm.createContext(c);vm.runInContext(source,c);
const trade=(usDate,type,qty,price,fee=0)=>({usDate,type,qty,price,amount:qty*price,fee});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);

test('partial sales consume the oldest lots first',()=>{
  const r=c.realizedProfit({cycles:[],hold_qty:5,avg_price:15,
    trades:[trade('2026-01-02','매수',10,10),trade('2026-01-03','매수',10,20),trade('2026-01-04','매도',15,30)]});
  near(r.value,15*30-(10*10+5*20));
  assert.equal(r.warnings.length,0);
});
test('buy and sell fees follow their lots and completed profit is added unchanged',()=>{
  const r=c.realizedProfit({acc_profit:100,hold_qty:10,avg_price:15,
    trades:[trade('2026-01-02','매수',10,10,2),trade('2026-01-03','매수',10,20,4),trade('2026-01-04','매도',10,30,3)]});
  near(r.value,100+(300-3)-(100+2));
});
test('a fully closed position gives the same total as average cost',()=>{
  const r=c.realizedProfit({cycles:[],hold_qty:0,avg_price:0,
    trades:[trade('2026-01-02','매수',4,10),trade('2026-01-03','매수',6,20),trade('2026-01-04','매도',3,25),trade('2026-01-05','매도',7,5)]});
  near(r.value,3*25+7*5-(4*10+6*20));
});
test('selling more than held is flagged instead of valued',()=>{
  const r=c.realizedProfit({cycles:[],hold_qty:0,avg_price:0,trades:[trade('2026-01-02','매수',1,10),trade('2026-01-03','매도',2,20)]});
  assert.equal(r.value,0);
  assert.ok(r.warnings.length>0);
});
