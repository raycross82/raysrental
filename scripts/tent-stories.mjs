// Editorial source for the tent series. All examples use the website's current
// rental rates. The examples are estimates, never new products or capacities.
import { readFileSync } from 'node:fs';
import {localRoutes, localStories} from './local-tent-stories.mjs';
import {exampleUrl} from './tent-examples.mjs';

const {rates, tentRates} = JSON.parse(readFileSync('pricing.json','utf8'));
const money = n => '$'+(Number.isInteger(n) ? n : n.toFixed(2));
const tent = key => money(tentRates[key]);
const total = (key, tables, chairs) => money(tentRates[key] + tables*rates.tables + chairs*rates.chairs);
const article = p => '/blog/'+p+'/';
export const routes = {
  cost:article('party-tent-rental-cost-dfw'),
  size:article('what-size-tent-for-20-30-50-guests'),
  yard:article('how-to-measure-backyard-for-party-tent'),
  shower:article('backyard-baby-shower-tent-ideas'),
  birthday:article('outdoor-birthday-party-tent-ideas'),
  reveal:article('backyard-gender-reveal-tent-ideas'),
  ...localRoutes
};
const img = slug => '/assets/img/tent-journal/'+slug+'.webp';
const product = k => '/assets/img/tent-products/rays-rentals-'+k+'-open-party-tent.webp';

export const stories = {
...localStories,
cost: {
  tag:'Rental costs',
  headline:'How much does it cost to rent a party tent in Dallas–Fort Worth?',
  title:'Party Tent Rental Costs in Dallas–Fort Worth | Ray’s Rentals',
  description:`Ray’s DFW tent rentals range from ${tent('10x20')} to ${tent('20x40')} with installation. See a 24-person dinner budget and learn which costs to compare before booking.`,
  deck:'A 24-person dinner, two possible layouts and the line items worth checking before you put down a deposit.',
  photo:img('backyard-parties'),alt:'Two rows of white folding chairs and tables beneath a backyard tent at dusk',
  caption:'Moving the drinks to the patio leaves more of the tent for dinner seating. Lighting and décor are styling ideas.',
  next:['size','wedding'],
  body:`<p class="tj-first">At Ray’s Rentals, a party tent costs <strong>${tent('10x20')} to ${tent('20x40')} per day</strong> in Dallas–Fort Worth. That includes installing the tent. Delivery depends on your address, and setting up tables and chairs is a separate option.</p>
<p>Before you compare prices, picture the busiest ten minutes of your party. Your aunt has a plate in one hand, someone is still carrying food out of the kitchen, and the cousins have all decided to sit together. Where does the food line go? The answer can change your budget more than the guest count does.</p>

<h2 id="rates">What does the tent price cover?</h2>
<p>These are Ray’s daily rates for the tent itself. Read across to see which part of a party you might put under each roof.</p>
<table><caption>DFW tent rental rates with installation</caption><thead><tr><th scope="col">Tent</th><th scope="col">Per day</th><th scope="col">A use to consider</th></tr></thead><tbody>
<tr><th scope="row"><a href="/tent-rentals/10x20/">10×20</a></th><td>${tent('10x20')}</td><td>A serving line alongside the patio</td></tr>
<tr><th scope="row"><a href="/tent-rentals/20x20/">20×20</a></th><td>${tent('20x20')}</td><td>A seated lunch with food in the kitchen</td></tr>
<tr><th scope="row"><a href="/tent-rentals/20x40/">20×40</a></th><td>${tent('20x40')}</td><td>Dinner and a separate serving area</td></tr>
</tbody></table>
<p>All three prices assume the site works for the chosen tent. If the only open area is a driveway or a patio, tell the rental company before you compare estimates. Ask whether that surface works and whether it affects the quote.</p>

<h2 id="dinner">What would a tent for 24 dinner guests cost?</h2>
<p>Say you’re hosting a family dinner in <a href="/party-rentals/waxahachie/">Waxahachie</a>. Dinner is on the kitchen island. The backyard needs seats for 24 and a clear path to the kitchen. At six guests per six-foot table, the starting list is four tables and 24 chairs.</p>
<div class="tj-paper"><p class="tj-label">Example A · Food stays inside</p>
<dl><div><dt>20×20 tent with setup</dt><dd>${tent('20x20')}</dd></div>
<div><dt>4 tables at ${money(rates.tables)} each</dt><dd>${money(4*rates.tables)}</dd></div>
<div><dt>24 chairs at ${money(rates.chairs)} each</dt><dd>${money(24*rates.chairs)}</dd></div>
<div><dt>Daily rental subtotal</dt><dd>${total('20x20',4,24)}</dd></div></dl>
<p>Before delivery, optional furniture setup or any other requested extras.</p>
<a class="tj-action" href="${exampleUrl('20x20')}">Customize this quote for 24 <span aria-hidden="true">→</span></a></div>
<p>Now suppose you’d rather keep the entire meal outside. You want a buffet, a dessert table and room for two people to pass behind the diners. Ask Ray to sketch a 20×40 with six tables and the same 24 chairs. The tent and furniture would come to <strong>${total('20x40',6,24)}</strong> before delivery and optional services.</p>
<p>The difference is ${money(tentRates['20x40']-tentRates['20x20']+rates.tables*2)}. Two extra tables account for ${money(2*rates.tables)}. The rest buys the larger footprint. If the patio can hold the buffet, have Ray check whether the smaller tent can still work. Ray will need to check the layout against your yard before confirming the seating.</p>

<h2 id="compare">How do you compare two tent quotes?</h2>
<p>Send the same description to each company. A price for a tent at the curb and a price for a tent installed in the backyard can look deceptively similar on a phone screen.</p>
<ul>
<li><strong>Site and access.</strong> Give the delivery ZIP code, surface, gate width and distance from parking to the setup area. Ask for the delivery and collection terms in writing.</li>
<li><strong>Labor.</strong> Find out who installs and removes the tent, and who unfolds the chairs and arranges the tables.</li>
<li><strong>Walls and accessories.</strong> If you need a particular side enclosed, describe which side and why. Ask about available <a href="/tent-rentals/#sidewalls">sidewall options</a> and their charges before counting them in the budget.</li>
<li><strong>Timing.</strong> Ask when the tent will be ready for decorating, when collection happens and how changes to the date or weather affect the booking.</li>
</ul>
<h2 id="deposit">When do you pay the deposit?</h2>
<p>Ray confirms the setup, availability and final total first. A 25% deposit then reserves the date. Use that confirmed total when you work out the deposit. A furniture subtotal on a worksheet leaves out the trip to your address.</p>
<blockquote><p>“We’re planning an outdoor dinner in Waxahachie on [date]. We have 24 diners, four guest tables and a grass yard. Can you price a 20×20 with the food inside, then show what changes if we cover two serving tables too?”</p></blockquote>
<p>Once you know what needs cover, <a href="${routes.yard}">measure the clear space in the yard</a>. Include those dimensions with your <a href="/tent-rentals/#tent-quote">tent quote request</a> so the first estimate reflects the place you’ll actually use.</p>`
},
size:{
  tag:'Guest counts',
  headline:'What size tent do you need for 20, 30 or 50 guests?',
  title:'What Size Tent for 20, 30 or 50 Guests? | Ray’s Rentals',
  description:'Compare a seated dinner with a drop-in party. Count six-foot tables for 20, 30 or 50 guests, then see when to ask about a 20x20 or 20x40 tent.',
  deck:'The guest list says 50. Will all 50 pull up a chair at the same time? That one detail changes the plan.',
  photo:product('20x40'),alt:'An open-sided 20 by 40 foot tent with two rows of guest tables on grass',
  caption:'A longer tent lets you group tables into rows. Walkways and the serving line still need room.',
  next:['graduation','cost'],
  body:`<p class="tj-first">For a seated meal, start by asking about a <strong>20×20 tent for 20 people</strong>. For 30, compare a 20×20 with a 20×40, especially if the buffet goes inside. For 50 seated guests, start with a <strong>20×40 layout review</strong> and have a second covered area in mind in case the buffet needs more room.</p>
<p>Picture two graduation parties. At one, 50 people stop by over three hours and 18 sit down at lunch. At the other, the host waits for everyone to arrive before serving dinner. The invitation lists match. The number of chairs in use at noon is very different.</p>

<h2 id="counts">How many tables do you need?</h2>
<p>For this sketch, allow three people on each long side of a six-foot rectangular table. That leaves the ends free. Divide the number eating together by six and round up. Count any cake, gift or serving tables separately.</p>
<table><caption>Starting lists for a sit-down meal</caption><thead><tr><th scope="col">Guests</th><th scope="col">Dining tables</th><th scope="col">What to check</th></tr></thead><tbody>
<tr><th scope="row">20</th><td>4</td><td>Try five at each table under a 20×20.</td></tr>
<tr><th scope="row">30</th><td>5</td><td>Sketch the fifth table and the path to the food.</td></tr>
<tr><th scope="row">50</th><td>9</td><td>Ask where table nine and the serving line could go.</td></tr>
</tbody></table>
<div class="tj-count" data-seat-count hidden>
<h3>Try your guest count</h3><p>Enter the number eating together. This counts furniture only.</p>
<div class="tj-fields"><label>People eating<input id="tj-diners" type="number" min="1" max="999" inputmode="numeric" value="50"></label>
<label>Extra tables<input id="tj-extra" type="number" min="0" max="99" inputmode="numeric" value="1"></label></div>
<output for="tj-diners tj-extra" aria-live="polite" id="tj-result"></output></div>
<h2 id="square">How many tables fit in a 20×20 tent?</h2>
<p>Four six-foot dining tables with six chairs each make a useful first sketch for a <a href="/tent-rentals/20x20/">20×20 tent</a>. Imagine a square split into four smaller squares, one table in each. Draw the chairs pulled out, then trace a route from the entrance to the back table.</p>
<p>For a lunch for 20, you can put five people at each table. For 30, the fifth table needs a place. The open strip through the middle might look inviting on graph paper, but that’s where people need to walk. If the line for lunch would run through the chairs, compare the longer tent.</p>

<h2 id="fifty">Why 50 seats take more thought than 48</h2>
<p>Eight tables seat 48 at six per table. Those last two guests call for a ninth table under this rule. Instead of leaving two people alone, seat six at five tables and five at the remaining four. That gives you 30 plus 20, with a full group at every table.</p>
<p>Now add the buffet and a cake table. You have 11 tables to place. Ray’s <a href="/tent-rentals/20x40/">20×40 tent guide</a> starts with an eight-table example. Ask for a layout review before assuming the ninth table and both serving stations can go under the same roof. Moving food inside, using another covered space or changing the venue may make more sense.</p>

<h2 id="open-house">What changes for a come-and-go party?</h2>
<p>For a drop-in event, write down the largest group expected at one time. Then look for reasons everybody might stay. A toast, the birthday song or a photo with the graduate can turn a casual open house into a full backyard in minutes.</p>
<p>If the house already has plenty of seats and all you need is a covered serving line, a <a href="/tent-rentals/10x20/">10×20 buffet tent</a> is worth a look. If every guest needs a covered seat, use the full count. Include space for guests who use mobility aids and ask about accessible routes.</p>
<p>Take that drawing out to the yard and <a href="${routes.yard}">check the dimensions</a>. Table counts help you build a rental list. Your site, exits and actual furniture arrangement determine whether the plan works.</p>`
},
yard:{
  tag:'Backyard planning',
  headline:'Will a party tent fit in your backyard?',
  title:'How to Measure Your Backyard for a Party Tent | Ray’s Rentals',
  description:'Measure a clear rectangle, check the gate and photograph the delivery path. Use this backyard checklist before renting a 10x20, 20x20 or 20x40 tent.',
  deck:'Find the usable space between the patio, fence and trees with a tape measure and three photos.',
  photo:'/assets/img/tent-planning/tent-on-lawn-1000.webp',alt:'A white party tent on a lawn with a wooden fence and mature trees around it',
  caption:'Measure from the obstacles closest to the tent. A fence-to-fence measurement can overstate the available space.',
  next:['size','reunion'],
  body:`<p class="tj-first">Measure the largest clear rectangle where the tent could stand. Write down both dimensions, the ground surface and what’s around the edges. A 20×20 tent has a 20-foot-square canopy. The crew needs extra room for installation, access and anchoring.</p>
<p>Imagine a backyard that measures 26 feet from the house to the fence. A raised flower bed takes up three feet. The steps off the patio take up four more. Where the two face each other, you have 19 feet of clear depth. That one measurement rules out a 20-foot-wide canopy in that spot.</p>

<h2 id="measure">Measure the narrowest part of the lawn</h2>
<p>Start with a quick drawing. Put the house along the bottom edge and the back fence at the top. Draw the patio, pool, trees, fixed play equipment, raised beds and any spot where the ground changes height.</p>
<ol>
<li>Measure the clear width at both ends and again in the middle. Keep the smallest number.</li>
<li>Repeat in the other direction. Check whether a gate or exterior door swings into the space.</li>
<li>Mark the route people need to reach the house, restroom and exits. Keep that route clear when you test the layout.</li>
</ol>
<figure class="tj-map"><svg viewBox="0 0 340 240" role="img" aria-label="A 26-foot yard with a three-foot bed and four-foot steps leaves 19 feet between them.">
<rect x="10" y="12" width="224" height="206" rx="3" fill="#dfebd8"/>
<path d="M10 12h224" stroke="#94653e" stroke-width="5"/>
<rect x="26" y="15" width="192" height="24" rx="2" fill="#4c6e51"/>
<text x="122" y="31" fill="white">Raised bed · 3 ft</text>
<rect x="27" y="51" width="190" height="123" rx="6" fill="none" stroke="#45644c" stroke-width="1.3" stroke-dasharray="4 4"/>
<text x="122" y="112" fill="#234b40">Clear lawn</text><text x="122" y="134" fill="#234b40">19 ft deep</text>
<path d="M246 39h16m-8 0v146m-8 0h16M267 12h16m-8 0v206m-8 0h16" stroke="#22394b" fill="none"/>
<text x="306" y="109" fill="#102439">26 ft</text><text x="306" y="125" fill="#102439">total</text>
<rect x="45" y="185" width="154" height="33" rx="2" fill="#e0bc81"/><text x="122" y="207" fill="#48331d">Patio steps · 4 ft</text><path d="M10 218h224" stroke="#243547" stroke-width="5"/>
</svg><figcaption>In this yard, 26 − 3 − 4 leaves 19 feet. The sketch shows the lawn before allowing space around a tent.</figcaption></figure>

<h2 id="footprint">Can you turn the tent the other way?</h2>
<p>Sometimes. On a long, narrow lawn, compare the 10-foot side of a <a href="/tent-rentals/10x20/">10×20 tent</a> with the shorter measurement. Then check whether you have room for the 20-foot length and the extra installation space. Turning a square tent won’t solve a width problem.</p>
<p>Look up from the ground for low branches, eaves and overhead lines. Photograph anything the installer should see. Leave clearance decisions, underground utility checks and anchoring to the installer and appropriate professionals. Share what you know about irrigation lines or buried equipment, too.</p>

<h2 id="arrival">Can the crew reach the setup spot?</h2>
<p>Open the gate fully and measure the usable gap between the post and the open gate. Walk from the curb to the yard. If the route turns sharply between a shed and an air conditioner, measure that gap as well. A generous gate can hide a tight corner a few steps later.</p>
<p>For a backyard on a shared alley, tell the crew where a vehicle can stop and whether there’s a second entrance. If the event is in a common area, get the property manager’s setup rules before confirming the rental.</p>

<h2 id="photos">The three photos to send with your measurements</h2>
<ul class="tj-checks">
<li><label><input type="checkbox">A wide view from the back door, with the entire lawn and tree canopy in frame.</label></li>
<li><label><input type="checkbox">A reverse view toward the house, including roof overhangs, steps and the patio.</label></li>
<li><label><input type="checkbox">The narrowest gate or turn on the delivery route, with the measurement visible.</label></li>
</ul>
<p>Add a short note with your city, event date, surface and the number of people you want seated under cover. If the measurements are close, ask Ray to review two plans. You might cover the tables and serve food inside, or cover the buffet and use a shaded patio for seating.</p>
<p>Use the <a href="/tent-rentals/#tent-quote">tent inquiry</a> for the dimensions and event details. You can text the photos separately using the number on that page. Ray can then check the proposed footprint and advise on the next step.</p>`
},
shower:{
  tag:'Baby showers',
  headline:'Backyard baby shower ideas for a tented brunch',
  title:'Backyard Baby Shower Ideas for a 20×20 Tent | Ray’s Rentals',
  description:'Plan a backyard baby shower for 24 with a 20x20 tent layout, a brunch timeline and a way to open gifts without moving every table.',
  deck:'How to take 24 guests from brunch to opening gifts without rearranging the whole backyard.',
  photo:img('baby-showers'),alt:'A white baby shower tent with sage linens, a gift table and cream balloons',
  caption:'One gift table near the edge of the party gives guests a place to put presents on arrival.',
  next:['yard','reveal'],
  body:`<p class="tj-first">For a backyard shower with 24 people sitting down for brunch, sketch four six-foot tables beneath a 20×20 tent. Serve the food inside and give gifts their own spot near the patio. That leaves the center of the gathering free for conversation and photos.</p>
<p>Before you pick the flowers, sit in the chair you have in mind for the guest of honor. If the only way to see the guests is to look around a pile of gift bags, move the presents now. Moving a pile of gifts is a lot easier before everyone arrives.</p>

<h2 id="seating">A four-table brunch with a view of the gifts</h2>
<p>A 20×20 tent with setup, four tables and 24 chairs comes to <strong>${total('20x20',4,24)}</strong> before delivery and optional furniture setup. <a href="${exampleUrl('20x20')}">Start with this shower list</a> and adjust the quantities for your guests.</p>
<p>Imagine a <a href="/party-rentals/dallas/">Dallas backyard</a> with a kitchen door opening onto a covered patio. Draw two pairs of tables with a path between them. Seat three people on each long side. Choose a seat along the aisle for the guest of honor, close enough to the patio that nobody has to pass a large box over a place setting.</p>
<p>Include yourself and the guest of honor in the count. If 24 friends have accepted and two hosts will eat with them, the plan needs 26 seats. Ask how a fifth dining table changes the space before using the original four-table plan.</p>
<aside class="tj-note"><h3>What if the gift table needs to go under the tent?</h3><p>Give Ray the dimensions of that table and any backdrop. A fifth table against an open edge can narrow the entrance. Compare the <a href="/tent-rentals/20x20/">20×20 lunch layout</a> with the <a href="/tent-rentals/20x40/">longer 20×40 layout</a> if you also want a buffet and photo space under cover.</p></aside>

<h2 id="timing">A sample morning that gives guests time to catch up</h2>
<ol class="tj-timeline">
<li><strong>10:30 a.m.</strong> Welcome guests on the patio. Set out a small tray for cards and a pen beside a stack of blank recipe cards. Ask each guest for one easy meal the family can make on a busy night.</li>
<li><strong>11 a.m.</strong> Serve brunch from the kitchen. Invite one table at a time if the doorway is narrow. Keep the drinks on the opposite end of the patio so the two lines can run independently.</li>
<li><strong>11:45 a.m.</strong> Clear the plates and bring out the recipe cards. Read a few favorites while a helper brings over the first gifts.</li>
<li><strong>12:15 p.m.</strong> Take a group photo before anyone heads home. Leave time for dessert and smaller family pictures.</li>
</ol>

<h2 id="gifts">How to open presents without losing track of the cards</h2>
<p>Put a basket for loose cards and a notebook beside one helper. Have that person write down the giver’s name before passing each present along. Another guest can move opened items into the house, keeping the path clear and the next gift within reach.</p>
<p>If the parents prefer to open gifts later, use the time for a book dedication. Put a favorite children’s book at each table, have guests sign the inside cover and let someone read the notes aloud. That works especially well when relatives have traveled in and want time to talk.</p>

<h2 id="details">Where should the decorations and strollers go?</h2>
<p>Walk outside at the planned brunch hour a few days ahead. See which seats face the sun and where the light falls on the guest of honor. Low flowers and a single focal point behind the chair keep faces visible across the tables.</p>
<p>Reserve a spot for strollers away from the door and paths. Ask about step-free access and leave room for anyone who needs extra space beside their seat. Check the decorator’s footprint separately. Balloons, flowers, linens and backdrops in the illustration are ideas to arrange with the host or decorator.</p>
<p>When you <a href="${routes.yard}">measure the yard</a>, include the patio and its steps. That little strip between the house and tent is doing a lot of work on shower day.</p>`
},
birthday:{
  tag:'Birthdays',
  headline:'Outdoor birthday party ideas for kids and the parents who stay',
  title:'Outdoor Birthday Party Ideas Under a Tent | Ray’s Rentals',
  description:'Plan a backyard tent birthday for 12 kids and six adults. Try three outdoor activities, a cake-table layout and a simple indoor backup for a DFW party.',
  deck:'A backyard plan for 12 kids, six adults, one cake and a party that can move inside.',
  photo:img('birthday-parties'),alt:'Colorful pennants and a birthday cake table beneath a white backyard party tent',
  caption:'The cake gets a table of its own so there’s no need to clear a craft project in time for candles.',
  next:['size','yard'],
  body:`<p class="tj-first">Give the tent three jobs on birthday afternoon. It’s the place to find a drink, sit down for pizza and gather for cake. Put the busy games out on the lawn where a race to the finish won’t run through lunch.</p>
<p>The easiest number to miss on a birthday invitation is the number of adults who plan to stay. Add one question to the RSVP. “How many kids and grown-ups should we save a seat for?” The answers will tell you more about your tent layout than the number of invitations you mailed.</p>

<h2 id="layout">How would you seat 12 kids and six adults?</h2>
<p>Try two six-foot tables for the kids, a third for the adults and a fourth for cake and plates. That gives you 18 chairs at mealtime. With the adult table facing the lawn, parents can see the games and still talk to each other.</p>
<p>Start by drawing those tables in a <a href="/tent-rentals/20x20/">20×20 tent</a>. Keep one side open toward the games. If the cake table takes up the route between the chairs and the house, use a patio table for cake instead. Ask Ray to check your drawing and yard before settling on a size.</p>
<p>If there are toddlers or babies in the group, check with parents about suitable seating. A regular rental folding chair won’t meet every child’s needs.</p>

<h2 id="activities">Three outdoor party ideas that use the same space</h2>
<h3>A neighborhood color hunt</h3>
<p>Give each team a card with four colors. Challenge them to find something in the yard that matches each one. A blue watering can, a yellow flower and a red cooler all count. Let them point out their finds, then bring the cards back to the tent to compare answers.</p>
<h3>A birthday museum</h3>
<p>Set out paper and washable markers. Ask everyone to draw an invention the birthday kid might need next year. Lay the drawings along a table and invite the inventors to explain how their machines work. Stack the drawings in an envelope for the birthday child to take home.</p>
<h3>A photo scavenger hunt for relatives</h3>
<p>Write a few prompts for the grown-ups, such as “three generations,” “two people with matching shoes” and “the silliest family pose.” Let each family pick one and take a photo on their own phone. This gives early arrivals something to do while the rest of the group trickles in.</p>

<h2 id="cake">A ten-minute reset before cake</h2>
<p>Before the party, take one photo from the place where you’ll stand for the birthday song. If you can see the trash cans or the line to the kitchen right behind the cake, turn the table now. Put plates, napkins and a serving utensil together in a box so the person bringing out the cake has everything in one trip.</p>
<p>When it’s time, collect the birthday drawings, move drinks away from the camera and leave a spot beside the birthday child for a sibling or grandparent. Take the picture first. Then serve the cake from the end nearest the plates.</p>

<h2 id="park">Thinking about a Mesquite park instead?</h2>
<p>If you’re comparing a <a href="/party-rentals/mesquite/">backyard party in Mesquite</a> with a park pavilion, check the rules before you decide. The <a href="https://www.cityofmesquite.com/3324/Pavilions">City of Mesquite’s pavilion page</a> links to a <a href="https://www.cityofmesquite.com/DocumentCenter/View/6077/Pavilion-Shelter-Day-Camp-Policy">reservation policy</a> that limits canopy dimensions to 10×20 feet and excludes large commercial tents. Confirm the exact setup with the parks department before ordering. The backyard example above assumes private property.</p>
<h2 id="backup">What if you hear thunder?</h2>
<p>Pick an indoor gathering place before the first guest arrives. If you hear thunder, move everyone into a substantial building right away. A party tent does not provide lightning protection. The <a href="https://www.weather.gov/safety/lightning-tips">National Weather Service</a> advises waiting at least 30 minutes after the last thunder before returning outside.</p>
<p>Keep a second set of paper and markers indoors so you can finish the birthday museum at the kitchen table.</p>`
},
reveal:{
  tag:'Gender reveals',
  headline:'Backyard gender reveal ideas that leave room for family photos',
  title:'Backyard Gender Reveal Ideas and Tent Layout | Ray’s Rentals',
  description:'Set up a backyard gender reveal tent with a clear camera angle, seating for family and three reveal ideas you can move indoors if plans change.',
  deck:'Start with the view from the camera. Then place the cake, guest tables and backdrop around it.',
  photo:img('gender-reveals'),alt:'Two guest tables flank a center aisle facing a cake table with pink and blue balloons',
  caption:'With guests seated to either side, the camera has a clear line to the reveal table.',
  next:['shower','size'],
  body:`<p class="tj-first">Stand at the open side of the tent and hold your phone the way you’ll film. Can you see both parents, the cake and the faces of the people closest to them? Keep that view clear while you decide where the tables go.</p>
<p>At a small family reveal, the best picture might be the look on a grandparent’s face a second after the cake is cut. You can plan for that picture with two camera positions and a few minutes in the yard the weekend before.</p>

<h2 id="view">Find the best light in your own backyard</h2>
<p>Go outside at the hour you’re thinking of putting on the invitation. Stand a friend where the parents will be and take one picture facing the house and another facing the yard. Compare their faces on the screen. A bright patch of sky behind someone can make an otherwise lovely spot tricky to photograph.</p>
<p>Try turning the setup a quarter turn. Watch for a line of shade that crosses the face of one parent while leaving the other in full sun. If you’re working with a decorator, share the better of the two photos before settling on the backdrop.</p>

<h2 id="layout">A tent layout for a dozen relatives</h2>
<p>For 12 seated relatives, sketch a <a href="/tent-rentals/20x20/">20×20 tent</a> with a six-foot table on each side and a third table at the far end. Allow six chairs per guest table. If the parents will also sit down for lunch, count their seats separately.</p>
<ol>
<li><strong>Front view.</strong> Leave the middle open. Ask one person to film from the entrance, staying clear of the walkway.</li>
<li><strong>Family view.</strong> Ask a second person to stand off to one side with a view of the guests. Have them keep filming for a moment after the reveal.</li>
<li><strong>Afterward.</strong> Keep the food line off to the side. Family can come up for photos without walking through people waiting for dessert.</li>
</ol>
<p>If you already have seating on the patio and just need a covered focal point, measure for a <a href="/tent-rentals/10x20/">10×20 tent</a> instead. Include the depth of the backdrop and the space for people to stand behind the table. Ask the decorator how far the support feet extend toward the camera.</p>

<h2 id="ideas">Three reveal ideas you can take indoors</h2>
<h3>The first slice</h3>
<p>Ask one trusted person to handle the bakery pickup. Put the cake on a plain stand and have a small plate ready. Lift the first slice toward the family and pause before setting it down, so the people at the back can see it too.</p>
<h3>The family storybook</h3>
<p>Make the first few pages a collection of family guesses and the last page the announcement. Have a grandparent or older sibling turn that final page toward the group. The book becomes a keepsake you can bring to the baby shower.</p>
<h3>A box with the first outfit</h3>
<p>Fold the outfit so its design faces the guests as it comes out of the box. Give the empty box to a helper and leave the front of the table clear for a photo. Each of these ideas works without smoke or loose confetti.</p>

<h2 id="photos">Which photos should you get before lunch?</h2>
<p>Start with the biggest family group while everyone is still together. Next, take a picture with the grandparents, one with siblings and one of the parents with the keepsake. Ask somebody who knows the family to call out the groups so the person with the camera can stay in place.</p>
<p>Save a copy of your sketch. For a <a href="${routes.shower}">baby shower brunch</a> in the same backyard, that camera spot makes a good place to start when deciding where everyone should sit for gifts.</p>`
}
};
