// Exercise the built templates and the real cart, handoff and signup scripts.
// Nothing is sent to Netlify or to customers during these tests.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {webcrypto} from 'node:crypto';

const read = file => readFileSync('out/'+file,'utf8');
const preview = ['deploy-preview','branch-deploy'].includes(process.env.CONTEXT);
const quote = read('quote/index.html');
const pref = read('email-preferences/index.html');
const forms = read('__forms.html');
const permission = 'Email me Ray’s Rentals newsletters, promotions and event reminders.';
const claim = 'RAYS10-0123456789AB';
assert.match(forms,/name="rays-email-signups"[^>]*data-netlify="true"/);
for (const name of ['email','consent','permission','source','reference','bot-field']) {
  assert(forms.split('<form name="rays-email-signups"')[1].split('</form>')[0].includes('name="'+name+'"'));
}
assert.match(pref,/name="rays-email-unsubscribes"[^>]+data-netlify="true"/);
assert.equal(pref.includes('data-rr-preview'),preview);
let pages=0;
for (const path of readdirSync('out',{recursive:true}).filter(f=>f.endsWith('.html'))) {
  const html = read(path);
  if (!html.includes('id="rr-join"')) continue;
  assert(!/^(agreement|thank-you|availability-requested|review|tap|email-preferences)\//.test(path));
  assert.equal(html.match(/id="rr-join"/g).length,1);
  assert(html.includes('name="source" value="/'+path.replace(/index\.html$/,'')+'"'));
  assert(html.includes('name="permission" value="'+permission+'"'));
  assert.match(html,/name="consent" type="checkbox" value="yes" required>/);
  assert(!html.includes('{{permission}}') && !html.includes('{{button}}'));
  assert.equal(html.includes('data-rr-preview'),preview);
  assert.equal(html.includes('value="sample@example.com"'),preview);
  pages++;
}
assert(pages >= 47 && read('index.html').includes('id="rr-saving-bar"'));
assert(quote.indexOf('name="quote"') < quote.indexOf('id="rr-join"'));
assert(quote.includes('id="rr-quote-saving"') && quote.indexOf('/js/email-offer.js') < quote.indexOf('/js/quote.js'));

const window = {};
const between = (page,id)=>page.split('/* '+id+':start */')[1].split('/* '+id+':end */')[0];
const sandbox = {window,document:{getElementById:()=>null},btoa,atob,TextEncoder,TextDecoder};
runInNewContext(between(quote,'rr-agreement-handoff'),sandbox);
const handoff = window.rrQuoteHandoff;
const agreementScript = between(read('agreement/index.html'),'rr-agreement');
runInNewContext(agreementScript.split('var today = new Date();')[0]+'})();',sandbox);
const agreement = window.rrAgreement;
const cases = [
  [{chairs:1},2.50,2.25,false], [{chairs:40},100,90,true],
  [{tables:5,chairs:30},120,108,true], [{package:'Party for 60'},200,180,true],
  [{package:'Cookout for 60'},225,202.5,false], [{package:'The Whole Party'},250,225,false],
  [{'10x20':1},300,270,false], [{tables:1,chairs:2,'20x40':1},764,687.6,false]
];
for (const [items,sub,total,cooler] of cases) {
  for (const emailOffer of ['', 'RAYS10', claim]) {
    const expected = emailOffer === claim ? total : sub;
    const data = {...items,emailOffer,name:'Sample Guest',phone:'2145550100',date:'2027-05-01'};
    const offer = handoff.promotion(data);
    assert.equal(offer.total,expected);
    assert.equal(offer.subtotal,sub);
    assert.equal(offer.freeCooler,cooler);
    const decoded = agreement.parsePayload(handoff.build(data));
    assert.equal(decoded.notes.includes(claim),emailOffer === claim);
    const sums = agreement.price(decoded);
    assert.equal(sums.deposit,null);
    assert.equal(sums.total,null);
    assert.equal(Math.round((sums.subtotal-decoded.discount)*100)/100,expected);
    assert.equal(agreement.price({...decoded,delivery:40}).deposit,Math.round((expected+40)*25)/100);
  }
}

function simulate({demo=false,stop=false,cart=false}={}) {
  const nodes = {},requests = [],destinations = [],storage = new Map();
  function node(id) {
    return nodes[id] ??= {
      id, value:'', textContent:'', hidden:true, dataset:{}, classList:{add(){},remove(){},toggle(){}},
      addEventListener(k,fn){ this[k]=fn; }, querySelector:node, querySelectorAll:()=>[],
      showModal(){this.open=true;},close(){this.open=false;},focus(){},reportValidity:()=>true,
      scrollIntoView(){},appendChild(){},reset(){},hasAttribute:()=>demo
    };
  }
  const form=node(stop?'rr-unsubscribe':'rr-join');
  const email='sample+test@example.com';
  form.elements = {'form-name':{value:stop?'rays-email-unsubscribes':'rays-email-signups'},
    email:{value:email,focus(){}},'bot-field':{value:''},consent:{checked:false},permission:{value:permission},source:{value:'/'}};
  const win={rrQuoteHandoff:handoff,addEventListener(){}};
  const env = {window:win,clearTimeout,setTimeout,AbortController,URLSearchParams,crypto:webcrypto,
    matchMedia:()=>({matches:true}),location:{hash:'',search:'',assign:url=>destinations.push(url)},
    document:{body:node('body'),querySelectorAll:sel=>sel==='[data-rr-open]'?[node('launch')]:[],
      getElementById:id=>((stop && id==='rr-join')||(!cart && id==='quoteForm')||id==='availabilityForm')?null:node(id),
      querySelector:sel=>node(sel.replace(/^#/,'')),createElement:()=>node('new')},
    sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    fetch:async (url,opts)=>{assert.equal(url,'/');assert.equal(opts.method,'POST');
      requests.push(new URLSearchParams(opts.body));return {ok:requests.length>1};}};
  runInNewContext(read('assets/js/email-offer.js'),env);
  if (!stop) node('launch').click();
  if (cart) {
    node('q-chairs').value='40';
    node('q-chairs').dataset={price:'2.5',name:'Chair'};
    runInNewContext(read('assets/js/quote.js'),env);
  }
  return {node,fields:form.elements,requests,storage,destinations,send:()=>form.submit({preventDefault(){}})};
}
const s=simulate({cart:true});
assert.equal(s.node('f-total').value,'$100 + delivery');
await s.send();
s.fields.consent.checked=true;
s.fields['bot-field'].value='spam';
await s.send();
s.fields['bot-field'].value='';
s.fields.email.value='bad@address';
await s.send();
assert.equal(s.requests.length,0);
s.fields.email.value='sample+test@example.com';
await s.send();
assert.equal(s.node('f-total').value,'$100 + delivery');
assert.equal(s.node('.rr-email-error').hidden,false);
await Promise.all([s.send(),s.send()]);
assert.equal(s.requests.length,2);
const ref=s.requests[0].get('reference');
assert.match(ref,/^RAYS10-[A-F0-9]{12}$/);
assert.equal(s.requests[1].get('reference'),ref);
assert.equal(s.requests[1].get('permission'),permission);
assert.equal(s.requests[1].get('consent'),'yes');
assert.equal(s.requests[1].get('email'),'sample+test@example.com');
assert.equal(s.destinations.length,0);
assert.equal(s.node('q-chairs').value,'40');
assert.equal(s.node('f-total').value,'$90 + delivery');
assert.equal(s.node('rr-quote-discount').textContent,'−$10');
assert(s.node('f-items').value.includes(ref) && s.node('f-items').value.includes('Complimentary cooler'));
assert.equal(s.node('f-deposit').value,'To be confirmed');
assert.deepEqual([...s.storage.values()],[ref]);
const demo=simulate({demo:true});
demo.fields.consent.checked=true;
await demo.send();
assert.equal(demo.requests.length,0);
assert.deepEqual(demo.destinations,['/quote/#rr-start']);
const optout=simulate({stop:true});
await optout.send();await optout.send();
assert.equal(optout.requests[1].get('form-name'),'rays-email-unsubscribes');
assert(!optout.requests[1].has('reference'));
assert.equal(optout.node('rr-optout-done').hidden,false);
console.log('RAYS10 passed on '+pages+' pages, 24 quote and agreement cases, opt-in, preview, retry, double submit and unsubscribe.');
