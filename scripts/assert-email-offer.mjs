// Exercise the built templates and the real cart, handoff and signup scripts.
// Nothing is sent to Netlify or to customers during these tests.
import assert from 'node:assert/strict';
import {existsSync,readFileSync, readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import handler, {handle,messageFor} from '../rental-functions/rental-code.mjs';
import nodemailer from 'nodemailer';
import {rememberRequest} from '../rental-functions/first-rental.mjs';

const read = file => readFileSync('out/'+file,'utf8');
const preview = ['deploy-preview','branch-deploy'].includes(process.env.CONTEXT);
const quote = read('quote/index.html');
const pref = read('email-preferences/index.html');
const forms = read('__forms.html');
const permission = 'Email me Ray’s Rentals newsletters, promotions and event reminders.';
const claim = 'RAYS10-0123456789AB';
assert.equal(existsSync('out/preview/email-offer/index.html'),preview);
if (preview) {
  const sample=read('preview/email-offer/index.html');
  assert(sample.includes('noindex,nofollow') && sample.includes('Rays10') && !sample.includes('https://raysrental.com'));
}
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
  const signup=html.split('id="rr-join"')[1].split('</form>')[0];
  assert(signup.includes(permission) && signup.includes('Get my 10% code'));
  assert(!signup.includes('checkbox') && !signup.includes('type="tel"'));
  assert.equal(signup.match(/required/g)?.length,1);
  assert(!html.includes('{{permission}}') && !html.includes('{{previewEmail}}'));
  assert.equal(html.includes('data-rr-preview'),preview);
  assert.equal(html.includes('id="rr-demo-code">Rays10'),preview);
  const inquiry=path==='corporate-event-rentals/index.html'||/^tent-rentals\/(?:[0-9]+x[0-9]+\/)?index\.html$/.test(path);
  assert.equal(html.includes('id="rr-code"'),path==='quote/index.html'||inquiry,path);
  if(inquiry) {
    assert(html.includes('id="rr-promo-entry" data-inquiry="true"'));
    assert.equal(html.match(/id="rr-code"/g).length,1);
  }
  pages++;
}
const news=read('newsletter/index.html');
assert.equal((read('sitemap.xml').match(/https:\/\/raysrental\.com\/newsletter\//g) || []).length,1);
assert(news.includes('rel="canonical" href="https://raysrental.com/newsletter/"') && news.includes('href="/quote/?package=party60"'));
assert(news.includes('class="news-join" data-rr-open') && !news.includes('/* Seating calculator.'));
assert(quote.includes('href="/newsletter/"') && !quote.includes('Email me a 10% code'));
assert(pages >= 48 && read('index.html').includes('id="rr-saving-bar"'));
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
  for (const emailOffer of ['', 'INVALID', 'Rays10', claim]) {
    const expected = emailOffer === claim || emailOffer === 'Rays10' ? total : sub;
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

assert(quote.indexOf('id="rr-code"')>quote.indexOf('id="s-total"'));
assert(quote.indexOf('id="rr-code"')<quote.indexOf('>Reserve This Quote'));
assert(!read('assets/js/email-offer.js').includes('RAYS_GMAIL_APP_PASSWORD'));
assert.deepEqual(readdirSync('rental-functions'),['first-rental.mjs','rental-code.mjs']);
for(const photo of ['hero-3.jpg','hero-3.webp','mark.png','mark.webp']) assert(existsSync('out/assets/img/'+photo));

// In-memory conditional writes. Both the SMTP transport and recording the
// signup are isolated from Netlify, including on production builds.
const cache=new Map(),sent=[],signups=[];
function write(key,data,condition={}) {
  const prior=cache.get(key);
  if (condition.onlyIfNew && prior || condition.onlyIfMatch && condition.onlyIfMatch!==prior?.etag) return {modified:false};
  const etag=String(Number(prior?.etag||0)+1);
  cache.set(key,structuredClone({data,etag}));
  return {modified:true,etag};
}
const services={
  store:{set:write,setJSON:write,get:async key=>cache.get(key)?.data,
    getWithMetadata:async key=>structuredClone(cache.get(key)||null)},
  save:async (...args)=>signups.push(args),send:async (to,mail)=>sent.push({to,mail}),
  deployId:'test-id',postal:'Example Mailing Address & Company',password:'test-transport-only',now:Date.now()
};
const request={action:'request',email:'Test+one@Example.com',source:'/quote/'};
const onScreen=[];
const offline={...services,password:'',save:async(...args)=>onScreen.push(args)};
const saved=await (await handle({...request,email:'offline@example.org'},offline)).json();
assert.equal(saved.mailed,false);
assert.equal(saved.code,'Rays10');
assert.match(saved.reference,/^RAYS10-[A-F0-9]{12}$/);
assert.equal(onScreen.length,1);
const repeat=await (await handle({...request,email:'offline@EXAMPLE.org'},offline)).json();
assert.equal(repeat.reference,saved.reference);
assert.equal(onScreen.length,1);
await assert.rejects(handle({...request,email:'write-error@example.org'},{...offline,save:async()=>{throw Error('Save failed');}}));
assert.equal((await handle({...request,email:'write-error@example.org'},offline)).status,429);
assert.equal(onScreen.length,1);
for(const email of ['bad@domain','aa\r\nBcc: bb@cc.com','a@aa.org,b@bb.org']) {
  assert.equal((await handle({...request,email},services)).status,422);
}
assert.equal((await handle({...request,website:'not-empty'},services)).status,422);
assert.equal(sent.length,0);
assert.equal((await (await handle({...request,email:'no-test@example.org'},{...services,save:async()=>{}})).json()).mailed,false);
const inbox={action:'owner-test',email:'raysrentals1@gmail.com'};
const testMail=[];
const ownerServices={...services,postal:'',send:async (to,mail)=>testMail.push({to,mail})};
assert.equal((await handle({...inbox,email:'somebody@example.com'},ownerServices)).status,422);
assert.equal((await handle(inbox,{...ownerServices,password:''})).status,503);
assert.equal((await handle(inbox,{...ownerServices,deployId:'failed',send:async()=>{throw Error('Authentication failed');}}).catch(()=>null)),null);
assert.equal((await (await handle({...request,email:'failed-test@example.org'},{...services,save:async()=>{}})).json()).mailed,false);
assert.equal(testMail.length,0);
assert.equal((await handle(inbox,ownerServices)).status,200);
assert.equal((await handle(inbox,ownerServices)).status,429);
assert.equal(testMail.length,1);
assert.equal(testMail[0].to,inbox.email);
assert.match(testMail[0].mail.subject,/Owner test/);
assert.match(testMail[0].mail.text,/Rays10/);
const pending=await (await handle({...request,email:'no-footer@example.org'},{...ownerServices,save:async()=>{}})).json();
assert.equal(pending.code,'Rays10');
assert.equal(pending.mailed,false);
assert.equal(testMail.length,1);
const internal=await (await handle({...request,email:inbox.email},{...services,save:async()=>{}})).json();
assert(internal.owner && !internal.mailed && internal.code==='Rays10');
assert.equal(sent.length,0);
assert.equal(signups.length,0);
const req=new Request('https://raysrental.com/api/rental-code',{method:'POST',
  headers:{Origin:'https://raysrental.com','Content-Type':'application/json'},body:JSON.stringify(request)});
assert.equal((await handler(req,{deploy:{context:'deploy-preview'}})).status,403);
assert.equal((await handler(new Request(req,{headers:{Origin:'https://example.com'}}),{deploy:{context:'production'}})).status,403);
const results=await Promise.all([handle(request,services),handle(request,services)]);
assert.deepEqual(results.map(r=>r.status).sort(),[200,429]);
assert.deepEqual(await results.find(r=>r.ok).json(),{ok:true,reference:signups[0][2],code:'Rays10',mailed:true,joined:true,owner:false});
assert.equal(signups.length,1);assert.equal(sent.length,1);
const code='Rays10';
assert(sent[0].mail.text.includes(code));
assert(sent[0].mail.html.includes(code) && sent[0].mail.html.includes('Address &amp; Company'));
assert(sent[0].mail.text.includes('/email-preferences/') && sent[0].mail.html.includes('https://raysrental.com/quote/'));
assert.equal(sent[0].to,request.email.toLowerCase());
assert(!JSON.stringify([...cache]).includes('@'));
const mime=await nodemailer.createTransport({streamTransport:true,buffer:true}).sendMail({
  from:'sender@example.com',to:sent[0].to,...messageFor(code,services.postal)
});
assert.match(mime.message.toString(),/multipart\/alternative/i);
const realRef=signups[0][2];
assert.match(realRef,/^RAYS10-[A-F0-9]{12}$/);
assert.deepEqual(await (await handle({action:'recall',reference:realRef},services)).json(),{ok:true,code});
assert.equal((await handle({action:'recall',reference:claim},services)).status,409);
for (const valid of ['Rays10','rays10','  RAYS10  ']) {
  const check={action:'check',code:valid};
  assert.equal((await handle(check,services)).status,409);
  assert.equal((await handle({...check,reference:claim},services)).status,409);
  assert.equal((await (await handle({...check,reference:realRef},services)).json()).reference,realRef);
}
for (const bad of ['RAYS-10','RAYS-DEMO-2026','RAYS-0000-0000','Rays 10','Rays100',realRef]) {
  assert.equal((await handle({action:'check',code:bad},services)).status,422);
}
services.now+=61000;
await handle(request,services);
assert.equal(signups.length,1);
assert(sent[1].mail.text.includes(code));
services.now+=61000;
const failed=await (await handle(request,{...services,send:async()=>{throw new Error('Rejected');}})).json();
assert.equal(failed.mailed,false);assert.equal(failed.code,code);assert.equal(failed.reference,realRef);
services.now+=61000;
assert.equal((await (await handle(request,services)).json()).mailed,false);
assert.equal(sent.length,2);

assert.equal((await handle({...request,email:'test2@example.net'},services)).status,200);
assert.equal(signups.length,2);
assert.notEqual(signups[1][2],realRef);
assert(sent[2].mail.text.includes(code));

function simulate({inquiry=false,demo=false,stop=false,cart=false,owner=false,enabled=true}={}) {
  const nodes={},requests=[],destinations=[],storage=new Map();
  function node(id) {
    return nodes[id] ??= {
      id,value:'',textContent:'',hidden:true,dataset:{},classList:{add(){},remove(){},toggle(){}},
      addEventListener(k,fn){this[k]=fn;},querySelector:node,querySelectorAll:()=>[],
      showModal(){this.open=true;},close(){this.open=false;},focus(){},reportValidity:()=>true,
      scrollIntoView(){},appendChild(){},reset(){},hasAttribute:()=>demo,setAttribute(){},removeAttribute(){}
    };
  }
  if(inquiry)node('rr-promo-entry').dataset.inquiry='true';
  node('rr-demo-code').textContent='Rays10';
  const form=node(stop?'rr-unsubscribe':'rr-join');
  form.hidden=false;
  form.elements={email:{value:request.email,focus(){}},'bot-field':{value:''},source:{value:'/'}};
  const win={rrQuoteHandoff:handoff,addEventListener(){}};
  const env={window:win,clearTimeout,setTimeout,AbortController,URLSearchParams,
    matchMedia:()=>({matches:true}),location:{hash:owner ? '#test-rays10' : '#'+claim,search:'',assign:url=>destinations.push(url)},
    document:{body:node('body'),querySelectorAll:sel=>sel==='[data-rr-open]'?[node('launch')]:[],
      getElementById:id=>(stop && id==='rr-join')||(!cart && id==='quoteForm')?null:node(id),
      querySelector:sel=>node(sel.replace(/^#/,'')),createElement:()=>node('new')},
    sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    fetch:async (url,opts)=>{
      if (opts.method==='GET') {assert(!stop && !demo && !owner); return Response.json({signup:enabled});}
      assert.equal(opts.method,'POST');
      const body=stop ? Object.fromEntries(new URLSearchParams(opts.body)):JSON.parse(opts.body);
      requests.push(body);
      if (owner) return Response.json({ok:false,reason:'setup'},{status:503});
      if (requests.length===1) return {ok:false,status:503};
      if (stop) { assert.equal(url,'/'); return {ok:true}; }
      assert.equal(url,'/api/rental-code');
      return body.action==='check' ? handle(body,services) : Response.json({ok:true,reference:realRef,code,mailed:false});
    }};
  runInNewContext(read('assets/js/email-offer.js'),env);
  if (!stop && !owner && enabled) node('launch').click();
  if (cart) {
    node('q-chairs').value='40';
    node('q-chairs').dataset={price:'2.5',name:'Chair'};
    runInNewContext(read('assets/js/quote.js'),env);
  }
  return {node,fields:form.elements,requests,storage,destinations,win,send:()=>form.submit({preventDefault(){}})};
}
const s=simulate({cart:true});
assert.equal(s.node('f-total').value,'$100 + delivery');
s.fields['bot-field'].value='spam'; await s.send();
s.fields['bot-field'].value='';s.fields.email.value='bad@address';await s.send();
assert.equal(s.requests.length,0);
s.fields.email.value=request.email;
await s.send();
assert.equal(s.node('.rr-email-error').hidden,false);
assert.equal(s.node('rr-next').hidden,true);
await Promise.all([s.send(),s.send()]);
assert.equal(s.requests.length,2);
assert.equal(s.requests[1].email,request.email);
assert(!('reference' in s.requests[1]));
assert.equal(s.node('rr-next').hidden,false);
assert.equal(s.node('rr-demo-code').textContent,'Rays10');
assert.equal(s.node('rr-receipt').hidden,false);
assert.equal(s.node('rr-quote-prompt').textContent,'View my code');
assert(!s.node('rr-deal-info').textContent.includes('emailed'));
s.node('rr-continue').click();
assert.equal(s.destinations.length,0);
assert.equal(s.node('q-chairs').value,'40');
assert.equal(s.node('f-total').value,'$100 + delivery');
assert.equal(s.win.rrEmailOffer.reference(),'');
s.node('rr-code').value='RAYS11';
await s.node('rr-use-code').click();
assert.equal(s.node('f-total').value,'$100 + delivery');
assert.equal(s.win.rrEmailOffer.ready(),false);
s.node('rr-code').value=code;
await s.node('rr-use-code').click();
assert.equal(s.win.rrEmailOffer.ready(),true);
assert.equal(s.node('f-total').value,'$90 + delivery');
assert.equal(s.node('rr-quote-discount').textContent,'−$10');
assert(s.node('f-items').value.includes(realRef) && s.node('f-items').value.includes('Complimentary cooler'));
assert(!s.node('f-items').value.includes(code));
assert.equal(s.node('f-deposit').value,'To be confirmed');
assert.deepEqual([...s.storage.values()],[realRef]);
s.node('rr-remove-code').click();
assert.equal(s.node('f-total').value,'$100 + delivery');
const demo=simulate({demo:true});
await demo.send();demo.node('rr-continue').click();
assert.equal(demo.requests.length,0);
assert.deepEqual(demo.destinations,['/quote/#rr-start']);
const inquiry=simulate({inquiry:true});
await inquiry.send();await inquiry.send();
inquiry.node('rr-continue').click();
assert.equal(inquiry.destinations.length,0);
inquiry.node('rr-code').value=code;
await inquiry.node('rr-use-code').click();
assert.equal(inquiry.win.rrEmailOffer.reference(),realRef);
assert(inquiry.node('rr-code-status').textContent.includes('10% applied'));
inquiry.node('rr-remove-code').click();
assert.equal(inquiry.win.rrEmailOffer.reference(),'');
const dc=simulate({demo:true,cart:true});
dc.node('rr-code').value='rays10';
await dc.node('rr-use-code').click();
assert.equal(dc.node('f-total').value,'$90 + delivery');
assert.equal(dc.requests.length,0);
const gated=simulate({cart:true,enabled:false});
const owner=simulate({cart:true,owner:true});
assert(owner.node('rr-deal').open);
assert.equal(owner.requests.length,0);
owner.fields.email.value=inbox.email;
await owner.send();
assert.equal(owner.requests[0].action,'owner-test');
assert.match(owner.node('.rr-email-error').textContent,/isn’t connected/);
assert.equal(owner.node('rr-next').hidden,true);
await new Promise(resolve=>setTimeout(resolve,0));
assert.equal(s.node('rr-saving-bar').hidden,false);
assert.equal(gated.node('rr-saving-bar').hidden,false);
assert.equal(gated.node('launch').hidden,false);
assert.equal(gated.node('rr-promo-entry').hidden,false);
gated.node('rr-code').value='RaYs10';
await gated.node('rr-use-code').click();
assert.equal(gated.node('f-total').value,'$100 + delivery');
await gated.node('rr-use-code').click();
assert.equal(gated.node('f-total').value,'$100 + delivery');
assert.match(gated.node('rr-code-status').textContent,/Join with your email/);
const reserve={agreement_version:'RR-AGR-v1.0',agreed:'yes',quote_number:'RR-test',signer_name:'Example',signature_png:'test',signed_at:'test',discount:'10',notes:realRef+' saves $10 pending verification.'};
const check={action:'check',code,reference:realRef};
for (const missing of ['agreement_version','agreed','signed_at','discount','signature_png','quote_number','notes']) {
  await rememberRequest({...reserve,[missing]:''},services.store);
  assert.equal((await handle(check,services)).status,200);
}
await rememberRequest(reserve,services.store);
await rememberRequest(reserve,services.store);
assert.deepEqual(await (await handle(check,services)).json(),{review:true});
assert.equal((await handle({...check,reference:signups[1][2]},services)).status,200);
assert.deepEqual(await (await handle(request,services)).json(),{ok:true,review:true});
assert.equal(signups.length,2);
const optout=simulate({stop:true});
await optout.send();await optout.send();
assert.equal(optout.requests[1]['form-name'],'rays-email-unsubscribes');
assert(!optout.requests[1].reference);
assert.equal(optout.node('rr-optout-done').hidden,false);
console.log('Email codes passed on '+pages+' pages, 32 pricing cases, saved signup, signed request, repeat use, owner test, mail rendering, manual apply/remove, retries, throttling, opt-out and demo isolation.');
