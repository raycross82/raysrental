// Homepage reviews are injected from reviews-section.html. The archive still owns
// the rest of the page, so this re-reads the built homepage and fails the deploy if
// the carousel, the nine Google quotes, or the review count drifted -- a stale
// "Based on 3 Google reviews" line still renders and would ship unnoticed.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync('out/index.html', 'utf8');
const reviews = [
  ['MsMary Triple M', 'Rays Rentals were great. Great communication and had everything we needed. Def recommended they worked so hard to get everything we needed.'],
  ['Suzanne Rosaluna', 'Used them for a last-minute party. They were able to set everything up on time and breakdown was great too, highly recommend, super affordable'],
  ['Kevin Bustamante', 'Great service after my wedding I just found their gift they gave me! A bottle opener and reminded me how top quality they were. Great impression and will use their services again!'],
  ['S0LEDAD GAYTAN', 'Great communication and good prices will definitely use again. Very friendly and kept me informed on drop off and pick up times.'],
  ['Linda Rodriguez', 'Want to express how much I appreciate Ray for being so supportive and understanding. I needed tables and chairs at a last minute event in Grand Prairie. He came through for us. Prompt n very reasonable. Thanks again Ray for saving the day. I will be a forever customer.'],
  ['Ofilia F. Rodriguez', 'I appreciate the owners professionalism and the cleanliness of the tables and chairs, I was impressed by the quality and sturdiness. I would definitely book with Ray’s Rentals again.'],
  ['Erica Zamora', 'I am exceptionally pleased with the level of service and professionalism provided by this company. I found myself in need of tables and chairs for a last-minute party, and their team handled the request with remarkable efficiency, responding promptly to my inquiry. What truly stood out was their willingness to go above and beyond: when I realized I needed additional seating, they came out a second time to deliver more chairs without any hesitation. The equipment itself was of high quality, extremely clean, and well-maintained. Their seamless communication and reliable execution made this aspect of event planning completely stress-free. I highly recommend their services to anyone looking for dependable and professional party rentals.'],
  ['Breanna', 'Excellent service from start to finish! The table and chairs were very clean (new), sturdy, and they delivered at the time promised. The owners were professional and friendly which made the entire process quick and easy. Will definitely be using them again for my future events!!'],
  ['Serena Martinez', 'I needed a last minute rental of chairs, and they were able to accommodate quickly and efficiently. Everything was clean and good communication. I will definitely book with them again!'],
];

assert.equal((html.match(/id="reviews"/g) || []).length, 1, 'homepage must contain exactly one #reviews section');
assert.match(html, /Based on 9 Google reviews/);
assert.doesNotMatch(html, /Based on 3 Google reviews/);
assert.match(html, /Rated 5\.0 out of 5/);
assert.match(html, /href="\/review\/">Write a Google review/);
assert.match(html, /href="https:\/\/maps\.google\.com\/\?cid=18092069567652551154"[^>]*>Read all reviews on Google/);
assert.match(html, /aria-roledescription="carousel"/);
assert.equal((html.match(/class="card rv-card"/g) || []).length, 9, 'expected 9 review cards');

for (const [name, quote] of reviews) {
  assert.ok(html.includes(`<cite>${name}</cite>`), `missing reviewer ${name}`);
  assert.ok(html.includes(quote), `missing verbatim quote for ${name}`);
}

const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
assert.equal(ld.length, 1, 'homepage should keep a single JSON-LD block');
const graph = JSON.parse(ld[0][1]);
const types = [];
const walk = (node) => {
  if (Array.isArray(node)) return node.forEach(walk);
  if (!node || typeof node !== 'object') return;
  for (const type of [node['@type']].flat()) if (type) types.push(type);
  Object.values(node).forEach(walk);
};
walk(graph);
assert.ok(!types.includes('Product'), 'homepage must not introduce Product schema');
assert.ok(!types.includes('Review'), 'homepage must not introduce Review schema');
assert.ok(!JSON.stringify(graph).includes('aggregateRating'), 'homepage must not introduce aggregateRating');
assert.ok(!html.includes('3 Google reviews'), 'homepage copy still mentions 3 Google reviews');

console.log('assert-reviews: ok, 9 Google reviews injected into the homepage carousel');
