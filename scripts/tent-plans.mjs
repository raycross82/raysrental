// Tent sets are editable combinations of individual rentals. All rates come from
// pricing.json and the quote form remains the authority for discounts and totals.
import {readFileSync} from 'node:fs';
export const {tentRates, rates, freeCoolerMinimum} = JSON.parse(readFileSync('pricing.json','utf8'));
export const size = key => key.replace('x',' × ') + ' ft';
export const usd = value => '$' + (Number.isInteger(value) ? value : value.toFixed(2));
export const pathFor = key => '/tent-rentals/' + key + '/';
export const quoteFor = key => '/quote/?tentPlan=' + key + '#tent-plan';

const events = [
  {
    slug:'backyard-parties', label:'Backyard parties', focus:'Backyard', occasion:'cookout',
    name:'Backyard supper', key:'supper', tent:'10x20', tables:2, chairs:12,
    alt:'A white backyard party tent with checked table runners and lights on a tree-lined lawn',
    use:'A long supper table for a small cookout or family dinner.',
    intro:'Pull two tables together for a long family supper. Keep drinks on the patio so guests can refill a glass without squeezing past the chairs.',
    title:'Backyard Tent Rentals in Dallas–Fort Worth',
    meta:'Plan a Dallas backyard party with a 10x20 tent, two tables and 12 chairs for {total}. See how to measure your yard and compare larger tents. Tent setup included.',
    guide:'Will a 10×20 tent fit my backyard?',
    lead:'Measure the open stretch of lawn where everyone will eat. A 10×20 tent covers 200 square feet, but the installer also needs space around the edges. Send the clear width and length before picking a size.',
    steps:[
      ['Start at the gate','Measure the narrowest opening from the driveway to the lawn. Include a photo of the route if there are steps or sharp turns.'],
      ['Mark the meal area','Picture two six-foot tables end to end, with three chairs per long side of each table. Keep a clear route back to the house.'],
      ['Count the other stations','A buffet, cooler and dessert table take up space too. List what can stay on the patio and what needs to be covered.']
    ],
    compare:'Serving food under the tent as well? A 20×20 gives you more width for a separate buffet line.',
    next:'20x20', planLabel:'Two dining tables end to end', caption:'12 seats · Drinks on the patio',
    faq:[
      ['Can I use the 10×20 for food instead of seating?','Yes. Put both tables along the long side and use your patio or yard for seating. You can remove the folding chairs in your quote.'],
      ['What if the yard has a pool, trees or a concrete patio?','Tell us the surface, the distance to the pool or fence and where branches hang overhead. Ray checks the usable space and confirms whether the tent can be installed there.'],
      ['What should I send for a backyard tent quote?','Start with your event date, city, guest count and rental list. A photo from each end of the yard and the width of the gate help Ray check access and placement.']
    ],
    link:'/blog/backyard-cookout-checklist/', linkLabel:'DFW backyard cookout checklist'
  },
  {
    slug:'baby-showers', label:'Baby showers', focus:'Baby shower', occasion:'shower',
    name:'Garden shower', key:'shower', tent:'20x20', tables:5, chairs:24,
    alt:'Backyard baby shower under a white tent with sage runners, flowers and a gift table',
    use:'Four guest tables and a fifth for gifts or dessert.',
    intro:'Give everyone a seat for brunch, then turn the guest of honor’s chair toward the group for gifts. A fifth table keeps presents off the dining tables.',
    title:'Baby Shower Tent Rentals in Dallas–Fort Worth',
    meta:'Plan a backyard baby shower in DFW. See a 20x20 tent with setup, five six-foot tables and 24 folding chairs for {total}, plus tips for gifts, brunch and photos.',
    guide:'Where will everyone sit for gifts?',
    lead:'Choose the spot for the guest of honor first. From that chair, you should be able to see each table without looking past a balloon arch or a stack of presents.',
    steps:[
      ['Seat the brunch guests','Split 24 chairs across four six-foot tables. Count the guest of honor and the hosts who will sit down to eat.'],
      ['Give gifts a landing spot','Use the fifth table near the patio entrance. If gifts move indoors, the same table can hold favors or dessert.'],
      ['Leave space for arrivals','Keep the path from the house open for strollers and relatives who need more room. Share any access needs when you ask about the yard.']
    ],
    compare:'Want brunch, a gift table and a photo backdrop all under one roof? Ask about a 20×40 before finalizing the layout.',
    next:'20x40', planLabel:'Four guest tables with gifts beside the tent', caption:'24 seats · Gift table on the patio',
    faq:[
      ['How many tables should I rent for a 24-person shower?','At six guests per six-foot table, four tables cover brunch. This example adds one for gifts. Add a sixth if you want a separate dessert table at the same time.'],
      ['Does the baby shower rental include balloons, linens or flowers?','The price covers the tent with tent setup, tables and chairs. The pastel decorations, linens, table settings and flowers are styling ideas for your host or decorator.'],
      ['Would a 10×20 work for a smaller shower?','Consider it for one long table or a covered buffet when guests can also use the house. Tell Ray how many people need a shaded seat at the same time.']
    ],
    link:'/seating-calculator/', linkLabel:'Calculate tables for your guest list'
  },
  {
    slug:'birthday-parties', label:'Birthday parties', focus:'Birthday party', occasion:'birthday',
    name:'Cake & candles', key:'birthday', tent:'20x20', tables:4, chairs:18,
    alt:'Outdoor birthday tent with colorful pennants, party tables and a separate cake station',
    use:'Three dining tables plus a dedicated cake table.',
    intro:'Save one table for the cake and keep the middle of the party open. Three guest tables give the birthday crew a place to eat between games.',
    title:'Birthday Party Tent Rentals in Dallas–Fort Worth',
    meta:'Compare backyard birthday tent packages in Dallas and Mesquite. A 20x20 tent, four tables and 18 chairs cost {total} with tent setup. Delivery priced separately.',
    guide:'Make room for the cake moment',
    lead:'For a backyard birthday in Mesquite or Dallas, count the adults staying for lunch as well as the kids. A guest list of 12 children and six adults needs all 18 seats in this example.',
    steps:[
      ['Keep one table clear','Reserve the fourth table for the cake, plates and gifts. Set it where guests can gather for a photo without blocking the entrance.'],
      ['Give games their own space','Keep the route to the lawn on one side of the tent. Seat adults along that side so they can see both the games and the tables.'],
      ['Plan the reset','For a milestone dinner, move the gifts inside and use that same table for dessert. If everyone stays for dinner, add the extra seats before requesting a quote.']
    ],
    compare:'Hosting a bigger birthday dinner? Compare the 20×40 layout for two rows of dining tables.',
    next:'20x40',planLabel:'Three tables for guests and a separate cake station',caption:'18 seats · One cake table',
    faq:[
      ['Do the 18 chairs include parents?','Yes. This is a count of individual folding chairs for the whole party. If 18 kids and six adults need seats together, add six chairs and another guest table.'],
      ['Can I rent just the birthday tent?','Yes. Select a tent by itself if your venue has tables and chairs. Send the venue rules, space measurements and delivery window with your request.'],
      ['Is a speaker included for music or games?','The birthday setup includes the tent, four tables and 18 chairs. You can add a speaker in the quote builder and see the updated rental amount before you submit.']
    ],
    link:'/party-rentals/mesquite/',linkLabel:'Party rental delivery in Mesquite'
  },
  {
    slug:'gender-reveals',label:'Gender reveals',focus:'Gender reveal',occasion:'reveal',
    name:'The family reveal',key:'reveal',tent:'20x20',tables:3,chairs:12,
    alt:'Gender reveal tent with a cake between pink and blue balloons and a clear center aisle',
    use:'Two guest tables and one reveal table with a clear center aisle.',
    intro:'Set the cake at the far end of the tent, with family seated to either side. Leave a clear view down the middle for the person taking the first photo.',
    title:'Gender Reveal Tent Rentals in Dallas–Fort Worth',
    meta:'See a DFW backyard gender reveal layout with a 20x20 tent, three tables and 12 chairs for {total}. Plan space for the cake, photos and family seating.',
    guide:'Give every camera a clear view',
    lead:'Stand where the person filming will be. If you can see both parents and the cake from that spot, you have a good starting point for the seating layout.',
    steps:[
      ['Pick a focal point','Center the third table at the far end for the cake or a keepsake box. Check the light in your yard at the same hour you plan to start.'],
      ['Set the guest tables to the sides','Seat six people at each table. Turn the chairs toward the center for the reveal, then turn them back for dessert.'],
      ['Keep the camera lane open','Place drinks to one side and leave the center clear. Mark a spot for a phone tripod before guests arrive.']
    ],
    compare:'Only covering the reveal table and a few chairs? Look at the narrower 10×20 and use the patio for the rest of the family.',
    next:'10x20',planLabel:'Two guest tables facing a central reveal table',caption:'12 seats · An open photo aisle',
    faq:[
      ['Why a 20×20 tent for just 12 chairs?','The extra width gives you room to separate the guest tables and keep an open sightline to the reveal. A smaller footprint may work if the seating is elsewhere.'],
      ['Can we use our own backdrop?','Include its width and height with your request. Ray can review where a freestanding backdrop might fit. The rental price excludes balloons, backdrops and reveal supplies.'],
      ['Can we add more seating for lunch?','Yes. Adjust the table and chair quantities in your quote. Tell Ray whether the extra seats need to be under the tent or on the patio.']
    ],
    link:'/tent-rentals/baby-showers/',linkLabel:'Plan a backyard baby shower'
  }
];
export const plans = [...events,{
  name:'Big family dinner', key:'dinner', tent:'20x40', tables:8, chairs:48,
  use:'Two rows of dining tables for a larger family meal. Plan a separate buffet area.',
  alt:'Illustration of an open-sided white 20 by 40 foot party tent with tables and chairs'
}].map(plan => {
  const furniture = plan.tables*rates.tables + plan.chairs*rates.chairs;
  return {...plan, total:tentRates[plan.tent]+furniture,cooler:furniture >= freeCoolerMinimum,
    photo:plan.slug ? '/assets/img/tent-events/'+plan.slug+'.webp' : '/assets/img/tent-products/rays-rentals-20x40-open-party-tent.webp'};
});
export const occasions = plans.filter(p=>p.slug);
