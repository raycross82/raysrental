// Run after the tent journal and before newsletter injection and image sizing.
import assert from 'node:assert/strict';
import {buyerPages,services,gallery} from './business-rentals.mjs';
import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {areas,citySlug} from './corporate-areas.mjs';
import {diagram} from './company-diagrams.mjs';
import {companyForm} from './corporate-form.mjs';
import {guides,guidePath,hub,photo,pdf,money,setup} from './corporate-guides.mjs';
import {NEW_DISPLAY, NEW_E164} from './phone.mjs';

const {rates,tentRates}=JSON.parse(readFileSync('pricing.json','utf8'));
const base='https://raysrental.com', date='2026-12-26';
const preview=['deploy-preview','branch-deploy'].includes(process.env.CONTEXT);
const robots=preview?'noindex, nofollow':'index, follow, max-image-preview:large';
const read=route=>readFileSync('out'+route+'index.html','utf8');
const changed=new Set();
const write=(route,html)=>{
  assert(!html.includes('undefined</')&&!html.includes('{{'),'Unresolved template on '+route);
  mkdirSync('out'+route,{recursive:true});
  writeFileSync('out'+route+'index.html',html);
  changed.add(route);
};
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const json=n=>'<script type="application/ld+json">'+JSON.stringify(n).replaceAll('<','\\u003c')+'</script>';
const arrow='<span aria-hidden="true">→</span>';
const style='<link rel="stylesheet" href="/assets/css/company.css?v=2">';
const decorate=(html)=>html.replace('</head>',style+'\n</head>');
const quote=(params='')=>hub+(params?'?'+params:'')+'#company-quote';
const cta=(to,label)=>`<a class="co-btn" href="${to}">${label} ${arrow}</a>`;
const download=`<a href="${pdf}" class="co-download" download>Download the planning worksheet <span>PDF · 2 pages</span></a>`;
const keys=Object.keys(guides);
const blog=read('/blog/');
const head=blog.slice(blog.indexOf('<!-- Google tag'),blog.indexOf('<script type="application/ld+json">')).replace(/<link rel="preload" as="image"[^>]*>/g,'');
const mobile=blog.match(/<link rel="stylesheet" href="\/assets\/css\/mobile-forms[^"]+">/)[0];
const header=blog.slice(blog.indexOf('</head>'),blog.indexOf('<main>')).replace('href="/blog/" aria-current="page"','href="/blog/" aria-current="location"');
const foot=blog.slice(blog.indexOf('<footer'));
assert(head.includes('style.css') && head.includes('gtag(') && foot.includes('callbar'));
const mobileAction=(html,url)=>html.replace('<a class="cb-text"',()=>`<a class="co-call" href="${url}">Company quote</a><a class="cb-text"`);
function polish(html,title,desc,edit=()=>{}) {
  let result=html.replace(/<title>[^<]*<\/title>/,()=>'<title>'+escape(title)+'</title>')
   .replace(/(<meta (?:property|name)="(description|og:title|og:description|twitter:title|twitter:description)" content=")[^"]*"/g,
    (_,p,k)=>p+escape(k.endsWith('title')?title:desc)+'"')
   .replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(_,data)=>{
     const doc=JSON.parse(data);
     for(const n of doc['@graph']||[doc]){
       if(['Blog','WebPage'].includes(n['@type'])) Object.assign(n,{name:title,description:desc,dateModified:date});
       if(n['@type']==='Service')n.description=desc;
       edit(n);
     }
     return json(doc);
   });
  if (!result.includes('name="twitter:title"')) {
    const image=result.match(/<meta property="og:image" content="([^"]+)"/)[1];
    result=result.replace('</head>',()=>`<meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(desc)}"><meta name="twitter:image" content="${image}"></head>`);
  }
  return result;
}
function picture(g) {
 const src=g.image===photo?`srcset="/assets/img/business/company-lunch-720.webp 720w, ${photo} 1350w" sizes="(max-width: 820px) 100vw, 56vw"`:'';
 return `<img src="${g.image}" ${src} alt="${escape(g.alt)}" fetchpriority="high">`;
}
function table(caption,columns,rows){
 return `<div class="co-table"><table><caption>${caption}</caption><thead><tr>${columns.map(c=>'<th scope="col">'+c+'</th>').join('')}</tr></thead><tbody>${rows.map(([name,...cells])=>`<tr><th scope="row">${name}</th>${cells.map(c=>'<td>'+c+'</td>').join('')}</tr>`).join('')}</tbody></table></div>`;
}
const dinner=n=>Math.ceil(n/6);
const price=(t,c)=>money(t*rates.tables+c*rates.chairs+setup);
const tables={
 meal:table('One-day company lunch estimates',['Guests','Tables','Chairs','From'],[100,150,200].map(n=>[n,dinner(n),n,price(dinner(n),n)])),
 rows:table('One day of chair rentals, with no tables',['Chairs','Chairs only','With setup from'],[100,150,200].map(n=>[n,money(n*rates.chairs),price(0,n)])),
 buffet:table('One sample service plan',['Station','Tables','Chairs'],[['Dining',20,120],['Buffet',2,0],['Drinks',1,0],['Dessert',1,0],['Check-in',1,0],['Total',25,120]]),
 expo:table('One table and two chairs per booth',['Booths','Tables','Chairs','From'],[10,20,30,40].map(n=>[n,n,2*n,price(n,2*n)])),
 tents:table('Tent rentals with setup',['Size in feet','Area','Tent price'],Object.entries(tentRates).map(([size,v])=>{
   const [a,b]=size.split('x').map(Number);
   return [`<a href="/tent-rentals/${size}/">${a} × ${b}</a>`,(a*b)+' sq ft',money(v)];
 }))
};
const list=(links=keys)=>`<div class="co-links">${links.map(k=>`<a href="${guidePath(k)}">${guides[k].card} ${arrow}</a>`).join('')}</div>`;
const library=`<div class="co co-library" id="company-guides"><div class="container"><div><p class="co-label">DFW event guides</p><h2>Planning a company event?</h2><p>Estimate the equipment for a lunch, a conference or a full evening of awards.</p>${download}</div>${list()}</div></div>`;
function article(key,g) {
 const route=guidePath(key), url=base+route;
 const target=quote('guide='+key), preset=quote('guide='+key+'&amp;example=1');
 const sections=g.sections.map(([title,body],i)=>`<section id="part-${i+1}"><h2>${escape(title)}</h2>${body.replace(/\{\{(\w+)\}\}/g,(_,k)=>tables[k])}</section>`).join('');
 const words=(g.intro+' '+sections).replace(/<[^>]+>/g,' ').trim().split(/\s+/).length;
 const author={'@type':'Organization','@id':base+'/#business',name:'Ray’s Rentals',url:base+'/'};
 const schema={'@context':'https://schema.org','@graph':[
  {'@type':'WebPage','@id':url,url,name:g.title,description:g.desc,breadcrumb:{'@id':url+'#crumbs'},mainEntity:{'@id':url+'#article'}},
  {'@type':'BlogPosting','@id':url+'#article',url,headline:g.heading,description:g.desc,datePublished:date,dateModified:date,
    author,publisher:author,inLanguage:'en-US',articleSection:g.tag,wordCount:words,image:base+g.image,mainEntityOfPage:{'@id':url},isPartOf:{'@id':base+'/blog/'}},
  {'@type':'BreadcrumbList','@id':url+'#crumbs',itemListElement:[['Home','/'],['Blog','/blog/'],[g.heading,route]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:base+path}))}
 ]};
 const title=escape(g.title),desc=escape(g.desc);
 write(route,`<!DOCTYPE html><html lang="en-US"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><meta name="robots" content="${robots}">
<link rel="canonical" href="${url}"><meta name="theme-color" content="#0E1C30">
<meta property="og:type" content="article"><meta property="og:site_name" content="Ray’s Rentals">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${base+g.image}"><meta property="og:image:alt" content="${escape(g.alt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${base+g.image}">
${head}${mobile}${style}${json(schema)}
${header}
<main class="co co-post"><article>
 <div class="co-mast"><div class="container">
  <nav aria-label="Breadcrumb" class="co-crumbs"><a href="/">Home</a> / <a href="/blog/#company-guides">Blog</a> / <span aria-current="page">${g.tag}</span></nav>
  <div class="co-open"><div>
   <h1>${escape(g.heading)}</h1>
   <p class="co-deck">${escape(g.intro)}</p><p class="co-by">Ray’s Rentals · <time datetime="${date}">December 26, 2026</time> · ${Math.ceil(words/200)} min read</p>
   <a href="${target}" class="co-action">Request a company quote ${arrow}</a></div>
   ${diagram(key)||`<figure>${picture(g)}<figcaption>Illustrative setup · Dallas–Fort Worth</figcaption></figure>`}
  </div>
 </div></div>
 <div class="container co-reading"><aside>
  <nav aria-label="Article sections"><p class="co-label">In this guide</p>${g.sections.map(([h],i)=>`<a href="#part-${i+1}">${escape(h)}</a>`).join('')}</nav>
  ${download}<a class="co-action" href="${hub}">Corporate rentals ${arrow}</a>
 </aside><div class="co-story">${sections}
 <div class="co-example"><h2>Start with this example</h2><p>Change the count or layout and add another date or location. Ray will check availability before you book.</p>${cta(preset,g.action)}<p><a href="${target}">Start with my own list</a> · <a href="tel:${NEW_E164}">${NEW_DISPLAY}</a></p></div>
 </div></div></article>
 <div class="co-more"><div class="container"><h2>Related company guides</h2>${list(g.next)}</div></div>
</main>${mobileAction(foot,target)}`);
}
keys.forEach(k=>article(k,guides[k]));
const index=polish(blog,'DFW Party Planning Blog | Company Events & Tent Guides',
 'Plan DFW company parties, large seating orders and backyard events. Compare tent prices, choose a layout or download a company party worksheet.',
 n=>{if(n['@type']==='Blog') n.blogPost.unshift(...keys.map(key=>({'@id':base+guidePath(key)+'#article'})));})
 .replace('<nav class="tj-topics" aria-label="Browse tent articles">','<nav class="tj-topics" aria-label="Browse articles"><a href="#company-guides">Company events ↓</a>')
 .replace('<div class="tj-line"><h2>Backyard tent guides',()=>'<div id="co-blog">'+library+'</div><div class="tj-line"><h2>Backyard tent guides')
 .replace('Compare tent prices, check a park reservation or plan the seating for your next gathering.','Plan a company lunch, compare tent prices or work out seating for your next event.');
assert(index.includes('id="company-guides"'));
write('/blog/',decorate(index));

// Keep all five checked rate tables, six FAQ entries, schema and booking terms.
const hero=`<section class="co co-hero">
  <div class="container">
   <div class="co-copy">
    <p class="co-label">Dallas–Fort Worth</p>
    <h1>Corporate event rentals in DFW</h1>
    <p class="co-deck">Tables, chairs and tents for employee lunches, training days and company parties. We deliver, set up and collect the equipment after your event.</p>
    <div class="co-actions">${cta('#company-quote','Request a company quote')}<a href="#event-options">Explore event services ↓</a><a href="#room-setups">See layout prices ↓</a></div>
    <p class="co-phone">Talk to Ray <a href="tel:${NEW_E164}">${NEW_DISPLAY}</a></p>
   </div>
   <figure>${picture(guides.company)}<figcaption>Illustrative lunch setup · Linens and décor excluded</figcaption></figure>
  </div>
</section>
<div class="co co-plans"><div class="container">
  <div><p class="co-label">One-day estimates</p><h2>Lunch packages</h2></div>
  ${[100,150,200,300].map(n=>`<a data-meal="${n}" href="#company-quote"><span><b>${n} guests</b><small>${dinner(n)} tables · ${n} chairs</small></span><span>from <strong>${price(dinner(n),n)}</strong> ${arrow}</span></a>`).join('')}
  <p>6-ft folding tables ${money(rates.tables)} per day, folding chairs ${money(rates.chairs)} per day, delivery and setup from ${money(setup)}. One site, subject to availability. Tents are extra.</p>
</div></div>`;
const launch='2026-12-28';
const buyerRoutes=new Set([gallery,...Object.values(services).map(g=>g.url)]);
const directory=buyerPages({base,head,header,foot,mobile,style,json,escape,write,robots,hub,date:launch,cta,price,rates,setup,money,guidePath,diagram,mobileAction});
// Reuse only the standalone licensed PDF dependency. Load it on the first download.
copyFileSync('hq/public/assets/js/vendor/jspdf.umd.min.js','out/assets/js/rr-pdf-library.js');
const lead=companyForm({rates,preview,escape});
const old=read(hub);
const tentCopy=old.match(/<p data-tent-planning-link[^>]*>.*?<\/p>/)?.[0];
assert(tentCopy);
const intro=`<section class="co co-use"><div class="container">
 <div><p class="co-label">For businesses and event planners</p><h2>One request can cover several dates or venues</h2></div>
 <div><p>Organizing a company party at more than one office? List the date, city and setup for each stop. For example, you might need a Monday training room in <a href="/party-rentals/richardson/">Richardson</a> and a Friday employee lunch in <a href="/party-rentals/irving/">Irving</a>. We’ll check each delivery separately.</p>
 <p style="margin-top:12px">For a conference with breakout rooms, an expo or a grand opening, include a table count for registration and refreshments. Tell us when staff can open each room and when the last one must be clear.</p>${tentCopy}</div>
</div></section>`;
const hubTitle='Corporate Event Rentals DFW | Tables, Chairs & Tents';
let corporate=polish(old,hubTitle,'Plan a company party, job fair or office lunch in Dallas–Fort Worth. Price 100–300 seats and download a proposal for one or more sites.',
 n=>{if(n['@type']==='Service') n.name='Corporate table, chair and tent rentals in Dallas–Fort Worth';})
 .replace(/<link rel="preload" as="image"[^>]*>/g,'')
 .replaceAll('/assets/img/og-cover.jpg',photo)
 .replace(/<section class="page-hero">[\s\S]*?<section class="rr-guide">/,()=>hero+lead+directory+intro+library+'<section class="rr-guide" id="room-setups">')
 .replaceAll('Not at this time. Tables are bare 6-ft folding tables. If your event needs linens we can point you to a supplier.', 'Our standard estimate includes bare 6-ft folding tables. If you need tablecloths, include the count in your request so Ray can check availability and pricing.')
 .replace('Room Setup Guide','Room setups and prices')
 .replace('Layout First','Compare layouts')
 .replaceAll('href="/quote/">Send your date and headcount','href="#company-quote">Request a company quote')
 .replace('Send the date, the headcount and your layout and you will get an itemized quote back, usually within the hour.','Ask for itemized pricing by location and date. Have your venue name and headcount handy if you call.')
 .replace('Have a Date in Mind?','Ready to check your date?')
 .replace('Planning a party rather than a meeting? The','For additional seating ideas, the')
 .replace('</head>','<script src="/assets/js/company-proposal.js?v=1" defer></script><script src="/assets/js/company-quote.js?v=2" defer></script></head>');
assert(corporate.includes('id="companyForm"')&&corporate.includes('id="room-setups"'));
corporate=corporate.replaceAll('"dateModified":"'+date+'"','"dateModified":"'+launch+'"');
write(hub,mobileAction(decorate(corporate),'#company-quote'));

// These are existing pages, not a set of new location URLs.
const meta={
 'cedar-hill':['Cedar Hill Table & Chair Rentals | Large Event Seating','Price folding chairs and banquet tables in Cedar Hill, TX. Plan 150 seats for a presentation or dinner, compare party rentals and get a delivery quote.'],
 irving:['Irving Party Rentals | Company Events, Tents & Seating','Plan a Las Colinas company lunch, a backyard party or an Irving training day. Compare tables, chairs and tent rentals with setup from $300.'],
 'grand-prairie':['Grand Prairie Party Rentals | Corporate Events & Job Fairs','Rent tables and chairs in Grand Prairie, TX. Build a job fair by booth count or plan a seated company party with delivery and setup.'],
 arlington:['Arlington Party Rentals | Event Seating, Tables & Tents','Arlington event planners can price 100 chairs, tables and tents for a conference or company party. Ask about multiple dates, setup and venue access.'],
 plano:['Plano Party Rentals | Banquet Tables, Chairs & Tents','Plan a Plano company lunch with six-foot buffet and banquet tables. Compare tent sizes, check delivery and request a quote for your guest count.'],
 dallas:['Dallas Party Rentals | Tables, Chairs & Company Tents','Plan a Dallas company party or a wedding. Compare tables and chairs for 200 guests, tent rentals from $300 with setup and delivery to your venue.'],
 'fort-worth':['Fort Worth Party Rentals | Tents, Trade Show Tables & Chairs','Compare Fort Worth party tents, trade show tables and folding chairs. Request a booth layout or plan a graduation party with delivery and setup.']
};
function band(title,copy,url,label,key,place='Company events') {
 return `<section class="co co-local"><div class="container"><div><p class="co-label">${place}</p><h2>${escape(title)}</h2><p>${escape(copy)}</p></div>
 <div>${cta(url,label)}<a class="co-action" href="${guidePath(key)}">${guides[key].card} ${arrow}</a></div></div></section>`;
}
for(const [city,title,copy,key] of areas){
 const slug=citySlug(city), route='/party-rentals/'+slug+'/';
 let page=read(route);
 if(meta[slug])page=polish(page,...meta[slug]);
 const section=band(title,copy,quote('city='+slug),'Get a quote for '+city,key,city+' · Group rentals');
 assert(page.includes('<section class="article"'),route);
 page=page.replace('Get a '+city+' tent quote','Get a tent quote for '+city)
          .replace('<section class="article"',()=>section+'<section class="article"');
 write(route,decorate(page));
}
const home=read('/')
 .replace('<section id="reviews"',()=>'<div class="co co-gallery-link"><a href="'+gallery+'">See real deliveries and customer stories →</a></div><section id="reviews"')
 .replace(/<link rel="preload" as="image" href="\/assets\/img\/hero\.jpg">/g,'')
 .replace(/<div class="slide" style="background-image:url\('\/assets\/img\/hero\.jpg'\)"><\/div>/,
   ()=>`<div class="slide"><img src="${photo}" srcset="/assets/img/business/company-lunch-720.webp 720w, ${photo} 1350w" sizes="100vw" alt="" fetchpriority="high" style="width:100%;height:100%;object-fit:cover"></div>`)
 .replace('for your next backyard party, wedding or graduation.', 'for company events, weddings, graduations and backyard parties.')
 .replace('href="/inventory/">See Pricing</a>',()=>`href="/inventory/">See Pricing</a><a class="btn btn-ghost co-home" href="${quote('from=homepage')}">Company Quote</a>`);
assert(home.includes('class="btn btn-ghost co-home"')&&home.includes(photo));
write('/',decorate(home));
for(const [route,from,title,copy,key] of [
 ['/inventory/','inventory','Need banquet tables or a company seating plan?','Count dining, buffet and registration tables separately. Get pricing for your layout and crew access at each venue.','buffet'],
 ['/event-rentals/','events','Planning a large party or a business event?','Start with the busiest part of the day. Send one guest count, several office locations or a list of exhibitor booths.','company'],
 ['/tent-rentals/','tents','Shade for a company lunch','Tell us how many employees eat at one time and whether the food line also needs cover. Include the tent, tables and chairs in one request.','picnic'],
 ['/blog/plano-irving-company-lunch-tent-rentals/','office-lunch','Booking more than one lunch?','Send a separate count and setup window for each location in a single company quote request.','appreciation']
]){
 const original=read(route);
 const marker=from==='office-lunch'?'</article>':from==='tents'?'<section class="tent-quote"':from==='inventory'?'<section class="cta-band"':'<div class="trustbar">';
 assert(original.includes(marker),route);
 const b=band(title,copy,quote('from='+from),'Request a company quote',key);
 const more=from==='events'?'<div class="co co-gallery-link">'+Object.values(services).slice(0,3).map(g=>'<a href="'+g.url+'">'+g.name+'</a>').join('')+'<a href="'+gallery+'">Delivery photos</a></div>':'';
 write(route,decorate(original.replace(marker,()=>from==='office-lunch'?marker+b:b+more+marker)));
}
const calc=read('/seating-calculator/').replace('Turn This Into a Quote</a></p>',()=>`Turn This Into a Quote</a></p>
 <p class="co-transfer"><a id="co-calc" href="${quote('from=calculator')}">Use this guest count for a company quote →</a><br>Starts with one chair per guest. Add any spare seats to your count.</p>
 <script src="/assets/js/company-count.js?v=1" defer></script>`);
assert(calc.includes('id="co-calc"'));
write('/seating-calculator/',decorate(calc));
const cart=read('/quote/').replace(/(<section class="page-hero">[\s\S]*?)(<\/section>)/,(_,content,end)=>content.replace(/<\/div>\s*$/,()=>`<p class="co-cart"><a href="${quote('from=cart')}">Planning a company event? Request a quote by headcount →</a></p></div>`)+end);
assert(cart.includes('class="co-cart"'));
write('/quote/',decorate(cart));

let sitemap=readFileSync('out/sitemap.xml','utf8');
for(const route of changed) {
 const start='<loc>'+base+route+'</loc>';
 const stamp=buyerRoutes.has(route)||[hub,'/','/event-rentals/','/tent-rentals/'].includes(route)?launch:date;
 const entry=start+'<lastmod>'+stamp+'</lastmod>';
 if(sitemap.includes(start)) {
   const tail=sitemap.slice(sitemap.indexOf(start)+start.length).match(/^<lastmod>[^<]+<\/lastmod>/)?.[0]||'';
   sitemap=sitemap.replace(start+tail,entry);
 }else{
   assert(buyerRoutes.has(route)||keys.some(k=>guidePath(k)===route),'Unexpected sitemap addition '+route);
   sitemap=sitemap.replace('</urlset>','<url>'+entry+'</url>\n</urlset>');
 }
}
for(const size of Object.keys(tentRates)){
 const tag='<loc>'+base+'/tent-rentals/'+size+'/</loc>';
 const rest=sitemap.slice(sitemap.indexOf(tag)+tag.length).match(/^<lastmod>[^<]+<\/lastmod>/)?.[0]||'';
 sitemap=sitemap.replace(tag+rest,tag+'<lastmod>'+launch+'</lastmod>');
}
writeFileSync('out/sitemap.xml',sitemap);
console.log('Company events: updated '+changed.size+' pages including '+keys.length+' new guides and '+areas.length+' existing local pages.');
