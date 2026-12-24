// Validate the generated HTML, then exercise the actual quote and promo scripts
// entirely offline. No customer, lead or payment is submitted.
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {runInNewContext,Script} from 'node:vm';
import {plans,occasions,tentRates,pathFor,quoteFor,usd} from './tent-plans.mjs';

const read = file=>readFileSync('out/'+file,'utf8');
const preview = ['deploy-preview','branch-deploy'].includes(process.env.CONTEXT);
const root='https://raysrental.com';
const sitemap = read('sitemap.xml');
const hub=read('tent-rentals/index.html');
const comparison=read('tent-rentals/packages/index.html');
const titles=new Set(), descriptions=new Set();
assert.equal(existsSync('out/preview/tent-rentals/index.html'),preview);
if(preview) {
  assert.equal(read('preview/tent-rentals/index.html').split('data-review=').length,7);
  const layout=read('preview/tent-rentals/layouts.js');
  new Script(layout);
  const {snapshots,localStyles}=JSON.parse(layout.match(/const samples=(.*);/)[1]);
  assert.equal(snapshots.length,6);
  for(const {body,styles} of snapshots){
    assert(!/<(?:form|script)\b/i.test(body));
    assert(styles.every(path=>localStyles[path].length>0));
    assert(styles.includes('/assets/css/tent-events.css'));
  }
}
for(const path of ['/tent-rentals/',pathFor('packages'),...occasions.map(p=>pathFor(p.slug))]){
  const html=read(path.slice(1)+'index.html');
  assert.equal(html.split('<h1>').length,2);
  titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
  descriptions.add(html.match(/<meta name="description" content="([^"]+)"/)[1]);
  assert.equal(html.split('rel="canonical" href="'+root+path+'"').length,2,path);
  assert(html.includes('property="og:url" content="'+root+path+'"'));
  assert.equal(html.includes('name="robots" content="noindex'),preview);
  assert.equal(sitemap.split('<loc>'+root+path+'</loc>').length,2);
  assert(hub.includes('href="'+path+'"'));
  assert(html.includes('/assets/css/mobile-forms.css'), 'Use the shared responsive header');
  assert(html.includes('id="rr-saving-bar"') && html.includes('25%'));
  const graph=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'];
  for(const node of ['WebPage','Service','BreadcrumbList']) assert(graph.some(n=>n['@type']===node),node+' missing '+path);
  if(path!='/tent-rentals/'){
    assert(graph.some(n=>n['@type']==='FAQPage'));
    const offers=graph.find(n=>n['@type']==='Service').offers;
    const expected=plans.filter(p=>path===pathFor('packages')||path===pathFor(p.slug));
    assert.equal(offers.length,expected.length);
    for(const p of expected){
      assert(offers.some(o=>o.price===p.total&&o.name===p.name&&o.priceCurrency==='USD'));
      assert(html.includes('href="'+quoteFor(p.key)+'"'));
      assert(html.includes('<dd>'+usd(p.total)+'</dd>'));
    }
  }
  const main=html.split('<main')[1].split('</main>')[0];
  for(const [,href] of main.matchAll(/(?:href|src)="([/#][^"]*)"/g)){
    const dest=new URL(href,root+path);
    const rel=dest.pathname.slice(1)+(dest.pathname.endsWith('/')?'index.html':'');
    assert(existsSync('out/'+rel),'missing '+href+' in '+path);
    if(dest.hash) assert(read(rel).includes('id="'+dest.hash.slice(1)+'"'),href+' in '+path);
  }
}
assert.equal(titles.size,6); assert.equal(descriptions.size,6);
for(const key of Object.keys(tentRates)){
  assert(hub.includes('href="'+pathFor(key)+'"') && read(pathFor(key).slice(1)+'index.html').includes('id="tent-quote"'));
}
const quote=read('quote/index.html'),calc=read('assets/js/quote.js'), win={};
runInNewContext(quote.split('/* rr-agreement-handoff:start */')[1].split('/* rr-agreement-handoff:end */')[0], {
  window:win, document:{getElementById:()=>null}, TextEncoder,TextDecoder,btoa,atob
});
function start(search){
  const nodes=new Map();
  function node(id){
    if(!nodes.has(id))nodes.set(id,{value:'',textContent:'',dataset:{},addEventListener(){}, appendChild(){}});
    return nodes.get(id);
  }
  for(const [,id,price,name] of quote.matchAll(/id="q-([\dxa-z]+)"[^>]*data-price="([\d.]+)" data-name="([^"]+)"/g)){
    Object.assign(node('#q-'+id),{value:0,dataset:{price,name}});
  }
  Object.assign(node('input[name=package]:checked'),{value:'none',dataset:{price:0}});
  const w={rrQuoteHandoff:win.rrQuoteHandoff};
  runInNewContext(calc,{window:w,location:{search},document:{querySelector:node,querySelectorAll:()=>[],createElement:()=>({})}});
  return {node,w};
}
for(const p of plans) {
  const {node,w}=start(new URL(quoteFor(p.key),root).search+'&price=1&tables=99');
  assert.equal(node('#q-tables').value,p.tables);
  assert.equal(node('#q-chairs').value,p.chairs);
  for(const t of Object.keys(tentRates))assert.equal(node('#q-'+t).value,Number(t===p.tent));
  assert.equal(node('#s-subtotal').textContent,usd(p.total));
  assert.equal(node('#f-total').value,usd(p.total)+' + delivery');
  assert.equal(node('#f-items').value.includes('Complimentary cooler'),p.cooler);
  assert(node('#f-items').value.includes(p.tent.replace('x',' × ')+' ft tent'));
  assert(node('#f-items').value.includes(p.chairs+'x Folding Chair'));
  assert.equal(node('#tent-plan').hidden,false);
  w.rrEmailOffer={reference:()=> 'Rays10',updateQuote(){}};
  w.rrRefreshQuote();
  assert.equal(node('#f-total').value,usd(Math.round(p.total*90)/100)+' + delivery');
  assert(comparison.includes('id="'+p.key+'"'));
}
assert.equal(start('?tentPlan=constructor').node('#s-subtotal').textContent,'$0');
assert.equal(start('?tentPlan=shower&tent=10x20').node('#s-subtotal').textContent,usd(tentRates['10x20']));
console.log('Six unique tent pages, internal links, sitemap, metadata, five cart presets and promo calculations passed.');
