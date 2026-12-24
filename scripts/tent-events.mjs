// Extend the existing tent catalog after its prices and forms are built.
// All pages are static. A quote link carries only a recognized plan name.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {plans, occasions, tentRates, rates, size, usd, pathFor, quoteFor} from './tent-plans.mjs';

const read = file => readFileSync('out/'+file,'utf8');
const write = (file,html) => writeFileSync('out/'+file,html);
const root = 'https://raysrental.com', hub = '/tent-rentals/', packages = pathFor('packages');
const preview = ['deploy-preview','branch-deploy'].includes(process.env.CONTEXT);
const robots = preview ? 'noindex, nofollow' : 'index, follow, max-image-preview:large';
const base = read('tent-rentals/index.html');
const css = '<link rel="stylesheet" href="/assets/css/tent-events.css?v=2">';
const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const fmtSize = key => key.replace('x','×');
const header = base.slice(base.indexOf('</head>'),base.indexOf('<main'));
const footer = base.slice(base.indexOf('<footer'));
const fonts = base.slice(base.indexOf('<link href="https://fonts.googleapis.com'),base.indexOf('<link rel="stylesheet" href="/assets/css/availability'));
const mobileNav=base.match(/<link rel="stylesheet" href="\/assets\/css\/mobile-forms[^"]+">/)[0];
const analytics = base.slice(base.indexOf('<!-- Google tag'),base.indexOf('<link rel="stylesheet" href="/assets/css/mobile-forms'));
assert(header.includes('class="site-header"') && footer.includes('class="callbar"') && fonts.includes('style.css') && analytics.includes('gtag('));
const arrow = '<svg class="et-arrow" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const logo = '<svg viewBox="0 0 40 30" width="36" height="27" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M2 14Q17 9 20 2Q23 9 38 14v2Q35 21 32 16Q29 21 26 16Q23 21 20 16Q17 21 14 16Q11 21 8 16Q5 21 2 16ZM3 14H37M4 19V28M36 19V28M20 2Q17 12 12 14M20 2Q23 12 28 14"/></svg>';
const pic = (p,hero=false) => `<img src="${p.photo}" alt="${esc(p.alt)}" decoding="async" ${hero?'fetchpriority="high"':'loading="lazy"'}>`;
const crumb = label => `<nav class="et-path" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span>${label?`<a href="${hub}">Tent rentals</a><span>/</span>`:''}<span aria-current="page">${label||'Tent rentals'}</span></nav>`;
const head = (title,sub) => `<div class="et-head"><div><p class="et-tag">${sub}</p><h2>${title}</h2></div></div>`;
const btn = (p,label='Start my quote') => `<a class="et-btn" href="${quoteFor(p.key)}" data-plan="${p.key}">${label} ${arrow}</a>`;
const caveat = 'Tent setup included. Delivery is priced by location. Optional table and chair setup is separate.';
const styling = 'Illustrative setup. Décor, lighting, linens and table settings are not included.';
const line = p => `${fmtSize(p.tent)} tent · ${p.tables} tables · ${p.chairs} chairs`;
const terms = `<p class="et-fine">${caveat} Prices are per day. Ray confirms fit, availability and the final total before a 25% deposit reserves your date.</p>`;
const introFlag = `<div class="et-region">${logo}Dallas–Fort Worth, TX</div>`;
function gallery(skip) {
  return `<section class="et-gallery et-block" id="occasions"><div class="container">
  <div class="et-top"><div><p class="et-tag">Backyard celebrations</p><h2>${skip?'More outdoor party ideas':'What are you celebrating?'}</h2></div>${skip==='packages'?'':`<a class="et-text" href="${packages}">Compare all packages ${arrow}</a>`}</div>
  <div class="et-events ${skip&&skip!=='packages'?'et-three':''}">${occasions.filter(p=>p.slug!==skip).map(p=>`<a class="et-event" href="${pathFor(p.slug)}">
    ${pic(p)}<div><h3>${p.label} ${arrow}</h3><p>${line(p)}</p><strong>${usd(p.total)} <small>/ day</small></strong></div>
  </a>`).join('')}</div><p class="et-note">${styling} ${caveat}</p></div></section>`;
}

function breakdown(p) {
  return `<dl class="et-breakdown">
  <div><dt><a href="${pathFor(p.tent)}">${size(p.tent)} tent</a> with setup</dt><dd>${usd(tentRates[p.tent])}</dd></div>
  <div><dt>${p.tables} six-foot tables × ${usd(rates.tables)}</dt><dd>${usd(p.tables*rates.tables)}</dd></div>
  <div><dt>${p.chairs} folding chairs × ${usd(rates.chairs)}</dt><dd>$${(p.chairs*rates.chairs).toFixed(2)}</dd></div>
  ${p.cooler?'<div><dt>1 complimentary cooler</dt><dd>Included</dd></div>':''}
  <div class="et-total"><dt>Daily rental</dt><dd>${usd(p.total)}</dd></div></dl>`;
}

// Each icon represents one physical item in the advertised set, including the
// extra, unseated serving table. Distances are schematic, not site clearances.
function diagram(p){
  const meal=(x,y,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot})">
    <rect x="-38" y="-15" width="76" height="30" rx="4" fill="#fff" stroke="#264a51" stroke-width="1.6"/>
    ${[-1,1].flatMap(s=>[-24,0,24].map(t=>`<rect x="${t-8}" y="${s*27-7}" width="16" height="14" rx="4" fill="#264a51"/>`)).join('')}
    <path d="M-28 0H28" stroke="#b77051" stroke-width="3.5" stroke-dasharray="4 5"/></g>`;
  const service=(x,y,label)=>`<g transform="translate(${x} ${y})"><rect x="-43" y="-15" width="86" height="30" rx="4" fill="#f6d497" stroke="#84592d" stroke-width="1.3"/><text y="5">${label}</text></g>`;
  const scene={
    supper:meal(136,150)+meal(214,150),
    shower:meal(110,87)+meal(240,87)+meal(110,206)+meal(240,206)+service(175,303,'Gifts'),
    birthday:meal(104,88)+meal(246,88)+meal(104,210)+service(246,208,'Cake'),
    reveal:meal(96,161,90)+meal(254,161,90)+service(175,65,'Reveal')+'<path d="M175 238V108m-6 6 6-6 6 6" fill="none" stroke="#9b6547" stroke-width="2" stroke-dasharray="4 4"/>'
  }[p.key];
  const short = p.key==='supper', left=short?28:48, top=short?77:22;
  return `<figure class="et-diagram"><p class="et-tag">Layout idea · ${size(p.tent)}</p>
  <svg viewBox="0 0 350 ${p.key==='shower'?328:299}" role="img" aria-label="${p.planLabel}. ${p.caption}.">
  <rect x="${left}" y="${top}" width="${350-2*left}" height="${300-2*top}" rx="4" fill="#f7fbf4" stroke="#6b9084" stroke-width="1.8" stroke-dasharray="6 5"/>
  ${[left,350-left].flatMap(x=>[top,300-top].map(y=>`<circle cx="${x}" cy="${y}" r="5.5" fill="#285d50"/>`)).join('')}
  ${scene}</svg>
  <figcaption><strong>${p.caption}</strong><span>Dashed line marks the tent. Sketch is not to scale.</span></figcaption></figure>`;
}


function faqBlock(heading,faq) {
  return `<section class="et-block et-questions"><div class="container et-qgrid">${head(heading,'Before you book')}
  <div>${faq.map(([q,a])=>`<details class="faq-item"><summary>${esc(q)}</summary><div class="a">${esc(a)}</div></details>`).join('')}</div></div></section>`;
}

const titleFor=p=>p.title+' | Ray’s Rentals';
const maps = new Set();
function makePage({slug,label,title,meta,photo,faq,sets,content}){
  const path = pathFor(slug), url = root+path;
  const schema = {'@context':'https://schema.org','@graph':[
    {'@type':'WebPage','@id':url+'#page',url,name:title,description:meta,image:root+photo,
      mainEntity:{'@id':url+'#service'},breadcrumb:{'@id':url+'#breadcrumb'}},
    {'@type':'Service','@id':url+'#service',url,name:title,description:meta,serviceType:'Party tent rental',
      provider:{'@id':root+'/#business',name:'Ray’s Rentals','@type':'LocalBusiness'},
      areaServed:{'@type':'Place',name:'Dallas–Fort Worth, Texas'},
      offers:sets.map(p=>({'@type':'Offer',name:p.name,price:p.total,priceCurrency:'USD',
        description:line(p)+'. '+caveat,url:root+packages+'#'+p.key,
        businessFunction:'http://purl.org/goodrelations/v1#LeaseOut',
        priceSpecification:{'@type':'UnitPriceSpecification',price:p.total,priceCurrency:'USD',unitCode:'DAY'}}))},
    {'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:[['Home','/'],['Tent rentals',hub],[label,path]].map(([name,route],i)=>({'@type':'ListItem',position:i+1,name,item:root+route}))},
    {'@type':'FAQPage','@id':url+'#faq',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
  ]};
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(meta)}">
<meta name="robots" content="${robots}"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Ray’s Rentals">
<meta property="og:url" content="${url}"><meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(meta)}"><meta property="og:image" content="${root+photo}">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0E1C30">
<link rel="icon" href="/assets/img/favicon.png">${fonts}${mobileNav}${css}
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>${analytics}
${header}<main class="et">${content}</main>${footer}`;
  mkdirSync('out'+path,{recursive:true});
  write(path.slice(1)+'index.html',html);
  maps.add(url);
}

const sizeLinks = () => Object.keys(tentRates).map(t=>`<a class="et-size-link" href="${pathFor(t)}">${fmtSize(t)} tent · ${usd(tentRates[t])} ${arrow}</a>`).join('');
for (const p of occasions) {
  const label = p.label, meta=p.meta.replace('{total}',usd(p.total));
  makePage({...p,title:titleFor(p),meta,sets:[p],content:`
  <section class="et-cover et-${p.key}"><div class="container">${crumb(label)}
    <div class="et-split"><div class="et-intro">${introFlag}
      <h1>${p.focus} <em>tent rentals</em></h1><p>${p.intro}</p>
      <div class="et-hero-rate"><strong>${usd(p.total)}</strong><span>${line(p)}<br>Tent setup included · Delivery extra</span></div>
      <div class="et-actions">${btn(p)}<a href="#included">What’s included?</a></div>
    </div><figure>${pic(p,true)}<figcaption>${styling}</figcaption></figure></div>
  </div></section>
  <section class="et-block" id="included"><div class="container et-pair">
    <div>${head(esc(p.name),'Tent, table &amp; chair package')}<p>${p.use}</p>${breakdown(p)}${terms}
      <div class="et-actions">${btn(p,'Customize this setup')}<a href="${packages}">All packages</a></div></div>${diagram(p)}
  </div></section>
  <section class="et-block et-sand"><div class="container">${head(p.guide,'Planning your '+p.occasion)}
    <p class="et-lead">${p.lead}</p><ol class="et-steps">${p.steps.map(([h,d],i)=>`<li><span>0${i+1}</span><h3>${h}</h3><p>${d}</p></li>`).join('')}</ol>
    <div class="et-tip"><p>${p.compare}</p><a class="et-text" href="${pathFor(p.next)}">View ${fmtSize(p.next)} tent ${arrow}</a></div>
    <a class="et-text" href="${p.link}">${p.linkLabel} ${arrow}</a></div></section>
  ${faqBlock(p.focus+' tent questions',p.faq)}
  <section class="et-cta et-block"><div class="container"><div><h2>Have a date in mind?</h2>
    <p>Start with this setup and adjust the quantities. Ray will check your date and delivery address before you pay.</p></div>${btn(p,'Get my rental quote')}</div></section>
  ${gallery(p.slug)}`});
}

const packagesFAQ=[
 ['Do I have to keep every item in a package?','No. Each setup opens as individual rentals. You can change the chair count, remove a table or switch tent sizes. If you switch sizes, set the original tent quantity to zero.'],
 ['Are tent setup and delivery both included?','Each tent price includes tent installation. Delivery depends on the location, and arranging the tables and chairs is optional and priced separately. Ask for sidewall pricing and availability with your quote.'],
 ['Why do some packages include a cooler?','Ray’s includes a cooler when qualifying tables, chairs and speakers total $100 or more. The tent price does not count toward that amount. The quote adjusts the offer when you edit quantities.'],
 ['Does the number of chairs tell me the tent capacity?','No. The count tells you how many chairs you are renting. Buffet lines, walkways, gifts and the shape of the yard affect seating. Tell Ray how many guests need a seat under cover at once.']
];
const packageTitle='Tent, Table & Chair Rental Packages in DFW | Ray’s Rentals';
const packageMeta=`Compare five Dallas–Fort Worth tent packages from ${usd(plans[0].total)} with setup. See itemized tables and chairs, customize quantities and request a quote for your date.`;
const packagesSorted=plans.slice().sort((a,b)=>a.total-b.total);
makePage({slug:'packages',title:packageTitle,label:'Packages',meta:packageMeta,photo:plans[0].photo,faq:packagesFAQ,sets:plans,content:`
  <section class="et-cover et-package-cover"><div class="container">${crumb('Packages')}<div class="et-split">
    <div class="et-intro">${introFlag}<h1>Tent, table <em>&amp; chair packages</em></h1>
    <p>Five ways to set up your backyard, from ${usd(plans[0].total)} to ${usd(plans.at(-1).total)} per day. Start with a layout and adjust the quantities in your quote.</p>
    <div class="et-actions"><a class="et-btn" href="#compare">Compare packages ${arrow}</a><a href="#tent-only">Tent only</a></div>
    <p class="et-small">Tent setup included · Delivery and furniture setup extra</p></div>
    <div class="et-mosaic">${occasions.map((p,i)=>`<a href="#${p.key}" aria-label="${esc(p.name)} package">${pic(p,i===0)}<span>${esc(p.name)}</span></a>`).join('')}</div>
  </div></div></section>
  <section class="et-block" id="compare"><div class="container">${head('Compare the daily rental cost','Choose a starting point')}
    <p class="et-lead">Chairs are rental quantities. The space you need depends on your yard, guest seating and food stations.</p>
    <table class="et-cost"><caption>Daily rates before delivery and optional furniture setup</caption>
      <thead><tr><th scope="col">Package</th><th scope="col">Tent</th><th scope="col">Tables</th><th scope="col">Chairs</th><th scope="col">Daily</th></tr></thead>
      <tbody>${packagesSorted.map(p=>`<tr><th scope="row"><a href="#${p.key}">${esc(p.name)}</a></th><td>${fmtSize(p.tent)}</td><td>${p.tables}</td><td>${p.chairs}</td><td>${usd(p.total)}</td></tr>`).join('')}</tbody>
    </table>${terms}
    <div class="et-sets">${packagesSorted.map(p=>`<article class="et-set" id="${p.key}">
      ${pic(p)}<div class="et-inside"><h3>${esc(p.name)}</h3><p>${p.use}</p>
      ${breakdown(p)}${btn(p,'Customize quote')}
      <a class="et-text" href="${pathFor(p.slug||p.tent)}">${p.slug?'See layout idea':'See 20×40 tent'} ${arrow}</a>
      </div></article>`).join('')}</div><p class="et-note">${styling}</p>
    </div></section>
  <section class="et-block et-sand" id="tent-only"><div class="container">${head('Already have tables and chairs?','Tent-only rentals')}
  <p>Choose a tent with installation. Delivery is quoted by location.</p><div class="et-only">${sizeLinks()}</div>
  <p>Have a question about an open tent or adding walls? <a class="et-text" href="${hub}#sidewalls">Compare sidewall options ${arrow}</a></p></div></section>
  ${faqBlock('Tent package questions',packagesFAQ)}
  <section class="et-cta et-block"><div class="container"><div><h2>Need a different combination?</h2>
    <p>Build a quote for your guest count, yard and event date.</p></div><a class="et-btn" href="/quote/#rental-tents">Build my own quote ${arrow}</a></div></section>`});


// Keep every existing size, sidewall, quote and FAQ section in place.
const hubTitle = `Party Tent Rentals in Dallas–Fort Worth from ${usd(tentRates['10x20'])} | Ray’s Rentals`;
const hubMeta = `Dallas–Fort Worth party tent rentals from ${usd(tentRates['10x20'])} with tent setup included. Compare 10x20, 20x20 and 20x40 tents, table and chair packages, and backyard layouts.`;
const updatedCover=`<section class="et-cover et-hub"><div class="container">${crumb()}
  <div class="et-split"><div class="et-intro">${introFlag}
    <h1>Party tent rentals <em>in Dallas–Fort Worth</em></h1>
    <p>From a birthday lunch in Mesquite to a backyard reception in Waxahachie, start with the space you need under cover.</p>
    <div class="et-rate-links">${Object.entries(tentRates).map(([t,rate])=>`<a href="${pathFor(t)}">${fmtSize(t)} ft<strong>${usd(rate)}</strong></a>`).join('')}</div>
    <p class="et-small">Tent setup included · Delivery priced by location</p>
    <div class="et-actions"><a class="et-btn" href="${packages}">See packages ${arrow}</a><a href="#tent-quote">Check my date</a></div>
    <div class="et-jump"><a href="#occasions">Party ideas</a><a href="#sizes">Compare tent sizes</a><a href="#sidewalls">Sidewalls</a></div>
  </div><figure>${pic(plans[0],true)}<figcaption>${styling}</figcaption></figure></div></div></section>`;
const hubHtml=base.replaceAll(base.match(/<title>([^<]+)<\/title>/)[1],()=>esc(hubTitle))
 .replaceAll(base.match(/<meta name="description" content="([^"]+)"/)[1],()=>esc(hubMeta))
 .replace('DFW Party Tent Rentals | 10x20, 20x20 & 20x40 | Ray’s Rentals',()=>hubTitle)
 .replaceAll('/assets/img/tent-planning/tent-on-lawn-1000.webp',plans[0].photo)
 .replace('</head>',css+'</head>').replace(/<meta name="robots"[^>]*>/,`<meta name="robots" content="${robots}">`)
 .replace(/<section class="tent-hero">[\s\S]*?<\/section>/,()=>updatedCover+gallery());
assert(hubHtml.includes('id="occasions"') && hubHtml.includes('id="sizes"') && hubHtml.includes('id="tent-quote"'));
write('tent-rentals/index.html',hubHtml);
let sitemap=read('sitemap.xml');
for(const url of maps) {
  assert(!sitemap.includes('<loc>'+url+'</loc>'));
  sitemap=sitemap.replace('</urlset>',`<url><loc>${url}</loc></url>\n</urlset>`);
}
write('sitemap.xml',sitemap);

function after(file,anchor,content) {
  const html=read(file);
  assert.equal(html.split(anchor).length,2,'Expected one '+anchor+' in '+file);
  write(file,html.replace(anchor,()=>anchor+content));
}
after('blog/backyard-cookout-checklist/index.html','<h2>Shade &amp; comfort</h2>',
  `<p>See a <a href="${pathFor('backyard-parties')}">backyard tent layout for 12</a> with a shopping list for a family supper.</p>`);
for(const [route,slug,anchor] of [['event-rentals','packages','Events of Every Size and Kind'],
 ['party-rentals/mesquite','birthday-parties','Party Rentals Built for Mesquite'],['party-rentals/waxahachie','backyard-parties','Ten Pavilions, Six Parks, and a Working Outlet']]) {
  const file=route+'/index.html';
  const heading=`<h2>${anchor}</h2>`;
  const label = {'packages':'Compare tent, table and chair packages','birthday-parties':'See a backyard birthday tent package','backyard-parties':'Plan a backyard tent rental with seating for 12'}[slug];
  after(file,heading,`<p style="margin:12px 0"><a class="text-link" href="${pathFor(slug)}">${label} →</a></p>`);
}

// Only prefill published lists. Never read a price, arbitrary DOM ID or quantity
// from the URL. The normal cart still handles all recalculation and handoff.
const entries=Object.fromEntries(plans.map(p=>[p.key,{tent:p.tent,tables:p.tables,chairs:p.chairs,name:p.name}]));
const js=read('assets/js/quote.js');
const point='  window.rrRefreshQuote=renderSummary;';
assert(js.includes(point));
const prefill=`
  var selectedPlan=(location.search.match(/[?&]tentPlan=([a-z]+)(?:&|$)/)||[])[1];
  var tentPlans=${JSON.stringify(entries)};
  if (Object.prototype.hasOwnProperty.call(tentPlans,selectedPlan) && !/[?&](?:tent|package)=/.test(location.search)) {
    var plan=tentPlans[selectedPlan], notice=$('#tent-plan');
    $('#q-'+plan.tent).value=1;
    $('#q-tables').value=plan.tables;
    $('#q-chairs').value=plan.chairs;
    $('#tent-plan-name').textContent=plan.name+' added as individual rentals';
    $('#tent-plan-items').textContent=plan.tent+' tent with setup · '+plan.tables+' tables · '+plan.chairs+' chairs';
    notice.hidden=false;
    $('#clearAll').addEventListener('click',function(){notice.hidden=true;});
    $('#quoteForm').addEventListener('input',function(e){
      if (e.target.name==='package'||qtyIds.indexOf((e.target.id||'').slice(2))!==-1) notice.hidden=true;
    });
    document.querySelectorAll('.qty-ctl button').forEach(function(b){
      b.addEventListener('click',function(){notice.hidden=true;});
    });
  }`;
write('assets/js/quote.js',js.replace(point,()=>point+prefill));
const anchor='<legend>2 &middot; Add &agrave; la carte items</legend>';
after('quote/index.html',anchor,
 `<div id="tent-plan" hidden style="scroll-margin-top:150px;background:#edf5ed;padding:16px;border-radius:12px;margin:12px 0;color:#173d33"><strong id="tent-plan-name"></strong><p id="tent-plan-items"></p>Adjust items below or <a href="${packages}#compare">compare packages</a>.</div>`);
write('quote/index.html',read('quote/index.html').replace(/\/assets\/js\/quote\.js\?v=\d+/,'/assets/js/quote.js?v=4'));
console.log('Built event layouts, package comparisons, sitemap and quote presets.');
