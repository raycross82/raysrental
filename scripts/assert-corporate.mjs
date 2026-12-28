import assert from 'node:assert/strict';
import {readFileSync, existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {areas,citySlug} from './corporate-areas.mjs';
import {guides,guidePath,hub,pdf} from './corporate-guides.mjs';

const read=path=>readFileSync('out'+path+(path.endsWith('/')?'index.html':''),'utf8');
const preview=['deploy-preview','branch-deploy'].includes(process.env.CONTEXT);
const base='https://raysrental.com';
const page=read(hub), blog=read('/blog/'), site=read('/sitemap.xml');
const fields=s=>[...new Set([...s.matchAll(/<(?:input|select|textarea)\b[^>]* name="([^"]+)"/g)].map(m=>m[1]))].sort();
const graph=s=>JSON.parse(s.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
const form=page.match(/<form id="companyForm"[\s\S]*?<\/form>/)[0];
const settings=form.match(/data-settings="([^"]+)"/)[1].replaceAll('&quot;','"').replaceAll('&amp;','&');
const names=fields(form);
assert.deepEqual(names,fields(read('/quote/').match(/<form name="quote"[\s\S]*?<\/form>/)[0]));
assert(form.includes('name="form-name" value="quote"') && !form.includes('data-netlify'));
assert.equal(form.includes('data-preview'),preview);
assert(page.includes('25% deposit') && page.includes('company-quote.js'));
for(const price of ['$553','$750','$956'])assert(page.includes('<strong>'+price+'</strong>'));
assert(read(pdf).startsWith('%PDF-'));
assert.equal(Object.keys(guides).length,7);
assert.equal(areas.length,21);
for (const [name,,,key] of areas){
 const slug=citySlug(name);
 const html=read('/party-rentals/'+slug+'/');
 assert(html.includes(hub+'?city='+slug+'#company-quote'));
 assert(html.includes(guidePath(key)));
}
const articles=graph(blog).find(n=>n['@type']==='Blog').blogPost;
for(const [k,g] of Object.entries(guides)){
 const path=guidePath(k), html=read(path), url=base+path;
 const article=graph(html).find(n=>n['@type']==='BlogPosting');
 assert(article.wordCount>=300 && article.url===url && article.headline===g.heading);
 assert.equal(articles.filter(p=>p['@id']===url+'#article').length,1);
 assert.equal(html.includes('name="robots" content="noindex'),preview);
 assert.equal(site.split('<loc>'+url+'</loc>').length,2);
 assert.equal(html.split('<h1>').length,2);
 assert(html.includes('href="'+url+'"')&&page.includes('href="'+path+'"')&&blog.includes('href="'+path+'"'));
 assert(html.includes('guide='+k+'&amp;example=1#company-quote'));
 assert(html.includes('id="rr-join"') && html.includes('class="co-call"'));
 for(const [,link] of html.matchAll(/(?:href|src)="([/#][^"]*)"/g)){
   const u=new URL(link, url);
   const filename='out'+u.pathname+(u.pathname.endsWith('/')?'index.html':'');
   assert(existsSync(filename),filename);
   if(u.hash)assert(read(u.pathname).includes('id="'+u.hash.slice(1)+'"'),link);
 }
}
for (const path of ['/event-rentals/schools/','/event-rentals/universities/','/event-rentals/conferences/','/corporate-event-rentals/recurring/','/corporate-event-rentals/multiple-locations/','/event-gallery/']){
 const html=read(path);
 assert.equal(site.split('<loc>'+base+path+'</loc>').length,2);
 assert.equal(html.split('<h1>').length,2);
 assert(page.includes('href="'+path+'"')&&html.includes('rel="canonical" href="'+base+path+'"'));
 assert.equal(html.includes('name="robots" content="noindex'),preview);
 assert(graph(html).some(x=>x['@type']==='BreadcrumbList'));
}
assert(page.includes('id="co-pdf"') && read('/assets/js/rr-pdf-library.js').includes('jsPDF'));
const script=read('/assets/js/company-quote.js');
function test(search='',mode='success') {
 const nodes={}, events=[], requests=[], timers=[];
 function node(value=''){
   return {value,checked:false,textContent:'',dataset:{},listeners:{},selectedIndex:0,validity:{valid:true},
    get valueAsNumber(){return this.value===''?NaN:Number(this.value);},
    get selectedOptions(){return [{textContent:this.value}];},
    addEventListener(k,f){this.listeners[k]=f;},setAttribute(k,v){this[k]=v;},
    setCustomValidity(s){this.error=s;},focus(){this.focused=true;}};
 }
 const get=id=>nodes[id]??=node();
 const chips=[node(),node(),node(),node()];
 for(const [,id] of page.matchAll(/id="co-([^"]+)"/g))get(id);
 get('layout').value='meal';
 get('time').value='One event';
 get('chips').querySelectorAll=()=>chips;
 const formEl=node(), button=node();
 formEl.elements=[...Object.values(nodes),button];
 formEl.dataset.settings=settings;
 formEl.hasAttribute=()=>mode==='preview';
 formEl.querySelector=()=>button;
 formEl.reportValidity=()=>!Object.values(nodes).some(n=>n.error);
 const context={document:{getElementById:id=>id==='companyForm'?formEl:nodes[id.slice(3)],querySelectorAll:()=>[]},
  location:{search},navigator:{userAgent:'iPhone'},window:{gtag:(...args)=>events.push(args)},Date,Intl,URLSearchParams,AbortController,
  setTimeout:f=>timers.push(f),clearTimeout:()=>{},
  FormData:class extends Map{constructor(){
    super(names.map(n=>[n,'']));
    this.set('form-name','quote');
    for(const [n,id] of Object.entries({name:'person',package:'company',phone:'phone',email:'email',city:'city',items:'items',date:'date',address:'address'}))this.set(n,get(id).value);
  }},
  fetch:(url,options)=>{
    requests.push({url,payload:new URLSearchParams(options.body)});
    if(mode==='offline')return Promise.reject(new Error('offline'));
    if(mode==='timeout')return new Promise((_,reject)=>options.signal.addEventListener('abort',()=>reject(new Error('timeout'))));
    return Promise.resolve({ok:mode!=='http'});
  }
 };
 runInNewContext(script,context);
 const send=()=>formEl.listeners.submit({preventDefault(){}});
 const fill=()=>{
   get('person').value='Internal QA';get('company').value='Company QA';
   get('email').value='guest@example.org';get('city').value||='Irving';
   get('date').value='2027-02-05';
   get('time').selectedIndex=3;get('time').value='Multiple dates and locations';
   get('items').value='Second date in Plano at 10 am';
   formEl.listeners.input();
 };
 return {get,fill,send,win:context.window,requests,events,chips,button,formEl,timers,setMode:m=>{mode=m;}};
}
for(const [n,v] of [[100,'553'],[150,'750'],[200,'956'],[300,'1,350']]){
 const h=test(); h.chips.find(c=>c.textContent===String(n)).listeners.click();
 assert.equal(h.get('value').textContent,'From $'+v);
}
for(const [key,expected] of Object.entries({company:750,chairs:525,appreciation:537,picnic:336,buffet:675,fair:448,holiday:589})){
 const h=test('?guide='+key+'&example=1');
 assert.equal(h.get('value').textContent,'From $'+expected,key);
 assert.equal(h.get('tent').checked,key==='picnic');
}
for(const [city,,,,layout] of areas){
 const h=test('?city='+citySlug(city));
 assert.equal(h.get('city').value,city);
 assert.equal(h.get('layout').value,layout);
}
for(const [event,price] of [['schools',552],['universities',448],['conferences',588],['multi',525],['recurring',675]]) {
 const h=test('?event='+event+'&example=1');
 assert.equal(h.get('value').textContent,'From $'+price);
 if(event==='recurring')assert.equal(h.get('series').hidden,false);
}
{
 const h=test('?guide=company&example=1','offline');
 h.fill();h.get('time').value='Recurring events';h.get('time').selectedIndex=5;
 h.get('frequency').value='Monthly';h.get('due').value='2027-01-12';
 h.get('stops').querySelectorAll=()=>[{querySelector:selector=>{
   const value={date:'2027-02-18',city:'Plano',tables:'10',seats:'60',ready:'noon'}[selector.split('"')[1]];
   return {value,valueAsNumber:Number(value)};
 }}];
 h.win.rrEmailOffer={reference:()=>'RAYS10-0123456789AB',ready:()=>false};
 await h.send();assert.equal(h.requests.length,0);
 h.win.rrEmailOffer.ready=()=>true;h.win.rrRefreshInquiry();
 assert.equal(h.get('value').textContent,'From $690');
 await h.send();
 const details=h.requests[0].payload.get('items');
 for(const token of ['$690','$390','−$60','RAYS10-0123456789AB','Monthly','2027-01-12','Plano','10 tables','60 chairs','noon']){
   assert(details.includes(token),token);
   for(const id of ['text','mail'])assert(decodeURIComponent(h.get(id).href).includes(token));
 }
 assert(!JSON.stringify(h.events).includes('RAYS10'));
}
const bad=test('?city=__proto__&guide=constructor&example=1');
assert.equal(bad.get('city').value,'');assert.equal(bad.get('count').value,'');
bad.fill();bad.get('email').value='';await bad.send();assert.equal(bad.requests.length,0);
bad.get('phone').value='123';await bad.send();assert.equal(bad.requests.length,0);
bad.get('phone').value='(214) 555-0100';await bad.send();assert.equal(bad.requests.length,1);
const sample=test('?guide=company&example=1','preview');sample.fill();await sample.send();assert(!sample.requests.length);
for(const mode of ['success','http','offline','timeout']){
 const h=test('?guide=buffet&example=1',mode);
 h.fill();
 const pending=h.send();await h.send();
 assert.equal(h.requests.length,1);
 if(mode==='timeout')h.timers[0]();
 await pending;
 const {url,payload}=h.requests[0];
 assert.equal(url,'/');assert.equal(payload.get('form-name'),'quote');
 assert.deepEqual([...payload.keys()].sort(),names);
 assert.equal(payload.get('email'),'guest@example.org');
 for(const s of ['25 tables, 120 chairs','Multiple dates and locations','Company QA','2027-02-05','Second date in Plano','Irving'])assert(payload.get('items').includes(s),s);
 if(mode!=='success'){
  assert(!h.button.disabled&&!h.formEl.hidden&&!h.get('alternatives').hidden);
  assert(!h.events.some(e=>e[1]==='generate_lead'));
  assert(h.get('items').value.includes('Plano'));
  for(const id of ['text','mail'])assert(decodeURIComponent(h.get(id).href).includes('25 tables, 120 chairs'));
  h.setMode('success');await h.send();assert.equal(h.requests.length,2);
 }
 assert(h.formEl.hidden && h.get('done').focused);
 await h.send();assert.equal(h.requests.length,mode==='success'?1:2);
 assert.equal(h.events.filter(e=>e[1]==='generate_lead').length,1);
 assert(!/example.org|Company QA|Internal QA|Second date|2027-02-05/.test(JSON.stringify(h.events)));
}
console.log('Corporate checks passed. Seven linked guides, 21 city routes, prices, phone or email, all field names, retries, timeout, double submit and private lead metrics.');

// Preview-only responsive fixtures. Render static copies at common phone widths,
// without a form endpoint, tracking, or changing any site framing headers.
const fixture='out/preview/company-layout/';
if(preview){
 const sample=(route,width)=>{
   const doc=read(route)
    .replace(/<script\b(?! src="\/assets\/js\/company-quote\.js)[^>]*>[\s\S]*?<\/script>/g,'')
    .replace(/<dialog[\s\S]*?<\/dialog>/g,'')
    .replace('<div id="rr-saving-bar" hidden>','<div id="rr-saving-bar">')
    .replace('id="companyForm"','id="companyForm" data-preview')
    .replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
   return `<section><h2>${width} px · ${route}</h2><output>Checking width</output><br><iframe title="${route} at ${width}" width="${width}" height="805" srcdoc="${doc}"></iframe></section>`;
 };
 mkdirSync(fixture,{recursive:true});
 writeFileSync(fixture+'index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Corporate layout review</title>
 <style>body{margin:8px;background:#ebeef0;font:14px system-ui}main{display:flex;gap:12px;flex-wrap:wrap}h2{font-size:13px}iframe{border:0;background:white}output{display:block}</style></head><body>
 <main>${sample(hub,390)}${sample('/event-rentals/universities/',320)}${sample('/event-rentals/conferences/',390)}${sample('/corporate-event-rentals/recurring/',375)}${sample('/event-gallery/',320)}${sample(guidePath('fair'),375)}${sample(hub,320)}${sample('/party-rentals/cedar-hill/',390)}${sample(hub,768)}${sample('/blog/',360)}</main>
 <script>window.addEventListener('load',async()=>{for(const frame of document.querySelectorAll('iframe')){
   const doc=frame.contentDocument;
   await doc.fonts.ready;
   const root=doc.documentElement;
   frame.parentElement.querySelector('output').textContent='Content width '+root.scrollWidth+' px / available '+root.clientWidth+' px';
 }});</script></body></html>`);
}else assert(!existsSync(fixture));
