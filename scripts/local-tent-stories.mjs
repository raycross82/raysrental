// Local editorial examples. Figures are calculated from the same file as
// the quote builder. None of these lists create packages, fees or inventory.
import {readFileSync} from 'node:fs';

const {rates,tentRates} = JSON.parse(readFileSync('pricing.json','utf8'));
const money = value => value.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(value)?0:2});
const sizeName = size => size.replace('x','×');
const photo = name => '/assets/img/tent-journal/'+name+'.webp';

export const localRoutes = {
  reunion:'/blog/waxahachie-tent-rentals-family-reunion/',
  wedding:'/blog/dallas-backyard-wedding-tent-rental/',
  graduation:'/blog/fort-worth-graduation-party-tents/',
  parks:'/blog/mesquite-garland-park-tent-rules/',
  office:'/blog/plano-irving-company-lunch-tent-rentals/',
  carpas:'/blog/renta-de-carpas-mesas-y-sillas-dfw/'
};

export const lists = {
  reunion:{size:'20x40',tables:6,chairs:30,city:'Waxahachie'},
  wedding:{size:'20x40',tables:8,chairs:36,city:'Dallas'},
  graduation:{size:'20x20',tables:3,chairs:18,city:'Fort Worth'},
  parks:{size:'10x20',tables:2,chairs:0,city:''},
  office:{size:'20x20',tables:5,chairs:24,city:''},
  carpas:{size:'20x20',tables:4,chairs:24,city:''}
};
const cost = (size,tables,chairs) => money(tentRates[size]+tables*rates.tables+chairs*rates.chairs);
const listCost = key => {
  const {size,tables,chairs}=lists[key];
  return cost(size,tables,chairs);
};
export function requestUrl(key) {
  const {size}=lists[key];
  return '/tent-rentals/'+size+'/?plan='+key+'#tent-quote';
}

// One accessible, editable handoff to the existing size-specific inquiry form.
// The customer can also ask for help instead of starting with the example.
function estimate(key,heading,detail) {
  const es=key==='carpas';
  const {size,tables,chairs}=lists[key];
  const item=(name,value)=>`<div><dt>${name}</dt><dd>${value}</dd></div>`;
  const lines=[
    item(es?'Carpa de '+sizeName(size)+' pies con instalación':sizeName(size)+' tent with setup',money(tentRates[size])),
    item(es?tables+' mesas de 6 pies':tables+' six-foot tables',money(tables*rates.tables)),
    chairs?item(es?chairs+' sillas plegables':chairs+' folding chairs',money(chairs*rates.chairs)):'',
    item(es?'Subtotal por día':'Daily rental subtotal',listCost(key))
  ];
  return `<div class="tj-paper tj-estimate" id="rental-list">
<p class="tj-label">${es?'Ejemplo de renta':'Sample rental list'}</p><h3>${heading}</h3>
<p>${detail}</p><dl>${lines.join('')}</dl>
<p>${es?'La entrega depende de la dirección. El montaje de mesas y sillas es opcional y se cobra aparte. Confirma el espacio y la disponibilidad con Ray.':'Delivery is priced by address. Furniture setup and extras cost more. Ray will confirm the layout and availability.'}</p>
<a class="tj-action" href="${requestUrl(key)}">${es?'Pide una cotización con esta lista':'Get a quote for this setup'} <span aria-hidden="true">→</span></a>
<p>${es?'Puedes cambiar las cantidades en el formulario en inglés antes de enviarlo. Si prefieres, <a href="sms:+14696544110">mándale un mensaje a Ray</a>.':'Edit the quantities before sending. No payment to ask. <a href="/tent-rentals/#tent-quote">Help me choose a tent</a>.'}</p>
</div>`;
}

export const localStories = {
reunion:{
  tag:'Waxahachie',
  title:'Waxahachie Tent Rentals for Family Reunions | Ray’s Rentals',
  headline:'Tent or pavilion for a Waxahachie family reunion?',
  deck:`Compare a Getzendaner Park picnic with a tented lunch for 30 at home. The first question is where the potluck dishes will go.`,
  description:`Compare a Waxahachie park pavilion with a 20x40 backyard tent for a family reunion. See the ${listCost('reunion')} rental list for 30 and ask for delivery pricing.`,
  photo:photo('waxahachie-reunion'),
  alt:'White party tent on grass with sunflower centerpieces, folding chairs and a red cooler',
  caption:'A reunion lunch on private property. The serving table can face the house so relatives can drop off dishes from the kitchen.',
  next:['yard','parks'],
  body:`<p class="tj-first">For a Waxahachie reunion with 30 people sitting down together, a <a href="/tent-rentals/20x40/">20×40 tent</a>, six tables and 30 chairs come to <strong>${listCost('reunion')} before delivery</strong>. If you have a park pavilion reserved, check what’s under its roof before renting another one.</p>
<h2 id="pavilion">What does your pavilion already cover?</h2>
<p><a href="https://www.waxahachietx.gov/758/Picnic-Areas">Waxahachie’s picnic directory</a> lists three reservable pavilions at Getzendaner Park and two at Chapman Park. “Meet at Getzendaner” leaves your family and the delivery driver with three possible destinations. Put the pavilion name or number, closest parking area and a map pin in the family group chat.</p>
<p>Visit the actual shelter before you order. Count the seats your relatives can comfortably use, then mentally take one picnic table away for the brisket, sides and desserts. If that leaves you six seats short, ask whether you can bring one folding table and chairs. It may solve the problem for ${money(rates.tables+6*rates.chairs)} in rentals.</p>
<p>Want a second roof beside the pavilion? The city’s <a href="https://www.waxahachietx.gov/303/Host-an-Event">event planning page</a> distinguishes a private picnic from events that need additional review. Ask about your exact tent, location and delivery access before reserving equipment.</p>
<h2 id="potluck">Where will the food line end?</h2>
<p>At home, picture five families arriving with pans at the same time. Put the serving table at the end closest to the kitchen. Have guests pick up plates on the house side and finish at the end facing the seats. Set drinks on the patio so a second trip for iced tea doesn’t mean another wait behind the food line.</p>
<p>Five six-foot tables give you six places each. The sixth is for food. If a relative needs a chair with more room to approach, leave that place open along the outside of a table and show Ray the route from the house. The table count is a starting point for a layout review.</p>
${estimate('reunion','A backyard potluck for 30','Five dining tables and a separate serving table. Drinks stay on the patio.')}
<h2 id="smaller">Would a smaller tent save money?</h2>
<p>Suppose 12 relatives prefer to eat indoors and the kitchen counter can serve as the buffet. Ask about a <a href="/tent-rentals/20x20/">20×20 tent</a> for the other 18, with three tables and 18 chairs. That list comes to ${cost('20x20',3,18)}. If everyone wants to sit together for the family toast, keep the original layout on the table.</p>
<h2 id="arrival">What should you send for an Ellis County delivery?</h2>
<p>For a <a href="/party-rentals/waxahachie/">Waxahachie delivery</a>, share your date, address, meal time and whether the gathering is at a park or on private land. If a property has two entrances, include a photo of the gate the crew should use. A clear picture of the walk from there to the lawn is more helpful than a close-up of the grass.</p>`
},
wedding:{
  tag:'Dallas',
  title:'Dallas Backyard Wedding Tent Rentals for 36 | Ray’s Rentals',
  headline:'What does a backyard wedding tent cost in Dallas?',
  deck:'A dinner for 36, a ceremony on the lawn and one decision that changes your chair count.',
  description:`Plan a Dallas backyard wedding for 36 with a 20x40 reception tent, chairs and eight tables. Compare two ceremony plans and price the rentals before delivery.`,
  photo:photo('dallas-wedding'),
  alt:'Peach roses and white folding chairs along a backyard wedding table under a tent at dusk',
  caption:'The flowers, lights and table linens are styling ideas. The estimate below covers the tent, tables and chairs.',
  next:['cost','yard'],
  body:`<p class="tj-first">A <a href="/tent-rentals/20x40/">20×40 wedding tent</a> with installation, eight tables and 36 folding chairs rents for <strong>${listCost('wedding')} per day</strong> in Dallas before delivery or optional furniture setup. The biggest choice for this guest list is whether the same chairs can serve twice.</p>
<h2 id="chairs">Can you use the ceremony chairs at dinner?</h2>
<p>Imagine a backyard ceremony in Oak Cliff. The family gathers on the lawn, the couple steps away for pictures and the photographer wants both sides of the family in the first shot. Who’s left to move 36 chairs?</p>
<p>If two friends have agreed to the move, show them the dinner layout before guests arrive. Mark which seats should stay available for relatives who need them. Arrange a spot for guests during the changeover. If you want help moving furniture during the wedding, ask about that service separately.</p>
<table><caption>20×40 tent, eight tables and chairs, before delivery or furniture setup</caption><thead><tr><th scope="col">Plan</th><th scope="col">Chairs</th><th scope="col">Daily subtotal</th></tr></thead><tbody>
<tr><th scope="row">Reuse seats</th><td>36</td><td>${listCost('wedding')}</td></tr>
<tr><th scope="row">Two sets</th><td>72</td><td>${cost('20x40',8,72)}</td></tr></tbody></table>
<p>Two complete sets add ${money(36*rates.chairs)} to the example, subject to availability. They let you set dinner places before the vows and keep everyone free for pictures.</p>
<h2 id="tables">Six dining tables, plus two for the reception</h2>
<p>Count the couple in your 36. At six places per table, six rectangular tables cover dinner. Use one extra for the cake and guest book and another for the buffet. Ask your caterer how much room they need for serving equipment before you settle on one buffet table.</p>
<p>For a first dance, decide where people will stand to watch. If you want dancing under the same roof, send that request with the seating plan. A patio may be a better spot for the cake or buffet. Ray needs to check the usable space, walkways and access before confirming the layout.</p>
${estimate('wedding','Dinner for 36 with one set of chairs','Six dining tables, a buffet and a cake table. The ceremony takes place separately on the lawn.')}
<h2 id="site">What should you check at a Dallas address?</h2>
<p>Measure the gate and send a photo looking toward the yard from the street or alley. Mark the doors, steps and any part of the lawn that needs to stay clear for the ceremony. Tell Ray whether you want open sides or need a <a href="/tent-rentals/#sidewalls">sidewall quote</a>.</p>
<p>The <a href="https://dallascityhall.com/departments/office-special-events/Pages/City-and-Venue-Contact-Information.aspx">City of Dallas permit directory</a> lists Building Inspections for temporary structures, including tents. Ask what applies at the address with your tent size, site layout and date. If you’re considering a venue instead, get its outside rental rules and setup window in writing.</p>
<h2 id="schedule">What time should the tent be ready?</h2>
<p>Work back from the first vendor who needs access. For a 5 p.m. wedding, a florist arriving at noon can determine the setup deadline. Include both times in your <a href="/tent-rentals/20x40/?city=Dallas#tent-quote">Dallas wedding tent request</a> so Ray can check the delivery window before you reserve.</p>`
},
graduation:{
  tag:'Fort Worth',
  title:'Fort Worth Graduation Party Tent Rentals | Ray’s Rentals',
  headline:'What size tent fits a Fort Worth graduation open house?',
  deck:'A come-and-go party for 45 can turn into a sit-down lunch in the time it takes to cut a cake.',
  description:`Plan a Fort Worth graduation open house around the ceremony, drop-in guests and family photos. Compare a 10x20 serving tent with a 20x20 lunch setup.`,
  photo:photo('fort-worth-graduation'),
  alt:'Graduation cap with a blue tassel and gifts in front of a white backyard party tent',
  caption:'A small table near the back door gives guests a place to leave cards on their way outside.',
  next:['size','reunion'],
  body:`<p class="tj-first">For a Fort Worth graduation open house, choose the tent around the <strong>busiest half hour</strong>. If you expect 45 visitors but only 18 at lunch, you can start with three tables and a 20×20 tent. A group photo followed by a meal for everyone changes the plan.</p>
<h2 id="ceremony">Start with the ceremony clock</h2>
<p>Open the <a href="https://www.fwisd.org/students/graduation">Fort Worth ISD graduation calendar</a> and look up the graduate’s campus, venue and time before sending invitations. The district lists both morning and evening ceremonies. If your family has two graduates, compare both entries before picking a party window.</p>
<p>For a morning ceremony, allow time for photos and the trip back before promising lunch. For an evening one, try a backyard brunch before everyone gets dressed. Either way, choose someone who can meet the rental crew if the family will be away.</p>
<h2 id="arrivals">Count who stays for cake</h2>
<p>Draw three columns on a sheet of paper. Write each household under every time it expects to be there. For a two-hour open house, it might look like this.</p>
<table><caption>Example with 45 different visitors</caption><thead><tr><th scope="col">Time</th><th scope="col">Who’s there</th><th scope="col">Guests</th></tr></thead><tbody>
<tr><th scope="row">Noon</th><td>12 relatives for lunch</td><td>12</td></tr>
<tr><th scope="row">12:30</th><td>Family plus six friends for cake</td><td>18</td></tr>
<tr><th scope="row">1:00</th><td>Six friends stay. Another 12 arrive.</td><td>18</td></tr>
<tr><th scope="row">1:30</th><td>After the first groups leave, 15 teammates arrive</td><td>15</td></tr>
</tbody></table>
<p>The risky moment is 1 p.m. If the 12 relatives stay, you have 30 people instead of 18. Before you order, decide whether you could open the dining room or would want a larger covered seating area. Count the graduate and hosts in your own totals, too.</p>
<h2 id="serving">Do you need cover for food or for guests?</h2>
<p>If the patio already seats your guests, a <a href="/tent-rentals/10x20/">10×20 tent</a> with two serving tables comes to ${cost('10x20',2,0)}. Put cards and photos indoors and leave one end of the serving area clear for guests walking back to their seats.</p>
<p>If the kitchen handles food and you want to sit together outside, use the list below. Check the <a href="${localRoutes.reunion}#potluck">30-person reunion layout</a> if you expect relatives to stay through the next wave.</p>
${estimate('graduation','A seated lunch for 18','Three six-foot dining tables, six seats at each. Food and gifts stay inside.')}
<h2 id="delivery">What should you put in the request?</h2>
<blockquote><p>“Our ceremony starts at 10. Someone can meet the crew before 8 or after noon. Can you check a setup window for a 2 p.m. party in Fort Worth? We have a grass yard and a side gate.”</p></blockquote>
<p>Add the date, ZIP code and a photo of the route to the lawn. Ray can check the window and delivery price. If the time is tight, ask about another day before sending the invitations. Our <a href="/blog/graduation-party-rentals-dfw/">DFW graduation checklist</a> covers the rest of the party.</p>`
},
parks:{
  tag:'Mesquite & Garland',
  title:'Can You Rent a Tent at a Mesquite or Garland Park?',
  headline:'Can you put up a party tent at a park in Mesquite or Garland?',
  deck:'What a pavilion reservation covers, what to ask the parks office and when to move the buffet to a backyard.',
  description:'Check Mesquite canopy limits and Garland pavilion rules before renting a party tent. Get questions for the parks office and a backyard alternative.',
  photo:photo('park-pavilion'),
  alt:'A paved path leading to covered picnic tables with an open lawn beside the shelter',
  caption:'A typical picnic shelter. Check the grounds and your reservation before counting the lawn as extra party space.',
  next:['reunion','birthday'],
  body:`<p class="tj-first">Mesquite limits canopy size at reserved park sites. Garland’s standard pavilion reservation covers the shelter itself. In either city, get the park’s answer on your exact equipment and location before planning a tent beside the picnic tables.</p>
<h2 id="mesquite">What does Mesquite allow?</h2>
<p>The <a href="https://www.cityofmesquite.com/DocumentCenter/View/6077/Pavilion-Shelter-Day-Camp-Policy">Mesquite pavilion policy, section 16</a>, sets a 10×20 maximum for tents and canopies with a reservation. It also rules out large commercial tents and canopies and limits stakes to eight inches. A 20×20 or 20×40 falls outside that policy.</p>
<p>Even a 10×20 needs a second check. Ask <a href="https://www.cityofmesquite.com/3324/Pavilions">Mesquite Parks and Recreation</a> whether the particular rental tent and installation method are acceptable. Ray must also confirm that the site can accommodate the equipment. If the requirements don’t match, use the shelter or consider a private yard.</p>
<h2 id="garland">Does a Garland reservation include the grass?</h2>
<p>Under <a href="https://www.garlandtx.gov/DocumentCenter/View/8160/Pavilion-Reservation-Rules-PDF">Garland’s pavilion rules</a>, the surrounding park remains open to other visitors. At a place like <a href="https://garlandtx.gov/facilities/facility/details/One-Eleven-Ranch-Park-56">One Eleven Ranch Park</a>, walk from the parking area to the pavilion and photograph the spot where you’d like to put a tent. Mark the path and nearest picnic tables on the picture.</p>
<p>Show the picture to the parks office. Ask whether a rental company can use that location and where the crew can unload. If all the serving tables must stay under the shelter, plan the food line before counting seats.</p>
<h2 id="questions">Four questions for the parks office</h2>
<ul class="tj-checks">
<li><label><input type="checkbox">Does my reservation allow a rental company to bring a tent to this exact spot?</label></li>
<li><label><input type="checkbox">What size, installation, vendor paperwork and site restrictions apply?</label></li>
<li><label><input type="checkbox">Where can the crew unload, and how far is the walk?</label></li>
<li><label><input type="checkbox">When can equipment arrive and when must it be gone?</label></li>
</ul>
<p>Keep the written answer with the reservation. If the pavilion already covers everyone, count the seats you need to add and <a href="/quote/">price just the tables and chairs</a>.</p>
<h2 id="backyard">What if you move the party home?</h2>
<p>For a team picnic with seats on a covered patio, use a <a href="/tent-rentals/10x20/">10×20 tent</a> for a pair of serving tables. One can hold lunch, the other drinks and dessert. Take a photo with the gate open so the crew can see the approach.</p>
${estimate('parks','A private backyard serving area','Two tables for food and drinks. This example assumes you already have seats at home. It is for private property only.')}
<p>See local delivery information for <a href="/party-rentals/mesquite/">Mesquite</a> or <a href="/party-rentals/garland/">Garland</a>. If you’re still comparing sites, include both options in the event details so Ray knows which locations need a review.</p>`
},
office:{
  tag:'Plano & Irving',
  title:'Company Lunch Tent Rentals in Plano & Irving | Ray’s Rentals',
  headline:'Renting a tent for a company lunch in Plano or Irving',
  deck:'How to seat a team of 48, leave room for the handoff and give the delivery crew the right entrance.',
  description:`Compare tent rentals for an office lunch in Plano or Las Colinas. See costs for two groups of 24, a delivery checklist and a quote request for your date.`,
  photo:photo('office-lunch'),
  alt:'Boxed lunches set on white tables under an open tent on a grassy office courtyard',
  caption:'Collecting lunches inside the office keeps the outdoor tables free for dining.',
  next:['size','cost'],
  body:`<p class="tj-first">For an employee lunch in Plano or Irving, two groups of 24 can share a <a href="/tent-rentals/20x20/">20×20 tent</a> if the first group clears the tables before the second arrives. A sample list with four dining tables, one indoor pickup table and 24 chairs costs <strong>${listCost('office')}</strong> before delivery and optional furniture setup.</p>
<h2 id="turnover">What happens between lunch shifts?</h2>
<p>Start with the meeting invitation. If the director wants a photo of all 48 employees at noon, both groups will be in the courtyard at once. Schedule the photo separately or ask Ray to check a layout for the combined group.</p>
<ol class="tj-timeline">
<li><strong>11:30 a.m. · First group</strong>Set boxed lunches on a table in the lobby. Let people pick up a meal on their way to the courtyard.</li>
<li><strong>12:05 p.m. · Reset</strong>Give a named host 15 minutes to clear the tables, collect boxes and check the approach to the door.</li>
<li><strong>12:20 p.m. · Second group</strong>Release the next group once there’s a seat for everyone. If the first shift often runs late, plan for the overlap.</li></ol>
<p>If all 48 need lunch together, a <a href="/tent-rentals/20x40/">20×40 tent</a>, eight dining tables, one pickup table indoors and 48 chairs would come to ${cost('20x40',9,48)}. Ask for a layout review before committing, especially if the pickup table has to move outside.</p>
${estimate('office','Two groups of 24','Four dining tables under cover and one pickup table indoors. Your team handles the reset between shifts.')}
<h2 id="plano">Who needs to review a Plano courtyard?</h2>
<p>For a <a href="/party-rentals/plano/">Plano office lunch</a>, ask facilities to mark the property boundary on the plan. A strip of grass near the sidewalk may sit outside the space your office controls. Ask who can approve the surface, where the delivery vehicle can stop and what documents a rental vendor needs.</p>
<p>The <a href="https://www.plano.gov/special-event-permits">City of Plano’s special event guidance</a> flags tents as a consideration for events on or significantly affecting city property. Check with the city about your specific site and any other approvals. A private courtyard and a city plaza can have different requirements.</p>
<h2 id="irving">Which entrance should a Las Colinas driver use?</h2>
<p>If your <a href="/party-rentals/irving/">Irving office</a> overlooks the <a href="https://www.irvingtexas.com/listing/mandalay-canal-walk-at-las-colinas/700/">Mandalay Canal Walk</a>, a photo from the patio may show exactly where people will eat and tell a driver very little about how to get there. Send a second photo taken from the approved loading entrance. Include a suite or tower name and tell Ray about any stairs, gates or elevator bookings.</p>
<h2 id="brief">A short request for facilities to review</h2>
<blockquote><p>“Our team has 48 staff in two lunch shifts with 24 seats per shift. We can serve indoors. Can you mark the approved tent area and unloading point, confirm the access hours and tell us who can meet the crew?”</p></blockquote>
<p>Include those details with your request. If the site is paved, mention that before comparing estimates so Ray can check whether installation is possible there. For full service, see the <a href="/corporate-event-rentals/">corporate delivery and setup rates</a> and ask Ray to price the work at your building.</p>`
},
carpas:{
  tag:'En español',
  lang:'es-US',
  title:'Renta de carpas, mesas y sillas en Dallas y Fort Worth',
  headline:'¿Cuánto cuesta rentar una carpa con mesas y sillas en Dallas y Fort Worth?',
  deck:'Tres ejemplos para una fiesta en casa, desde una mesa de postres hasta una comida familiar para 36 personas.',
  description:`Compara la renta de carpas con instalación en Dallas y Fort Worth. Una carpa de 20x20 pies con cuatro mesas y 24 sillas cuesta ${listCost('carpas')} antes de la entrega.`,
  photo:photo('carpas-dfw'),
  alt:'Carpa blanca con papel picado de colores, mesas con caminos rosas y sillas plegables en un patio',
  caption:'El papel picado, las flores y los manteles son ideas de decoración. La lista de renta solo incluye la carpa, las mesas y las sillas.',
  next:['size','yard'],
  body:`<p class="tj-first">En Dallas y Fort Worth, una carpa de <strong>20×20 pies con cuatro mesas y 24 sillas cuesta ${listCost('carpas')} por día</strong>. El precio incluye la instalación de la carpa. La entrega depende de la dirección. Si quieres que también acomodemos las mesas y las sillas, pide ese costo por separado.</p>
<h2 id="precios">¿Qué tamaño le conviene a tu fiesta?</h2>
<p>Antes de contar las mesas, piensa en dónde vas a servir la comida. Si la familia se sirve en la cocina y sale al patio con su plato, puedes dedicar toda la sombra a los invitados. Si vas a poner la comida, el pastel y las bebidas afuera, hay que dejar espacio para la fila.</p>
<table><caption>Ejemplos de renta por día, sin entrega</caption><thead><tr><th scope="col">Carpa</th><th scope="col">Muebles</th><th scope="col">Subtotal</th></tr></thead><tbody>
<tr><th scope="row">10×20</th><td>2 mesas para comida y bebidas</td><td>${cost('10x20',2,0)}</td></tr>
<tr><th scope="row">20×20</th><td>4 mesas y 24 sillas</td><td>${listCost('carpas')}</td></tr>
<tr><th scope="row">20×40</th><td>7 mesas y 36 sillas</td><td>${cost('20x40',7,36)}</td></tr>
</tbody></table>
<p>Las medidas están en pies. Son ejemplos para calcular tu presupuesto. Ray revisa el espacio y la distribución contigo antes de confirmar. Si solo necesitas la carpa, los precios con instalación son ${money(tentRates['10x20'])}, ${money(tentRates['20x20'])} y ${money(tentRates['20x40'])}, respectivamente.</p>
<h2 id="patio">Una comida familiar para 24 en Arlington</h2>
<p>Imagina un bautizo en casa. Van a comer 18 adultos y seis niños al mismo tiempo. Con seis personas por mesa necesitas cuatro mesas de seis pies. Si usas una para el pastel, te quedas con tres para comer. Puedes dejar el pastel en la cocina o agregar otra mesa por ${money(rates.tables)} y revisar dónde cabe.</p>
${estimate('carpas','Una carpa y 24 lugares para comer','Cuatro mesas con seis sillas cada una. La comida y el pastel se sirven dentro de la casa.')}
<h2 id="parque">¿Es en un parque o en casa?</h2>
<p>Si la fiesta es en River Legacy Park, revisa el nombre del área que reservaste. El <a href="https://www.arlingtontx.gov/Parks-Places/Facilities/Park-Pavilions">directorio de Arlington</a> muestra varios pabellones en ese mismo parque, entre ellos Elm Grove y Raccoon Run. Pregunta si permiten una carpa de renta en el lugar exacto y dónde puede descargar el equipo el conductor.</p>
<p>Para una fiesta en un patio de Garland o Fort Worth, mide el espacio libre y el ancho de la entrada. Mándanos una foto desde el portón y otra desde la puerta de la casa. Dinos si el piso es de pasto o concreto y si hay escalones.</p>
<h2 id="mensaje">¿Cómo pido precio para mi fecha?</h2>
<p>Puedes copiar este ejemplo y cambiar los datos para tu fiesta.</p>
<blockquote><p>“Hola, Ray. Mi fiesta es el [fecha] en [ciudad y código postal]. Vamos a comer [número] personas a la vez. El patio mide [ancho y largo] y tiene [pasto o concreto]. ¿Tienes disponibilidad? ¿Cuánto sería con entrega y cuánto cuesta acomodar las mesas y las sillas?”</p></blockquote>
<p><a href="sms:+14696544110">Envía un mensaje al (469) 654-4110</a>. Pedir una cotización es gratis. Para apartar la fecha se necesita confirmar la disponibilidad y pagar un depósito del 25%.</p>`
}
};
