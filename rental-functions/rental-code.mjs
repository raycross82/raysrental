// One promotion for the first rental. The welcome email is optional for
// delivery, so a mail outage can never cost a subscriber their discount.
import { createHash, randomBytes } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import nodemailer from 'nodemailer';

export const config = {
  path: '/api/rental-code',
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip','domain'] }
};
const site = 'https://raysrental.com';
const sender = 'raysrentals1@gmail.com';
const permission = 'Email me Ray’s Rentals newsletters, promotions and event reminders.';
const promoCode = 'Rays10';
const tested = 'settings/sender-accepted';
const digest = value => createHash('sha256').update(value).digest('hex');
const reference = ()=>'RAYS10-'+randomBytes(6).toString('hex').toUpperCase();
const response = (status,data={ok:false}) => Response.json(data,{status,headers:{
  'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'
}});

export function messageFor(code,postal) {
  const footer = postal.replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const quote = site+'/quote/?utm_source=raysrentals&utm_medium=email&utm_campaign=welcome10';
  const preferences = site+'/email-preferences/';
  const terms = 'First booking only. One offer per new subscriber. Includes packages and tents. Delivery and separate setup fees are excluded.';
  const steps = 'Pick your rentals. At the end of your quote, enter your code under “Promo code” and tap Apply. On a different device, use the same email in the 10% signup to retrieve your offer.';
  const reason = 'You requested this offer when you signed up for Ray’s Rentals newsletters, promotions and event reminders.';
  return {
    subject:'Your 10% off code from Ray’s Rentals',
    text:['Thanks for joining Ray’s Rentals!','Save 10% on your first rental with this code',code,steps,
      'Build your quote at '+quote,terms,reason,'Unsubscribe at '+preferences,'Ray’s Rentals · '+postal].join('\n\n'),
    html:`<!doctype html><html lang="en"><body style="margin:0;background:#eef2fb;font:16px/1.5 Arial,sans-serif;color:#121b34">
  <div style="display:none;max-height:0;overflow:hidden">Your 10% promo code for tables, chairs, tents and more is inside.</div>
  <div style="max-width:560px;margin:16px auto 28px;background:white;border:1px solid #dfe5f5;border-radius:24px;overflow:hidden">
    <table role="presentation" cellspacing="0" cellpadding="0" width="100%" style="background:#204ad6;border-collapse:collapse">
      <tr><td style="padding:22px 6% 28px;background-color:#204ad6;background-image:linear-gradient(103deg,#152bb9 0%,#3a21c4e8 31%,#5119c672 62%,#180e4f08 87%),url('${site}/assets/img/hero-3.jpg');background-size:cover;background-position:center 44%;color:white">
        <table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse">
          <tr><td style="border-radius:50%;background:#ffcb55;padding:3px"><img src="${site}/assets/img/mark.png" alt="" width="38" height="38" style="display:block;background:#10233c;border-radius:50%;border:1px solid white"></td>
          <td style="padding-left:10px;color:white"><div style="font:bold 16px/1.25 Arial,sans-serif">Ray’s Rentals</div><div style="font:13px/1.35 Arial,sans-serif">Dallas–Fort Worth</div></td></tr>
        </table>
        <h1 style="color:white;font:900 68px/1 Arial,sans-serif;letter-spacing:-4px;margin:30px 0 0;white-space:nowrap">10% <span style="font:bold 26px/1 Arial,sans-serif;display:inline-block;letter-spacing:-1px;padding:6px 10px;border-radius:8px;background:#ffe35c;color:#151241;vertical-align:middle;transform:rotate(-7deg)">OFF</span></h1>
        <div style="color:white;font:bold 23px/1.2 Arial,sans-serif;letter-spacing:-.6px;margin-top:6px">your first rental</div>
      </td></tr>
    </table>
    <div style="padding:24px 6% 20px;text-align:center">
      <h2 style="font:bold 26px/1.15 Arial,sans-serif;letter-spacing:-.8px;margin:0 0 18px">Thanks for joining us!</h2>
      <div style="border:1.5px dashed #9481ec;border-radius:16px;padding:16px 8px;background:#f4f2ff">
        <div style="font:bold 12px/1.5 Arial,sans-serif;color:#5324bd;letter-spacing:1.65px">YOUR PROMO CODE</div>
        <div style="font:bold 24px/1.5 monospace;letter-spacing:1px;color:#19204b;white-space:nowrap">${code}</div>
      </div>
      <p style="margin:17px auto 18px;max-width:380px;color:#3d4966">${steps}</p>
      <a href="${quote.replaceAll('&','&amp;')}" style="display:block;text-decoration:none;background-color:#0e56e4;background-image:linear-gradient(108deg,#095bec,#4439e9 60%,#742dd5);color:white;font:bold 17px/1.35 Arial,sans-serif;border-radius:14px;padding:15px 12px">Build my quote &nbsp; →</a>
      <p style="font:13px/1.45 Arial,sans-serif;color:#52617e;margin:16px 0 20px">${terms}</p>
      <div style="border-top:1px solid #e1e6ef;padding-top:15px;font:13px/1.5 Arial,sans-serif;color:#57627a">${reason}<br>
        <a style="color:#2546bf;display:inline-block;padding:8px 0;text-decoration:underline" href="${preferences}">Unsubscribe</a><br>Ray’s Rentals · ${footer}</div>
    </div>
  </div>
</body></html>`
  };
}

// The site owner sets both values privately in production Functions settings.
// Never accept a sender, subject, HTML, link, SMTP host or mail headers from a visitor.
export async function deliver(email,mail,password) {
  const transport=nodemailer.createTransport({
    host:'smtp.gmail.com',port:465,secure:true,auth:{user:sender,pass:password},
    connectionTimeout:5000,greetingTimeout:5000,socketTimeout:10000,
    disableFileAccess:true,disableUrlAccess:true
  });
  const receipt=await transport.sendMail({
    ...mail,from:{name:'Ray’s Rentals',address:sender},to:{address:email,name:''},replyTo:sender,
    headers:{'List-Unsubscribe':'<mailto:'+sender+'?subject=Unsubscribe>'}
  });
  if (!receipt.accepted?.some(addr=>addr.toLowerCase()===email)) throw new Error('Message not accepted');
}

export async function record(email,source,ref) {
  const owner=email===sender;
  const result=await fetch(site+'/',{
    method:'POST',redirect:'manual',signal:AbortSignal.timeout(5000),
    headers:{'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({'form-name':'rays-email-signups','bot-field':'',consent:owner?'test-only':'yes',
      email,permission:owner?'Owner test only. Exclude from campaigns.':permission,source,reference:ref}).toString()
  });
  if (!result.ok && result.status!==303) throw new Error('Could not record signup');
}

const validEmail = email => email.length<=254 && email.split('@')[0].length<=64 &&
  /^[a-z0-9_][a-z0-9_+%'-]*(?:\.[a-z0-9_+%'-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(email);

async function mailReady({store,password,postal}) {
  return !!(password && postal && postal.length<=350 && await store.get(tested)==='yes');
}

export async function handle(body,services) {
  if (body?.action === 'check' || body?.action==='recall') {
    if (body.action==='check' && (typeof body.code!=='string' || body.code.length>32 ||
        body.code.trim().toLowerCase()!==promoCode.toLowerCase())) return response(422);
    const ref=body.reference;
    // Require a real signup receipt. Never disclose another subscriber’s
    // address, look up arbitrary email addresses here, or trust a typed id.
    if (typeof ref!=='string' || !/^RAYS10-[A-F0-9]{12}$/.test(ref)) return response(409,{join:true});
    const state=await services.store.get('offers/'+ref);
    if (!state) return response(409,{join:true});
    if (state!=='active') return response(409,{review:true});
    return response(200,body.action==='recall' ? {ok:true,code:promoCode} : {reference:ref});
  }
  const {store,save,send,postal,password,now} = services;
  if (body?.action==='owner-test') {
    if (body.website || typeof body.email!=='string' || body.email.trim().toLowerCase()!==sender) return response(422);
    if (!password) return response(503,{ok:false,reason:'setup'});
    // The only recipient is the sending mailbox. Never put it on the
    // subscriber list. Permit at most one attempt per production deploy.
    const lock=await store.set('owner-tests/'+services.deployId,'requested',{onlyIfNew:true});
    if (!lock.modified) return response(429);
    const mail=messageFor(promoCode,postal || 'Test copy for the owner only');
    mail.subject='[Owner test] '+mail.subject;
    await send(sender,mail,password);
    await store.set(tested,'yes');
    return response(200,{ok:true});
  }
  if (body?.action!=='request' || body.website || typeof body.email!=='string') return response(422);
  const email=body.email.trim().toLowerCase();
  if (!validEmail(email)) return response(422);
  const source=typeof body.source==='string' && body.source.length<=180 && /^\/(?:[a-z0-9-]+\/)*$/.test(body.source) ? body.source : '/';

  // Private lookup cache. The owner's Netlify Forms inbox remains the list
  // of record. Never put an email address in a key or a browser response.
  const key='requests/'+digest(email);
  const existing=await store.getWithMetadata(key,{type:'json'});
  const previous=existing?.data;
  const dailyLimit=previous && now-previous.start<86400000 && previous.count>=3;
  if (previous?.registered && (now-previous.last<60000 || dailyLimit)) {
    // Recover a lost confirmation or another device without sending again.
    const state=await store.get('offers/'+previous.reference);
    if (state==='active') return response(200,{ok:true,reference:previous.reference,code:promoCode,mailed:false,owner:email===sender});
    if (state==='requested') return response(200,{ok:true,review:true});
  }
  if (previous && (now-previous.last<60000 || dailyLimit)) return response(429);
  const offer=previous || {reference:reference(),registered:false};
  if (!previous || now-offer.start>=86400000) { offer.start=now;offer.count=0; }
  offer.count++;
  offer.last=now;
  const lock=await store.setJSON(key,offer,existing ? {onlyIfMatch:existing.etag} : {onlyIfNew:true});
  if (!lock.modified) return response(429);
  const joined=!offer.registered;
  if (joined) {
    await save(email,source,offer.reference);
    offer.registered=true;
    if (!(await store.setJSON(key,offer,{onlyIfMatch:lock.etag})).modified) throw new Error('Registration conflict');
  }
  const claim='offers/'+offer.reference;
  const created=await store.set(claim,'active',{onlyIfNew:true});
  if (!created.modified && await store.get(claim)!=='active') return response(200,{ok:true,review:true});
  let mailed=false;
  try {
    if (email!==sender && await mailReady(services)) {
      await send(email,messageFor(promoCode,postal),password);
      mailed=true;
    }
  } catch {
    // The list was saved. Always return the code, even if SMTP failed.
    console.error('Welcome email unavailable. Discount provided at signup.');
  }
  return response(200,{ok:true,reference:offer.reference,code:promoCode,mailed,joined:joined && email!==sender,owner:email===sender});
}

export default async function handler(request,context) {
  const url=new URL(request.url);
  if (!['GET','POST'].includes(request.method)) return response(405);
  if (!['https://raysrental.com','https://www.raysrental.com'].includes(url.origin) ||
      context.deploy?.context!=='production' || context.deploy.published===false) return response(403);
  const services = {
    get store(){return getStore({name:'rays-rental-email-offers',consistency:'strong'});},
    save:record,send:deliver,now:Date.now(),deployId:context.deploy.id,
    get postal(){return Netlify.env.get('RAYS_MAILING_ADDRESS')?.trim();},
    get password(){return Netlify.env.get('RAYS_GMAIL_APP_PASSWORD')?.replace(/\s/g,'');}
  };
  if (request.method==='GET') {
    return response(200,{signup:true});
  }
  if (request.headers.get('origin')!==url.origin) return response(403);
  if (request.headers.get('content-type')?.split(';')[0]!=='application/json') return response(415);
  if (Number(request.headers.get('content-length'))>2048) return response(413);
  let body;
  try {
    const raw=await request.text();
    if (raw.length>2048) return response(413);
    body=JSON.parse(raw);
  } catch { return response(400); }
  try {
    return await handle(body,services);
  } catch {
    // SMTP and Netlify errors can include the address. Never echo or log them.
    console.error('Rental email service could not complete the request.');
    return response(503);
  }
}
