// Improve eight existing search landing pages and add editorial guidance on
// sixteen more. Garland and Mesquite keep the shipped copy and metadata.
// Run after archive and overlay generation. Preserve URLs, forms and offers.
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync, existsSync} from 'node:fs';

const {rates,tentRates,packages} = JSON.parse(readFileSync('pricing.json','utf8'));
const money = n => {
  assert(Number.isFinite(n) && n >= 0, 'Missing or invalid rental rate');
  return '$' + n.toFixed(Number.isInteger(n) ? 0 : 2);
};
const table = money(rates.tables), chair = money(rates.chairs);
const tent = money(tentRates['10x20']), tentMax = money(tentRates['20x40']);
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const root = 'https://raysrental.com';
const preview = ['deploy-preview','branch-deploy'].includes(process.env.CONTEXT);
const date = '2027-01-01';
// One-day examples use individual item rates, before delivery, setup of
// furniture or optional discounts. No package, venue or stock guarantees.
const subtotal=(tables,chairs,canopy=0)=>money(tables*rates.tables+chairs*rates.chairs+canopy);
const dinnerBundle = packages.party60;
function dallasComparison() {
  const total = 10*rates.tables+48*rates.chairs;
  // Only suggest the package when it meets the larger list and saves money.
  if(dinnerBundle?.tables!==10 || dinnerBundle.chairs!==60 || dinnerBundle.price>=total) return '';
  assert(readFileSync(pagePath('/quote/'),'utf8').includes('data-id="party60"'));
  return '<p>Need all ten tables? <a href="/quote/?package=party60">Compare the Party for 60 package</a>. It includes 10 tables and 60 chairs for '+money(dinnerBundle.price)+' per day, saving '+money(total-dinnerBundle.price)+' on the equipment even if you only need 48 seats.</p>';
}
const cityPages = {
  denton: {
    city:'Denton', title:'Denton Table & Chair Rentals | Chairs '+chair,
    desc:'Planning a Denton graduation party? Rent folding chairs for '+chair+' and six-foot tables for '+table+' per day. See a 24-guest example and check your date.',
    intro:'Planning a graduation dinner or an open house in Denton? Start with the number of people who’ll sit down together.',
    question:'How much are tables and chairs for 24 graduation guests?',
    example:'At six guests per table, four dining tables and 24 chairs cost '+subtotal(4,24)+' for the day. Add a gift table and a buffet table for a total of '+subtotal(6,24)+'.',
    tip:'For a drop-in celebration, count the guests you expect at the busiest point. If relatives are coming straight from a UNT or TWU ceremony, plan for a group arriving together.',
    local:'Graduation day in Denton',
    detail:'If you’re picking up the graduate when the delivery is due, tell us who can meet the driver. For an apartment clubhouse, confirm when you can unlock the room and when it has to be empty.',
    link:'/event-rentals/universities/',label:'Plan a campus event'
  },
  irving: {
    city:'Irving',title:'Irving Table & Chair Rentals | Tables From '+table,
    desc:'Rent tables from '+table+' and chairs for '+chair+' per day in Irving and Las Colinas. Compare office lunch seating, add a tent and request delivery pricing.',
    intro:'Rent tables and chairs for an Irving party or a Las Colinas office lunch. Choose dining tables, serving tables and seats for each room.',
    question:'Can two lunch shifts share the same chairs?',
    example:'Two groups of 32 can use the same 32 chairs for '+subtotal(0,32)+' a day if the first group finishes before the next one sits down. If eight people stay through the changeover, 40 chairs cost '+subtotal(0,40)+'. Tables are extra.',
    tip:'Ask the caterer when the second buffet opens. That’s often when you’ll need the extra seats. Keep a table free for drinks if people will still be in line for food.',
    local:'Delivery to a Las Colinas office or clubhouse',
    detail:'If your building has a loading dock and a separate visitor entrance, give us the dock address and a contact who can open it. At a clubhouse, ask which furniture is already included with the room.',
    link:'/corporate-event-rentals/',label:'Request an itemized company quote'
  },
  dallas: {
    city:'Dallas',title:'Dallas Table & Chair Rentals | Chairs '+chair,
    desc:'Rent folding chairs for '+chair+' and six-foot tables for '+table+' per day in Dallas. Compare a 48-person dinner setup, add a party tent and check your date.',
    intro:'Rent folding tables and chairs in Dallas for a backyard dinner, wedding or company party. Add a tent from '+tent+' with tent setup included.',
    question:'How much are tables and chairs for 48 people?',
    example:'Eight six-foot tables seat 48 at six per table. With 48 chairs, that’s '+subtotal(8,48)+' for the day. Adding a buffet table and a drink table brings the individual rental total to '+subtotal(10,48)+'.',
    tip:'Keeping the buffet inside? Leave those two tables off the outdoor order if the kitchen counter can take their place.',
    local:'Planning a Dallas pavilion or venue delivery',
    detail:'For a gathering near White Rock Lake, check what your reservation allows and whether there are tables under the pavilion. A pavilion number or a marked drop-off point helps us find the right entrance.',
    link:'/corporate-event-rentals/',label:'Get a quote for a company dinner'
  },
  plano: {
    city:'Plano',title:'Plano Party Rentals | Tables, Chairs & Tents',
    desc:'Compare Plano party rentals for a catered lunch or reception. Six-foot banquet tables are '+table+'/day, chairs are '+chair+'/day and tents start at '+tent+' with tent setup.',
    intro:'Plan a catered party in Plano with six-foot banquet tables, folding chairs and a tent if you need outdoor cover.',
    question:'Which tables should I rent if the caterer brings some?',
    example:'For a 24-person lunch at six per table, four dining tables and 24 chairs cost '+subtotal(4,24)+' per day. If you need to rent buffet and drink tables too, six tables and 24 chairs cost '+subtotal(6,24)+'.',
    tip:'Check the catering order for the words “buffet tables.” A caterer who brings serving trays and linens may still expect you to provide the tables.',
    local:'Indoor or outdoor seating in Plano',
    detail:'For an office lunch near Legacy, check where the buffet line will end before placing the first row of chairs. For a patio party, measure the open area after allowing for doors, planters and walkways.',
    link:'/blog/corporate-catering-table-rentals-dfw/',label:'Plan a catering layout'
  },
  'fort-worth': {
    city:'Fort Worth',title:'Fort Worth Table & Chair Rentals | View Prices',
    desc:'See Fort Worth rental prices for six-foot tables, folding chairs and party tents. Compare trade show booth costs and request a quote for your date.',
    intro:'Rent tables and chairs in Fort Worth for a trade show, graduation or family gathering. Price each booth or seating area separately.',
    question:'What does it cost to furnish ten exhibitor booths?',
    example:'One six-foot table and two chairs cost '+subtotal(1,2)+' a day per booth. Ten booths cost '+subtotal(10,20)+'. If a panel runs while the booths stay open, 12 audience chairs bring the total to '+subtotal(10,32)+'.',
    tip:'If the panel starts after the exhibit closes, ask whether the venue allows you to move the chairs and who will handle the reset.',
    local:'Planning delivery to a Fort Worth venue',
    detail:'Check whether the venue gives vendors a dock appointment or a single setup window. Let us know the room name and when your first exhibitor needs a table, even if the doors open much later.',
    link:'/event-rentals/conferences/',label:'Compare conference room layouts'
  },
  arlington: {
    city:'Arlington',title:'Arlington Party Rentals | Chairs '+chair+', Tables '+table,
    desc:'Rent chairs for '+chair+' and six-foot tables for '+table+' per day in Arlington. Count what your venue provides, add a party tent and check your date.',
    intro:'Planning a party in Arlington? Count the tables and chairs your venue provides first. Add the missing pieces or ask about a party tent.',
    question:'If the venue has 12 chairs, what do I need for 32 guests?',
    example:'Rent 20 more chairs for '+subtotal(0,20)+' a day. If you also need six dining tables, the equipment comes to '+subtotal(6,20)+'. Renting all 32 chairs with the same tables would cost '+subtotal(6,32)+'.',
    tip:'Check whether those 12 chairs are available for the whole party. Some rooms share furniture with a second event.',
    local:'Planning around an Arlington graduation or game day',
    detail:'For a UTA graduation lunch, decide whether family members will eat together or arrive in waves. For a watch party, keep the food table clear of the screen and leave a path from the door to the seats.',
    link:'/event-rentals/graduation/',label:'Plan graduation seating'
  },
  'grand-prairie': {
    city:'Grand Prairie',title:'Grand Prairie Party Rentals | Tables & Chairs',
    desc:'Compare Grand Prairie table and chair rentals for parties and job fairs. See a sample booth budget, check your event date and ask for delivery pricing.',
    intro:'Rent folding tables and chairs in Grand Prairie for a family party, community event or job fair. Count your guest seats and staffed tables separately.',
    question:'How much for ten booths and a check-in desk?',
    example:'Allow one table and two chairs for each booth, plus the same for check-in. That’s 11 tables and 22 chairs, or '+subtotal(11,22)+' for the day. If three employers bring their own tables, eight tables and 22 chairs cost '+subtotal(8,22)+'.',
    tip:'Ask exhibitors about tables and chairs separately. Someone bringing a display table may still need a seat for each person working the booth.',
    local:'Party rentals near Joe Pool Lake',
    detail:'For a family gathering, count the picnic tables you can use at your reserved site before adding folding tables. Check the park’s delivery rules and share the entrance and pavilion number with your request.',
    link:'/blog/job-fair-table-chair-rentals-dfw/',label:'Build a job fair equipment list'
  }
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
      const heading=['plano','arlington','grand-prairie'].includes(slug)?'Party Rentals in ':'Table & Chair Rentals in ';
      hero=once(hero,/<h1(?:\s[^>]*)?>[\s\S]*?<\/h1>/,()=>'<h1>'+escape(heading)+'<span style="color:#E8A940">'+escape(data.city)+'</span></h1>',route+' H1');
      const prices=' Daily rates are '+table+' per six-foot table and '+chair+' per folding chair. Delivery and optional furniture setup are extra.';
      hero=once(hero,/<p class="lead">[\s\S]*?<\/p>/,()=>'<p class="lead">'+escape(data.intro+prices)+'</p>',route+' intro');
      assert(hero.includes('/check-availability/') && hero.includes('/quote/'),route+' hero CTAs missing');
      return hero;
    },route+' city hero');
    return once(html,/<section class="article"[^>]*>[\s\S]*?<\/section>/,article=>{
      const plan='<h2>'+escape(data.question)+'</h2>\n<p data-rental-search-plan>'+escape(data.example)+'</p>\n'+(slug==='dallas'?dallasComparison():'')+'<p>'+escape(data.tip)+' <a href="'+data.link+'">'+escape(data.label)+'</a>.</p>';
      const local='<h2>'+escape(data.local)+'</h2>\n<p>'+escape(data.detail)+'</p>';
      article=once(article,/<h2>Party Rentals Built for [^<]*<\/h2>/,()=>plan+'\n'+local,route+' article title');
      article=once(article,/<p>(?:Denton runs on UNT|Irving may be|Dallas hosts love|Our white resin folding chairs|Fort Worth yards run|Arlington hosts throw|Lake-day gatherings)[^<]*<\/p>/,()=>'',route+' local advice');
      const booking='<p>Ready to <a href="/quote/">build a quote</a>? Include your date and delivery address. Once we confirm availability and the total, a 25% deposit reserves your date.</p>';
      article=once(article,/<p>Most [^<]*orders are for [^<]*<a href="\/quote\/">build a quote<\/a>[^<]*<\/p>/,()=>booking,route+' booking details');
      if(slug==='denton')article=once(article,/<p>Feeding a crowd [\s\S]*?<\/p>/,()=>'<p>Compare individual rates in our <a href="/blog/party-rental-prices-dfw/">DFW rental price guide</a> or <a href="/seating-calculator/">estimate seating for a different guest count</a>.</p>',route+' guide');
      return article;
    },route+' local article');
  });
}
const tentRoute='/tent-rentals/';
update(tentRoute,{
  title:'DFW Tent Rentals From '+tent+' | Setup Included',
  desc:'Compare 10x20, 20x20 and 20x40 party tent rentals in Dallas–Fort Worth from '+tent+' to '+tentMax+'. Tent setup is included. Delivery is quoted separately.'
},html=>{
  const intro='Rent a party tent in Dallas–Fort Worth from '+tent+' with tent setup included. Compare sizes for a buffet, seated dinner or company event. Delivery and optional furniture setup are extra.';
  html=once(html,/<h1>Party Tent Rentals in Dallas–Fort Worth<\/h1>\s*<p>[\s\S]*?<\/p>/,()=>'<h1>Party Tent Rentals in Dallas–Fort Worth</h1><p>'+escape(intro)+'</p>',tentRoute+' hero intro');
  const example='Covering a buffet? A 10 × 20 ft tent and two six-foot tables cost '+subtotal(2,0,tentRates['10x20'])+' for the day. A 20 × 20 ft tent with the same tables costs '+subtotal(2,0,tentRates['20x20'])+' and adds 200 square feet. Consider the larger size if the serving line also needs shade.';
  const paragraph='<p class="tent-deck" data-rental-search-plan>'+escape(example)+' <a class="text-link" href="/blog/how-to-measure-backyard-for-party-tent/">Measure your outdoor space</a>.</p>';
  return once(html,/<p class="tent-deck">Start with what needs cover[^<]*<\/p>/,()=>paragraph,tentRoute+' sizing section');
});
/* Sitewide title/content review: the seven remaining archive city pages
 * have short useful articles. Add a genuinely distinct decision aid to each.
 * Other city pages already have longer, tailored local information. For buyer
 * service pages, add practical details without changing their pricing widgets.
 * Utility pages and detailed existing guides are intentionally left alone. */
const additional={
 '/party-rentals/frisco/':['One order for the whole event','For a company picnic, separate lunch seating from registration and activities. If guests eat at different times, count the maximum number eating together. Add volunteer tables before requesting the quote. Send the preferred tent footprint and exact site address so each item can be priced.','/corporate-event-rentals/','Plan a company event'],
 '/party-rentals/mckinney/':['Check the usable setup space','Before reserving a tent for a backyard gathering or fundraiser, measure the narrowest part of the setup area, gate opening and route from parking. Tell us about slopes, landscaping and obstacles. Share a sketch or site photos. We will review suitable options before confirming the rental.','/blog/how-to-measure-backyard-for-party-tent/','Measure your backyard for a party tent'],
 '/party-rentals/carrollton/':['Plan the indoor and outdoor portions separately','If your warehouse lunch uses an outdoor food area and an indoor seating area, list the buffet surfaces by zone. Tell us whether the tables must be delivered through a dock or a pedestrian entrance and when the shift ends. Add only the chairs that your facility does not have.','/blog/corporate-catering-table-rentals-dfw/','Plan catering and seating'],
 '/party-rentals/richardson/':['Seating for office training','A 24-person classroom with two attendees per table needs 12 tables and 24 chairs, or '+subtotal(12,24)+' per day for those items. If attendees only need chairs facing a screen, compare a theater layout instead. Share the room-ready time, building access and one onsite contact.','/event-rentals/conferences/','Compare meeting and classroom layouts'],
 '/party-rentals/grapevine/':['Send useful venue access details','For a reception or breakout session, identify the unloading location, elevator or stairs, and distance to the room. If the venue assigns a delivery appointment, include the window and the time the room must be clear. Count the equipment required at overlapping sessions separately.','/event-rentals/conferences/','Conference rental planning'],
 '/party-rentals/mansfield/':['Rent only the items you need','For an awards dinner, start with venue-supplied seating. Count the remaining guest chairs, team tables, and any separate certificate or trophy tables. If the host supplies the linens and food stations, leave those off the equipment list and check whether you need furniture setup.','/seating-calculator/','Estimate the remaining tables and chairs'],
 '/party-rentals/euless/':['Coordinate a shared event space','If another group uses the room before your event, tell us when the space becomes available and whether the venue needs the equipment removed before another booking. Include the contact who can open the entrance and a place for delivery unloading.','/corporate-event-rentals/','Request an event estimate'],
 '/event-rentals/quinceanera/':['Plan seating changes throughout the celebration','List ceremony seats, dinner seats, and gift or cake tables separately. If guests reuse chairs between activities, note who will move them and when. Check that the full seating arrangement fits beside the dance floor. Send your layout with the quote request.','/blog/backyard-quinceanera-dfw/','Read the quinceañera planning guide'],
 '/event-rentals/graduation/':['Count guests during the busiest part of the party','For an open house, estimate the largest group likely to be there at once rather than ordering a chair for every person invited. Give the graduate a table for keepsakes and photos and leave a separate place for food and drinks. Let us know if the ceremony schedule limits delivery.','/blog/graduation-party-rentals-dfw/','Graduation event checklist'],
 '/event-rentals/wedding/':['List furniture for the ceremony and reception','Decide whether ceremony chairs will move to dinner seating, and who can reset them during the transition. List dining, gift, cake and caterer tables separately, and include the location, venue access and tent dimensions if outdoors.','/blog/dallas-backyard-wedding-tent-rental/','Compare a backyard wedding tent plan'],
 '/event-rentals/church-events/':['Coordinate volunteer setup and pickup','Ask which fellowship hall tables and chairs are available first. Count only the remaining equipment, including welcome and serving tables. Share the service schedule, setup deadline and onsite contact who can unlock the space.','/seating-calculator/','Estimate the seating still needed'],
 '/event-rentals/schools/':['Separate activity and audience needs','For a school fair, ask each volunteer lead to list tables and chairs for their station. Keep the order count separate from cafeteria or classroom furniture already provided. Share the school-approved setup and pickup windows with the organizer.','/blog/job-fair-table-chair-rentals-dfw/','See a station-count planning example'],
 '/event-rentals/universities/':['Prepare a procurement-ready equipment list','Use the same event date and building identifier on your equipment list and department request. Separate furniture per room from shared registration or catering tables. If counts may change, flag the deadline for department approval rather than assuming additional stock is available.','/corporate-event-rentals/multiple-locations/','Plan concurrent campus deliveries'],
 '/event-rentals/conferences/':['Map each room before choosing quantities','For breakout sessions, list the audience size, room layout and available furniture in each room. If facilitators require working surfaces or display stations, count those separately. Share the agenda and reset windows so your estimate matches the setup schedule.','/seating-calculator/','Check supporting seating requirements'],
 '/corporate-event-rentals/recurring/':['Keep a simple visit-by-visit request','For a repeating office meeting, save the standard room layout and note the changes for each date. Prepare a list with the requested quantities, address and ready time for each visit, then confirm each date. Avoid relying on an earlier estimate when the delivery location changes.','/corporate-event-rentals/multiple-locations/','Compare multi-location planning'],
 '/corporate-event-rentals/multiple-locations/':['Give each location its own checklist','Give each stop its own row on your equipment list. Include the address, event date, chair and table counts, setup deadline and pickup window. Have each branch verify its own existing furniture and venue access. One consolidated proposal can then separate the costs by location.','/corporate-event-rentals/recurring/','Plan repeat visits']
};
function contentOnly(route,[label,copy,href,linkText]){
 const path=pagePath(route),old=readFileSync(path,'utf8');
 assert(old.includes('href="'+root+route+'"'),route+' canonical missing');
 assert(existsSync(pagePath(href)),route+' missing related guide');
 assert(!old.includes('data-rental-content-guide'),route+' duplicate editorial content');
 const para='<p data-rental-content-guide><strong>'+escape(label)+'.</strong> '+escape(copy)+' <a href="'+href+'">'+escape(linkText)+'</a>.</p>';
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
assert.equal(changed.length,8);
for(const [route,block] of Object.entries(additional))contentOnly(route,block);
assert.equal(changed.length,8+Object.keys(additional).length);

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
