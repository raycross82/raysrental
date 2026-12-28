import {audienceSettings} from './business-rentals.mjs';
import {guides, setup, money} from './corporate-guides.mjs';
import {areas,citySlug} from './corporate-areas.mjs';
import {NEW_DISPLAY,NEW_E164} from './phone.mjs';

// /quote/ remains the only form registered with the host. Extra planning
// details are formatted into the existing items field by company-quote.js.
export function companyForm({rates,preview,escape}) {
 const options={
   audiences:audienceSettings, table: rates.tables, chair: rates.chairs, setup,
   areas:Object.fromEntries(areas.map(([name,,,,layout])=>[citySlug(name),{name,layout}])),
   guides:Object.fromEntries(Object.entries(guides).map(([key,g])=>[key,{name:g.card,plan:g.plan}]))
 };
 return `<section class="co co-quote" id="company-quote" aria-labelledby="co-title">
  <div class="container">
   <p class="co-label">Tables, chairs &amp; tents</p>
   <h2 id="co-title">Request a company quote</h2>
   <p class="co-sub">Get a PDF for your team with just a headcount. Send your request when you’re ready for Ray to confirm pricing and availability.</p>
   <form id="companyForm" name="company-inquiry" method="post" action="/availability-requested/" data-settings="${escape(JSON.stringify(options))}" ${preview?'data-preview':''}>
    <input type="hidden" name="form-name" value="quote">
    <p hidden><label>Leave empty <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
    <input type="hidden" name="fulfillment" value="Delivery &amp; Setup">
    <input type="hidden" name="total" value="Itemized quote requested">
    <input type="hidden" name="deposit" value="Not due">
    <input type="hidden" name="sidewallPreference" value="">
    <input type="hidden" name="pickupTiming" value="Confirm with organizer">
    <div class="co-panel co-first">
     <h3>Your event</h3>
     <div id="co-planner" hidden>
      <label for="co-layout">What are you setting up?</label>
      <select id="co-layout"><option value="meal">Seated lunch or dinner</option><option value="rows">Presentation · chairs in rows</option><option value="training">Training · two per table</option><option value="expo">Job fair or vendor booths</option><option value="custom">Other · help me plan</option></select>
      <div class="co-twin">
       <div><label id="co-count-label" for="co-count">Seats at once</label><input id="co-count" type="number" step="1" min="1" max="99999" inputmode="numeric" placeholder="e.g. 150"></div>
       <div><label for="co-extra">Extra tables</label><input type="number" id="co-extra" min="0" max="9999" inputmode="numeric" placeholder="0" aria-describedby="co-hint"></div>
      </div>
      <small id="co-hint">Add extra tables for check-in, buffet or displays.</small>
      <small class="co-prompt" id="co-presets">Try a guest count</small>
      <div class="co-chips" id="co-chips" role="group" aria-labelledby="co-presets">${[100,150,200,300].map(n=>`<button type="button" aria-pressed="false">${n}</button>`).join('')}</div>
      <label class="co-check"><input type="checkbox" id="co-tent">Include tent options in my quote</label>
      <div class="co-estimate" role="status" aria-live="polite" aria-atomic="true">
       <div class="co-amount"><strong id="co-value">One-day estimate</strong><span id="co-units"></span></div>
       <p id="co-breakdown"></p><small>${money(rates.tables)} per table · ${money(rates.chairs)} per chair · delivery and setup from ${money(setup)}. One site for one day. Tents, sidewalls and extra visits are quoted separately.</small>
      </div>
     </div>
     <div class="co-twin">
      <div><label for="co-city">Event city *</label><input name="city" id="co-city" required maxlength="90" autocomplete="section-venue address-level2" placeholder="Dallas"></div>
      <div><label for="co-date">Event date <span>if known</span></label><input id="co-date" name="date" type="date"></div>
     </div>
     <label for="co-time">Schedule</label>
     <select id="co-time" name="dropoffTiming"><option>One event</option><option>Multiple dates</option><option>Multiple locations</option><option>Multiple dates and locations</option><option>Dates still flexible</option><option>Recurring events</option></select>
     <div id="co-series" hidden>
      <label for="co-frequency">How often?</label>
      <select id="co-frequency"><option>Weekly</option><option selected>Monthly</option><option>Quarterly</option><option>Annual</option><option>Custom schedule</option></select>
      <small>We’ll check each visit. Add known dates below or list the series in your notes. No auto-renewal.</small>
     </div>
     <div id="co-itinerary" hidden>
      <label for="co-ready">First setup deadline <span>optional</span></label>
      <input id="co-ready" type="text" maxlength="70" placeholder="Ready by 10 am, west loading dock">
      <div id="co-stops"></div>
      <button class="co-add" id="co-add" type="button">+ Add a date or location</button>
      <small id="co-more-help">Add separate counts for each stop. You can also put the full schedule in your notes.</small>
     </div>
     <div id="co-export" hidden>
      <button type="button" id="co-pdf" class="co-pdf">
       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>Download proposal PDF
      </button>
      <small id="co-pdf-feedback" role="status">Save an estimate for approval. Downloading sends no request.</small>
     </div>
    </div>
    <div class="co-panel">
     <h3>Where should we send your quote?</h3>
     <div class="co-twin">
      <div><label for="co-company">Organization *</label><input id="co-company" name="package" autocomplete="organization" required maxlength="100"></div>
      <div><label for="co-person">Your name *</label><input id="co-person" name="name" required autocomplete="name" maxlength="90"></div>
     </div>
     <p class="co-hint" id="co-contact">Enter an email or a phone number so Ray can reply.</p>
     <div class="co-twin co-reply">
      <div><label for="co-email">Email</label><input id="co-email" name="email" type="email" maxlength="150" autocomplete="email" autocapitalize="none" required aria-describedby="co-contact"></div>
      <div><label for="co-phone">Phone</label><input id="co-phone" name="phone" type="tel" maxlength="26" autocomplete="tel" aria-describedby="co-contact"></div>
     </div>
     <label for="co-address">Venue or address <span>optional</span></label><input id="co-address" name="address" maxlength="180" autocomplete="section-venue street-address">
     <label for="co-due">Proposal needed by <span>optional</span></label><input id="co-due" type="date">
     <label for="co-items" id="co-notes-label">Guests, rental list and timing</label>
     <textarea id="co-items" name="items" rows="3" maxlength="1400" required placeholder="Include extra dates, cities, setup deadline or anything the venue provides."></textarea>
     ${preview?'<p class="co-hint"><b>Preview only.</b> Requests are disabled here.</p>':''}
     <button class="co-btn" type="submit" ${preview?'disabled':''}>Request an itemized quote <span aria-hidden="true">→</span></button>
     <p class="co-small">No payment now. We confirm availability and pricing before a 25% deposit reserves the date.</p>
     <p id="co-feedback" role="status" tabindex="-1"></p>
     <div id="co-alternatives" hidden><a href="sms:${NEW_E164}" id="co-text">Text these details</a> · <a href="mailto:raysrentals1@gmail.com" id="co-mail">Email this request</a> · <a href="tel:${NEW_E164}">Call Ray</a></div>
     <noscript>Include your email, event size and rental list above. You can also call ${NEW_DISPLAY}.</noscript>
    </div>
   </form>
   <div id="co-done" class="co-panel" tabindex="-1" hidden><h3>Thanks, your request was sent.</h3><p>Ray will follow up about availability and pricing. Your date is still open until the deposit is paid. To add a floor plan, <a href="mailto:raysrentals1@gmail.com?subject=Company%20event%20floor%20plan">email Ray</a> with your company name and event date.</p></div>
  </div>
 </section>`;
}
