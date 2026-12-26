// Corporate quote requests use the same Netlify form and notifications as /quote/.
(() => {
  'use strict';
  const el = id => document.getElementById('co-' + id);
  const form = document.getElementById('companyForm');
  if (!form) return;
  const config = JSON.parse(form.dataset.settings);
  const query = new URLSearchParams(location.search);
  const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj,key) ? obj[key] : null;
  const guide = own(config.guides, query.get('guide'));
  const city = own(config.areas, query.get('city'));
  const fixed = ['homepage','inventory','events','tents','calculator','blog','office-lunch','cart'];
  const source = city ? city.name : guide ? guide.name : fixed.includes(query.get('from')) ? query.get('from') : 'Corporate page';
  const layout=el('layout'), count=el('count'), extra=el('extra'), tent=el('tent');
  const email=el('email'), phone=el('phone'), schedule=el('time'), notes=el('items');
  const chips=[...el('chips').querySelectorAll('button')];
  const amount = n => '$'+n.toLocaleString('en-US',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2});
  const submit = form.querySelector('button[type="submit"]');
  const feedback=el('feedback'), alternatives=el('alternatives');
  let sending=false, sent=false, started=false;
  const track = event => {
    try {
      if (!form.hasAttribute('data-preview') && typeof window.gtag==='function')
        window.gtag('event',event,{method:'company_quote',entry:source,layout:layout.value,
          size_group:layout.value==='expo'?'booths':!count.value?'unknown':Number(count.value)>=100?'100_plus':'under_100',
          multiple:[1,2,3].includes(schedule.selectedIndex)});
    } catch { /* A blocked analytics script must never interrupt a lead. */ }
  };
  function calculate() {
    const n=count.valueAsNumber, added=extra.valueAsNumber || 0;
    if (!count.validity.valid || !extra.validity.valid || !Number.isInteger(n) || n<1 || layout.value==='custom') return null;
    const tables = ({meal: Math.ceil(n/6),rows:0,training:Math.ceil(n/2),expo:n})[layout.value]+added;
    const chairs = layout.value==='expo' ? n*2 : n;
    const rental = tables*config.table + chairs*config.chair;
    return {tables,chairs,rental,estimate:rental+config.setup};
  }
  function refresh() {
    const booth=layout.value==='expo';
    el('count-label').textContent=booth?'Booths':layout.value==='custom'?'Expected guests':'Seats at once';
    el('presets').textContent=booth?'Try a booth count':'Try a guest count';
    count.placeholder = booth?'e.g. 20':'e.g. 150';
    chips.forEach((button,i)=>{
      button.textContent = String((booth?[10,20,40]:[100,150,200])[i]);
      button.setAttribute('aria-pressed',String(count.value===button.textContent));
    });
    const plan=calculate();
    el('value').textContent=plan?'From '+amount(plan.estimate):'One-day estimate';
    el('units').textContent=plan?plan.tables+' table'+(plan.tables===1?'':'s')+' · '+plan.chairs+' chair'+(plan.chairs===1?'':'s'):'';
    el('breakdown').textContent=plan?
      amount(plan.rental)+' in furniture + '+amount(config.setup)+' starting delivery and setup for one site.':
      layout.value==='custom'?'Describe the setup in the notes and we’ll price it for you.':
      'Enter a count for estimated furniture and delivery costs, or describe your event in the notes.';
    el('notes-label').textContent = [1,2,3].includes(schedule.selectedIndex) ? 'Dates, sites, counts and timing' : 'Event notes and setup times';
    notes.placeholder = [1,2,3].includes(schedule.selectedIndex) ?
      'One line per event, e.g. Dallas May 2, 120 seats by 10 am. Plano May 9, 80 by noon.' :
      'Anything to add? Include a setup deadline, access instructions or furniture the venue supplies.';
  }
  function clearError() {
    for (const field of [email,phone,count,notes,el('company'),el('person'),el('city')]) field.setCustomValidity('');
    alternatives.hidden=true;
    if(!sending) feedback.textContent='';
  }
  function onEdit() {
    clearError();
    refresh();
    if(!started) { started=true; track('company_quote_start'); }
  }
  function validate() {
    clearError();
    for (const id of ['company','person','city']) if(!el(id).value.trim()) el(id).setCustomValidity('Please fill in this field.');
    if(!email.value.trim() && !phone.value.trim()) email.setCustomValidity('Enter your email address or phone number.');
    if(phone.value.trim() && (!/^[+().\d\s-]+$/.test(phone.value) || !/^(?:1)?\d{10}$/.test(phone.value.replace(/\D/g,'')))) {
      phone.setCustomValidity('Enter a 10-digit phone number with area code, or leave it blank and use email.');
    }
    if(!count.value && !notes.value.trim()) count.setCustomValidity('Enter an approximate count or describe the event in the notes.');
    if(layout.value==='custom' && !notes.value.trim()) notes.setCustomValidity('Tell Ray what you are planning.');
    return form.reportValidity();
  }
  function prepare() {
    const plan=calculate(), data=new URLSearchParams(new FormData(form));
    for(const [key,val] of data) data.set(key,val.trim());
    const company=data.get('package');
    const details=[
      'Company quote request — '+company,
      layout.selectedOptions[0].textContent,
      count.value ? el('count-label').textContent+': '+count.value : 'Count to discuss',
      extra.value ? 'Extra tables: '+extra.value : '',
      plan ? 'Plan: '+plan.tables+' tables, '+plan.chairs+' chairs (extra tables included in count)' : '',
      tent.checked?'Include tent options. Size and site to confirm.':'',
      'Schedule: '+schedule.value+' · '+(data.get('date')||'date to confirm'),
      'Location: '+[data.get('address'),data.get('city')].filter(Boolean).join(', '),
      notes.value.trim(),
      'Source: '+source
    ].filter(Boolean).join('\n');
    data.set('items',details);
    data.set('package','Corporate inquiry — '+company);
    data.set('dropoffTiming','Confirm delivery · '+schedule.value);
    const fallback=[data.get('name'),data.get('email'),data.get('phone'),details].filter(Boolean).join('\n');
    return {data,fallback};
  }
  form.addEventListener('submit', async event=>{
    event.preventDefault();
    if (sent || sending || form.hasAttribute('data-preview') || !validate()) return;
    const {data,fallback}=prepare();
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),18000);
    sending=true;
    const fields=[...form.elements].filter(f=>!f.disabled);
    fields.forEach(f=>f.disabled=true);
    feedback.textContent='Sending your request…';
    try {
      const response=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:data.toString(),signal:controller.signal});
      if(!response.ok) throw new Error('Unable to confirm');
      sent=true;
    } catch {
      fields.forEach(f=>f.disabled=false);
      feedback.textContent='We couldn’t confirm delivery. Your entries are here. Retry or contact Ray directly.';
      el('text').href='sms:+14696544110'+(/iPad|iPhone|iPod/.test(navigator.userAgent)?'&':'?')+'body='+encodeURIComponent(fallback);
      el('mail').href='mailto:raysrentals1@gmail.com?subject=Company%20quote%20request&body='+encodeURIComponent(fallback);
      alternatives.hidden=false;
      feedback.focus();
      track('company_quote_error');
    } finally {
      clearTimeout(timer); sending=false;
    }
    if(sent) {
      form.hidden=true;
      el('done').hidden=false;
      el('done').focus();
      el('done').scrollIntoView?.({block:'center'});
      track('generate_lead');
    }
  });
  form.addEventListener('input',onEdit);
  form.addEventListener('change',onEdit);
  layout.addEventListener('change',()=>{
    // Never reinterpret 150 seats as 150 exhibitor booths, or vice versa.
    if((layout.dataset.previous==='expo')!==(layout.value==='expo')) count.value='';
    layout.dataset.previous=layout.value;
    refresh();
  });
  for(const chip of chips)chip.addEventListener('click',()=>{count.value=chip.textContent;onEdit();});
  for(const link of document.querySelectorAll('a[data-meal]')) link.addEventListener('click',()=>{
    if(sent || sending) return;
    count.value=link.dataset.meal;
    layout.value=layout.dataset.previous='meal';
    extra.value='';
    onEdit();
  });
  const date=new Date();
  el('date').min=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Chicago'}).format(date);
  if (city && !el('city').value) el('city').value=city.name;
  const plan=guide && query.get('example')==='1' && guide.plan;
  if(!count.value && !extra.value && !notes.value && !el('person').value){
    if(city)layout.value=city.layout;
    if(plan) {
      layout.value=plan.layout;
      count.value=String(plan.count);
      extra.value=plan.extra?String(plan.extra):'';
      tent.checked=!!plan.tent;
    }
    if(source==='calculator' && /^[1-9]\d{0,3}$/.test(query.get('seats')||'')) count.value=query.get('seats');
    if(source==='tents' || source==='office-lunch')tent.checked=true;
  }
  layout.dataset.previous=layout.value;
  email.required=false;
  notes.required=false;
  el('planner').hidden=false;
  refresh();
})();
