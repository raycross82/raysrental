(function () {
  'use strict';
  const get = id => document.getElementById(id);
  const form = get('rr-join') || get('rr-unsubscribe');
  if (!form) return;
  const demo = form.hasAttribute('data-rr-preview');
  const error = form.querySelector('.rr-email-error');
  const submit = form.querySelector('button[type=submit]');
  const label = submit.querySelector('span');
  const address = form.elements.email;
  const stop = form.id === 'rr-unsubscribe';
  const dialog = get('rr-deal'), bar = get('rr-saving-bar'), quote = get('quoteForm');
  const entry = get('rr-promo-entry'), input = get('rr-code');
  const inquiry = entry?.dataset?.inquiry === 'true';
  const title = get('rr-deal-title'), info = get('rr-deal-info');
  const initialTitle = title?.innerHTML, initialInfo = info?.textContent;
  const ownerTest = !demo && !!quote && location.hash==='#test-rays10';
  if (ownerTest) {
    label.textContent='Send one test email';
    title.textContent='Test your 10% email';
    get('rr-permission').textContent='Only Ray’s Rentals can receive this test. No one will join the list.';
    form.querySelector('.rr-deal-terms').textContent='One test per site deployment. Use the Ray’s Rentals Gmail address.';
    info.textContent='Enter the sending address to test delivery to the same inbox.';
    get('rr-retry').hidden=true;
  }
  const original = label.textContent;
  const receiptKey = 'rr:email:receipt';
  const closedKey = 'rr:email:bar-closed';
  // No email, code or discount is persisted by the browser. A shopper can
  // open the email on a different device and apply it to an existing quote.
  let reference = '', checking = false, sending = false;
  let receipt = '';
  if (!stop && !ownerTest && !demo) {
    try {
      const saved=sessionStorage.getItem(receiptKey);
      if (/^RAYS10-[A-F0-9]{12}$/.test(saved || '')) receipt=saved;
    } catch (_) {}
  }
  const clean = s => s.trim().toLowerCase();
  function view(el) {
    el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  async function post(url, type, body) {
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(),20000);
    try {
      const response = await fetch(url,{method:'POST',headers:{'Content-Type':type},body,signal:controller.signal});
      if (response.status === 429) return {wait:true};
      if (response.status === 409 && url!=='/') return response.json();
      if (response.status === 422) return {invalid:true};
      if (ownerTest && response.status===503) return response.json();
      if (!response.ok) throw new Error('Unavailable');
      if (url === '/') return {ok:true};
      return await response.json();
    } finally { clearTimeout(timer); }
  }
  const api = data => post('/api/rental-code','application/json',JSON.stringify(data));
  function showBar(visible) {
    bar.hidden = !visible;
    document.body.classList.toggle('rr-saving-visible',visible);
  }
  function banner() {
    let closed = false;
    try { closed = sessionStorage.getItem(closedKey) === '1'; } catch (_) {}
    showBar(!closed);
  }
  function focusEntry() {
    input.focus({preventScroll:true});
    // Scroll the sticky summary itself on desktop. Scrolling its inner input
    // to the top of the page would tuck it behind the fixed navigation.
    if (inquiry) { view(entry); return; }
    const card=quote.querySelector('.summary-card');
    if (matchMedia('(min-width: 901px)').matches) {
      card.scrollTop=card.scrollHeight;
      view(card);
    } else {
      view(entry);
    }
  }
  function offerLabels() {
    const saved=!!receipt && !demo;
    get('rr-saving-message').textContent=saved ? 'Your 10% code is ready' : 'Save 10% on your first rental';
    get('rr-saving-action').textContent=saved ? 'View code' : 'Get code';
    get('rr-footer-open').textContent=saved ? 'View my code' : 'Get 10% off';
    if (quote || inquiry) get('rr-quote-prompt').textContent=saved ? 'View my code' : 'Get 10% off my first rental';
  }
  function forgetReceipt() {
    receipt='';
    try { sessionStorage.removeItem(receiptKey); } catch (_) {}
    offerLabels();
  }
  let loading=false;
  async function open() {
    if (reference) {
      if (inquiry) { view(entry); return; }
      const next = Array.from(quote.querySelectorAll('input[required],#i-city,select[required]')).find(el=>!el.value.trim());
      view(next ? next.closest('fieldset') : quote.querySelector('.summary-card'));
      return;
    }
    if (loading) return;
    if (receipt && !form.hidden) {
      loading=true;
      try {
        const saved=await api({action:'recall',reference:receipt});
        if (reference) return;
        if (saved.ok || saved.review) showReceipt(saved);
        else if (saved.join) forgetReceipt();
      } catch (_) { /* The signup form still works for a retry. */ }
      finally { loading=false; }
    }
    if (!dialog.open) { dialog.showModal(); dialog.scrollTop=0; }
  }
  function showReceipt(result) {
    form.hidden=true;
    get('rr-next').hidden=false;
    title.textContent=demo ? 'Your sample email' : 'Your code is ready';
    info.textContent=demo ? 'Try this sample code in the Promo code box at the end of your quote.' :
      'Enter this code under Promo code at the end of your quote, then tap Apply.';
    if (ownerTest) {
      title.textContent='Check your inbox';
      info.textContent='Gmail accepted the test email. Look for “[Owner test]” in the sending inbox. Check All Mail and Spam, too.';
    } else if (!demo) {
      get('rr-receipt').hidden=!!result.review;
      if (result.review) {
        title.textContent='Check with Ray';
        info.textContent='For help with a first-rental offer or a signed request, contact Ray at (469) 654-4110.';
        get('rr-continue').textContent='Continue to quote';
      } else {
        get('rr-demo-code').textContent=result.code;
        get('rr-copy-code').textContent='Copy code';
        if (result.mailed) info.textContent+=' We also emailed a copy.';
        if (result.owner) info.textContent+=' Owner test only. You’re excluded from campaigns.';
        if (quote || inquiry) get('rr-continue').textContent='Enter my code';
      }
    }
    if (dialog.open) { title.focus(); dialog.scrollTop=0; }
  }
  function status(text, bad) {
    const el=get('rr-code-status');
    el.textContent=text;
    el.classList.toggle('rr-code-error',!!bad);
  }
  function updateQuote(offer) {
    const savings = offer.emailSavings;
    const amount = '$'+savings.toFixed(2).replace(/\.00$/,'');
    get('rr-quote-saving').hidden=!savings;
    get('rr-quote-discount').textContent='−'+amount;
    if (reference) {
      get('rr-saving-message').textContent=savings ? 'You save '+amount : '10% code applied';
      get('rr-saving-action').textContent=savings ? 'Reserve' : 'Pick rentals';
      status(savings ? '10% off applied. You save '+amount+' on rentals.' : 'Code applied. Add rentals to see your 10% savings.');
    }
  }
  function setReference(value) {
    reference=value;
    input.value='';
    get('rr-code-controls').hidden=!!value;
    get('rr-remove-code').hidden=!value;
    bar.classList.toggle('rr-saved',!!value);
    const launch=bar.querySelector('[data-rr-open]');
    if (value) launch.removeAttribute('aria-haspopup');
    else launch.setAttribute('aria-haspopup','dialog');
    get('rr-footer-open').textContent=value ? 'Continue with 10% off' : 'Get 10% off';
    if (!value) {
      offerLabels();
      status('');
    }
    if (inquiry) {
      if(value) {
        status('10% applied to your first rental items, pending confirmation.');
        get('rr-saving-message').textContent='10% code applied';
        get('rr-saving-action').textContent='View offer';
      }
      window.rrRefreshInquiry?.();
    } else window.rrRefreshQuote?.();
  }
  async function apply() {
    if (checking || reference) return;
    const code=clean(input.value);
    if (!code) { status('Enter your newsletter code.',true); input.focus(); return; }
    const button=get('rr-use-code');
    checking=true;
    input.readOnly=true;
    button.disabled=true;
    button.textContent='Checking…';
    status('');
    try {
      const res=demo ? {reference:code===clean(get('rr-demo-code').textContent) ? 'Rays10' : ''} :
        await api({action:'check',code,reference:receipt});
      if (res.wait) { status('Give it a minute before trying again.',true); return; }
      if (res.join || res.review) {
        forgetReceipt();
        if (res.review) status('Contact Ray at (469) 654-4110 to review a first-rental offer. Clear the code to continue without it.',true);
        else {
          status('Join with your email on this device, then tap Apply.',true);
          get('rr-quote-prompt').focus({preventScroll:true});
        }
        get('rr-next').hidden=true; form.hidden=false;
        title.innerHTML=initialTitle; info.textContent=initialInfo;
        return;
      }
      if (!(demo && res.reference==='Rays10') && !/^RAYS10-[A-F0-9]{12}$/.test(res.reference || '')) {
        status('That code didn’t match. Check your newsletter code.',true); return;
      }
      setReference(res.reference);
      get('rr-remove-code').focus({preventScroll:true});
    } catch (_) {
      status('We couldn’t check your code. Try again or clear it to continue.',true);
    } finally {
      checking=false;
      input.readOnly=false;
      button.disabled=false;
      button.textContent='Apply';
    }
  }
  if (!stop) {
    if (!dialog || typeof dialog.showModal !== 'function') return;
    document.querySelectorAll('[data-rr-open]').forEach(button=>{
      button.addEventListener('click',open);
    });
    dialog.querySelectorAll('[data-rr-close]').forEach(button=>button.addEventListener('click',()=>dialog.close()));
    dialog.addEventListener('click',e=>{ if(e.target===dialog) dialog.close(); });
    get('rr-hide-offer').addEventListener('click',()=>{
      try { sessionStorage.setItem(closedKey,'1'); } catch (_) {}
      showBar(false);
    });
    get('rr-continue').addEventListener('click',()=>{
      dialog.close();
      if (quote || inquiry) focusEntry();
      else location.assign('/quote/#rr-start');
    });
    get('rr-retry').addEventListener('click',()=>{
      if (receipt) forgetReceipt();
      title.innerHTML=initialTitle; info.textContent=initialInfo;
      get('rr-next').hidden=true; form.hidden=false; address.focus();
    });
    get('rr-copy-code')?.addEventListener('click',async e=>{
      const button=e.currentTarget;
      try {
        await navigator.clipboard.writeText(get('rr-demo-code').textContent);
        button.textContent='Code copied';
      } catch (_) { button.textContent='Select the code above to copy'; }
    });
    if (quote || inquiry) {
      entry.hidden=false;
      window.rrEmailOffer={reference:()=>reference, updateQuote, ready:()=>{
        if (checking) { status('Checking your code…'); return false; }
        if (!reference && input.value.trim()) {
          status('Tap Apply to check your code or clear it to continue.',true);
          focusEntry(); return false;
        }
        return true;
      }};
      get('rr-use-code').addEventListener('click',apply);
      input.addEventListener('keydown',e=>{ if(e.key==='Enter') { e.preventDefault(); apply(); } });
      input.addEventListener('input',()=>status(''));
      get('rr-remove-code').addEventListener('click',()=>{ setReference(''); input.focus(); });
      if (quote) get('clearAll').addEventListener('click',()=>{ if (!checking) setReference(''); });
    }
    function enableSignup() {
      if (receipt) offerLabels();
      document.querySelectorAll('[data-rr-open]').forEach(button=>{button.hidden=false;});
      banner();
      window.addEventListener('pageshow',banner);
      if (location.hash==='#save10') open();
    }
    if (ownerTest) open();
    else enableSignup();

  }

  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if (sending || !form.reportValidity()) return;
    error.hidden=true;
    const email=address.value.trim();
    if (form.elements['bot-field'].value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254) {
      error.hidden=false; error.textContent='Check your email address and try again.'; address.focus(); return;
    }
    sending=true; submit.disabled=true; address.readOnly=true;
    label.textContent=ownerTest ? 'Sending…' : 'Saving…';
    try {
      let result={ok:true};
      if (!demo) {
        result = stop ? await post('/','application/x-www-form-urlencoded',new URLSearchParams({
          'form-name':'rays-email-unsubscribes',email,'bot-field':''
        }).toString()) : await api({action:ownerTest ? 'owner-test':'request',email,source:form.elements.source.value,website:''});
      }
      if (ownerTest && !result.ok) {
        error.hidden=false;
        error.textContent=result.reason==='setup' ? 'Gmail isn’t connected yet. Save the app password in Netlify and redeploy.' :
          result.wait ? 'A test was already requested. Check the sending inbox or redeploy to retry.' :
          result.invalid ? 'Use Ray’s Rentals’ sending address.' : 'Gmail delivery failed. Check your app password and redeploy.';
        return;
      }
      if (result.wait || result.invalid) {
        error.hidden=false;
        error.textContent=result.wait ? 'Please wait a minute before trying again.' : 'Please check your email address.';
        return;
      }
      if (!result.ok) throw new Error('Not confirmed');
      if (!demo && !stop && !ownerTest && !result.review &&
          (!/^RAYS10-[A-F0-9]{12}$/.test(result.reference || '') || !result.code)) throw new Error('Incomplete signup');
      form.reset();
      if (stop) {
        form.hidden=true; get('rr-optout-done').hidden=false; get('rr-optout-done').focus();
      } else {
        if (!demo && !ownerTest && /^RAYS10-[A-F0-9]{12}$/.test(result.reference || '')) {
          receipt=result.reference;
          try { sessionStorage.setItem(receiptKey,receipt); } catch (_) {}
          offerLabels();
          if (result.joined && typeof gtag==='function') {
            try { gtag('event','newsletter_signup',{method:'email'}); } catch (_) {}
          }
        }
        showReceipt(result);
      }
    } catch (_) {
      error.hidden=false;
      error.textContent=stop ? 'Please try again or email Ray below.' :
        ownerTest ? 'We couldn’t confirm the test email. Check your Gmail settings.' :
        'We couldn’t confirm your signup. Please try again in a minute or continue with your quote.';
    } finally {
      sending=false; submit.disabled=false; address.readOnly=false; label.textContent=original;
    }
  });
})();
