(function () {
  'use strict';
  var byId = function (id) { return document.getElementById(id); };
  var form = byId('rr-join') || byId('rr-unsubscribe');
  if (!form) return;
  var demo = form.hasAttribute('data-rr-preview');
  var key = demo ? 'rr:preview:claim' : 'rr:email:claim';
  var closedKey = 'rr:email:bar-closed';
  var valid = /^RAYS10-[A-F0-9]{12}$/;
  function read(name) {
    try { return sessionStorage.getItem(name) || ''; } catch (_) { return ''; }
  }
  function store(name, value) {
    try {
      if (value) sessionStorage.setItem(name, value);
      else sessionStorage.removeItem(name);
      return true;
    } catch (_) { return false; }
  }
  // Only an opaque reference is kept for this tab. No address in a URL, in
  // analytics or in browser storage. Ray matches this ID before confirming.
  var reference = valid.test(read(key)) ? read(key) : '';
  var fragment = location.hash.slice(1);
  if (valid.test(fragment) && byId('quoteForm')) {
    reference = fragment;
    store(key, reference);
    try { history.replaceState(null, '', location.pathname + location.search + '#rr-start'); } catch (_) {}
  }
  var bar = byId('rr-saving-bar'), dialog = byId('rr-deal');
  var quote = byId('quoteForm'), quick = byId('availabilityForm');
  var message = byId('rr-saving-message'), action = byId('rr-saving-action');
  var submit = form.querySelector('button[type=submit]');
  var label = submit.querySelector('span'), originalLabel = label.textContent;
  var error = form.querySelector('.rr-email-error'), busy = false;
  var currentAddress = '', candidate = '';
  var optout = form.id === 'rr-unsubscribe';

  function view(el) {
    if (!el) return;
    el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  function showBar(visible) {
    bar.hidden = !visible;
    document.body.classList.toggle('rr-saving-visible', visible);
  }
  function showClaim() {
    if (!bar || !reference) return;
    bar.classList.add('rr-saved');
    message.textContent = '10% off applied';
    action.textContent = quote ? 'Pick rentals' : quick ? 'Check my date' : 'Get quote';
    var prompt = byId('rr-quote-prompt');
    if (prompt) prompt.hidden = true;
    var footer = byId('rr-footer-open');
    if (footer) footer.textContent = 'Use my 10% off';
    showBar(true);
  }
  function updateQuote(offer) {
    if (!quote) return;
    var row = byId('rr-quote-saving'), note = byId('rr-quote-active');
    var amount = '$' + offer.emailSavings.toFixed(2).replace(/\.00$/, '');
    row.hidden = !offer.emailSavings;
    byId('rr-quote-discount').textContent = '−' + amount;
    note.hidden = !offer.reference;
    if (!offer.reference) return;
    note.textContent = 'RAYS10 applied. Ray will verify your signup before confirming the booking.';
    message.textContent = offer.emailSavings ? 'You save ' + amount : '10% off applied';
    action.textContent = offer.emailSavings ? 'Reserve' : 'Pick rentals';
  }
  function startQuote() {
    if (quote) {
      if (byId('rr-quote-saving').hidden) view(quote);
      else {
        var next = Array.from(quote.querySelectorAll('input[required],#i-city,select[required]'))
          .find(function (input) { return !input.value.trim(); });
        view(next ? next.closest('fieldset') : quote.querySelector('.summary-card'));
      }
    } else if (quick && !quick.hidden) {
      view(quick);
    } else {
      location.assign('/quote/#' + (read(key) === reference ? 'rr-start' : reference));
    }
  }
  function openOffer() {
    if (reference) { startQuote(); return; }
    if (!dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
    }
  }
  function fail(text) {
    error.hidden = false;
    error.textContent = text;
  }
  function makeReference() {
    var bytes = crypto.getRandomValues(new Uint8Array(6));
    return 'RAYS10-' + Array.from(bytes, function (n) {return n.toString(16).padStart(2, '0');}).join('').toUpperCase();
  }
  function complete() {
    if (optout) {
      store(key, '');
      form.hidden = true;
      var done = byId('rr-optout-done');
      done.hidden = false;
      done.focus();
      return;
    }
    reference = candidate;
    store(key, reference);
    store(closedKey, '');
    var continueNow = dialog.open;
    if (continueNow) dialog.close();
    form.reset();
    currentAddress = '';
    showClaim();
    if (window.rrRefreshQuote) window.rrRefreshQuote();
    // An in-progress quote or availability request is never reloaded.
    if (continueNow) {
      if (!quote) startQuote();
      else view(byId('rr-quote-saving').hidden ? quote : quote.querySelector('.summary-card'));
    }
  }

  if (!optout) {
    if (!dialog || typeof dialog.showModal !== 'function') return;
    window.rrEmailOffer = {reference:function(){ return reference; },updateQuote:updateQuote};
    document.querySelectorAll('[data-rr-open]').forEach(function (button) {
      button.hidden = false;
      button.addEventListener('click',openOffer);
    });
    dialog.querySelectorAll('[data-rr-close]').forEach(function (button) {
      button.addEventListener('click', function () { dialog.close(); });
    });
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
    byId('rr-hide-offer').addEventListener('click', function () {
      store(closedKey, '1');
      showBar(false);
    });
    showClaim();
    showBar(!read(closedKey));
    if (location.hash === '#save10' && !reference) openOffer();
    if (quote && reference && (fragment === 'rr-start' || valid.test(fragment))) {
      requestAnimationFrame(function () { view(quote); });
    }
    // The browser can restore an older page from the back/forward cache.
    window.addEventListener('pageshow', function (event) {
      if (event.persisted && read(key) !== reference) {
        reference = valid.test(read(key)) ? read(key) : '';
        if (reference) showClaim();
        else {
          bar.classList.remove('rr-saved');
          message.textContent = 'Save 10% on your rental';
          action.textContent = 'Claim offer';
          byId('rr-footer-open').textContent = 'Get 10% off';
          if (byId('rr-quote-prompt')) byId('rr-quote-prompt').hidden = false;
        }
        if (window.rrRefreshQuote) window.rrRefreshQuote();
      }
      showBar(!read(closedKey));
    });
  }

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (busy || !form.reportValidity()) return;
    error.hidden = true;
    var fields = form.elements;
    var email = fields.email.value.trim();
    if (fields['bot-field'].value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      fail('Check your email address and try again.');
      fields.email.focus();
      return;
    }
    var body = new URLSearchParams({'form-name':fields['form-name'].value, email:email, 'bot-field':''});
    if (!optout) {
      if (!fields.consent.checked) { fail('Please confirm that you want to receive emails.'); return; }
      // Retry with the same reference after an interrupted response.
      if (currentAddress !== email) { candidate = makeReference(); currentAddress = email; }
      body.set('consent','yes');
      body.set('permission',fields.permission.value);
      body.set('reference',candidate);
      body.set('source',fields.source.value);
    }
    busy = true;
    submit.disabled = true;
    fields.email.readOnly = true;
    if (!optout) fields.consent.disabled = true;
    label.textContent = 'Saving…';
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 15000);
    var saved = false;
    try {
      // Deploy previews demonstrate the discount without collecting test addresses.
      if (!demo) {
        var response = await fetch('/', {
          method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'},
          body:body.toString(), signal:controller.signal
        });
        if (!response.ok) throw new Error('Request failed');
      }
      saved = true;
    } catch (_) {
      fail(optout ? 'We couldn’t confirm your request. Try again or email Ray below.' :
        'We couldn’t confirm your signup. Please retry or continue without the discount.');
    } finally {
      clearTimeout(timer);
      busy = false;
      submit.disabled = false;
      fields.email.readOnly = false;
      if (!optout) fields.consent.disabled = false;
      label.textContent = originalLabel;
    }
    if (saved) complete();
  });
})();
