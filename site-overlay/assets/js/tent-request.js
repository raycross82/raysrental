// Keep the existing quote inbox and the availability form's SMS fallback in sync.
(() => {
  const form = document.querySelector('#availabilityForm');
  if (!form) return;
  const sidewall = form.elements.sidewallPreference;
  // The select's own options are the only accepted values; anything else posts as blank.
  const allowed = sidewall ? Array.from(sidewall.options, option => option.value) : [];

  // Configuration CTAs (data-sidewall) link to #tent-quote. They preselect one choice, leave
  // every other field -- tent size, quantities, notes -- as the visitor set it, and move
  // focus to the select so keyboard and screen reader users land on what just changed.
  if (sidewall) document.addEventListener('click', event => {
    const link = event.target.closest && event.target.closest('a[data-sidewall]');
    if (!link || form.hidden || !allowed.includes(link.dataset.sidewall) || !link.dataset.sidewall) return;
    event.preventDefault();
    sidewall.value = link.dataset.sidewall;
    sidewall.dispatchEvent(new Event('change', {bubbles:true}));
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    sidewall.scrollIntoView({block:'center', behavior:still ? 'auto' : 'smooth'});
    sidewall.focus({preventScroll:true});
  });

  if (!('FormDataEvent' in window)) return;
  const extras = form.querySelector('.tent-extras');
  const quantities = extras.querySelectorAll('input');
  extras.hidden = false;
  // Only prefill explicit requests from a matching guide. Never replace typed
  // quantities, a supplied city or restored form data on ordinary visits.
  if (extras.dataset?.plans) {
    const id = new URLSearchParams(window.location.search).get('plan');
    const plans = JSON.parse(extras.dataset.plans);
    const plan = Object.prototype.hasOwnProperty.call(plans, id) && plans[id];
    if (plan && !Array.from(quantities).some(input => input.value)) {
      for (const input of quantities) {
        if (input.dataset.item === '6-ft table') input.value = plan.tables;
        if (input.dataset.item === 'folding chair' && plan.chairs) input.value = plan.chairs;
      }
      if (plan.city && !form.elements.city.value) form.elements.city.value = plan.city;
      extras.open = true;
    }
  }
  // Reveal invalid quantity controls before native validation focuses them.
  extras.addEventListener('invalid', () => { extras.open = true; }, true);

  form.addEventListener('formdata', ({formData}) => {
    const selections = Array.from(quantities)
      .filter(input => Number.isInteger(input.valueAsNumber) && input.valueAsNumber > 0)
      .map(input => input.valueAsNumber + ' × ' + input.dataset.item);
    const notes = String(formData.get('items') || '').trim();
    formData.set('items', [formData.get('package'), selections.join(', '), notes].filter(Boolean).join('. '));
    if (sidewall && !allowed.includes(String(formData.get('sidewallPreference') || ''))) formData.set('sidewallPreference', '');
  });
})();
