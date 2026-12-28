// Extend the existing canonical pages. Local pages keep their own copy and
// lead into the same availability form with the event city already supplied.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

export function updateTentSearch({read,write,root,date,esc,ld}) {
  const {tentRates,rates}=JSON.parse(readFileSync('pricing.json','utf8'));
  const price=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2));
  const small=price(tentRates['10x20']), square=price(tentRates['20x20']), large=price(tentRates['20x40']);
  const table=price(rates.tables), chair=price(rates.chairs);
  const company='Ray’s Rentals delivers folding tables, chairs, party tents, coolers and JBL speakers across Dallas–Fort Worth. Tent setup is included.';
  const updated=new Set();
  function page(path,title,description,edit) {
    const file=path.slice(1)+'index.html';
    const source=read(file);
    let html=edit ? edit(source) : source;
    if(edit) {
      assert.notEqual(html,source,'Missing tent copy at '+path);
    }
    const name=esc(title), summary=esc(description);
    html=html.replace(/<title>[^<]*<\/title>/,()=>`<title>${name}</title>`)
      .replace(/(<meta (?:property|name)="(description|og:title|og:description|twitter:title|twitter:description)" content=")[^"]*"/g,
        (_,prefix,key)=>prefix+(key.endsWith('title')?name:summary)+'"')
      .replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(_,json)=>{
        const doc=JSON.parse(json);
        for(const n of doc['@graph']||[doc]){
          if(n['@type']==='LocalBusiness') n.description=company;
          if(n['@type']==='Service') n.description=description;
          if(['CollectionPage','WebPage','Blog'].includes(n['@type'])){
            n.name=title;
            n.description=description;
            n.dateModified=date;
          }
          if(path==='/party-rentals/waxahachie/' && n['@type']==='Service')n.name='Table, Chair & Tent Rentals in Waxahachie, TX';
        }
        return ld(doc);
      });
    if(!html.includes('name="twitter:title"')){
      const image=html.match(/<meta property="og:image" content="([^"]+)"/)[1];
      html=html.replace('</head>',()=>`<meta name="twitter:title" content="${name}"><meta name="twitter:description" content="${summary}"><meta name="twitter:image" content="${image}">\n</head>`);
    }
    assert(html.includes(`<title>${name}</title>`)&&html.includes(`name="description" content="${summary}"`),'Missing search tags for '+path);
    write(file,html);
    updated.add(path);
  }

  page('/','DFW Party Rentals | Tables, Chairs & Tents | Ray’s Rentals',
    `Rent ${table} tables, ${chair} chairs and party tents from ${small} with tent setup included. Get delivery pricing and check your event date in Dallas–Fort Worth.`,
    html=>html.replace(/<p>Affordable table, chair, cooler [^<]*<\/p>/,()=>
      `<p>Rent tables, chairs and <a href="/tent-rentals/#sizes" style="color:#fff;text-decoration:underline;text-underline-offset:4px;font-weight:800">party tents from ${small} with setup</a> for your next backyard party, wedding or graduation. We deliver across Dallas–Fort Worth.</p>`));
  page('/inventory/','DFW Rental Prices for Tables, Chairs & Tents | Ray’s Rentals',
    `Compare ${table} tables, ${chair} chairs, ${price(rates.coolers)} coolers and ${price(rates.speakers)} speakers. Party tents run ${small}–${large} with setup. Get a delivery quote for your DFW address.`,
    html=>html.replace('Updated November 2026','Updated December 2026')
      .replace(/<p class="lead">Honest, per-day pricing\.[^<]+<\/p>/,()=>
        `<p class="lead">Compare tables, chairs and <a style="color:inherit;text-decoration:underline" href="/tent-rentals/#sizes">three party tent setups</a>. Tent setup is included. Delivery depends on your location.</p>`));
  const hub='/tent-rentals/';
  page(hub,`DFW Party Tent Rentals From ${small} | Tent Setup Included`,
    `Compare 10x20 (${small}), 20x20 (${square}) and 20x40 (${large}) party tents in Dallas–Fort Worth. Tent setup is included. Check your date and request delivery pricing.`);
  const uses={
    '10x20':'Cover a buffet, gift table or drink station with a 10x20 tent.',
    '20x20':'Plan a backyard shower, birthday or seated lunch with a 20x20 tent.',
    '20x40':'Lay out a wedding dinner or family reunion under a 20x40 tent.'
  };
  for(const [size,copy] of Object.entries(uses)){
    const cost=price(tentRates[size]);
    page(hub+size+'/',`${size} Tent Rental in DFW | ${cost} With Setup | Ray’s Rentals`,
      `${copy} ${cost} includes tent setup. Add tables and chairs and get delivery pricing in Dallas–Fort Worth.`);
  }
  page('/blog/','DFW Party Planning Blog | Tent Prices, Sizes & Local Guides',
    'Compare party tent sizes, prices and seating plans for DFW backyards, weddings and graduations. Find local park rules and editable rental lists.');
  const cities=[
    ['Waxahachie','Table, Chair & Tent Rentals in Waxahachie, TX | Ray’s Rentals',
      `Rent tents from ${small} with setup, ${table} tables and ${chair} chairs in Waxahachie. Compare a park pavilion with a backyard tent for a family reunion.`,
      `For a backyard reunion, send the yard dimensions and the number sitting down to eat.`],
    ['Dallas','Dallas Party Rentals | Tents, Tables & Chairs | Ray’s Rentals',
      `Price a backyard wedding or birthday in Dallas. Compare party tents from ${small} with tent setup included, plus six-foot tables and folding chairs.`,
      'If the ceremony and dinner share a tent, tell us when the chairs need to move.'],
    ['Fort Worth','Fort Worth Party Rentals | Tables, Chairs & Tents | Ray’s Rentals',
      `Planning a graduation open house in Fort Worth? Compare tents from ${small} with setup, ${table} tables and ${chair} chairs. Check your delivery date.`,
      'For a graduation open house, tell us how many guests will eat at once.'],
    ['Plano','Plano Party Rentals | Tables, Chairs & Tents | Ray’s Rentals',
      `Get a quote for a Plano company lunch or backyard shower. A 20x20 tent is ${square} with setup. Choose tables and chairs for the busiest part of the day.`,
      'Include the lunch break times and the number of people on the largest shift.'],
    ['Irving','Irving Party Rentals | Tents, Tables & Chairs | Ray’s Rentals',
      `Rent tables, chairs and tents for Las Colinas office events and Irving backyard parties. Compare tent sizes from ${small} with setup and ask about delivery.`,
      'For an office event, include the loading entrance and the time our crew can get in.'],
    ['Mesquite','Mesquite Party Rentals | Tables, Chairs & Tents | Ray’s Rentals',
      `Rent tables and chairs for a Mesquite cookout or add a backyard tent from ${small} with setup. Check park canopy rules before requesting a pavilion delivery.`,
      'For a backyard cookout, tell us whether you want shade over the buffet or the seating.'],
    ['Garland','Garland Party Rentals | Tables, Chairs & Tents | Ray’s Rentals',
      `Compare Garland party tents from ${small} with setup for backyard birthdays and quinceañeras. Price your tables and chairs and check pavilion rules.`,
      'Planning a quinceañera at home? Include the space you need for the cake and photos.'],
    ['Arlington','Arlington Party Rentals | Tables, Chairs & Tents | Ray’s Rentals',
      `Plan an Arlington birthday or game-day gathering with ${table} tables, ${chair} chairs and tents from ${small} with setup. See our Spanish rental guide.`,
      'For a game-day buffet, count food tables separately from guest tables.']
  ];
  for(const [city,title,desc,tip] of cities){
    const slug=city.toLowerCase().replaceAll(' ','-');
    const url=hub+'?city='+encodeURIComponent(city)+'#tent-quote';
    const action=`<p style="margin:12px 0 18px">${tip} <a class="text-link" style="text-decoration:underline" href="${url}">Get a ${city} tent quote</a> from ${small} with tent setup included. Delivery is extra.</p>`;
    page('/party-rentals/'+slug+'/',title,desc,html=>html
      .replace('<h1>Table &amp; Chair Rentals in <span','<h1>Table, Chair &amp; Tent Rentals in <span')
      .replace(/<p (?:data-tent-planning-link|class="tent-related")[^>]*>.*?<\/p>/,p=>p+'\n'+action));
  }

  // Record meaningful changes to existing pages only. The blog publisher
  // already dates the new articles. Never set lastmod to the build clock.
  let sitemap=read('sitemap.xml');
  for(const path of [...updated,'/blog/seating-guide/','/blog/backyard-cookout-checklist/',
    '/event-rentals/wedding/','/event-rentals/graduation/','/corporate-event-rentals/']){
    const loc=`<loc>${root}${path}</loc>`;
    assert.equal(sitemap.split(loc).length,2,'Missing or duplicate canonical URL '+path);
    const i=sitemap.indexOf(loc)+loc.length;
    const tail=sitemap.slice(i).replace(/^(\s*<lastmod>[^<]*<\/lastmod>)?/,'');
    sitemap=sitemap.slice(0,i)+`<lastmod>${date}</lastmod>`+tail;
  }
  write('sitemap.xml',sitemap);
}
