/* HQ money numbers: one definition everywhere, and the screens agree.
   Runs the real tracker script in a stubbed browser, loads a fixture that mirrors
   the December 2026 books (no real customer data), and checks every total. */
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html=readFileSync(new URL('../hq/public/index.html',import.meta.url),'utf8');
const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).sort((a,b)=>b.length-a.length)[0];

const NOW=new Date(2026,11,6,14,0,0).getTime(); // Sun Dec 6 2026, 2:00 PM local
class FakeDate extends Date{
  constructor(...a){ if(a.length) super(...a); else super(NOW); }
  static now(){ return NOW; }
}
const el=()=>new Proxy(function(){},{
  get:(t,k)=>k===Symbol.toPrimitive?()=>'':(k==='style'||k==='classList'||k==='dataset')?el():(k==='value'||k==='innerHTML'||k==='textContent'||k==='href'?'':(k==='length'?0:el())),
  set:()=>true, apply:()=>el(),
});
const store={};
const ctx={
  Date:FakeDate, console, structuredClone, URL, URLSearchParams, Math, JSON, Intl, Number, String, Array, Object, Promise, setTimeout:()=>0, clearTimeout:()=>0, setInterval:()=>0,
  document:{getElementById:()=>el(),querySelector:()=>el(),querySelectorAll:()=>[],addEventListener(){},createElement:()=>el(),body:el()},
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},
  sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},
  location:{protocol:'file:',hostname:'localhost',href:'http://localhost/',search:''},
  navigator:{userAgent:'node',platform:'x',maxTouchPoints:0},
  fetch:async()=>({ok:false,json:async()=>[]}),
  alert(){}, confirm:()=>false, prompt:()=>null,
  addEventListener(){}, matchMedia:()=>({matches:false,addEventListener(){}}), toast(){},
};
ctx.window=ctx;
vm.createContext(ctx);
vm.runInContext(script+'\n;globalThis.__api={moneyBetween,bookingIssues,viewDashboard,viewMoney,viewCalendar,viewBookings,setS:x=>{S=x},setCal:d=>{calMonth=d}};',ctx);
const api=ctx.__api;

const b=(id,start,end,status,price,paid,extra={})=>({id,customer:'Cust '+id,start,end,status,price,paid,items:{tables:0,chairs:0,coolers:0,speakers:0},...extra});
const qn=(id,number,total)=>({id,number,status:'Converted',customer:'Cust',document:{version:1,totals:{total,deposit:total/5,balance:total*0.8}}});
const bookings=[
  b(1,'2026-11-25T09:00','2026-11-26T08:00','Deposit Paid',138.5,138.5,{quoteNumber:'RR-A'}),
  b(2,'2026-11-12T09:00','2026-11-13T08:00','Deposit Due',259.5,0),
  b(3,'2026-12-02T09:00','2026-12-03T08:00','Deposit Due',155,155,{quoteNumber:'RR-B'}),
  b(4,'2026-12-02T16:00','2026-12-04T08:00','Completed',70,0),
  b(5,'2026-12-04T09:00','2026-12-04T21:00','Deposit Due',159,0),
  b(6,'2026-12-11T09:00','2026-12-12T08:00','Deposit Due',96,0),
  b(7,'2026-12-18T09:00','2026-12-19T08:00','Deposit Due',300,0),
  b(8,'2026-12-20T09:00','2026-12-21T08:00','Cancelled',500,0),
  b(9,'2026-12-22T09:00','2026-12-23T08:00','Quote',80,0),
  b(10,'2026-12-24T09:00','2026-12-25T08:00','Paid In Full',200,200),
];
const quotes=[qn(1,'RR-A',138.5),qn(2,'RR-B',185)];
const S={rev:1,subs:[],leads:[],quotes,bookings,nextId:20,nextSubId:1,nextLeadId:1,nextQuoteId:1030,settings:{orderUrl:''},
  inventory:[{id:'tables',qty:20,name:'6-ft Folding Tables',price:9},{id:'chairs',qty:84,name:'Folding Chairs',price:2.5},{id:'coolers',qty:2,name:'Drink Coolers',price:18},{id:'speakers',qty:1,name:'JBL PartyBox Speaker',price:40}],
  inventoryPricingVersion:'2026-10-26'};
api.setS(S);
api.setCal(new FakeDate(2026,11,1));

// December: Confirmed = 70 + 200, Deposit Due = 155+159+96+300; cancelled and quote never counted
const dec=api.moneyBetween(S.bookings,new Date(2026,11,1),new Date(2027,0,1));
assert.equal(dec.confirmed,270);
assert.equal(dec.pending,710);
assert.equal(dec.booked,980);
assert.equal(dec.cancelled,500);
assert.equal(dec.quotes,80);
assert.equal(dec.collected,155+200);               // money in on booked jobs, Deposit Due included
assert.equal(dec.owed,70+159+96+300);              // price minus paid on booked jobs
assert.equal(dec.nBooked,6);

// partitions: this month + later + earlier equals all time
const all=api.moneyBetween(S.bookings,new Date(1970,0,1),new Date(9999,0,1));
const parts=['1970-01-01','2026-12-01','2027-01-01','9999-01-01'].map(x=>new Date(x+'T00:00:00'));
const sum=[0,1,2].map(i=>api.moneyBetween(S.bookings,parts[i],parts[i+1])).reduce((t,m)=>t+m.booked,0);
assert.equal(sum,all.booked);

// every screen shows the same December number
const money=n=>'$'+n.toLocaleString('en-US',{maximumFractionDigits:2});
const dash=api.viewDashboard(), cal=api.viewCalendar(), mon=api.viewMoney(), bk=api.viewBookings();
assert.ok(dash.includes('Booked this month')&&dash.includes(money(980))&&dash.includes(money(270)+' confirmed')&&dash.includes(money(710)+' Deposit Due'),'dashboard December card');
assert.ok(cal.includes('>'+money(980)+'<')&&cal.includes('>'+money(270)+'<')&&cal.includes('>'+money(710)+'<'),'calendar summary matches dashboard');
assert.ok(bk.includes(money(980))&&bk.includes('matches dashboard'),'bookings reconciliation matches dashboard');
assert.ok(mon.includes('Deposit Due')&&mon.includes('<td><b>'+money(980)+'</b></td>'),'revenue by month shows December booked');
assert.ok(!cal.includes('Booked revenue'),'old calendar label removed');

// Deposit Due money that is already collected is counted (it used to be dropped)
assert.ok(mon.includes(money(all.collected)),'collected includes Deposit Due payments');

// quote and cancelled bookings are not in revenue
assert.ok(!dash.includes(money(980+500))&&!dash.includes(money(980+80)));

// issue flags (display only)
const issues=id=>api.bookingIssues(S.bookings.find(x=>x.id===id),S.quotes,new FakeDate());
const has=(id,text)=>assert.ok(issues(id).some(w=>w.includes(text)),`booking ${id} should flag "${text}": ${issues(id)}`);
has(1,'Event is over but status is Deposit Paid');
has(2,'Event is over but status is Deposit Due');
has(3,'Paid in full but status is Deposit Due');
has(3,'quote RR-B says $185');
has(4,'Completed but only $0 of $70 paid');
has(5,'Event is over but status is Deposit Due');
assert.equal(issues(6).length,0,'future Deposit Due job with nothing paid is normal');
assert.equal(issues(7).length,0);
assert.equal(issues(8).length,0,'cancelled jobs are never flagged');
assert.equal(issues(10).length,0,'future Paid In Full job is clean');
assert.ok(!issues(1).some(w=>w.includes('quote')),'matching quote total is not flagged');

// the check panel and booking rows surface them
assert.ok(dash.includes('Check these bookings'));
assert.ok(bk.includes('Event is over but status is'));

// overpaid shows plainly
S.bookings.push(b(11,'2026-12-30T09:00','2026-12-31T08:00','Paid In Full',100,120));
const bk2=api.viewBookings();
assert.ok(bk2.includes('Overpaid $20'));
S.bookings.pop();

console.log('assert-hq-numbers: passed — one money definition, dashboard = calendar = bookings = money tab, collected counts Deposit Due payments, status/price flags');
