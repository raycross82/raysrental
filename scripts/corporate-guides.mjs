// Each preset is an explicit example a planner can choose and then edit.
// Never infer a request, venue or guest count from a page view.
export const pdf = '/assets/downloads/Rays-Rentals-Company-Party-Guide.pdf';
export const hub = '/corporate-event-rentals/';
export const photo = '/assets/img/business/company-lunch-1350.webp';
export const guidePath = key => '/blog/'+guides[key].slug+'/';
export const setup = 150; // Same starting charge as the five room setup tables.
export const money = n => '$'+n.toLocaleString('en-US',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2});
export const guides = {
  company: {
    slug:'how-to-plan-a-company-party',
    title:'How to Plan a Company Party for 100–200 Guests in DFW',
    heading:'How to plan a company party for 100, 150 or 200 guests',
    card:'Plan a company party', tag:'Company parties',
    desc:'Build a Dallas–Fort Worth company party budget, plan two lunch shifts and download a fillable worksheet for your venue, caterer and rental team.',
    intro:'You invited 150 people. Before you order 150 chairs, check the schedule. An awards lunch with everyone seated takes twice as many chairs as two separate shifts of 75.',
    image:photo, alt:'White folding chairs and long dining tables in a sunlit event room overlooking Dallas',
    plan:{layout:'meal',count:150}, action:'Price a lunch for 150', next:['chairs','buffet'],
    sections:[
      ['Start with one decision about the schedule',`<p>Ask the person running the program whether everyone must be in the room for the same 20 minutes. A speech, raffle or team photograph can bring two lunch shifts together. Ask who needs a seat during that moment and whether the venue already has chairs you can use.</p>
      <p>For an <a href="/party-rentals/irving/">Irving office lunch</a>, imagine the second group arrives at 12:30 while 20 people from the first group are finishing dessert. You need 95 places. At six per table, that means 16 dining tables. If an all-hands presentation follows lunch, plan the seating for that separately.</p>`],
      ['Set a budget you can send for approval',`<p>These one-day meal examples include six-foot tables, one chair per guest and the starting delivery and setup charge for one site. Get a separate line for the buffet, check-in, tent and any other dates.</p>{{meal}}
      <p>Ask your manager for a spending limit and a decision date. When sharing the estimate, include the number eating together and whether the venue provides furniture. Those two details make competing quotes easier to compare.</p>`],
      ['Work back from the first delivery',`<ol><li><strong>When selecting the venue</strong>, check access for outside rentals, the room diagram, parking and the earliest delivery time. Get a backup room for an outdoor meal.</li>
      <li><strong>About two weeks out</strong>, send the date, layout and headcount to Ray. Ask earlier for multiple locations or a narrow setup window. Confirm who can approve the quote and pay the 25% booking deposit.</li>
      <li><strong>Before the event</strong>, give the caterer and rental crew the same arrival instructions. Identify who will unlock the building and when everything needs to be out.</li></ol>
      <p>For a noon meal with food arriving at 11, request a furniture deadline before 11. A noon start time alone leaves the two crews guessing about who gets the loading door first.</p>`],
      ['Send a brief that works for multiple offices',`<p>Use one line per location. For example, “Dallas, Tuesday, 85 seated at noon, three serving tables, use the east entrance. Plano, Thursday, 65 seated at 11, two serving tables, call reception.” Include separate access windows even when the layouts match.</p>
      <p><a href="${pdf}">Download the two-page company party worksheet (PDF)</a>. Fill in one copy per site, save it and attach it to your email, or enter the same details in the online quote request.</p>`]
    ]
  },
  chairs: {
    slug:'rent-100-150-200-folding-chairs-dfw',
    title:'Cost to Rent 100, 150 or 200 Folding Chairs in DFW',
    heading:'How much does it cost to rent 100, 150 or 200 chairs?',
    card:'Price large event seating',tag:'Large event seating',
    desc:'Compare chair-only rates and delivered corporate setups for 100, 150 and 200 guests in DFW. See how a seated dinner changes the table count.',
    intro:'At $2.50 per folding chair, the chairs alone cost $250 for 100, $375 for 150 or $500 for 200 per day. Here’s how delivery, room layout and equipment already at the venue change the budget.',
    image:photo,alt:'Rows of white folding chairs alongside rectangular banquet tables',
    plan:{layout:'rows',count:150},action:'Price 150 chairs in rows',next:['company','holiday'],
    sections:[
      ['Compare chairs alone with a delivered setup',`<p>For a presentation in <a href="/party-rentals/cedar-hill/">Cedar Hill</a>, start with one chair per seated attendee. The delivered column includes the starting corporate setup charge at one site. It excludes tables. The <a href="/corporate-event-rentals/#theater">theater examples</a> include extra tables for registration and equipment.</p>{{rows}}
      <p>Delivery is part of the service. Use the equipment column to compare quantities, then budget for access and setup. Let Ray know about a freight elevator, a long walk from parking or a short turnaround.</p>`],
      ['Turn a headcount into a rental count',`<p>Suppose your <a href="/party-rentals/arlington/">Arlington</a> venue seats 40 people and you expect 150 at a presentation. If the venue approves mixing chair styles, request 110 rental chairs. At $2.50 each, the equipment comes to $275. If you need one matching set, compare that with $375 for all 150.</p>
      <p>List the chairs needed by check-in staff, speakers and guests separately. Include a chair for a speaker who will sit offstage during a panel. Avoid counting the same person twice if they return to an assigned seat.</p>`],
      ['Choose the layout before adding tables',`<p>For 150 people eating together, plan for 25 tables at six seats each. For 150 trainees using laptops in pairs, it takes 75 tables. That difference of 50 tables adds $450 at the daily rate, and the training layout needs a different room plan.</p>
      <p>Ask the venue for its approved layout and any furniture included in the room fee. A hotel that supplies tables in the main room may leave a breakout room empty. For <a href="/party-rentals/grapevine/">Grapevine conference rentals</a>, send the counts by room and the times each room is occupied.</p>`],
      ['Decide where a spare chair belongs',`<p>The <a href="/seating-calculator/">party seating calculator</a> shows a 10% cushion. A ticketed awards program with assigned seats may need a smaller reserve. For an open house, ask the organizer how many guests stay through the presentation. The company quote uses the exact number you enter. Include any spares in that count.</p>`]
    ]
  },
  appreciation: {
    slug:'employee-appreciation-event-dallas',
    title:'Employee Appreciation Event Rentals in Dallas | Lunch Plan',
    heading:'How to organize an employee appreciation event in Dallas',
    card:'Host an employee lunch',tag:'Employee appreciation',
    desc:'Plan an employee appreciation lunch in Dallas with two shifts, a recognition program and a separate rental list for each office or warehouse.',
    intro:'A team lunch gets complicated when half the staff has to keep working. Give each shift a start time, a full meal break and a way to hear the same recognition message.',
    image:'/assets/img/tent-journal/office-lunch.webp',alt:'Lunch tables beneath an open-sided tent beside an office building',
    plan:{layout:'meal',count:90,extra:3},action:'Price 90 seats and 3 service tables',next:['picnic','company'],
    sections:[
      ['Make one schedule for staff and vendors',`<p>Try this plan for 160 employees at a <a href="/party-rentals/dallas/">Dallas workplace</a>. The office group and the operations team each have 80 people. A supervisor stays with the second shift until they can switch. The manager gives the same short thank-you at both meals.</p>
      <ul><li><strong>10:30 am</strong> · Requested furniture deadline. The facilities contact walks the room with the organizer.</li><li><strong>11 am</strong> · The caterer sets up lunch and points out the return station.</li><li><strong>11:30 am</strong> · First 80 arrive. A short recognition program follows the meal.</li><li><strong>12:20 pm</strong> · The host team clears places and checks drinks.</li><li><strong>12:40 pm</strong> · Second 80 arrive. Ten people from the first group may stay.</li></ul>`],
      ['Allow for the overlap',`<p>At the busiest point, plan for 90 seated employees. That is 15 dining tables. Add two tables for the caterer and one for recognition gifts. The working list becomes 18 tables and 90 chairs.</p>
      <p>If both shifts stay for one raffle, change the plan. A shared meal for 160 takes 27 dining tables before you add service tables. Confirm the room can hold the new layout before sending the invitations.</p>`],
      ['Plan the warehouse entrance separately',`<p>For a <a href="/party-rentals/carrollton/">Carrollton warehouse lunch</a>, ask facilities which door the rental team can use and whether deliveries have assigned slots. Identify the staff entrance on the same map. A shift change at the wrong doorway can delay the entire lunch.</p>
      <p>If the event moves outside, decide who will approve the backup location and when you will make the call. Compare an <a href="/blog/plano-irving-company-lunch-tent-rentals/">office courtyard setup</a> with an indoor break room.</p>`],
      ['Repeat the plan at another site',`<p>Keep a copy of the actual peak attendance, extra tables used and the loading contact. For a second location, send the new date and site details along with the first list. Request separate pricing by office so each manager can approve their share.</p>`]
    ]
  },
  picnic: {
    slug:'company-picnic-tent-rentals-dfw',
    title:'What Size Tent Do You Need for a Company Picnic in DFW?',
    heading:'What size tent do you need for a company picnic?',
    card:'Choose company picnic tents',tag:'Outdoor events',
    desc:'Compare 10×20, 20×20 and 20×40 tent rentals for DFW company picnics. Work out who needs shade, what the pavilion covers and when to request a site review.',
    intro:'A picnic for 120 employees could need a tent over a buffet, a shaded lunch area for one shift or cover for the whole group. Each calls for a different quote.',
    image:'/assets/img/tent-planning/tent-on-lawn-1000.webp',alt:'An open-sided event tent on a lawn with space around the perimeter',
    plan:{layout:'meal',count:42,extra:2,tent:true},action:'Price 42 seats and ask about cover',next:['appreciation','buffet'],
    sections:[
      ['Name the part of the event that needs shade',`<p>Mark what is already under a roof on the venue sketch. If your group has a pavilion in <a href="/party-rentals/garland/">Garland</a>, check which tables are fixed in place. If there is shade for dining, your tent request might be for a check-in station and food line.</p>
      <p>For an open lawn, count everyone likely to sit at once, including family members. Ask whether a separate canopy is allowed. Get the location, permitted surface and access window from the property manager before committing to a layout.</p>`],
      ['Compare tent footprints and prices',`{{tents}}<p>These are tent rental prices with setup included. Tables, chairs, any sidewalls and site-specific charges are quoted separately. A 10×20 and a 20×20 have the same length but very different widths. That matters when guests need to pass behind a row of chairs.</p>
      <p>Ask for a layout check when you need cover for the entire group. Square footage alone cannot tell you how many guests fit around a buffet, paths, furniture and tent supports.</p>`],
      ['Work through a picnic for 120',`<p>For a <a href="/party-rentals/frisco/">Frisco company picnic</a>, suppose three teams of 40 eat in sequence. If two supervisors stay through each shift, allow for 42 seats and seven dining tables. Add two serving tables. Flag whether the buffet is inside the pavilion or under the tent.</p>
      <p>If one group photo turns into a shared meal, recalculate for all 120. That takes 20 dining tables before service tables. Ask Ray to review separate covered areas or a larger venue plan. No single tent is assumed to fit the full group.</p>`],
      ['Send a useful site photo',`<p>Stand where the crew will unload. Send a wide view of the proposed area, its clear width and length, the surface and the path from the truck. Point out nearby walls, trees and fixed equipment. Use the <a href="/tent-rentals/#tent-quote">tent form</a> to specify a sidewall preference, or ask for a recommendation with your company quote.</p>`]
    ]
  },
  buffet: {
    slug:'corporate-catering-table-rentals-dfw',
    title:'Catering Table Rentals in DFW | Corporate Buffet Setup',
    heading:'How to plan a corporate catering and seating setup',
    card:'Count buffet and dining tables',tag:'Catering table rentals',
    desc:'Price six-foot buffet and banquet tables for a catered business event. Plan guest seating, drinks, check-in and service space with your DFW caterer.',
    intro:'Your caterer handles the food. Ray’s Rentals supplies tables, chairs and tent options. Put both lists side by side before you order so each station has a home and you pay for each table once.',
    image:photo,alt:'A separate buffet station beyond rows of tables in a corporate lunch layout',
    plan:{layout:'meal',count:120,extra:5},action:'Price the 120-person buffet layout', next:['chairs','picnic'],
    sections:[
      ['Ask the caterer for a station list',`<p>Find out which tables arrive with the food and which you need to rent. Request the length each station needs, where the team will replenish trays and when serving tables have to be ready. Ask who brings linens, serving equipment and table coverings.</p>
      <p>At a <a href="/party-rentals/plano/">Plano office lunch</a>, the caterer might bring two buffet tables but need a separate surface for drinks. At a conference, the venue might handle water in the room while the planner supplies a registration desk outside.</p>`],
      ['Build a 120-person lunch list',`<p>For this example the venue provides an empty room. Everyone eats together and the caterer has asked for two buffet tables. The organizer adds a drink station, a dessert table and a check-in desk.</p>{{buffet}}
      <p>At $9 per table, all 25 tables cost $225 for the day. Add $300 for 120 chairs and the $150 starting charge for delivery and setup. The example starts at $675. If the caterer supplies both buffet tables, remove $18 from the table line.</p>`],
      ['Give guests a place to go after check-in',`<p>Walk the route from the entrance to the line and on to a seat. If the dessert line blocks the first tables, move dessert to a station guests visit after eating. Assign one person to direct guests while the first group moves through.</p>
      <p>For a <a href="/party-rentals/red-oak/">Red Oak company cookout</a>, note whether drinks will be inside the break room and food outside. Discuss cover for the service tables with your caterer. Keep separate counts for the two areas.</p>`],
      ['Agree on the handoff',`<p>Put the room name, loading door, furniture deadline, caterer arrival and event end time on a single schedule. If the caterer needs a clear table for packing up, tell the rental team when that last table will be available. For repeat lunches, list any dates when the headcount or room changes.</p>`]
    ]
  },
  fair: {
    slug:'job-fair-table-chair-rentals-dfw',
    title:'DFW Job Fair Table and Chair Rentals | Booth Planning Guide',
    heading:'How to plan a job fair in Dallas–Fort Worth',
    card:'Plan a job fair or vendor expo',tag:'Job fairs and expos',
    desc:'Estimate tables and chairs for 10 to 40 employer booths, check-in and interviews. Use a Grand Prairie job fair example to build your DFW rental request.',
    intro:'A fair with 400 visitors and 20 employers starts with 20 booth tables. The attendee count helps with traffic planning. Your floor plan determines how much furniture to rent.',
    image:'/assets/img/business/company-lunch-1350.webp', alt:'Six-foot event tables with folding chairs arranged in an open venue',
    plan:{layout:'expo',count:20,extra:2},action:'Price 20 booths plus 2 check-in tables',next:['chairs','company'],
    sections:[
      ['Start with the exhibitor agreement',`<p>Check what each exhibitor has been promised. A simple employer station has one six-foot table and two chairs. If a sponsor reserves two tables or a recruiter brings their own display, mark that on the booth list. Ask the venue which equipment is included.</p>
      <p>For a <a href="/party-rentals/grand-prairie/">Grand Prairie job fair</a>, give recruiting teams numbered positions on the floor plan. Send the booth count and the room name to the rental team. Keep the exhibitor contact list with the organizer.</p>`],
      ['Budget by booth count',`{{expo}}<p>The examples include booth furniture and the starting corporate delivery and setup charge for one day. Check-in, interview stations, waiting seats and extra display surfaces go on separate lines.</p>`],
      ['Add the public areas',`<p>For 20 employers, start with 20 tables and 40 chairs. Add two standing registration tables. That gives you 22 tables and 40 chairs, from $448. If you need four seated volunteers, add four chairs for $10.</p>
      <p>For three private interview stations, add three tables and six more chairs. With the four volunteer chairs, the whole list reaches 25 tables and 50 chairs, starting at $500. Include those changes in the notes if you start with the 20-booth example.</p>`],
      ['Give exhibitors a separate arrival time',`<p>At a <a href="/party-rentals/fort-worth/">Fort Worth trade show</a>, confirm whether the hall assigns a loading dock and whether outside equipment is allowed. Ask for the furniture to be ready before exhibitors check in. Leave time for the organizer to match booth numbers to the plan before candidates arrive.</p>
      <p>For a traveling hiring fair, send one line per city with dates, booth counts and the times the room opens and closes. Ask for a separate quote per site. Overlapping dates need their own equipment and crew review.</p>`]
    ]
  },
  holiday: {
    slug:'company-holiday-party-rentals-dfw',
    title:'Company Holiday Party Rentals in DFW | Planning Checklist',
    heading:'A company holiday party checklist for DFW organizers',
    card:'Plan a holiday or awards dinner',tag:'Holiday parties',
    desc:'Plan a company holiday party in Dallas–Fort Worth with an awards dinner seating list, vendor timeline, budget example and a checklist for returning events.',
    intro:'Before you approve the room, ask whether dinner, awards and dancing will happen in the same space. Moving a table during the program takes planning, especially with guests still seated.',
    image:'/assets/img/hero-3.webp',alt:'An evening celebration with lights overlooking the Dallas skyline',
    plan:{layout:'meal',count:100,extra:4},action:'Price the 100-person awards dinner',next:['company','buffet'],
    sections:[
      ['Before you invite the team',`<ul><li>Confirm whether employees may bring a guest and who is keeping the final count.</li><li>Ask the venue for an approved layout, any included chairs and the deadline to remove equipment.</li><li>Choose one person to approve the rental quote and confirm any purchase order requirements.</li></ul>
      <p>For an indoor <a href="/party-rentals/mesquite/">Mesquite company party</a>, check whether a stage, photo area or gift exchange takes up part of the dining room. Mark those spaces before assigning seats.</p>`],
      ['Budget for dinner and awards',`<p>For 100 dining guests you need 17 six-foot tables at six per table. Add two buffet tables, one for awards and one for gifts. That brings the request to 21 tables and 100 chairs. At $9 per table, $2.50 per chair and the $150 starting corporate setup and delivery charge, the example comes to $589 for one day.</p>
      <p>When seating by department, round each group separately. Four teams of 25 people each need five tables per team if nobody shares. That is three more dining tables than the mixed seating plan, or $27 extra.</p>`],
      ['Before the final headcount',`<p>Ask the emcee where award recipients should sit and how they reach the presentation area. Confirm whether any tables need to move after dessert, who will move them and where the furniture can go. Ask Ray to quote any requested changes during the event in advance.</p>
      <p>If the office closes early, name a contact who can still open the door. Share the catering arrival and the last pickup window. Include access details for any second room or <a href="/party-rentals/dallas/">Dallas satellite office</a>.</p>`],
      ['After the party',`<p>Keep the final invoice with the room diagram. Add the number of empty seats, the busiest part of the evening and any tables you would leave out next time. When your next awards event comes up, send the date and that revised list for a new availability check.</p>`]
    ]
  }
};
