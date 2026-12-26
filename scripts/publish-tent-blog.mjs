// Extend the site's existing blog after its theme, phone and navigation patches.
// Source copy is in tent-stories.mjs. Generate each article and the index once.
import assert from 'node:assert/strict';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {routes, stories} from './tent-stories.mjs';
import {lists, localRoutes} from './local-tent-stories.mjs';
import {exampleLists} from './tent-examples.mjs';
import {updateTentSearch} from './tent-search.mjs';
const root = 'https://raysrental.com';
// Actual first release. Leave stable on unrelated rebuilds.
const date = '2026-12-26';
const preview = ['deploy-preview','branch-deploy'].includes(process.env.CONTEXT);
const robots = preview ? 'noindex, nofollow' : 'index, follow, max-image-preview:large';
const read = file=>readFileSync('out/'+file,'utf8');
const write = (file,html)=>writeFileSync('out/'+file,html);
const esc = value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const ld = doc=>'<script type="application/ld+json">'+JSON.stringify(doc).replaceAll('<','\\u003c')+'</script>';
const entries=Object.entries(stories);
const index=read('blog/index.html');
const stylesheet='<link rel="stylesheet" href="/assets/css/tent-journal.css?v=2">';
const sharedHead=index.slice(index.indexOf('<!-- Google tag'),index.indexOf('<script type="application/ld+json">'))
  .replace(/<link rel="preload" as="image"[^>]+>/g,'');
const mobile=index.match(/<link rel="stylesheet" href="\/assets\/css\/mobile-forms[^"]+">/)[0];
const header=index.slice(index.indexOf('</head>'),index.indexOf('<main>'))
  .replace('href="/blog/" aria-current="page"','href="/blog/" aria-current="location"');
const footer=index.slice(index.indexOf('<footer'));
assert(sharedHead.includes('style.css') && sharedHead.includes('gtag(') && header.includes('site-header') && footer.includes('callbar'));
const arrow='<span class="tj-arrow" aria-hidden="true">→</span>';
const counts=new Map(entries.map(([key,s])=>[key,s.body.replace(/<[^>]+>/g,' ').trim().split(/\s+/).length]));
const time=key=>Math.max(1,Math.ceil(counts.get(key)/215))+(stories[key].lang==='es-US'?' min de lectura':' min read');
const cover=(s,main)=>`<img src="${s.photo}" alt="${esc(s.alt)}" decoding="async" ${main?'fetchpriority="high"':'loading="lazy"'}>`;
function tile(key,style='') {
  const s=stories[key];
  return `<a class="tj-card ${style}" href="${routes[key]}" lang="${s.lang||'en-US'}">
    <div class="tj-pic">${cover(s,style==='tj-feature')}</div>
    <div class="tj-blurb"><div class="tj-meta"><span>${esc(s.tag)}</span><span>${time(key)}</span></div>
    <h3>${esc(s.headline)}</h3><p>${esc(s.deck)}</p><span class="tj-go">${s.lang==='es-US'?'Leer la guía':'Read the article'} ${arrow}</span></div></a>`;
}

function post(key,s){
  const url=root+routes[key];
  const lang=s.lang||'en-US', es=lang==='es-US', local=Object.hasOwn(localRoutes,key);
  const section=es?'Guías de carpas en DFW':local?'Local tent guides':'Backyard tent guides';
  const dateLabel=new Intl.DateTimeFormat(lang,{dateStyle:'long',timeZone:'UTC'}).format(new Date(date));
  const quickLink=local?'#rental-list':'/tent-rentals/#tent-quote';
  const quickLabel=es?'Ver precios y cotizar':local?'See the rental list and get a quote':'Check tent availability';
  const headings=Array.from(s.body.matchAll(/<h2 id="([a-z-]+)">([^<]+)<\/h2>/g));
  const toc=headings.map(([,id,h])=>`<li><a href="#${id}">${h}</a></li>`).join('');
  const org={'@type':'Organization','@id':root+'/#business',name:'Ray’s Rentals',url:root+'/'};
  const doc={'@context':'https://schema.org','@graph':[
    {'@type':'WebPage','@id':url,url,name:s.title,description:s.description,breadcrumb:{'@id':url+'#trail'},mainEntity:{'@id':url+'#article'}},
    {'@type':'BlogPosting','@id':url+'#article',url,headline:s.headline,description:s.description,
      author:org,publisher:org,datePublished:date,dateModified:date,inLanguage:lang,articleSection:section,wordCount:counts.get(key),
      mainEntityOfPage:{'@id':url},isPartOf:{'@id':root+'/blog/'},image:root+s.photo},
    {'@type':'BreadcrumbList','@id':url+'#trail',itemListElement:[[es?'Inicio':'Home','/'],['Blog','/blog/'],[s.headline,routes[key]]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:root+path}))}
  ]};
  const title=esc(s.title),desc=esc(s.description);
  const html=`<!DOCTYPE html><html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><meta name="robots" content="${robots}">
<link rel="canonical" href="${url}"><meta name="theme-color" content="#0E1C30">
<meta property="og:type" content="article"><meta property="og:site_name" content="Ray’s Rentals">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${root+s.photo}">
<meta property="og:image:alt" content="${esc(s.alt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${root+s.photo}">
${sharedHead}${mobile}${stylesheet}${ld(doc)}
${key==='size'?'<script src="/assets/js/tent-tables.js?v=1" defer></script>':''}
${es?header.replace('<body>','<body lang="en">'):header}
<main class="tj" lang="${lang}">
<article>
<header class="tj-mast"><div class="container">
<nav class="tj-bread" aria-label="${es?'Ruta de navegación':'Breadcrumb'}"><a href="/">${es?'Inicio':'Home'}</a><span>/</span><a href="/blog/">Blog</a><span>/</span><span aria-current="page">${esc(s.tag)}</span></nav>
<div class="tj-opening">
<div><p class="tj-label">${section}</p>
<h1>${esc(s.headline)}</h1><p class="tj-deck">${esc(s.deck)}</p>
<div class="tj-credit">${es?'Por':'By'} Ray’s Rentals <span>·</span> <time datetime="${date}">${dateLabel}</time> <span>·</span> ${time(key)}</div>
<a class="tj-quick" href="${quickLink}">${quickLabel} ${arrow}</a></div>
<figure>${cover(s,true)}<figcaption>${es?'Ilustración':'Illustration'} · ${s.caption}</figcaption></figure>
</div></div></header>
<div class="container tj-reading">
<nav class="tj-nav" aria-label="${es?'Secciones de la guía':'Article sections'}"><p class="tj-label">${es?'En esta guía':'In this guide'}</p><ol>${toc}</ol><a class="tj-back" href="/blog/#tent-guides">${es?'Todas las guías':'All tent guides'} ${arrow}</a></nav>
<div class="tj-copy"><details class="tj-jump"><summary>${es?'Ir a una sección':'Jump to a section'}</summary><ol>${toc}</ol></details>${s.body}</div>
</div>
</article>
<section class="tj-more"><div class="container"><div class="tj-line"><h2>${es?'Más guías en inglés':'Keep reading'}</h2><a href="/blog/">${es?'Ver el blog':'All articles'} ${arrow}</a></div><div class="tj-pair">${s.next.map(k=>tile(k,'tj-mini')).join('')}</div></div></section>
</main>${footer}`;
  assert(!html.includes('undefined') && headings.length>=3);
  mkdirSync('out'+routes[key],{recursive:true});
  write(routes[key].slice(1)+'index.html', html);
}
for(const [key,s] of entries)post(key,s);

// Keep all five older article links, the blog's canonical URL and the existing
// quote band. Show the tent series before the rest of the archive.
const series=`<div class="tj tj-index" id="tent-guides"><div class="container">
<header class="tj-front"><p class="tj-label">Ray’s Rentals · Dallas–Fort Worth</p><h1>Party planning blog</h1>
<p>Compare tent prices, check a park reservation or plan the seating for your next gathering.</p>
<nav class="tj-topics" aria-label="Browse tent articles"><a href="#local-tent-guides">Local tent guides ↓</a><a href="#occasions">Backyard parties ↓</a><a lang="es" href="${routes.carpas}">Carpas en español ${arrow}</a></nav></header>
<div class="tj-line"><h2>Backyard tent guides</h2><a href="#more-guides">All other articles ${arrow}</a></div>
<div class="tj-lead-grid">${tile('cost','tj-feature')}<div class="tj-stack">${tile('size','tj-mini')}${tile('yard','tj-mini')}</div></div>
<div class="tj-line tj-sub" id="local-tent-guides"><h2>Local tent guides</h2><a href="/tent-rentals/#tent-quote">Check your date ${arrow}</a></div>
<div class="tj-three">${Object.keys(localRoutes).map(k=>tile(k)).join('')}</div>
<div class="tj-line tj-sub" id="occasions"><h2>Backyard parties</h2></div>
<div class="tj-three">${['shower','birthday','reveal'].map(k=>tile(k)).join('')}</div>
</div></div>`;
const description='DFW party tent guides from Ray’s Rentals. Compare local rental prices, park rules and layouts for weddings, family reunions, graduations and office lunches.';
const nextIndex=index.replace(/<section class="page-hero">[\s\S]*?<\/section>/,()=>series)
 .replace(/<section>\s*<div class="container">\s*<div class="grid grid-3">/,'<section id="more-guides"><div class="container"><h2 class="tj-old-title">More DFW party guides</h2><div class="grid grid-3">')
 .replaceAll(index.match(/<meta name="description" content="([^"]*)"/)[1],description)
 .replace(/<link rel="preload" as="image"[^>]+>/g,'')
 .replace(/<meta name="robots"[^>]+>/,`<meta name="robots" content="${robots}">`)
 .replaceAll('/assets/img/og-cover.jpg',stories.cost.photo)
 .replace('</head>',stylesheet+'</head>')
 .replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/,(_,json)=>{
   const doc=JSON.parse(json),blog=doc['@graph'].find(n=>n['@type']==='Blog');
   assert(blog && blog.blogPost.length>=5);
   blog.blogPost.unshift(...entries.map(([key])=>({'@id':root+routes[key]+'#article'})));
   return ld(doc);
 });
assert(nextIndex.includes('id="more-guides"') && nextIndex.includes('id="tent-guides"'));
write('blog/index.html',nextIndex);
let sitemap=read('sitemap.xml').replace(/(<loc>https:\/\/raysrental\.com\/blog\/<\/loc><lastmod>)[^<]+/,(_,start)=>start+date);
for(const route of Object.values(routes)){
  assert(!sitemap.includes('<loc>'+root+route+'</loc>'));
  sitemap=sitemap.replace('</urlset>',`<url><loc>${root+route}</loc><lastmod>${date}</lastmod></url>\n</urlset>`);
}
write('sitemap.xml',sitemap);

// Link the new guides where people are already deciding what goes under cover.
const link=(key,text)=>`<a class="text-link" href="${routes[key]}">${text}</a>`;
function insert(file,marker,copy){
  const html=read(file);
  assert.equal(html.split(marker).length,2,'Expected one related reading location on '+file);
  write(file,html.replace(marker,()=>marker+'\n<p class="tent-related">'+copy+'</p>'));
}
insert('tent-rentals/index.html','Build the quote around that moment.</p>',
  `For a dinner or a drop-in party, ${link('size','compare layouts for 20, 30 and 50 guests')} and ${link('cost','see a DFW tent budget')}. <span lang="es">${link('carpas','Ver precios de carpas, mesas y sillas en español')}.</span>`);
for(const [size,copy] of [
  ['10x20',`Working with a narrow lawn? ${link('yard','Measure your yard and the delivery route')} before choosing a tent.`],
  ['20x20',`See how to arrange a ${link('shower','backyard baby shower')}, a ${link('birthday','birthday with kids and parents')} or a ${link('reveal','gender reveal with space for photos')}.`],
  ['20x40',`Planning a larger dinner? See ${link('size','why the seating plan changes at 50 guests')}.`]
])insert('tent-rentals/'+size+'/index.html','<p>Planning resources for this setup</p>',copy);
insert('blog/backyard-cookout-checklist/index.html','<h2>Shade &amp; comfort</h2>',
  `Thinking about tent shade? ${link('yard','Check the clear space in your backyard')} and sketch a route from the food to the tables.`);
insert('blog/seating-guide/index.html','<h2>Seated dinner vs. mingling party</h2>',
  `Hosting outside? Our ${link('size','party tent size guide')} walks through how the number eating together changes the layout.`);
// Use existing local pages as entry points, keeping their pricing and forms.
for(const [slug,guide] of Object.entries({
  mesquite:`Planning a park picnic? ${link('parks','Check the Mesquite canopy rules')} before adding a tent to a pavilion reservation.`,
  garland:`See ${link('parks','what a Garland pavilion reservation covers')} or ${link('carpas','<span lang="es">consulta los precios de carpas, mesas y sillas</span>')}.`,
  plano:`Serving two lunch shifts? ${link('office','Compare tent layouts for an employee lunch in Plano')}.`,
  irving:`For a Las Colinas office courtyard, ${link('office','see a sample lunch setup and delivery checklist')}.`,
  arlington:`<span lang="es">¿Planeas una fiesta en Arlington? ${link('carpas','Compara precios de carpas, mesas y sillas')}.</span>`,
  'fort-worth':`Hosting after graduation? ${link('graduation','Plan the tent around your Fort Worth ceremony time')}. <span lang="es">${link('carpas','Ver precios de carpas en español')}.</span>`
})) {
  const place=slug.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');
  insert('party-rentals/'+slug+'/index.html','<h2>Party Rentals Built for '+place+'</h2>',guide);
}
// Extend the site's existing paragraph where a tent guide link already exists.
for(const [path,copy] of [
  ['party-rentals/dallas',`${link('wedding','Price a backyard wedding for 36 in Dallas')}.`],
  ['party-rentals/waxahachie',`${link('reunion','Compare a park pavilion and a backyard tent for your family reunion')}.`],
  ['event-rentals/wedding',`${link('wedding','Compare two ways to seat a Dallas backyard ceremony and dinner')}.`],
  ['event-rentals/graduation',`${link('graduation','See a Fort Worth open house schedule for 45 visitors')}.`],
  ['corporate-event-rentals',`${link('office','Plan an employee lunch in Plano or Irving')}.`]
]){
  const file=path+'/index.html', html=read(file);
  const p=html.match(/<p data-tent-planning-link[^>]*>.*?<\/p>/)?.[0];
  assert(p,'Missing tent paragraph for '+path);
  write(file,html.replace(p,()=>p.slice(0,-4)+' '+copy+'</p>'));
}
// Only known plans for this specific size are available to the inquiry form.
// The visible link still targets the correct tent and form without JavaScript.
const plans={...lists,...exampleLists};
for(const size of new Set(Object.values(plans).map(l=>l.size))) {
  const file='tent-rentals/'+size+'/index.html', html=read(file);
  const choices=Object.fromEntries(Object.entries(plans).filter(([,list])=>list.size===size));
  const attr='class="tent-extras rr-wide"';
  assert(html.includes(attr));
  write(file,html.replace(attr,()=>attr+' data-plans="'+esc(JSON.stringify(choices))+'"')
    .replace('/assets/css/tent-planning.css?v=3','/assets/css/tent-planning.css?v=5')
    .replace('/assets/js/tent-request.js?v=3','/assets/js/tent-request.js?v=4'));
}
const tentHub='tent-rentals/index.html';
write(tentHub,read(tentHub).replace('/assets/css/tent-planning.css?v=3','/assets/css/tent-planning.css?v=5'));
updateTentSearch({read,write,root,date,esc,ld});
console.log('Added '+entries.length+' tent articles and '+Object.keys(plans).length+' editable rental lists.');
