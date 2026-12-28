// Local only. No customer contact fields, private signup references, or HQ data enter this document.
(() => {
  'use strict';
  let pending;
  function load() {
    if (window.jspdf?.jsPDF) return Promise.resolve();
    if (!pending) pending=new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.src='/assets/js/rr-pdf-library.js?v=1';
      s.onload=resolve;
      s.onerror=()=>{ pending=null; s.remove(); reject(new Error('PDF library unavailable')); };
      document.head.appendChild(s);
    });
    return pending;
  }
  const dollars=n=>n==null?'To confirm':n.toLocaleString('en-US',{style:'currency',currency:'USD'});
  const day=d=>d?new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'Date pending';
  const clean=str=>String(str).normalize('NFC').replace(/[^\x20-\x7e\xa0-\xff\u2013\u2014\u2018\u2019\u201c\u201d]/g,' ').replace(/\s+/g,' ').trim();
  window.rrProposal=async ({company,due,schedule,tent,layout,repeat,config,sites})=>{
    await load();
    const d=new window.jspdf.jsPDF({format:'letter',unit:'pt',compress:true,putOnlyUsedFonts:true});
    d.setProperties({title:'Ray’s Rentals | Event rental proposal',author:'Ray’s Rentals'});
    const ink='#10263D', muted='#435875',gold='#F0C475', teal='#116052';
    const fill=(x,y,w,h,c)=>d.setFillColor(c).rect(x,y,w,h,'F');
    const label=(x,y,s,size=10,c=ink,weight='normal',align='left',max=520)=>{
      d.setFont('helvetica',weight).setFontSize(size).setTextColor(c);
      let t=clean(s);
      if(d.getTextWidth(t)>max) {
        while(t && d.getTextWidth(t+'...')>max)t=t.slice(0,-1);
        t+='...';
      }
      d.text(t,x,y,{align});
    };
    const pages=Math.ceil(sites.length/2);
    const stamp=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',dateStyle:'medium'}).format(new Date());
    for(let i=0;i<pages;i++){
      if(i)d.addPage();
      fill(0,0,612,112,ink);
      label(40,31,'RAY’S RENTALS     /     DALLAS–FORT WORTH',10,gold,'bold');
      label(572,31,stamp,10,'#FFFFFF','normal','right');
      label(40,70,'Event rental proposal',27,'#FFFFFF','bold');
      label(40,93,'Planning estimate for internal approval',12,'#D3E8EE');
      label(40,139,company||'Event plan',15,ink,'bold','left',319);
      label(572,139,due?'Requested by '+day(due):'Availability pending',10,teal,'bold','right');
      label(40,157,schedule+'  /  '+(repeat?'Estimate per visit':'One day per stop')+(tent?'  /  Tent pricing requested':''),10,muted);
      sites.slice(2*i,2*i+2).forEach(({city,date,ready,plan:p},j)=>{
        const top=180+j*225,k=2*i+j;
        fill(40,top,532,28,ink);
        label(52,top+18,(k+1)+'   '+(city||'Location pending'),11,'#FFFFFF','bold','left',354);
        label(560,top+18,day(date),10,'#FFFFFF','bold','right');
        label(52,top+44,(k?'Additional stop':layout)+(ready?'   /   '+ready:''),9.5,muted,'normal','left',504);
        const line=(offset,a,b,c,e,bold=false)=>{
          for (const [x,v] of [[52,a],[338,b],[437,c],[560,e]])label(x,top+offset,v,bold?10:10.5,bold?teal:ink,bold?'bold':'normal',x===52?'left':'right',x===52?220:94);
        };
        fill(40,top+53,532,21,'#EFF4F4');
        line(68,'Rental or service','Quantity','Rate','Amount',true);
        line(91,'6-ft folding tables',p.tables??'TBD',dollars(config.table),dollars(p.tables==null?null:p.tables*config.table));
        line(110,'Folding chairs',p.chairs??'TBD',dollars(config.chair),dollars(p.chairs==null?null:p.chairs*config.chair));
        line(129,'Delivery and setup from','1 site','',dollars(config.setup));
        if(p.discount)line(148,'First rental items only','','10%','-'+dollars(p.discount));
        fill(40,top+159,532,32,'#E3F2EC');
        label(52,top+180,'Estimated starting total',12,teal,'bold');
        label(560,top+180,dollars(p.estimate),14,teal,'bold','right');
        if(p.estimate==null)label(52,top+206,'Confirm equipment quantities with Ray for this stop.',9,muted);
      });
      const y=sites.length===1?418:635;
      label(40,y,'Before you book',13,ink,'bold');
      label(40,y+19,'Ray confirms quantities, delivery access, setup, pickup and availability for every visit.',10,ink);
      label(40,y+34,'Tent options and other extras are priced separately. Any first-rental discount requires verification.',10,ink);
      label(40,y+49,'A 25% deposit on the confirmed quote reserves your date. This PDF does not reserve equipment.',10,ink);
      const btn=y+65;
      fill(40,btn,183,31,teal);
      label(54,btn+20,'Request an itemized quote',11,'#FFFFFF','bold');
      d.link(40,btn,183,31,{url:'https://raysrental.com/corporate-event-rentals/#company-quote'});
      label(236,btn+20,'(469) 654-4110   /   raysrentals1@gmail.com',10,ink,'bold');
      fill(40,751,532,1,'#C8D5DD');
      label(40,770,'raysrental.com   /   Corporate event rentals',9,muted);
      label(572,770,(i+1)+' / '+pages,9,muted,'bold','right');
    }
    d.save('Rays-Rentals-Event-Proposal.pdf');
  };
})();
