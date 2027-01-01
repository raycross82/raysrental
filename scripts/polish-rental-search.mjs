// Apply only to the ten existing, high-impression rental pages after all
// archive/overlay generators have run. Prices are derived from pricing.json.
// Existing URLs, forms, payment paths, tracking and all structured offers remain intact.
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync, existsSync} from 'node:fs';

const {rates,tentRates,packages} = JSON.parse(readFileSync('pricing.json','utf8'));
const money = n => '$' + Number(n).toFixed(Number.isInteger(n) ? 0 : 2);
const table = money(rates.tables), chair = money(rates.chairs);
const tent = money(tentRates['10x20']), tentMax = money(tentRates['20x40']);
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const root = 'https://raysrental.com';
const preview = ['deploy-preview','branch-deploy'].includes(process.env.CONTEXT);
const date = '2027-01-01';
const priceLine = 'Six-foot folding tables are ' + table + ' per day and folding chairs are ' + chair + ' per day.';
const deliveryLine = 'Delivery and optional furniture setup are priced separately.';
const cityPages = {
  denton: {
    city:'Denton', title:'Table & Chair Rentals in Denton, TX | Chairs ' + chair,
    desc:'Rent tables for '+table+'/day and chairs for '+chair+'/day in Denton. Plan graduation and campus events or a family party. Check your date and get a delivery quote.',
    intro:'Rent tables and chairs in Denton for graduation parties, campus events and family gatherings.',
    plan:'For a 60-person graduation meal, start with 10 tables and 60 chairs. If there is a separate gift or buffet station, add its table count before sending the request.',
    link:'/event-rentals/universities/', label:'University and graduation event rentals'
  },
  irving: {
    city:'Irving', title:'Irving Table & Chair Rentals | Tents & Delivery',
    desc:'Rent tables and chairs in Irving and Las Colinas. Tables '+table+'/day, chairs '+chair+'/day. Compare tent and company event options; request delivery and setup.',
    intro:'Rent tables and chairs in Irving and Las Colinas for employee lunches, meetings and private events.',
    plan:'For an office lunch, count seated guests per shift and any chairs needed in the break room or training room. Share the loading entrance and available setup window when requesting delivery.',
    link:'/corporate-event-rentals/', label:'Company event rental proposals'
  },
  dallas: {
    city:'Dallas', title:'Dallas Table & Chair Rentals | Prices & Tents',
    desc:'Rent folding tables, chairs and party tents in Dallas. Tables '+table+'/day, chairs '+chair+'/day, tents from '+tent+' with setup. See rental prices and check your date.',
    intro:'Rent tables and chairs in Dallas for company parties, weddings, graduations and other celebrations.',
    plan:'For a Dallas venue dinner, count the dining seats separately from the check-in, catering and awards tables. Tell us the delivery address, loading access and when the room must be ready.',
    link:'/corporate-event-rentals/', label:'Large Dallas company event quotes'
  },
  plano: {
    city:'Plano', title:'Table, Chair & Tent Rentals in Plano, TX',
    desc:'Compare six-foot banquet and folding tables, chairs and tents in Plano. Tables '+table+'/day, chairs '+chair+'/day. Request a quote for your venue and guest count.',
    intro:'Rent six-foot banquet tables, folding chairs and tents in Plano for company lunches, receptions and family parties.',
    plan:'For a catered meal, first count the seats, then allow a separate table for the buffet, drinks and check-in if the caterer does not supply them. Tell us the venue and room access details.',
    link:'/corporate-event-rentals/', label:'Corporate and catering event rentals'
  },
  'fort-worth': {
    city:'Fort Worth', title:'Fort Worth Table & Chair Rentals | Tents & Packages',
    desc:'Rent tables, folding chairs and tents in Fort Worth for trade shows, graduations and company events. Tables '+table+'/day, chairs '+chair+'/day. Request a quote.',
    intro:'Rent tables and chairs in Fort Worth for event booths, company functions and graduation celebrations.',
    plan:'For exhibitor booths, begin with each booth’s furniture count. For theater seating, count chairs separately and reserve tables for registration, sponsors and refreshments.',
    link:'/event-rentals/conferences/', label:'Conference and trade show rental options'
  },
  arlington: {
    city:'Arlington', title:'Arlington Party Rentals | Tables, Chairs & Tents',
    desc:'Rent tables, chairs and tents in Arlington, TX. Folding tables '+table+'/day, chairs '+chair+'/day. Plan a company or family event and check delivery availability.',
    intro:'Rent tables, chairs and tents in Arlington for family events, reunions and business gatherings.',
    plan:'For a venue event, confirm which furniture the venue supplies. Send the remaining chair count, table quantity and any separate check-in area so we can price the rental accurately.',
    link:'/event-rentals/', label:'Rental options by event type'
  },
  garland: {
    city:'Garland', title:'Garland Table & Chair Rentals | Tents & Delivery',
    desc:'Rent six-foot tables and folding chairs in Garland, TX. Tables '+table+'/day and chairs '+chair+'/day. Compare packages and tents, check your date and request delivery.',
    intro:'Rent tables and chairs in Garland for community gatherings, church events and celebrations.',
    plan:'If you are setting up a fellowship meal, separate dining seating from serving stations. Tell us whether the equipment will be in a hall, yard or covered pavilion.',
    link:'/event-rentals/church-events/', label:'Church and community event rentals'
  },
  mesquite: {
    city:'Mesquite', title:'Table & Chair Rentals in Mesquite, TX | Tents & Prices',
    desc:'Rent tables for '+table+'/day and folding chairs for '+chair+'/day in Mesquite. Compare party packages and tents; check your event date and get a delivery quote.',
    intro:'Rent tables and chairs in Mesquite for employee dinners, cookouts, graduations and family events.',
    plan:'For a cookout, allow a separate surface for serving food and group seating around it. For a staff dinner, tell us if collection must take place that evening or the next morning.',
    link:'/corporate-event-rentals/', label:'Company and large event rentals'
  },
  'grand-prairie': {
    city:'Grand Prairie', title:'Grand Prairie Table & Chair Rentals | Event Quotes',
    desc:'Rent tables and chairs in Grand Prairie, TX for parties, job fairs and company events. Tables '+table+'/day, chairs '+chair+'/day. Request pricing and availability.',
    intro:'Rent tables and chairs in Grand Prairie for job fairs, community events and private parties.',
    plan:'For a job fair, one table and two chairs per booth is a reasonable starting point. Add registration and interview stations separately and share the earliest exhibitor load-in time.',
    link:'/event-rentals/conferences/', label:'Business event and booth rentals'
  }
};
// Arvow editorial draft review (2027-01-01): use the route-specific
// buying intent and verified pricing, not repetitive generated text.
// Quantity examples are only equipment subtotals, not availability or capacity guarantees.
const subtotal=(tables,chairs)=>money(tables*rates.tables+chairs*rates.chairs);
const examples={
  denton:'For 24 guests at a seated graduation meal, four dining tables and 24 chairs cost '+subtotal(4,24)+' per day; two additional tables for gifts and food bring the equipment subtotal to '+subtotal(6,24)+'.',
  irving:'For a lunch served in two 32-person shifts, eight tables (including two serving or check-in tables) and 32 chairs cost '+subtotal(8,32)+' per day if seats can be reused between shifts.',
  dallas:'For a 48-person dinner, eight dining tables plus four separate tables for catering, check-in or awards and 48 chairs cost '+subtotal(12,48)+' per day.',
  plano:'For a catered lunch for 24, four dining tables and two food or registration tables with 24 chairs cost '+subtotal(6,24)+' per day. Confirm which surfaces the caterer already supplies.',
  'fort-worth':'For an expo with ten small booths, a table and two chairs per booth cost '+subtotal(10,20)+' per day. Price presentation seating separately rather than assuming exhibitors will bring their own chairs.',
  arlington:'For a family gathering with 32 seats, six dining tables plus two serving tables and 32 chairs cost '+subtotal(8,32)+' per day. List any seats the venue already supplies before ordering.',
  garland:'For a fellowship lunch for 40, seven dining tables and three tables for food, drinks and welcome materials with 40 chairs cost '+subtotal(10,40)+' per day.',
  mesquite:'For a staff dinner with 48 guests, eight dining tables and four serving or awards tables plus 48 chairs cost '+subtotal(12,48)+' per day. Check if pickup is needed that evening.',
  'grand-prairie':'For a ten-employer job fair, ten booth tables and 20 chairs cost '+subtotal(10,20)+' per day. Two registration tables and four staff chairs bring the subtotal to '+subtotal(12,24)+'.'
};

const pagePath = route => 'out' + route + 'index.html';
function once(html, pattern, replacement, label) {
  const matches = [...html.matchAll(new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : pattern.flags+'g'))];
  assert.equal(matches.length,1,'Expected exactly one '+label);
  return html.replace(pattern,replacement);
}
function meta(html, attribute, key, value, required=true) {
  const pattern = new RegExp('<meta\\s+'+attribute+'="'+key+'"\\s+content="[^"]*"\\s*/?>','g');
  const hits = [...html.matchAll(pattern)];
  assert(hits.length <= 1, 'Duplicate metadata '+key);
  const tag = '<meta '+attribute+'="'+key+'" content="'+escape(value)+'">';
  if(hits.length) return html.replace(pattern,()=>tag);
  assert(!required,'Missing metadata '+key);
  return html.replace('</head>',()=>tag+'\n</head>');
}
const exactTags = (html, regex) => [...html.matchAll(regex)].map(match=>match[0]);
const routeLinks = ['/quote/','/check-availability/','/inventory/','/seating-calculator/','/event-gallery/','/tent-rentals/'];
const changed = [];
const allTitles = new Set(), allDescriptions = new Set();
function update(route, data, transform) {
  const path = pagePath(route), old = readFileSync(path,'utf8');
  const canonical = '<link rel="canonical" href="'+root+route+'">';
  assert(old.includes(canonical), 'Canonical mismatch '+route);
  const oldRobots=exactTags(old,/<meta name="robots"[^>]*>/g);
  assert.equal(oldRobots.length,1,route+' robots count');
  if(!preview) assert(!/noindex/i.test(oldRobots[0]),route+' unexpected noindex');
  let html = once(old,/<title>[^<]*<\/title>/,()=>'<title>'+escape(data.title)+'</title>',route+' title');
  html = meta(html,'name','description',data.desc);
  html = meta(html,'property','og:title',data.title);
  html = meta(html,'property','og:description',data.desc);
  html = meta(html,'name','twitter:title',data.title,false);
  html = meta(html,'name','twitter:description',data.desc,false);
  if(preview) html = meta(html,'name','robots','noindex, nofollow');
  html = transform(html);
  // Update only descriptive schema fields on these exact pages. No offers,
  // IDs, FAQ answers, business details or structured reviews are changed.
  html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (full, raw) => {
    const doc=JSON.parse(raw);
    let dirty=false;
    for(const n of doc['@graph'] || [doc]) {
      if(n.url!==root+route && n['@id']!==root+route && n['@id']!==root+route+'#page') continue;
      if(n['@type']==='WebPage') {n.name=data.title;n.description=data.desc;dirty=true;}
      if(n['@type']==='Service') {n.description=data.desc;dirty=true;}
    }
    return dirty?'<script type="application/ld+json">'+JSON.stringify(doc).replaceAll('<','\\u003c')+'</script>':full;
  });
  assert.equal(exactTags(html,/<title>[^<]*<\/title>/g).length,1);
  assert.equal(exactTags(html,/<meta name="description"[^>]*>/g).length,1);
  assert.equal(exactTags(html,/<h1(?:\s[^>]*)?>/g).length,1);
  assert.equal(exactTags(html,/<link rel="canonical"[^>]*>/g).length,1);
  assert(html.includes(canonical) && html.includes('G-Z6VJLTSTYQ'));
  assert.deepEqual(exactTags(html,/<form\b[\s\S]*?<\/form>/g),exactTags(old,/<form\b[\s\S]*?<\/form>/g),route+' form changed');
  assert.deepEqual(exactTags(html,/<script(?! type="application\/ld\+json")[^>]*>[\s\S]*?<\/script>/g),exactTags(old,/<script(?! type="application\/ld\+json")[^>]*>[\s\S]*?<\/script>/g),route+' script changed');
  if(!preview) assert.deepEqual(exactTags(html,/<meta name="robots"[^>]*>/g),oldRobots,route+' indexing changed');
  assert(!allTitles.has(data.title) && !allDescriptions.has(data.desc), route+' duplicate metadata');
  allTitles.add(data.title);allDescriptions.add(data.desc);
  // Every original destination and resource remains; nothing replaces a form or removes an old CTA.
  const oldHrefs=new Set([...old.matchAll(/\bhref="([^"]+)"/g)].map(m=>m[1]));
  const newHrefs=new Set([...html.matchAll(/\bhref="([^"]+)"/g)].map(m=>m[1]));
  for(const href of oldHrefs) assert(newHrefs.has(href),route+' removed link '+href);
  for(const href of newHrefs) {
    if(oldHrefs.has(href) || !href.startsWith('/')) continue;
    const url=new URL(href,root);
    assert(existsSync('out'+url.pathname+(url.pathname.endsWith('/')?'index.html':'')),route+' broken new link '+href);
  }
  const oldSchema=exactTags(old,/<script type="application\/ld\+json">[\s\S]*?<\/script>/g);
  const newSchema=exactTags(html,/<script type="application\/ld\+json">[\s\S]*?<\/script>/g);
  const normalize = tags=>tags.map(tag=>{
    const doc=JSON.parse(tag.slice(tag.indexOf('>')+1,tag.lastIndexOf('</script>')));
    for(const n of doc['@graph']||[doc]){
      if(n.url!==root+route && n['@id']!==root+route && n['@id']!==root+route+'#page')continue;
      if(n['@type']==='WebPage') {delete n.name;delete n.description;}
      if(n['@type']==='Service')delete n.description;
    }
    return doc;
  });
  assert.deepEqual(normalize(newSchema),normalize(oldSchema),route+' non-descriptive schema changed');
  assert(html.includes('data-rental-search-plan'),route+' plan missing');
  writeFileSync(path,html);
  changed.push(root+route);
}
for(const href of routeLinks) assert(existsSync(pagePath(href)), 'Missing destination '+href);
for(const [slug,data] of Object.entries(cityPages)) {
  const route='/party-rentals/'+slug+'/';
  update(route,data,html=>{
    const section=/<section class="page-hero">[\s\S]*?<\/section>/;
    html=once(html,section,hero=>{
      const heading=['plano','arlington'].includes(slug)?'Table, Chair & Tent Rentals in ':'Table & Chair Rentals in ';
      hero=once(hero,/<h1(?:\s[^>]*)?>[\s\S]*?<\/h1>/,()=>'<h1>'+escape(heading)+'<span style="color:#E8A940">'+escape(data.city)+'</span></h1>',route+' H1');
      hero=once(hero,/<p class="lead">[\s\S]*?<\/p>/,()=>'<p class="lead">'+escape(data.intro+' '+priceLine+' '+deliveryLine)+'</p>',route+' intro');
      assert(hero.includes('/check-availability/') && hero.includes('/quote/'),route+' hero CTAs missing');
      return hero;
    },route+' city hero');
    const paragraph='<p data-rental-search-plan><strong>Plan your rental:</strong> '+escape(data.plan)+' '+escape(examples[slug])+' This is an equipment-only example; actual delivery and optional furniture setup are quoted separately. <a href="/seating-calculator/">Calculate seating by guest count</a>, <a href="'+data.link+'">'+escape(data.label)+'</a>, or <a href="/event-gallery/">see real DFW deliveries and verified customer stories</a>. For outdoor events, <a href="/tent-rentals/">compare tent sizes and prices</a>.</p>';
    return once(html,/<section class="article"[^>]*>\s*<div class="container article-body">\s*<h2>[\s\S]*?<\/h2>/,anchor=>anchor+'\n'+paragraph,route+' local article');
  });
}
const tentRoute='/tent-rentals/';
update(tentRoute,{
  title:'Dallas–Fort Worth Tent Rentals From '+tent+' | Setup Included',
  desc:'Compare 10x20, 20x20 and 20x40 party tents in Dallas–Fort Worth, '+tent+'–'+tentMax+' with tent setup included. Add tables and chairs; delivery is quoted separately.'
},html=>{
  const intro='Compare party tent rentals in Dallas–Fort Worth for company events, weddings and celebrations. Choose a tent size, add tables and chairs and check availability for your event. Delivery and optional furniture setup are extra.';
  html=once(html,/<h1>Party Tent Rentals in Dallas–Fort Worth<\/h1>\s*<p>[\s\S]*?<\/p>/,()=>'<h1>Party Tent Rentals in Dallas–Fort Worth</h1><p>'+escape(intro)+'</p>',tentRoute+' hero intro');
  const paragraph='<p class="tent-deck" data-rental-search-plan>Compare 200, 400 and 800 square feet of tent footprint for '+escape(tent)+', '+escape(money(tentRates['20x20']))+' and '+escape(tentMax)+' with tent setup included. Space needed depends on the actual layout: leave room for food service, aisles and the setup area. Send your date, usable site dimensions, access details and sidewall preference when checking availability. <a href="/inventory/">Compare table and chair prices</a>, <a href="/seating-calculator/">calculate seating</a> or <a href="/event-gallery/">see real DFW equipment deliveries and verified customer stories</a>. Delivery and optional furniture setup are quoted separately.</p>';
  return once(html,/<h2>Which tent size fits your event\?<\/h2>/,anchor=>anchor+paragraph,tentRoute+' sizing section');
});

/* Sitewide title/content review: the seven remaining archive city pages
 * have short useful articles. Add a genuinely distinct decision aid to each.
 * Other city pages already have longer, tailored local information. For buyer
 * service pages, add practical details without changing their pricing widgets.
 * Utility pages and detailed existing guides are intentionally left alone. */
const additional={
 '/party-rentals/frisco/':['One order for the whole event','For a company picnic, separate lunch seating from registration and activities. If guests eat at different times, count the maximum number eating together; add volunteer tables before requesting the quote. Send the preferred tent footprint and exact site address so each item can be priced.','/corporate-event-rentals/','Plan a company event'],
 '/party-rentals/mckinney/':['Check the usable setup space','Before reserving a tent for a backyard gathering or fundraiser, measure the narrowest part of the setup area, gate opening and route from parking. Tell us about slopes, landscaping and obstacles. Share a sketch or site photos; we will review suitable options before confirming the rental.','/blog/how-to-measure-backyard-for-party-tent/','Measure your backyard for a party tent'],
 '/party-rentals/carrollton/':['Plan the indoor and outdoor portions separately','If your warehouse lunch uses an outdoor food area and an indoor seating area, list the buffet surfaces by zone. Tell us whether the tables must be delivered through a dock or a pedestrian entrance and when the shift ends. Add only the chairs that your facility does not have.','/blog/corporate-catering-table-rentals-dfw/','Plan catering and seating'],
 '/party-rentals/richardson/':['Seating for office training','A 24-person classroom with two attendees per table needs 12 tables and 24 chairs, or '+subtotal(12,24)+' per day for those items. If attendees only need chairs facing a screen, compare a theater layout instead. Share the room-ready time, building access and one onsite contact.','/event-rentals/conferences/','Compare meeting and classroom layouts'],
 '/party-rentals/grapevine/':['Send useful venue access details','For a reception or breakout session, identify the unloading location, elevator or stairs, and distance to the room. If the venue assigns a delivery appointment, include the window and the time the room must be clear. Count the equipment required at overlapping sessions separately.','/event-rentals/conferences/','Conference rental planning'],
 '/party-rentals/mansfield/':['Rent only the items you need','For an awards dinner, start with venue-supplied seating. Count the remaining guest chairs, team tables, and any separate certificate or trophy tables. If the host supplies the linens and food stations, leave those off the equipment list and check whether you need furniture setup.','/seating-calculator/','Estimate the remaining tables and chairs'],
 '/party-rentals/euless/':['Coordinate a shared event space','If another group uses the room before your event, tell us when the space becomes available and whether the venue needs the equipment removed before another booking. Include the contact who can open the entrance and a place for delivery unloading.','/corporate-event-rentals/','Request an event estimate'],
 '/event-rentals/quinceanera/':['Plan seating changes throughout the celebration','List ceremony seats, dinner seats, and gift or cake tables separately. If guests reuse chairs between activities, note who will move them and when; do not assume the full seating arrangement fits beside the dance floor. Send your layout with the quote request.','/blog/backyard-quinceanera-dfw/','Read the quinceañera planning guide'],
 '/event-rentals/graduation/':['Count guests during the busiest part of the party','For an open house, estimate the largest group likely to be there at once rather than ordering a chair for every person invited. Give the graduate a table for keepsakes and photos and leave a separate place for food and drinks. Let us know if the ceremony schedule limits delivery.','/blog/graduation-party-rentals-dfw/','Graduation event checklist'],
 '/event-rentals/wedding/':['List furniture for the ceremony and reception','Decide whether ceremony chairs will move to dinner seating, and who can reset them during the transition. List dining, gift, cake and caterer tables separately, and include the location, venue access and tent dimensions if outdoors.','/blog/dallas-backyard-wedding-tent-rental/','Compare a backyard wedding tent plan'],
 '/event-rentals/church-events/':['Coordinate volunteer setup and pickup','Ask which fellowship hall tables and chairs are available first. Count only the remaining equipment, including welcome and serving tables; share the service schedule, setup deadline and onsite contact who can unlock the space.','/seating-calculator/','Estimate the seating still needed'],
 '/event-rentals/schools/':['Separate activity and audience needs','For a school fair, ask each volunteer lead to list tables and chairs for their station. Keep the order count separate from cafeteria or classroom furniture already provided. Share the school-approved setup and pickup windows with the organizer.','/blog/job-fair-table-chair-rentals-dfw/','See a station-count planning example'],
 '/event-rentals/universities/':['Prepare a procurement-ready equipment list','Use the same event date and building identifier on your equipment list and department request. Separate furniture per room from shared registration or catering tables. If counts may change, flag the deadline for department approval rather than assuming additional stock is available.','/corporate-event-rentals/multiple-locations/','Plan concurrent campus deliveries'],
 '/event-rentals/conferences/':['Map each room before choosing quantities','For breakout sessions, list the audience size, room layout and available furniture in each room. If facilitators require working surfaces or display stations, count those separately. Share the agenda and reset windows so your estimate matches the setup schedule.','/seating-calculator/','Check supporting seating requirements'],
 '/corporate-event-rentals/recurring/':['Keep a simple visit-by-visit request','For a repeating office meeting, save the standard room layout and note the changes for each date. Prepare a list with the requested quantities, address and ready time for each visit, then confirm each date. Avoid relying on an earlier estimate when the delivery location changes.','/corporate-event-rentals/multiple-locations/','Compare multi-location planning'],
 '/corporate-event-rentals/multiple-locations/':['Give each location its own checklist','Build an equipment list with one row per stop: address, event day, chairs, tables, ready time and pickup window. Have each branch verify its own existing furniture and venue access. One consolidated proposal can then separate the costs by location.','/corporate-event-rentals/recurring/','Plan repeat visits']
};
function contentOnly(route,[label,copy,href,linkText]){
 const path=pagePath(route),old=readFileSync(path,'utf8');
 assert(old.includes('href="'+root+route+'"'),route+' canonical missing');
 assert(existsSync(pagePath(href)),route+' missing related guide');
 assert(!old.includes('data-rental-content-guide'),route+' duplicate editorial content');
 const para='<p data-rental-content-guide><strong>'+escape(label)+':</strong> '+escape(copy)+' <a href="'+href+'">'+escape(linkText)+'</a>.</p>';
 let html;
 if(route.startsWith('/party-rentals/')){
  html=once(old,/<section class="article"[^>]*>\s*<div class="container article-body">\s*<h2>[\s\S]*?<\/h2>/,anchor=>anchor+'\n'+para,route+' article');
 }else if(route.startsWith('/event-rentals/')&&['quinceanera','graduation','wedding','church-events'].includes(route.split('/')[2])){
  html=once(old,/<h2(?:\s[^>]*)?>Setups We Build All the Time<\/h2>/,anchor=>anchor+'\n'+para,route+' event guide');
 }else{
  // Corporate service templates already contain a related guides section,
  // so keep the addition within that section above its existing paragraph.
  html=once(old,/<h2>Plan the rest of your event<\/h2>/,anchor=>anchor+'\n'+para,route+' buyer guide');
 }
 for(const regex of [/<title>[\s\S]*?<\/title>/g,/<meta[^>]*>/g,/<link[^>]*>/g,/<h1(?:\s[^>]*)?>[\s\S]*?<\/h1>/g,/<form\b[\s\S]*?<\/form>/g,/<script\b[^>]*>[\s\S]*?<\/script>/g,/<img\b[^>]*>/g]){
  assert.deepEqual(exactTags(html,regex),exactTags(old,regex),route+' unintended change '+regex);
 }
 assert.equal(exactTags(html,/<p data-rental-content-guide>/g).length,1);
 for(const href of [...old.matchAll(/\bhref="([^"]+)"/g)].map(m=>m[1]))assert(html.includes('href="'+href+'"'),route+' lost link');
 writeFileSync(path,html);changed.push(root+route);
}
assert.equal(changed.length,10);
for(const [route,block] of Object.entries(additional))contentOnly(route,block);
assert.equal(changed.length,10+Object.keys(additional).length);

const sitemapPath='out/sitemap.xml';
let sitemap=readFileSync(sitemapPath,'utf8');
const locs=s=>[...s.matchAll(/<loc>([^<]*)<\/loc>/g)].map(m=>m[1]);
const oldLocs=locs(sitemap);
for(const url of changed) {
  let count=0;
  sitemap=sitemap.replace(/<url>([\s\S]*?)<\/url>/g,(whole,body)=>{
    if(!body.includes('<loc>'+url+'</loc>'))return whole;
    count++;
    return '<url>'+(body.includes('<lastmod>')?body.replace(/<lastmod>[^<]*<\/lastmod>/,'<lastmod>'+date+'</lastmod>'):body+'<lastmod>'+date+'</lastmod>')+'</url>';
  });
  assert.equal(count,1,'Sitemap entry count '+url);
}
assert.deepEqual(locs(sitemap),oldLocs,'Sitemap URLs changed');
writeFileSync(sitemapPath,sitemap);
console.log('Rental search polish: '+changed.length+' existing URLs; metadata, heading, links, forms, schema and sitemap checks passed.');
