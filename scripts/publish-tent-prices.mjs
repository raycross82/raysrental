// Render the public catalog and quote controls from the same published rates.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { SIDEWALL_FIELD, tentPageField, quotePageField, cta } from './sidewall-preference.mjs';
import { examples, exampleUrl } from './tent-examples.mjs';

const { tentRates, rates } = JSON.parse(readFileSync('pricing.json', 'utf8'));
const use = {
  '10x20': '200 sq ft for a buffet, check-in or backyard gathering.',
  '20x20': '400 sq ft for a seated lunch, shower or graduation.',
  '20x40': '800 sq ft for a reception with separate dining and serving areas.'
};
const tents = Object.entries(tentRates).map(([key, rate]) => ({
  key, rate, size: key.replace('x', ' × '), url: '/tent-rentals/' + key + '/',
  quote: '/quote/?tent=' + key + '#rental-tents', description: use[key],
}));
const root = 'https://raysrental.com';
const setup = 'Tent setup is included. Delivery is priced by location.';
const prices = tents.map(t => `<a href="${t.url}">${t.size} ft · $${t.rate}</a>`).join(' &nbsp;|&nbsp; ');
const plainPrices = tents.map(t => t.size + ' ft for $' + t.rate).join(', ');
const question = 'How much does a party tent cost with setup?';
const answer = `Choose from ${plainPrices}. ${setup} Tables and chairs can be added to the same quote.`;

function withSchema(html, update) {
  return html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (tag, json) => {
    const doc = JSON.parse(json);
    for (const node of doc['@graph'] || [doc]) update(node);
    return '<script type="application/ld+json">' + JSON.stringify(doc) + '</script>';
  });
}

function offer(tent) {
  return {
    '@type':'Offer', '@id':root + tent.url + '#offer', name:tent.size + ' ft tent with setup',
    price:tent.rate, priceCurrency:'USD', url:root + tent.url,
    description:setup, seller:{'@id':root + '/#business'},
    businessFunction:'http://purl.org/goodrelations/v1#LeaseOut'
  };
}

function edit(rel, change) {
  const path = join('out', rel);
  const old = readFileSync(path, 'utf8');
  const next = change(old);
  assert.notEqual(next, old, 'Missing price integration on ' + rel);
  writeFileSync(path, next);
}

const amount = n => '$' + (Number.isInteger(n) ? n : n.toFixed(2));
function exampleFor(tent, compact) {
  const {name,tables,chairs} = examples[tent.key];
  const total = amount(tent.rate + tables * rates.tables + chairs * rates.chairs);
  const furniture = tables + ' six-foot tables' + (chairs ? ' and ' + chairs + ' chairs' : '');
  const action = `<a class="btn btn-primary tent-list-link" href="${exampleUrl(tent.key)}" aria-label="Customize the ${tent.size} ft ${name.toLowerCase()} quote">Customize this quote <span aria-hidden="true">→</span></a>`;
  if (compact) return `<div class="tent-starter"><p><strong>${name} · ${total}</strong><br>Tent with ${furniture}</p>${action}</div>`;
  return `<p class="tent-small"><strong>Example rental total · ${total}</strong><br>One ${tent.size} tent with setup, plus ${furniture}. Delivery and optional furniture setup are extra.</p>${action}`;
}
const units = {...rates, ...tentRates};
for (const tent of [null, ...tents]) {
  const route = tent ? tent.url : '/tent-rentals/';
  edit(route.slice(1) + 'index.html', html => {
    html = html.replace(/\{\{price:([a-z0-9]+)\}\}/g, (_, key) => {
      assert(Object.hasOwn(units,key), 'Unknown rental ' + key);
      return amount(units[key]);
    });
    if (tent) {
      html = html.replace('</ul></aside>', () => '</ul>' + exampleFor(tent, false) + '</aside>');
    } else {
      html = html.replace(/<section id="sizes">[\s\S]*?<\/section>/, section => {
        const cards = section.replace(/<article class="tent-option">[\s\S]*?<\/article>/g, card => {
          const match = tents.find(t => card.includes('href="' + t.url + '"'));
          assert(match, 'Missing size link for a tent example');
          return card.replace('</article>', () => exampleFor(match, true) + '</article>');
        });
        return cards.replace('<div class="tent-options">', '<p class="tent-small">Choose a starting list below and change the quantities for your event. Each example includes tent setup. Delivery and optional furniture setup are extra.</p><div class="tent-options">');
      });
    }
    return withSchema(html, node => {
      if (node['@type'] === 'Service') node.offers = tent ? offer(tent) : tents.map(offer);
    });
  });
}

const cards = tents.map(t => `<article class="card rr-tent-card">
  <h3><a href="${t.url}">${t.size} ft Party Tent</a></h3>
  <p class="desc">${t.description}</p>
  <p class="price">$${t.rate} <small>with tent setup</small></p>
  <a class="btn btn-outline btn-block" href="${t.quote}">Add ${t.size} to quote</a>
</article>`).join('\n');
for (const page of ['index.html', 'inventory/index.html']) {
  edit(page, html => {
    // Insert the tent row directly after the other individual rental cards.
    const gridEnd = /(<h2>Rent by the Item<\/h2>[\s\S]*?<h3>JBL PartyBox 110<\/h3>[\s\S]*?<\/div>\s*<\/div>)/;
    assert(gridEnd.test(html), 'Missing item grid on ' + page);
    return html.replace(gridEnd, match => match + '\n<div class="grid grid-3 rr-tent-cards">' + cards + '</div>');
  });
}

edit('inventory/index.html', html => {
  const rows = tents.map(t => `<tr><th scope="row"><a href="${t.url}">${t.size} ft Party Tent</a></th><td>Tent setup included · delivery by location</td><td class="rr-price">$${t.rate}</td></tr>`).join('\n');
  html = html.replace(/(<h2>Full Price List<\/h2>[\s\S]*?)(<\/tbody>)/, (_, body, end) => body + rows + end)
    .replace('<li><b>Cheapest package:', '<li><b>Party tents with setup included</b> · ' + prices + '.</li>\n<li><b>Cheapest package:')
    .replace('per-day pricing, Dallas-Fort Worth, updated October 2026','rental pricing, Dallas-Fort Worth, updated November 2026')
    .replace('Updated October 2026', 'Updated November 2026');
  return withSchema(html, node => {
    if (node['@type'] !== 'ItemList') return;
    for (const t of tents) node.itemListElement.push({
      '@type':'ListItem', position:node.itemListElement.length + 1,
      item:{'@type':'Service','@id':root + t.url + '#service', name:t.size + ' ft Party Tent Rental',
        url:root + t.url, provider:{'@id':root + '/#business'}, offers:offer(t)}
    });
    node.numberOfItems = node.itemListElement.length;
  });
});

const controls = tents.map(t => `<div class="qty-row">
  <div class="info" style="flex:1"><b>${t.size} ft Party Tent</b><span>$${t.rate} each · tent setup included</span></div>
  <div class="qty-ctl">
    <button type="button" data-q="${t.key}" data-d="-1" aria-label="Fewer ${t.size} tents">−</button>
    <input type="number" id="q-${t.key}" aria-label="${t.size} tent quantity" inputmode="numeric" step="1" data-price="${t.rate}" data-name="${t.size} ft tent (setup included)" min="0" max="9999" value="0">
    <button type="button" data-q="${t.key}" data-d="1" aria-label="More ${t.size} tents">+</button>
  </div>
</div>`).join('\n');
edit('quote/index.html', html => {
  const boundary = /(<\/fieldset>\s*<fieldset>\s*<legend>3 &middot; Delivery<\/legend>)/;
  assert(boundary.test(html), 'Missing item section on quote');
  return html.replace(boundary, match => '<h3 id="rental-tents">Party tents</h3>\n' + controls + '\n' + quotePageField() + '\n' + match)
    .replace('We deliver &amp; set up, priced by your location.', 'Delivery is priced by your location. Every tent includes setup.')
    .replace('Delivery and/or setup, priced by your location.', 'Delivery and optional furniture setup are quoted separately.')
    .replace('Delivery and optional setup are quoted separately by location.', 'Tent setup is included in the tent price. Delivery and optional furniture setup are quoted separately.');
});

for (const page of ['quote/index.html','agreement/index.html']) {
  edit(page, html => html.replace('var TENT_RATES = {};', 'var TENT_RATES = ' + JSON.stringify(tentRates) + ';'));
}

for (const city of readdirSync('out/party-rentals', {withFileTypes:true}).filter(d => d.isDirectory())) {
  edit('party-rentals/' + city.name + '/index.html', html => {
    const gridEnd = /(<h3>JBL PartyBox 110(?: Speaker)?<\/h3>[\s\S]*?<\/div>\s*<\/div>)/;
    assert(gridEnd.test(html), 'Could not locate local item list on ' + city.name);
    return html.replace(gridEnd, match => match + '<p class="rr-local-tents"><b>Party tents with setup included</b><br>' + prices + '</p>')
      .replaceAll('Delivery and setup anywhere in', 'Tent setup is included. Delivery anywhere in')
      .replace('<h2>Four Items, Four Prices</h2>', '<h2>Rental prices in Red Oak</h2>');
  });
}

edit('faq/index.html', html => {
  const first = '<details class="faq-item"';
  html = html.replace(first, '<details class="faq-item"><summary>' + question + '</summary><div class="a">' + answer + '</div></details>\n' + first);
  return withSchema(html, node => {
    if (node['@type'] === 'FAQPage') node.mainEntity.unshift({'@type':'Question',name:question,
      acceptedAnswer:{'@type':'Answer',text:answer}});
  });
});
edit('check-availability/index.html', html => html.replace('<p>Already know what you need?', '<p><a href="/tent-rentals/">Party tents from $' + tents[0].rate + ' with setup included</a></p><p>Already know what you need?'));

edit('service-areas/index.html', html => html.replace(
  'We bring everything and set it up. Delivery and/or setup is priced by your location.',
  'We deliver to your event. Tent setup is included in the rental price. Delivery and optional furniture setup are quoted by location.'
));
edit('event-rentals/index.html', html => html.replaceAll(
  'Delivery and setup are priced by your location anywhere in the metroplex',
  'Tent setup is included. Delivery and optional furniture setup are priced by location anywhere in the metroplex'
));


// Add the approved illustrative WebP photos without changing the catalog rates,
// quantity controls, canonical routes, forms, or the existing footprint diagrams.
const photoRoot = '/assets/img/tent-products/';
const photoUrl = (t, variant) => photoRoot + 'rays-rentals-' + t.key + '-' + variant + '-party-tent.webp';
const photoAlt = (t, variant) => 'Illustrative white ' + t.key.replace('x', ' by ') + ' foot party tent ' +
  (variant === 'open' ? 'with open sides, tables and chairs on a lawn' :
    'with sidewall panels, an open entrance, and tables and chairs on a lawn');
const photo = (t, variant, cls = '') => '<img' + (cls ? ' class="' + cls + '"' : '') +
  ' src="' + photoUrl(t, variant) + '" alt="' + photoAlt(t, variant) +
  '" width="960" height="720" loading="lazy" decoding="async">';
const illustrative = 'AI-generated example setup. Tables, chairs and decor are not included in the tent-only price.';
const sidewallNote = 'Ask about solid or windowed sidewalls, availability and any additional charge before booking. Tent style and setup are confirmed for your event.';
const imageSchema = t => ['open','sidewalls'].map(variant => ({
  '@type':'ImageObject', contentUrl:root + photoUrl(t, variant),
  width:960, height:720, caption:photoAlt(t, variant) + '. AI-generated example.'
}));
function insertPhotoAt(html, anchor, replacement, context) {
  assert.equal(html.split(anchor).length, 2, 'Missing or ambiguous photo location: ' + context);
  return html.replace(anchor, replacement);
}
for (const t of tents) for (const variant of ['open','sidewalls']) {
  const data = readFileSync(join('out', photoUrl(t, variant).slice(1)));
  assert(data.subarray(0,4).toString() === 'RIFF' && data.subarray(8,12).toString() === 'WEBP',
    'Invalid or missing WebP: ' + photoUrl(t, variant));
  assert(data.length < 200000, 'Tent photo too large: ' + photoUrl(t, variant));
}

for (const page of ['index.html','inventory/index.html']) {
  edit(page, html => {
    for (const t of tents) {
      const anchor = '<article class="card rr-tent-card">\n  <h3><a href="' + t.url + '">';
      const next = '<article class="card rr-tent-card">\n  ' + photo(t, 'open') + '\n  <h3><a href="' + t.url + '">';
      html = insertPhotoAt(html, anchor, next, page + ' ' + t.key);
      const priceLine = '<p class="price">$' + t.rate + ' <small>with tent setup</small></p>';
      html = insertPhotoAt(html, priceLine, priceLine + '\n  <p class="desc"><small>Illustrative setup. <a href="' +
        t.url + '#tent-photos">See open and sidewall examples</a>.</small></p>', page + ' price ' + t.key);
    }
    if (page === 'inventory/index.html') html = withSchema(html, node => {
      if (node['@type'] !== 'ItemList') return;
      for (const entry of node.itemListElement) {
        const t = tents.find(x => entry.item?.['@id'] === root + x.url + '#service');
        if (t) entry.item.image = imageSchema(t);
      }
    });
    return html;
  });
}

edit('quote/index.html', html => {
  for (const t of tents) {
    const anchor = '<div class="qty-row">\n  <div class="info" style="flex:1"><b>' + t.size + ' ft Party Tent</b>';
    html = insertPhotoAt(html, anchor, '<div class="qty-row">\n  ' + photo(t, 'open', 'thumb') +
      '\n  <div class="info" style="flex:1"><b>' + t.size + ' ft Party Tent</b>', 'quote ' + t.key);
  }
  const heading = '<h3 id="rental-tents">Party tents</h3>';
  return insertPhotoAt(html, heading, heading + '\n<p class="legend-sub">Illustrative tent images. <a href="/tent-rentals/#sidewalls">Ask about sidewall options</a>.</p>', 'quote heading');
});

edit('tent-rentals/index.html', html => {
  for (const t of tents) {
    const re = new RegExp('<div class="tent-mini" aria-hidden="true"><span style="[^"]+"></span></div><h3><a class="text-link" href="' + t.url + '">', 'g');
    assert.equal([...html.matchAll(re)].length, 1, 'Missing hub photo anchor: ' + t.key);
    html = html.replace(re, () => photo(t,'open','rr-tent-option-photo') + '<h3><a class="text-link" href="' + t.url + '">');
  }
  const anchor = '<section class="tent-soft"><div class="container tent-guides"><div><h2>What goes under your tent?</h2>';
  const cards = tents.map(t => '<article class="tent-option">' + photo(t,'sidewalls','rr-tent-option-photo') +
    '<h3><a class="text-link" href="' + t.url + '#tent-photos">' + t.size +
    ' ft tent with sidewalls</a></h3><p>Illustrative configuration. Request this option with your quote.</p></article>').join('');
  const section = '<section id="sidewalls"><div class="container"><h2>Party tents with sidewalls</h2><p class="tent-deck">' +
    sidewallNote + ' ' + illustrative + '</p><div class="tent-options">' + cards +
    '</div><p class="tent-small rr-sidewall-ctas">' + cta('Solid sidewalls', 'Request solid sidewalls') + cta('Windowed sidewalls', 'Request windowed sidewalls') +
    cta('Please recommend an option', 'Not sure? Ask Ray to recommend an option', 'text-link') + '</p></div></section>';
  html = insertPhotoAt(html, anchor, section + anchor, 'hub sidewall gallery');
  return withSchema(html, node => {
    if (node['@type'] === 'Service') node.image = tents.flatMap(imageSchema);
  });
});

for (const t of tents) {
  edit(t.url.slice(1) + 'index.html', html => {
    const anchor = '</figure></div></div></section><section><div class="container tent-guides">';
    const figure = (variant, title) => '<figure class="card rr-tent-example">' + photo(t,variant) +
      '<figcaption><strong>' + title + '</strong><p class="desc">' +
      (variant === 'open' ? 'Open-sided configuration for an outdoor event.' :
        'Sidewall configuration with an open entrance. Ask which panels are available.') +
      '</p><p class="rr-sidewall-ctas">' + (variant === 'open' ? cta('Open-sided tent', 'Request an open-sided tent') :
        cta('Solid sidewalls', 'Request solid sidewalls') + cta('Windowed sidewalls', 'Request windowed sidewalls')) +
      '</p></figcaption></figure>';
    const gallery = '<section id="tent-photos"><div class="container"><h2>' + t.size +
      ' ft tent setup examples</h2><p class="tent-deck">' + illustrative + '</p><div class="tent-guides rr-tent-gallery">' +
      figure('open','Open-sided tent') + figure('sidewalls','Tent with sidewalls') +
      '</div><p class="tent-small">' + sidewallNote +
      ' ' + cta('Please recommend an option', 'Not sure which? Ask Ray to recommend an option.', 'text-link') + '</p></div></section>';
    html = insertPhotoAt(html, anchor, '</figure></div></div></section>' + gallery +
      '<section><div class="container tent-guides">', 'size gallery ' + t.key);
    return withSchema(html, node => {
      if (node['@type'] === 'Service') node.image = imageSchema(t);
    });
  });
}

// Optional sidewall preference beside the tent size, on the hub and every size page. These
// forms post to the existing "quote" inbox; /quote/ carries the static registration of the
// same field (added with the tent quantity rows above).
for (const route of ['/tent-rentals/', ...tents.map(t => t.url)]) {
  edit(route.slice(1) + 'index.html', html => {
    const anchor = '</select></div><details class="tent-extras rr-wide" hidden>';
    assert(!html.includes('name="' + SIDEWALL_FIELD + '"'), 'Sidewall field already present on ' + route);
    return insertPhotoAt(html, anchor, '</select></div>' + tentPageField() + '<details class="tent-extras rr-wide" hidden>', 'sidewall field ' + route);
  });
}

// Confirm all new photos are present and every intended rendered page has its
// expected local image URLs; existing quote and pricing assertions run next.
for (const t of tents) {
  for (const page of ['index.html','inventory/index.html','quote/index.html','tent-rentals/index.html',t.url.slice(1)+'index.html']) {
    const html = readFileSync(join('out',page),'utf8');
    assert(html.includes('src="' + photoUrl(t,'open') + '"'), 'Missing open tent photo on ' + page);
    if (page.startsWith('tent-rentals/')) {
      assert(html.includes('src="' + photoUrl(t,'sidewalls') + '"'), 'Missing sidewall photo on ' + page);
    }
  }
}
console.log('Six illustrative WebP tent photos integrated into existing catalog cards, quote thumbnails and tent galleries.');
