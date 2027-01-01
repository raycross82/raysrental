// Test the same HTML and calculator that Netlify will serve.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {routes,stories} from './tent-stories.mjs';
import {localRoutes, lists, requestUrl} from './local-tent-stories.mjs';
import {exampleLists,exampleUrl} from './tent-examples.mjs';
const preview=['deploy-preview','branch-deploy'].includes(process.env.CONTEXT);
const base='https://raysrental.com';
const read=path=>readFileSync('out'+path,'utf8');
const sitemap=read('/sitemap.xml');
const index=read('/blog/index.html');
const graph=html=>JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
const blog=graph(index).find(n=>n['@type']==='Blog');
assert.equal(Object.keys(routes).length,12);
assert.equal(Object.keys(localRoutes).length,6);
assert(blog.blogPost.length>=17);
for(const old of ['party-rental-prices-dfw','graduation-party-rentals-dfw','backyard-cookout-checklist','backyard-quinceanera-dfw','seating-guide']){
  assert(index.includes('href="/blog/'+old+'/"'));
}
const titles=new Set(),descriptions=new Set();
const checkLinks=(html,path)=>{
  const main=html.match(/<main\b[\s\S]+?<\/main>/)[0];
  for(const [,href] of main.matchAll(/(?:href|src)="([/#][^"]*)"/g)){
    const u=new URL(href,base+path);
    const target=u.pathname+(u.pathname.endsWith('/')?'index.html':'');
    assert(existsSync('out'+target),'Missing '+href+' linked from '+path);
    if(u.hash)assert(read(target).includes('id="'+u.hash.slice(1)+'"'),'Missing anchor '+href+' in '+path);
  }
  for(const [,tag] of main.matchAll(/(<img [^>]+>)/g)){
    assert(/alt="[^"]+"/.test(tag)&&/width="\d+"/.test(tag)&&/height="\d+"/.test(tag)&&tag.includes('.webp'),tag);
  }
};
checkLinks(index,'/blog/');
assert.equal(index.includes('content="noindex'),preview);
for(const [key,path] of Object.entries(routes)){
  const url=base+path, html=read(path+'index.html'),story=stories[key];
  assert.equal(html.split('<h1>').length,2);
  assert.equal(html.split('<article>').length,2);
  assert(html.includes('id="rr-join"')&&html.includes('/assets/css/mobile-forms.css'));
  assert.equal(html.includes('content="noindex'),preview);
  assert.equal(html.split('rel="canonical" href="'+url+'"').length,2);
  assert.equal(sitemap.split('<loc>'+url+'</loc>').length,2);
  assert.equal(index.split('href="'+path+'"').length-1,key==='carpas'?2:1);
  assert.equal(blog.blogPost.filter(n=>n['@id']===url+'#article').length,1);
  const nodes=graph(html),post=nodes.find(n=>n['@type']==='BlogPosting');
  assert.equal(nodes.find(n=>n['@type']==='BreadcrumbList').itemListElement.at(-1).item,url);
  assert.equal(post.url,url);
  assert.equal(post.headline,story.headline);
  assert(post.datePublished && post.datePublished<=post.dateModified);
  assert(html.includes('<time datetime="'+post.datePublished+'"'));
  assert(sitemap.includes('<loc>'+url+'</loc><lastmod>'+post.dateModified+'</lastmod>'));
  assert.equal(post.inLanguage,key==='carpas'?'es-US':'en-US');
  assert(html.includes('<html lang="'+post.inLanguage+'"'));
  assert(!html.includes('All six tent guides'));
  assert.equal(post.image,base+story.photo);
  assert(html.includes('property="og:image" content="'+post.image+'"'));
  assert(html.includes('property="og:url" content="'+url+'"'));
  assert(!html.includes('undefined'));
  titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
  descriptions.add(html.match(/<meta name="description" content="(.*?)"/)[1]);
  checkLinks(html,path);
}
assert.equal(titles.size,12);assert.equal(descriptions.size,12);
const {rates,tentRates}=JSON.parse(readFileSync('pricing.json','utf8'));
for(const [size,tables] of [['20x20',4],['20x40',6]]){
  const subtotal=tentRates[size]+24*rates.chairs+tables*rates.tables;
  assert(read(routes.cost+'index.html').includes('$'+subtotal));
}
let change;
const box={hidden:true,addEventListener:(type,fn)=>{assert.equal(type,'input');change=fn;}};
const nodes={'tj-diners':{},'tj-extra':{},'tj-result':{}};
runInNewContext(read('/assets/js/tent-tables.js'),{document:{querySelector:()=>box,getElementById:id=>nodes[id]}});
assert.equal(box.hidden,false);
for(const [people,extras,want] of [[1,0,'1 table total'],[20,0,'4 tables total'],[30,1,'6 tables total'],[48,0,'8 tables total'],[50,2,'11 tables total'],[0,0,'whole numbers'],[12,-1,'whole numbers'],[NaN,0,'whole numbers'],[6.5,0,'whole numbers']]){
  nodes['tj-diners'].valueAsNumber=people;
  nodes['tj-extra'].valueAsNumber=extras;
  change();
  assert(nodes['tj-result'].textContent.includes(want),want);
}
// Follow the links in both the articles and tent comparison cards, then
// exercise the actual form script, including its handoff to FormData.
const hub=read('/tent-rentals/index.html');
function checkPlan(key,search,existing='') {
  const list=lists[key]||exampleLists[key];
  const story=Object.hasOwn(lists,key);
  const article=story?read(localRoutes[key]+'index.html'):hub;
  const href=story?requestUrl(key):exampleUrl(list.size);
  const to=new URL(href,base);
  assert(article.includes('href="'+href+'"'));
  const target=read(to.pathname+'index.html');
  assert.equal(to.hash,'#tent-quote');
  assert(target.includes('id="tent-quote"'));
  const json=target.match(/data-plans="([^"]+)"/)[1].replaceAll('&quot;','"');
  assert.deepEqual(JSON.parse(json)[key],list);
  const qty=['6-ft table','folding chair','drink cooler','JBL speaker'].map(item=>({
    dataset:{item}, value:'',get valueAsNumber(){return this.value===''?NaN:Number(this.value);}
  }));
  qty[0].value=existing;
  const extras={hidden:true,open:false,querySelectorAll:()=>qty,addEventListener(){},dataset:{plans:json}};
  let onFormData;
  const city={value:existing?'Euless':''};
  const form={elements:{city},querySelector:()=>extras,addEventListener:(t,f)=>{if(t==='formdata')onFormData=f;}};
  runInNewContext(read('/assets/js/tent-request.js'),{document:{querySelector:()=>form},window:{FormDataEvent:class{},location:{search:search??to.search}},URLSearchParams});
  if(search!==undefined || existing){
    assert(!extras.open && qty[0].value===existing && city.value===(existing?'Euless':''));
    return;
  }
  assert(extras.open && !extras.hidden);
  assert.equal(city.value,list.city);
  assert.equal(Number(qty[0].value),list.tables);
  assert.equal(Number(qty[1].value),list.chairs);
  assert(qty.slice(2).every(q=>!q.value));
  const size=target.match(/<option value="([^"]+)" selected>[^<]+<\/option>/)[1];
  assert(size.startsWith(list.size.replace('x',' × ')+' ft tent'));
  const data=new Map([['package',size],['items','Guest note']]);
  onFormData({formData:data});
  assert(data.get('items').includes(list.tables+' × 6-ft table'));
  assert.equal(data.get('items').includes('folding chair'),!!list.chairs);
  assert(data.get('items').endsWith('Guest note'));
  const subtotal=tentRates[list.size]+list.tables*rates.tables+list.chairs*rates.chairs;
  if(story) {
    assert(article.includes('<dd>$'+subtotal+'</dd>'));
    assert(article.includes('id="rental-list"') && article.includes('href="#rental-list"'));
  } else {
    const card=article.match(/<article class="tent-option">[\s\S]*?<\/article>/g).find(a=>a.includes('href="'+href+'"'));
    assert(card && card.includes('· $'+subtotal+'</strong>') && card.includes('href="'+to.pathname+'"'));
    assert(target.includes('href="'+href+'"') && target.includes('Example rental total · $'+subtotal));
  }
}
for(const key of Object.keys(localRoutes))checkPlan(key);
for(const key of Object.keys(exampleLists))checkPlan(key);
for(const key of ['cost','shower'])assert(read(routes[key]+'index.html').includes('href="'+exampleUrl('20x20')+'"'));
checkPlan('lunch',undefined,'3');
for(const query of ['','?plan=constructor','?plan=__proto__','?plan=graduation'])checkPlan('reunion',query);
checkPlan('wedding',undefined,'2');
// These city pages lead with furniture. Keep tent discovery, setup
// pricing and city-specific links under test even when the title changes.
const displayPrice = n => '$'+(Number.isInteger(n) ? n : n.toFixed(2));
const furnitureTitles = {
  '/party-rentals/dallas/':'Dallas Table &amp; Chair Rentals | Chairs '+displayPrice(rates.chairs),
  '/party-rentals/irving/':'Irving Table &amp; Chair Rentals | Tables From '+displayPrice(rates.tables),
  '/party-rentals/fort-worth/':'Fort Worth Table &amp; Chair Rentals | View Prices',
  '/party-rentals/arlington/':'Arlington Party Rentals | Chairs '+displayPrice(rates.chairs)+', Tables '+displayPrice(rates.tables)
};
const checkSearch=path=>{
  const html=read(path+'index.html');
  const title=html.match(/<title>(.*?)<\/title>/)[1];
  const desc=html.match(/<meta name="description" content="(.*?)"/)[1];
  assert(/tent/i.test(desc),path+' missing tent description');
  if (Object.hasOwn(furnitureTitles,path)) {
    assert.equal(title,furnitureTitles[path],path+' furniture title');
    assert(html.includes('from $'+tentRates['10x20']+' with tent setup included. Delivery is extra.'),path+' tent terms');
    assert(html.includes('href="/tent-rentals/"'),path+' tent hub');
  } else {
    assert(/tent/i.test(title),path+' missing tent title');
  }
  for(const tag of ['og','twitter']) {
    assert(html.includes(tag+':title" content="'+title+'"') && html.includes(tag+':description" content="'+desc+'"'),path);
  }
  assert(html.includes('rel="canonical" href="'+base+path+'"'));
  assert(sitemap.includes('<loc>'+base+path+'</loc><lastmod>'));
  return html;
};
for(const path of ['/','/inventory/'])assert(checkSearch(path).includes('href="/tent-rentals/#sizes"'));
checkSearch('/tent-rentals/');
for(const [size,rate] of Object.entries(tentRates)){
  const html=checkSearch('/tent-rentals/'+size+'/');
  assert(html.match(/<title>(.*?)<\/title>/)[1].includes('$'+rate));
}
for(const [city,key] of Object.entries({waxahachie:'reunion',dallas:'wedding','fort-worth':'graduation',mesquite:'parks',garland:'parks',plano:'office',irving:'office',arlington:'carpas'})) {
  const html=checkSearch('/party-rentals/'+city+'/');
  assert(html.includes('href="'+routes[key]+'"'));
  const query=html.match(/href="\/tent-rentals\/\?city=([^"]+)#tent-quote"/)[1];
  assert.equal(decodeURIComponent(query).toLowerCase(),city.replaceAll('-',' '));
}
console.log('Tent blog passed. Twelve tent posts, five existing guides, eight city quote links, metadata, nine editable rental lists and nine seating cases checked.');
