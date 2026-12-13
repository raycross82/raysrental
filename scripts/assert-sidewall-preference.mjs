// Optional tent sidewall preference: one field, one set of values, every entry point into the
// existing "quote" inbox. Runs against the built output with a simulated endpoint -- nothing
// is posted to Netlify and no SMS app is opened.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { SIDEWALL_FIELD, SIDEWALL_LABEL, SIDEWALL_HELP, SIDEWALL_BLANK, SIDEWALL_CHOICES } from './sidewall-preference.mjs';

const read = p => fs.readFileSync('out/' + p, 'utf8');
const forms = html => [...html.matchAll(/<form\b[\s\S]*?<\/form>/g)].map(m => m[0]);
const names = form => [...new Set([...form.matchAll(/<(?:input|textarea|select)\b[^>]*\sname="([^"]+)"/g)].map(m => m[1]))].sort();
const selectOf = form => form.match(new RegExp('<select name="' + SIDEWALL_FIELD + '"[^>]*>[\\s\\S]*?</select>|<select id="[^"]+" name="' + SIDEWALL_FIELD + '"[^>]*>[\\s\\S]*?</select>', 'g')) || [];
const optionsOf = select => [...select.matchAll(/<option value="([^"]*)"( selected)?>([^<]*)<\/option>/g)].map(m => ({value:m[1], selected:!!m[2], text:m[3]}));
const expected = [{value:'', selected:true, text:SIDEWALL_BLANK}, ...SIDEWALL_CHOICES.map(v => ({value:v, selected:false, text:v}))];
assert.equal(SIDEWALL_CHOICES.length, 4);

function checkSelect(form, where) {
  const selects = selectOf(form);
  assert.equal(selects.length, 1, 'Exactly one sidewall select on ' + where);
  assert.deepEqual(optionsOf(selects[0]), expected, 'Sidewall options on ' + where);
  const id = selects[0].match(/ id="([^"]+)"/)[1], help = selects[0].match(/aria-describedby="([^"]+)"/)[1];
  assert(form.includes('<label for="' + id + '">' + SIDEWALL_LABEL + '</label>'), 'Labelled sidewall select on ' + where);
  assert(form.includes('id="' + help + '">' + SIDEWALL_HELP + '<'), 'Sidewall helper text on ' + where);
  assert(!/\brequired\b/.test(selects[0]), 'Sidewall preference must stay optional on ' + where);
}

// Static registration: /quote/ is the only form Netlify detects under the name "quote".
const quote = read('quote/index.html');
const quoteForm = forms(quote).find(f => f.includes('<form name="quote"'));
assert(quoteForm.includes('<form name="quote" method="POST" action="/thank-you/" data-netlify="true" netlify-honeypot="bot-field" id="quoteForm">'));
checkSelect(quoteForm, '/quote/');
assert(quoteForm.indexOf('name="' + SIDEWALL_FIELD + '"') > quoteForm.indexOf('id="rental-tents"'), 'Quote sidewall field sits with the tent rows');
let registrations = 0;
for (const file of fs.readdirSync('out', {recursive:true}).filter(p => p.endsWith('.html'))) {
  for (const f of forms(read(file))) if (/data-netlify="true"/.test(f) && /name="quote"/.test(f.slice(0, f.indexOf('>')))) registrations++;
}
assert.equal(registrations, 1, 'The quote form is registered exactly once');

// Every entry point that posts form-name=quote carries the identical field contract.
const tentRoutes = ['tent-rentals/', 'tent-rentals/10x20/', 'tent-rentals/20x20/', 'tent-rentals/20x40/'];
const sizeLabel = {'tent-rentals/':'Help me choose', 'tent-rentals/10x20/':'10 × 20 ft', 'tent-rentals/20x20/':'20 × 20 ft', 'tent-rentals/20x40/':'20 × 40 ft'};
for (const route of tentRoutes) {
  const html = read(route + 'index.html');
  const [form] = forms(html);
  assert(form.includes('<input type="hidden" name="form-name" value="quote">') && !form.includes('data-netlify'), 'Tent form routing unchanged on ' + route);
  assert.deepEqual(names(form), names(quoteForm), 'Tent form fields match the registered quote form on ' + route);
  checkSelect(form, '/' + route);
  const size = form.match(/<option value="[^"]*" selected>([^<]*)<\/option>/)[1];
  assert(size.startsWith(sizeLabel[route]), 'Tent size preselection unchanged on ' + route);
  // CTAs: same-page links, one known choice each, no generic wall-type wording.
  const ctas = [...html.matchAll(/<a class="[^"]+" href="([^"]+)" data-sidewall="([^"]+)">([^<]+)<\/a>/g)];
  for (const [, href, value] of ctas) { assert.equal(href, '#tent-quote'); assert(SIDEWALL_CHOICES.includes(value), value); }
  const values = ctas.map(m => m[2]).sort();
  const want = route === 'tent-rentals/' ? ['Please recommend an option','Solid sidewalls','Windowed sidewalls'] :
    ['Open-sided tent','Please recommend an option','Solid sidewalls','Windowed sidewalls'];
  assert.deepEqual(values, want, 'Sidewall CTAs on ' + route);
  assert(!html.includes('Request a sidewall quote') && !html.includes('Request your preferred configuration'), 'Generic sidewall CTA removed on ' + route);
  assert(!/sidewall[^<]{0,80}\$\d/i.test(html.replace(/<script[\s\S]*?<\/script>/g, '')), 'No sidewall pricing on ' + route);
}
const quick = forms(read('check-availability/index.html'))[0];
assert(quick.includes('<input type="hidden" name="' + SIDEWALL_FIELD + '" value="">'), 'Quick availability form posts a blank preference');

// Behaviour: tent-request.js + availability.js against a simulated DOM and endpoint.
const sizeValue = '20 × 40 ft tent, $750 with setup';
function harness(ok = true) {
  const listeners = {}, docListeners = {}, posted = [], focus = [];
  const sidewall = {name:SIDEWALL_FIELD, value:'', options:expected.map(o => ({value:o.value})), dispatchEvent(){}, scrollIntoView(){}, focus(o){ focus.push(o); }};
  const field = value => ({value, addEventListener(){}, setCustomValidity(){}});
  const elements = {name:field('Sample Request'), phone:field('2145550100'), date:field('2026-12-10'), city:field('Waxahachie'),
    package:field(sizeValue), items:field('Buffet on grass'), 'form-name':field('quote'), sidewallPreference:sidewall};
  const counts = [{valueAsNumber:8, dataset:{item:'6-ft table'}}, {valueAsNumber:48, dataset:{item:'folding chair'}}];
  const extras = {hidden:true, addEventListener(){}, querySelectorAll:() => counts};
  const button = {textContent:'Send my tent request'};
  const form = {elements, hidden:false, querySelector:s => s === '.tent-extras' ? extras : button, reportValidity:() => true, addEventListener:(s, f) => listeners[s] = f};
  const nodes = {'availability-fallback':{}, 'availability-status':{}, 'availability-text':{}, 'availability-success':{focus(){}}};
  class TestFormData extends Map { constructor() { super(Object.entries(elements).map(([k, v]) => [k, v.value])); listeners.formdata({formData:this}); } }
  const ctx = {window:{FormDataEvent:class{}, location:{search:''}, matchMedia:() => ({matches:false})}, Event:class{constructor(t){this.type=t;}},
    document:{querySelector:() => form, getElementById:k => k === 'availabilityForm' ? form : nodes[k], addEventListener:(s, f) => docListeners[s] = f},
    URLSearchParams, FormData:TestFormData, AbortController, setTimeout:() => 0, clearTimeout(){}, navigator:{userAgent:'Android'},
    fetch:async (url, opts) => { posted.push(new URLSearchParams(opts.body)); return {ok}; }};
  for (const file of ['tent-request.js', 'availability.js']) vm.runInNewContext(read('assets/js/' + file), ctx);
  const click = value => { let prevented = false; docListeners.click({target:{closest:() => ({dataset:{sidewall:value}})}, preventDefault(){ prevented = true; }}); return prevented; };
  return {elements, sidewall, posted, focus, nodes, click, submit:() => listeners.submit({preventDefault(){}})};
}
const settle = () => new Promise(r => setImmediate(r));
for (const value of ['', ...SIDEWALL_CHOICES]) {
  const h = harness(false);
  if (value) { assert.equal(h.click(value), true); assert.equal(h.sidewall.value, value); assert.equal(h.focus.length, 1); }
  assert.equal(h.elements.package.value, sizeValue, 'CTA keeps the tent size');
  h.submit(); await settle();
  const body = h.posted[0];
  assert.equal(body.get('form-name'), 'quote');
  assert.equal(body.get(SIDEWALL_FIELD), value, 'Posted sidewall preference ' + JSON.stringify(value));
  assert.equal(body.get('package'), sizeValue);
  assert(body.get('items').includes('8 × 6-ft table') && body.get('items').includes('48 × folding chair'), 'Quantities retained');
  const sms = h.nodes['availability-text'].href;
  assert(sms.startsWith('sms:+14696544110?body='), 'SMS fallback number unchanged');
  const text = decodeURIComponent(sms.split('body=')[1]);
  if (value) assert(text.includes(' Sidewall preference: ' + value + '. My name is Sample Request.'), text);
  else assert(!text.includes('Sidewall'), text);
  assert.equal(h.nodes['availability-fallback'].hidden, false, 'Failure shows the SMS fallback');
}
{ // Unknown CTA values are ignored and a tampered value posts as blank.
  const h = harness();
  assert.equal(h.click('Free sidewalls'), false); assert.equal(h.sidewall.value, '');
  h.sidewall.value = '<b>x</b>'; h.submit(); await settle();
  assert.equal(h.posted[0].get(SIDEWALL_FIELD), '');
}

// /quote/ "Text quote" SMS carries the preference when one is chosen.
const bar = quote.match(/function message\(total,items\)\{[\s\S]*?return msg;\s*\}/)[0];
assert(bar.includes('Sidewall preference: '), 'Quote bar SMS includes the sidewall preference');
console.log('assert-sidewall-preference: ' + SIDEWALL_CHOICES.length + ' choices + blank default on /quote/ and ' + tentRoutes.length +
  ' tent pages; field contract, single registration, CTAs, payload and SMS fallback pass with a simulated endpoint');
