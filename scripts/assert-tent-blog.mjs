// Test the same HTML and calculator that Netlify will serve.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {routes,stories} from './tent-stories.mjs';
const preview=['deploy-preview','branch-deploy'].includes(process.env.CONTEXT);
const base='https://raysrental.com';
const read=path=>readFileSync('out'+path,'utf8');
const sitemap=read('/sitemap.xml');
const index=read('/blog/index.html');
const graph=html=>JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
const blog=graph(index).find(n=>n['@type']==='Blog');
assert(blog.blogPost.length>=11);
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
  assert(index.includes('href="'+path+'"')&&blog.blogPost.some(n=>n['@id']===url+'#article'));
  const nodes=graph(html),post=nodes.find(n=>n['@type']==='BlogPosting');
  assert.equal(nodes.find(n=>n['@type']==='BreadcrumbList').itemListElement.at(-1).item,url);
  assert.equal(post.url,url);
  assert.equal(post.headline,story.headline);
  assert.equal(post.image,base+story.photo);
  assert(html.includes('property="og:image" content="'+post.image+'"'));
  assert(html.includes('property="og:url" content="'+url+'"'));
  assert(!html.includes('undefined'));
  titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
  descriptions.add(html.match(/<meta name="description" content="(.*?)"/)[1]);
  checkLinks(html,path);
}
assert.equal(titles.size,6);assert.equal(descriptions.size,6);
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
console.log('Tent blog passed. Six posts, five existing guides, local links, metadata, estimates and nine seating cases checked.');
