import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const preview = ['deploy-preview','branch-deploy'].includes(process.env.CONTEXT);
const template = readFileSync('email-offer.html','utf8');
const permission = 'Email me Ray’s Rentals newsletters, promotions and event reminders.';
const skip = new Set(['review/','tap/','thank-you/','agreement/','availability-requested/']);
const assets = `<link rel="stylesheet" href="/assets/css/email-offer.css?v=6">
<script src="/assets/js/email-offer.js?v=6" defer></script>`;
const bar = `<div id="rr-saving-bar" hidden>
  <button type="button" class="rr-launch" data-rr-open aria-haspopup="dialog" aria-controls="rr-deal">
    <svg class="rr-tag" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M2 5h20v4a3 3 0 0 0 0 6v4H2v-4a3 3 0 0 0 0-6zM9 15l6-6"/><circle cx="9" cy="9" r=".55"/><circle cx="15" cy="15" r=".55"/></svg>
    <svg class="rr-check" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m4 12 5 5L20 6"/></svg>
    <span id="rr-saving-message">Save 10% on your first rental<span class="rr-wide-text"> with email signup</span></span>
    <span class="rr-bar-action"><span id="rr-saving-action">Get code</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></span>
  </button>
  <button type="button" id="rr-hide-offer" class="rr-hide-bar" aria-label="Dismiss savings banner">
    <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M6 18 18 6"/></svg>
  </button>
</div>`;
const links = `<div class="rr-offer-links">
  <button type="button" id="rr-footer-open" class="rr-offer-link" data-rr-open hidden>Get 10% off</button>
  <a href="/newsletter/">Newsletter</a>
  <a href="/email-preferences/">Email preferences &amp; unsubscribe</a>
</div>`;
const quoteRow = `<div class="sline" id="rr-quote-saving" hidden><span>Email offer · 10% off</span><span id="rr-quote-discount"></span></div>`;
const entry = `<div id="rr-promo-entry" hidden>
  <div id="rr-code-controls">
    <label for="rr-code">Promo code <span>(optional)</span></label>
    <div class="rr-code-row">
      <input id="rr-code" placeholder="Enter your code" type="text" maxlength="32" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="rr-code-status">
      <button type="button" id="rr-use-code">Apply</button>
    </div>
    <button type="button" class="rr-quote-save" id="rr-quote-prompt" data-rr-open hidden>Get 10% off my first rental</button>
  </div>
  <p id="rr-code-status" role="status" aria-live="polite"></p>
  <button type="button" id="rr-remove-code" hidden>Remove code</button>
</div>`;
const demoCode='Rays10';
const receipt = `<div class="rr-sample-mail" id="rr-receipt" hidden>
  <p>First rental · 10% off</p>
  <span id="rr-demo-code"></span>
  <button id="rr-copy-code" type="button">Copy code</button>
</div>`;
const sampleMail = `<div class="rr-sample-mail">
  <p>Sample email · Ray’s Rentals</p>
  <strong>Here’s your 10% code</strong>
  <span id="rr-demo-code">${demoCode}</span>
  <button id="rr-copy-code" type="button">Copy code</button>
  <a href="/preview/email-offer/" target="_blank" rel="noopener">View full email</a>
</div>`;
function previewForm(html, id) {
  if (!preview) return html;
  return html.replace('id="'+id+'"','id="'+id+'" data-rr-preview')
    .replace('<p class="rr-email-error"', '<p class="rr-preview-note">Preview only. No email will be sent or saved.</p>\n        <p class="rr-email-error"');
}
// Reuse the site's current navigation, analytics, footer and mobile call bar.
const base = readFileSync('out/seating-calculator/index.html','utf8');
const pageTitle='DFW Party Rental Newsletter &amp; 10% Off | Ray’s Rentals';
const description='Join the Ray’s Rentals newsletter for Dallas–Fort Worth party planning tips, rental offers and 10% off your first rental. Get your code at signup.';
const title=base.match(/<title>([^<]+)<\/title>/)[1];
const intro=base.match(/<meta name="description" content="([^"]+)"/)[1];
const sharedHead=base.slice(0,base.indexOf('<style>')).replaceAll(title,pageTitle).replaceAll(intro,description)
  .replaceAll('/seating-calculator/','/newsletter/').replace('/assets/img/hero.webp','/assets/img/hero-3.webp');
const nav=base.slice(base.indexOf('</head>'),base.indexOf('<main>'));
const footer=base.slice(base.indexOf('<footer'),base.indexOf('<script>',base.indexOf('</footer>')));
assert(sharedHead.includes('https://raysrental.com/newsletter/') && nav.includes('class="site-header"') && footer.includes('class="callbar"'));
const newsletter=sharedHead+readFileSync('newsletter.html','utf8').replace('{{header}}',nav)+footer+'</body></html>';
mkdirSync('out/newsletter',{recursive:true});
writeFileSync('out/newsletter/index.html',newsletter);
const map=readFileSync('out/sitemap.xml','utf8').replace('</urlset>','<url><loc>https://raysrental.com/newsletter/</loc></url>\n</urlset>');
writeFileSync('out/sitemap.xml',map);

let count = 0;
for (const file of readdirSync('out',{recursive:true})) {
  if (!file.endsWith('index.html')) continue;
  const page = file.replace(/index\.html$/,'');
  if (skip.has(page)) continue;
  const path = 'out/'+file;
  let html = readFileSync(path,'utf8');
  if (page === 'email-preferences/') {
    writeFileSync(path,previewForm(html,'rr-unsubscribe'));
    continue;
  }
  if (!html.includes('class="site-header"')) continue;
  if (!page) {
    // Keep the cooler and same-day messages near the trust strip instead
    // of stacking two promotional strips above the homepage photo.
    const promo = html.match(/<style>\s*#rr-promo\{[\s\S]*?<\/script>/)?.[0];
    assert(promo && html.includes('<div class="trustbar">'));
    html = html.replace(promo,'').replace('<div class="trustbar">',()=>promo+'\n<div class="trustbar">');
  }
  const isQuote = page === 'quote/';
  const inquiry = html.includes('id="companyForm"') || (page.startsWith('tent-rentals/') && html.includes('id="availabilityForm"'));
  const popup = previewForm(template,'rr-join').replace('{{permission}}',permission)
    .replace('{{source}}','/'+page).replace('{{previewEmail}}',preview ? sampleMail : receipt)
    .replace('{{next}}',isQuote || inquiry ? 'Enter my code' : 'Build my quote');
  html = html.replace('</head>',assets+'\n</head>')
    .replace('</header>',bar+'\n</header>')
    .replace('<div class="footer-bottom">',links+'\n<div class="footer-bottom">')
    .replace('</body>',popup+'\n</body>');
  if (inquiry) {
    // Keep the existing quote fields. Only the validated reference is appended to the rental list.
    const block=entry.replace('id="rr-promo-entry"','id="rr-promo-entry" data-inquiry="true"')
      .replace('  <p id="rr-code-status"', '  <small>First rental only. Save 10% on rental items. Delivery and setup fees stay the same.</small><p id="rr-code-status"');
    const start=html.includes('id="companyForm"') ? 'id="companyForm"' : 'id="availabilityForm"';
    const end=html.indexOf('</form>',html.indexOf(start));
    const button=html.lastIndexOf('<button',html.lastIndexOf('type="submit"',end));
    assert(button>html.indexOf(start),'Missing request button '+page);
    html=html.slice(0,button)+block+'\n'+html.slice(button);
    html=html.replace('/assets/js/availability.js"', '/assets/js/availability.js?v=2"');
  }
  if (isQuote) {
    html = html.replace('<div class="quote-layout">','<div class="quote-layout" id="rr-start">')
      .replace('<span id="s-subtotal">$0</span></div>', '$&\n          '+quoteRow)
      .replace('<button class="btn btn-primary btn-block" type="submit"',entry+'\n          $&');
    assert(html.includes('id="rr-promo-entry"'),'Missing promo code entry above Reserve');
  }
  assert(html.includes('id="rr-saving-bar"') && html.includes('id="rr-join"') && html.includes('id="rr-footer-open"'),file);
  writeFileSync(path,html);
  count++;
}
console.log('Ray’s Rentals signup on '+count+' pages'+(preview?' (simulated)':''));

// Render the very same email template for owner review, exclusively on a
// preview deployment. Never read a real mailing address or sender secret here.
if (preview) {
  const {messageFor} = await import('../rental-functions/rental-code.mjs');
  const {html} = messageFor(demoCode,'Business mailing address pending');
  const sample=html.replace('<body ', '<head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sample email | Ray’s Rentals</title></head><body ')
    .replaceAll('https://raysrental.com/','/')
    .replace(/href="\/quote\/\?utm_source=[^"]+"/,'href="/quote/?package=party60"')
    .replace('>Dallas–Fort Worth<','>Dallas–Fort Worth · Email preview<');
  mkdirSync('out/preview/email-offer',{recursive:true});
  writeFileSync('out/preview/email-offer/index.html',sample);
}
