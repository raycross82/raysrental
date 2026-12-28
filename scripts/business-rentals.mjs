// Checked against the public Google reviews on Ray's Rentals' own profile.
// Keep review stories separate from the delivery gallery. No customer is
// identified as the host of a photographed event.
export const stories = [
 ['Grand Prairie on short notice','Linda needed tables and chairs close to her event date. Ray arranged the order, and she highlighted his prompt response.','I needed tables and chairs at a last minute event in Grand Prairie. He came through for us.','Linda Rodriguez'],
 ['More guests, more chairs','Erica had already received her tables and chairs when she realized she needed more seats. A second delivery covered the difference.','they came out a second time to deliver more chairs without any hesitation.','Erica Zamora'],
 ['Working around a party schedule','Suzanne needed help getting ready for a last-minute party. She singled out both the on-time setup and the breakdown afterward.','They were able to set everything up on time and breakdown was great too, highly recommend, super affordable','Suzanne Rosaluna']
];
const photos=[
 ['/assets/img/business/indoor-delivery.webp','Folding tables and rows of folded white chairs next to a cooler indoors','Indoor delivery','Furniture and a cooler staged together before setup.'],
 ['/assets/img/tent-planning/rays-delivery-480.webp','Stacks of folding chairs and a dolly beside a white tent on a lawn','Outdoor seating','Chairs ready to move under the tent.'],
 ['/assets/img/business/chairs-on-dolly.webp','Folded white chairs loaded on a dolly in a hallway','Venue access','A clear route from the doors to the room makes delivery easier.'],
 ['/assets/img/business/rental-care.webp','Ray’s Rentals cleaning supplies with folded chairs and stacked coolers','Equipment care','Preparing chairs and coolers between rentals.']
];
export const gallery='/event-gallery/';
export const services={
 schools:{
  url:'/event-rentals/schools/',name:'School event rentals',title:'School Event Rentals in DFW | Tables, Chairs & Tents',
  desc:'Plan a school carnival, PTO fundraiser or awards night in Dallas–Fort Worth. Price folding chairs, check-in tables and outdoor tent options.',
  h:'School event rentals in DFW',tag:'Schools and PTOs',diagram:'chairs',
  deck:'Start with the number of families in the room at the same time. Then add the tables your volunteers need before the first family walks in.',
  layout:'rows',count:150,extra:3,example:'School awards night',text:'Plan ten rows of 15 folding chairs. Set aside one table for the sign-in sheet, a second for programs and a third for certificates near the presenter.',
  sections:[
   ['Carnival or family night','Count one table per staffed game or activity first. Add the welcome desk and prize pickup separately. If the school supplies cafeteria seating, request just the tables and chairs missing from each station.'],
   ['Ceremony or concert','Ask the campus which bleachers stay open and whether performers return to the audience. Subtract seats already available, then add space for staff and guests. For a separate reception, use the seated lunch layout.'],
   ['Before the delivery truck arrives','Send the school-approved entrance, the end of dismissal and the time doors open. Tell Ray about floor coverings, stairs or a locked gate. For an outdoor event, confirm the approved tent area with campus staff.']
  ],related:['universities','recurring'],guide:'chairs'
 },
 universities:{
  url:'/event-rentals/universities/',name:'University event rentals',title:'College & University Event Rentals in Dallas–Fort Worth',
  desc:'Estimate tables and chairs for a DFW campus career fair, student orientation or department reception. Send building access and delivery windows in one request.',
  h:'University and college event rentals',tag:'DFW campuses',diagram:'fair',
  deck:'Give each recruiter a station, keep check-in separate and plan the route from the loading dock to the student center.',
  layout:'expo',count:20,extra:2,example:'Campus career fair',text:'Twenty employers each get a six-foot table and two chairs. Two more tables give campus staff space for badges and walk-up registration. Add staff seating if the venue does not supply it.',
  sections:[
   ['Career fairs and student organizations','Count booths by the busiest session. If morning and afternoon exhibitors use the same equipment, you may be able to reuse the same stations. Note when each group needs access.'],
   ['Orientation in multiple buildings','List the student center, lecture hall and outdoor welcome desk separately. Tell us which rooms already include seats. Add a stop for each building with its own count and setup deadline.'],
   ['Department approvals','Download a proposal for the department coordinator. For final pricing, include the campus loading instructions, parking contact and deadline for purchasing paperwork. Leave student names off the request.']
  ],related:['conferences','multi'],guide:'fair'
 },
 conferences:{
  url:'/event-rentals/conferences/',name:'Conference rentals',title:'DFW Conference Table & Chair Rentals | Meetings & Training',
  desc:'Compare classroom, theater and exhibitor layouts for a Dallas or Fort Worth conference. Price seminar seating, breakout rooms and registration tables.',
  h:'Conference table and chair rentals',tag:'Meetings and training',diagram:'chairs',
  deck:'Price the rooms that run at the same time. Start with the general session, then add check-in, breakouts and sponsor tables.',
  layout:'training',count:60,extra:2,example:'Training for 60 people',text:'Seat two participants at each of 30 six-foot tables for laptops and notebooks. Two more tables handle badges and refreshments. Use chairs in rows instead for a presentation without work surfaces.',
  sections:[
   ['Compare two layouts','For a 150-person keynote, start with 150 chairs. A workshop for the same 150 people at two per table takes 75 tables as well. Check what the hotel or conference center includes before ordering.'],
   ['Breakout rooms and resets','If the main room must stay set during workshops, count both layouts. If rooms will change over, send the break length and identify who will move the furniture. Ray can review any additional labor.'],
   ['Work backward from check-in','Send the dock appointment window, service elevator access and room-ready time. Add the venue’s pickup cutoff and a deadline for your itemized proposal.']
  ],related:['multi','recurring'],guide:'buffet'
 },
 recurring:{
  url:'/corporate-event-rentals/recurring/',name:'Recurring business rentals',title:'Recurring Office & Company Event Rentals in DFW',
  desc:'Plan monthly staff lunches, quarterly town halls or weekly training in DFW. Request repeat table and chair deliveries by date with an estimate per visit.',
  h:'Recurring rentals for your team',tag:'Repeat events',diagram:'buffet',repeat:true,
  deck:'Plan a monthly lunch, quarterly meeting or series of new-hire training days. Set a typical layout once and list what changes from visit to visit.',
  layout:'meal',count:120,extra:5,example:'Monthly employee lunch',text:'Twenty tables seat 120 people at six per table. Five extra tables cover check-in, two buffet stations, drinks and dessert. The estimate covers one visit.',
  sections:[
   ['Choose a schedule','Pick weekly, monthly, quarterly, annual or custom in the request. Add the first date if you know it and list the remaining dates or the end of the series in the notes.'],
   ['Keep one starting layout','For a quarterly meeting, note which furniture the office supplies and when the room is available. If one visit has a larger team, add it as another stop with its own quantities.'],
   ['Confirm each visit','Ray checks the equipment and delivery window for each date before you book. A request does not enroll you in a subscription. A first-rental offer applies only to qualifying items on the first rental.']
  ],related:['multi','conferences'],guide:'appreciation'
 },
 multi:{
  url:'/corporate-event-rentals/multiple-locations/',name:'Multi-location rentals',title:'Multi-Location Event Rentals in DFW | Office Deliveries',
  desc:'Request equipment for several DFW offices, venues or dates. Enter chairs, tables and setup windows by location for one itemized business proposal.',
  h:'Several DFW locations, one request',tag:'Office and venue deliveries',diagram:'chairs',multi:true,
  deck:'Give each office its own equipment list and setup time. Ray checks the delivery route and confirms availability for each stop.',
  layout:'rows',count:150,extra:0,example:'First stop for a regional meeting',text:'Start with 150 chairs for a Dallas presentation. Add a second stop for 60 chairs and 10 tables in Irving. Each stop gets its own estimate so an office manager can see their share.',
  sections:[
   ['Separate the delivery windows','If the Dallas office opens at 8 am and the Irving lunch starts at noon, include both ready times. Let us know if a site requires a staffed loading dock or an elevator reservation.'],
   ['Show what each venue supplies','Enter zero for equipment you do not need. For example, if one office has 12 tables but needs 72 chairs, enter 0 tables and 72 chairs. Leave unknown counts blank so Ray knows to confirm them.'],
   ['Get a proposal by stop','Use one contact for the request. Put the purchase order or approval deadline in the form. The PDF shows starting costs for the stops you entered. Ray confirms routing, pickup times and any additional charges.']
  ],related:['recurring','conferences'],guide:'company'
 }
};
export const audienceSettings=Object.fromEntries(Object.entries(services).map(([key,{name,layout,count,extra,repeat,multi}])=>[key,{name,layout,count,extra,repeat,multi}]));
export function buyerPages({base,head,header,foot,mobile,style,json,escape,write,robots,hub,date,cta,price,rates,setup,money,guidePath,diagram,mobileAction}){
 const target=(k,preset=false)=>hub+'?event='+k+(preset?'&amp;example=1':'')+'#company-quote';
 const cards=(keys)=>'<div class="co-links">'+keys.map(k=>'<a href="'+services[k].url+'">'+services[k].name+' <span aria-hidden="true">→</span></a>').join('')+'</div>';
 const pictures=photos.map(([img,alt,name,desc])=>'<figure><a href="'+img+'" aria-label="Enlarge photo of '+escape(name.toLowerCase())+'"><img src="'+img+'" loading="lazy" alt="'+escape(alt)+'"></a><figcaption><strong>'+name+'</strong>'+desc+'</figcaption></figure>').join('');
 const section=(key,g,body)=>{
  const url=base+g.url,isGallery=key==='gallery',pic=isGallery?photos[0][0]:photos[key==='recurring'||key==='schools'?1:key==='conferences'?2:0][0];
  const title=escape(g.title),desc=escape(g.desc),nodes=[
    {'@type':isGallery?'CollectionPage':'WebPage','@id':url,url,name:g.title,description:g.desc,dateModified:date,breadcrumb:{'@id':url+'#path'},inLanguage:'en-US'},
    {'@type':'BreadcrumbList','@id':url+'#path',itemListElement:[['Home','/'],['Corporate rentals',hub],[g.name,g.url]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:base+path}))}
  ];
  if(!isGallery)nodes.push({'@type':'Service',name:g.name,serviceType:g.name,url,description:g.desc,areaServed:'Dallas–Fort Worth, TX',provider:{'@type':'LocalBusiness','@id':base+'/#business',name:'Ray’s Rentals',url:base+'/'}});
  const link=isGallery?hub+'#company-quote':target(key);
  write(g.url,`<!doctype html><html lang="en-US"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><meta name="robots" content="${robots}"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Ray’s Rentals"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${base+pic}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${base+pic}">
${head}${mobile}${style}${json({'@context':'https://schema.org','@graph':nodes})}${header.replace('href="/blog/" aria-current="location"','href="/blog/"')}
<main class="co co-buyers"><div class="container"><nav class="co-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="${hub}">Corporate rentals</a> / <span aria-current="page">${g.name}</span></nav>
${body}
</div></main>${mobileAction(foot,link)}`);
 };
 for(const [key,g] of Object.entries(services)){
  const tables=({meal:Math.ceil(g.count/6),expo:g.count,training:Math.ceil(g.count/2),rows:0})[g.layout]+g.extra;
  const chairs=g.layout==='expo'?2*g.count:g.count;
  const diagramHtml=key==='conferences'||key==='schools'?'<figure class="co-example-photo"><img src="'+photos[key==='conferences'?2:1][0]+'" alt="'+photos[key==='conferences'?2:1][1]+'"><figcaption>Ray’s Rentals · Equipment delivery</figcaption></figure>':diagram(g.diagram);
  section(key,g,`<div class="co-buyer-intro"><div><p class="co-label">${g.tag}</p><h1>${g.h}</h1><p class="co-deck">${g.deck}</p><div class="co-actions">${cta(target(key),'Build my estimate')}<a href="#example">See an example ↓</a></div></div>${diagramHtml}</div>
   <section id="example" class="co-budget"><div><p class="co-label">Sample plan · One site, one day</p><h2>${g.example}</h2><p>${g.text}</p></div>
    <div class="co-invoice">${tables?'<p><span>'+tables+' tables × '+money(rates.tables)+'</span><strong>'+money(tables*rates.tables)+'</strong></p>':''}<p><span>${chairs} chairs × ${money(rates.chairs)}</span><strong>${money(chairs*rates.chairs)}</strong></p>
    <p><span>Delivery and setup from</span><strong>${money(setup)}</strong></p><p><span>Estimate from</span><strong>${price(tables,chairs)}</strong></p>${cta(target(key,true),'Use this layout')}<small>Edit quantities and download a proposal. Pricing and availability need confirmation.</small></div></section>
   <div class="co-buyer-steps">${g.sections.map(([title,text])=>'<section><h2>'+title+'</h2><p>'+text+'</p></section>').join('')}</div>
   <section class="co-related"><h2>Plan the rest of your event</h2>${cards(g.related)}<p><a href="${guidePath(g.guide)}">Related planning guide</a> · <a href="/tent-rentals/">Tent sizes and pricing</a> · <a href="${gallery}">Delivery photos and reviews</a></p><p>We confirm equipment and access before a 25% deposit reserves your date.</p>${cta(target(key),'Request an itemized quote')}</section>`);
 }
 section('gallery',{url:gallery,name:'Delivery gallery',title:'DFW Event Rental Photos & Customer Stories | Ray’s Rentals',desc:'See actual Ray’s Rentals deliveries in Dallas–Fort Worth. Read how local hosts handled last-minute table needs and extra guests.'},
  `<div class="co-gallery-top"><p class="co-label">Behind the scenes</p><h1>From our DFW deliveries</h1><p class="co-deck">See how we bring tables, chairs and coolers into a venue and get equipment ready between events.</p></div>
   <div class="co-photos">${pictures}</div>
   <section class="co-experiences"><p class="co-label">From our Google reviews</p><h2>When the plan changes</h2>
   ${stories.map(([title,note,words,name])=>'<div><div><h3>'+title+'</h3><p>'+note+'</p></div><blockquote>“'+words+'”<cite>'+name+' · Google review</cite></blockquote></div>').join('')}
   <a href="/#reviews">Read our customer reviews →</a></section>
   <section class="co-related"><h2>Need a similar delivery?</h2><p>Tell us your headcount, city and setup deadline. If your numbers change, ask Ray to check availability before adding seats.</p>${cta(hub+'#company-quote','Plan a company event')} <a href="/quote/">Build a rental quote</a></section>`);
 return `<section class="co co-use co-venues" id="event-options"><div class="container"><div><p class="co-label">Event services</p><h2>What are you organizing?</h2><p>Choose a layout for your venue or give us a schedule for several dates.</p></div>${cards(Object.keys(services))}</div></section>
 <section class="co co-field"><div class="container"><figure><img src="${photos[0][0]}" loading="lazy" alt="${photos[0][1]}"></figure><div><p class="co-label">Customer feedback</p><blockquote>“${stories[1][2]}”<cite>Erica Zamora · Google review</cite></blockquote><a href="${gallery}">See delivery photos and customer stories →</a></div></div></section>`;
}
