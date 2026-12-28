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
  const audience = own(config.audiences || {}, query.get('event'));
  const fixed = ['homepage','inventory','events','tents','calculator','blog','office-lunch','cart'];
  const source = audience ? audience.name : city ? city.name : guide ? guide.name : fixed.includes(query.get('from')) ? query.get('from') : 'Corporate page';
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
          multiple:isMultiple()});
    } catch { /* A blocked analytics script must never interrupt a lead. */ }
  };
  const isMultiple=()=>[1,2,3,5].includes(schedule.selectedIndex);
  const repeat=()=>schedule.value==='Recurring events';
  const promo=()=>window.rrEmailOffer?.reference() || '';
  function calculate() {
    const n=count.valueAsNumber, added=extra.valueAsNumber || 0;
    if (!count.validity.valid || !extra.validity.valid || !Number.isInteger(n) || n<1 || layout.value==='custom') return null;
    const tables = ({meal: Math.ceil(n/6),rows:0,training:Math.ceil(n/2),expo:n})[layout.value]+added;
    const chairs = layout.value==='expo' ? n*2 : n;
    const rental = tables*config.table + chairs*config.chair;
    const discount=promo()?Math.round(rental*10)/100:0;
    return {tables,chairs,rental,discount,estimate:(Math.round((rental+config.setup)*100)-Math.round(discount*100))/100};
  }
  function refresh() {
    const booth=layout.value==='expo';
    el('count-label').textContent=booth?'Booths':layout.value==='custom'?'Expected guests':'Seats at once';
    el('presets').textContent=booth?'Try a booth count':'Try a guest count';
    count.placeholder = booth?'e.g. 20':'e.g. 150';
    chips.forEach((button,i)=>{
      button.textContent = String((booth?[10,20,40,60]:[100,150,200,300])[i]);
      button.setAttribute('aria-pressed',String(count.value===button.textContent));
    });
    const plan=calculate();
    el('value').textContent=plan?'From '+amount(plan.estimate):'One-day estimate';
    el('units').textContent=plan?plan.tables+' table'+(plan.tables===1?'':'s')+' · '+plan.chairs+' chair'+(plan.chairs===1?'':'s'):'';
    el('breakdown').textContent=plan?
      amount(plan.rental)+' in furniture'+(plan.discount?' − '+amount(plan.discount)+' first-rental discount':'')+' + '+amount(config.setup)+' starting delivery and setup for the first site.':
      layout.value==='custom'?'Describe the setup in the notes and we’ll price it for you.':
      'Enter a count for estimated furniture and delivery costs, or describe your event in the notes.';
    el('series').hidden=!repeat();
    el('itinerary').hidden=false;
    el('export').hidden=false;
    el('pdf-feedback').textContent='Save a planning estimate without sending a request.';
    el('notes-label').textContent = isMultiple() ? 'Dates, sites, counts and timing' : 'Event notes and setup times';
    notes.placeholder = isMultiple() ?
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
  const stops=()=>Array.from(el('stops').querySelectorAll?.('fieldset') || []);
  const extraStops=()=>stops().map(row=>{
    const field=id=>row.querySelector('[data-part="'+id+'"]');
    const seats=field('seats').valueAsNumber;
    const tableCount=field('tables').valueAsNumber;
    const chairs=Number.isInteger(seats)?seats:null;
    const tables=Number.isInteger(tableCount)?tableCount:null;
    // A blank is unknown. An explicit zero means the buyer needs none of that item.
    const known=chairs!=null && tables!=null && chairs+tables>0;
    const rental=known?tables*config.table+chairs*config.chair:null;
    return {city:field('city').value.trim(),date:field('date').value,ready:field('ready').value.trim(),
      plan:{tables,chairs,rental,discount:0,estimate:known?rental+config.setup:null}};
  });
  const when=()=>schedule.value+(repeat()?' · '+el('frequency').value:'');
  const stopSummary=(s,i)=>['Stop '+(i+2),s.city,s.date||'date pending',
      (s.plan.tables??'TBD')+' tables',(s.plan.chairs??'TBD')+' chairs',s.ready,
      s.plan.estimate==null?'price requested':'from '+amount(s.plan.estimate)].filter(Boolean).join(' · ');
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
      plan?'First site, one day from '+amount(plan.estimate)+' incl. starting delivery and setup':'',
      promo()?promo()+' (10% off first rental items only'+(plan?', −'+amount(plan.discount):'')+', verify signup. Excludes delivery and setup fees.)':'',
      'Schedule: '+when()+' · '+(data.get('date')||'date to confirm'),
      el('ready').value.trim()?'Ready by: '+el('ready').value.trim():'',
      el('due').value?'Proposal requested by '+el('due').value:'',
      'Location: '+[data.get('address'),data.get('city')].filter(Boolean).join(', '),
      ...extraStops().map(stopSummary),
      notes.value.trim(),
      'Source: '+source
    ].filter(Boolean).join('\n');
    data.set('items',details);
    data.set('package','Corporate inquiry — '+company);
    data.set('dropoffTiming','Confirm delivery · '+when());
    const fallback=[data.get('name'),data.get('email'),data.get('phone'),details].filter(Boolean).join('\n');
    return {data,fallback};
  }
  form.addEventListener('submit', async event=>{
    event.preventDefault();
    if (sent || sending || form.hasAttribute('data-preview') || !validate() || (window.rrEmailOffer && !window.rrEmailOffer.ready())) return;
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
  if (audience && !count.value && !notes.value && !el('person').value) {
    if (audience.repeat) schedule.value='Recurring events';
    if (audience.multi) schedule.value='Multiple locations';
    if(query.get('example')==='1'){
      layout.value=audience.layout;
      count.value=String(audience.count);
      extra.value=audience.extra?String(audience.extra):'';
    }
  }
  layout.dataset.previous=layout.value;
  window.rrRefreshInquiry=refresh;
  const renumber=()=>{
    stops().forEach((row,i)=>row.querySelector('legend').textContent='Stop '+(i+2));
    el('add').hidden=stops().length>=6;
  };
  el('add').addEventListener('click',()=>{
    if (stops().length>=6 || sending || sent) return;
    if(!isMultiple()) schedule.value='Multiple dates and locations';
    const row=document.createElement('fieldset');
    row.className='co-stop';
    row.innerHTML='<legend></legend><div class="co-twin"><label>City or site *<input data-part="city" maxlength="80" required></label><label>Date if known<input data-part="date" type="date"></label></div>'+
     '<div class="co-twin"><label>Chairs<input type="number" data-part="seats" min="0" max="99999" placeholder="TBD" inputmode="numeric"></label><label>Tables<input type="number" data-part="tables" min="0" max="9999" placeholder="TBD" inputmode="numeric"></label></div>'+
     '<label>Setup deadline or access<input data-part="ready" maxlength="90" placeholder="Ready by noon"></label><button type="button" class="co-remove">Remove stop</button>';
    row.querySelector('[data-part="date"]').min=el('date').min;
    const city=row.querySelector('[data-part="city"]');
    city.addEventListener('input',()=>city.setCustomValidity(city.value.trim()?'':'Enter a location.'));
    row.querySelector('button').addEventListener('click',()=>{
      row.remove();renumber();onEdit();el('add').focus();
    });
    el('stops').appendChild(row);
    renumber();onEdit();city.focus();
  });
  schedule.addEventListener('change',()=>{
    if(!isMultiple() && stops().length) {
      schedule.value='Multiple dates and locations';
      el('more-help').textContent='Remove additional stops to switch to a single event.';
    } else el('more-help').textContent='Add separate counts for each stop or describe them in the notes.';
    refresh();
  });
  el('pdf').addEventListener('click',async()=>{
    const plan=calculate();
    const feedback=el('pdf-feedback');
    if(!plan){
      feedback.textContent='Choose a priced layout and enter a guest or booth count. For a custom plan, ask Ray for a quote.';
      (layout.value==='custom'?layout:count).focus();return;
    }
    if(window.rrEmailOffer && !window.rrEmailOffer.ready())return;
    for (const input of [el('date'),el('due'),...el('stops').querySelectorAll('input')]) if(!input.reportValidity())return;
    const snapshot={company:el('company').value.trim(),due:el('due').value,schedule:when(),tent:tent.checked,
      layout:layout.selectedOptions[0].textContent,repeat:repeat(),config,
      sites:[{city:el('city').value.trim(),date:el('date').value,ready:el('ready').value.trim(),plan},...extraStops()]};
    el('pdf').disabled=true;
    feedback.textContent='Preparing your PDF…';
    try {
      await window.rrProposal(snapshot);
      feedback.textContent='PDF prepared. Request an itemized quote to confirm pricing and availability.';
      track('company_proposal_download');
    } catch {
      feedback.textContent='The PDF couldn’t be prepared. Try again or request an itemized quote from Ray.';
    } finally { if(!sent && !sending)el('pdf').disabled=false; }
  });
  el('due').min=el('date').min;
  email.required=false;
  notes.required=false;
  el('planner').hidden=false;
  refresh();
})();
