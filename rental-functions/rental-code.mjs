// Explicit customer requests only. This endpoint cannot send an arbitrary message
// or return a real voucher to the browser during signup.
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import nodemailer from 'nodemailer';

export const config = {
  path: '/api/rental-code',
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip','domain'] }
};
const site = 'https://raysrental.com';
const sender = 'raysrentals1@gmail.com';
const permission = 'Email me Ray’s Rentals newsletters, promotions and event reminders.';
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const digest = value => createHash('sha256').update(value).digest('hex');
const normalize = code => code.toUpperCase().replace(/[\s-]/g,'');
const reference = ()=>'RAYS10-'+randomBytes(6).toString('hex').toUpperCase();
const randomBlock = () => Array.from({length:4},()=>alphabet[randomInt(alphabet.length)]).join('');
const newCode = ()=>'RAYS-'+randomBlock()+'-'+randomBlock();
const response = (status,data={ok:false}) => Response.json(data,{status,headers:{
  'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'
}});

export function messageFor(code,postal) {
  const footer = postal.replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const quote = site+'/quote/';
  const preferences = site+'/email-preferences/';
  const terms = 'One booking per new subscriber. Includes packages and tents. Delivery and separate setup fees are excluded.';
  const steps = 'Choose your rentals, then enter this code in the Promo code box above Reserve This Quote and tap Apply.';
  const reason = 'You requested this offer when you signed up for Ray’s Rentals newsletters, promotions and event reminders.';
  return {
    subject:'Your 10% off code from Ray’s Rentals',
    text:['Thanks for joining Ray’s Rentals!','Save 10% on your next rental with this code',code,steps,
      'Build your quote at '+quote,terms,reason,'Unsubscribe at '+preferences,'Ray’s Rentals · '+postal].join('\n\n'),
    html:`<!doctype html><html lang="en"><body style="margin:0;background:#f6f4ee;font:16px/1.55 Arial,sans-serif;color:#10233c">
    <div style="max-width:520px;margin:24px auto;background:#fff;border:1px solid #e1e4ea">
      <div style="padding:20px;background:#10233c;color:#ffd478;text-align:center;letter-spacing:3px;font:bold 19px Georgia,serif">RAY’S RENTALS</div>
      <div style="padding:26px;text-align:center">
        <h1 style="font:700 31px/1.15 Georgia,serif;margin:0 0 12px">Save 10% on your next rental</h1>
        <p>Thanks for joining us! Here’s your personal promo code.</p>
        <div style="display:inline-block;background:#fff3d1;border:1px dashed #c38d29;padding:14px 16px;font:bold 22px monospace;letter-spacing:1px;white-space:nowrap">${code}</div>
        <p>${steps}</p>
        <a href="${quote}" style="display:inline-block;text-decoration:none;background:#10233c;color:white;font-weight:bold;border-radius:8px;padding:14px 25px">Build my quote →</a>
        <p style="font-size:14px;color:#495b72">${terms}</p>
        <div style="border-top:1px solid #ddd;padding-top:14px;font-size:13px;color:#495b72">${reason}<br>
          <a style="color:#174a7a" href="${preferences}">Unsubscribe</a><br>Ray’s Rentals · ${footer}</div>
      </div></div></body></html>`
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
  const result=await fetch(site+'/',{
    method:'POST',redirect:'manual',signal:AbortSignal.timeout(5000),
    headers:{'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({'form-name':'rays-email-signups','bot-field':'',consent:'yes',
      email,permission,source,reference:ref}).toString()
  });
  if (!result.ok && result.status!==303) throw new Error('Could not record signup');
}

const validEmail = email => email.length<=254 && email.split('@')[0].length<=64 &&
  /^[a-z0-9_][a-z0-9_+%'-]*(?:\.[a-z0-9_+%'-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(email);

export async function handle(body,services) {
  const {store,save,send,postal,password,now} = services;
  if (body?.action === 'check') {
    if (typeof body.code!=='string' || body.code.length>32) return response(422);
    const code=normalize(body.code);
    if (!/^RAYS[A-HJ-NP-Z2-9]{8}$/.test(code)) return response(422);
    const ref=await store.get('codes/'+digest(code),{type:'text'});
    return /^RAYS10-[A-F0-9]{12}$/.test(ref||'') ? response(200,{reference:ref}) : response(422);
  }
  if (body?.action!=='request' || body.website || typeof body.email!=='string') return response(422);
  const email=body.email.trim().toLowerCase();
  if (!validEmail(email)) return response(422);
  if (!password || !postal || postal.length>350) return response(503);
  const source=typeof body.source==='string' && body.source.length<=180 && /^\/(?:[a-z0-9-]+\/)*$/.test(body.source) ? body.source : '/';

  // Private lookup cache. The owner's Netlify Forms inbox remains the list
  // of record. Never put an email address in a key or a browser response.
  const key='requests/'+digest(email);
  const existing=await store.getWithMetadata(key,{type:'json'});
  const previous=existing?.data;
  if (previous && now-previous.last<60000) return response(429);
  if (previous && now-previous.start<86400000 && previous.count>=3) return response(429);
  const offer=previous || {reference:reference(),code:newCode(),registered:false};
  if (!previous || now-offer.start>=86400000) { offer.start=now;offer.count=0; }
  offer.count++;
  offer.last=now;
  const lock=await store.setJSON(key,offer,existing ? {onlyIfMatch:existing.etag} : {onlyIfNew:true});
  if (!lock.modified) return response(429);
  const lookup='codes/'+digest(normalize(offer.code));
  const created=await store.set(lookup,offer.reference,{onlyIfNew:true});
  if (!created.modified && await store.get(lookup,{type:'text'})!==offer.reference) {
    throw new Error('Code collision');
  }
  if (!offer.registered) {
    await save(email,source,offer.reference);
    offer.registered=true;
    if (!(await store.setJSON(key,offer,{onlyIfMatch:lock.etag})).modified) throw new Error('Registration conflict');
  }
  // Retries deliver the same code and never create a second offer.
  await send(email,messageFor(offer.code,postal),password);
  return response(200,{ok:true});
}

export default async function handler(request,context) {
  const url=new URL(request.url);
  if (request.method!=='POST') return response(405);
  if (!['https://raysrental.com','https://www.raysrental.com'].includes(url.origin) ||
      context.deploy?.context!=='production' || request.headers.get('origin')!==url.origin) return response(403);
  if (request.headers.get('content-type')?.split(';')[0]!=='application/json') return response(415);
  if (Number(request.headers.get('content-length'))>2048) return response(413);
  let body;
  try {
    const raw=await request.text();
    if (raw.length>2048) return response(413);
    body=JSON.parse(raw);
  } catch { return response(400); }
  try {
    return await handle(body,{
      store:getStore({name:'rays-rental-email-offers',consistency:'strong'}),
      save:record,send:deliver,now:Date.now(),
      postal:Netlify.env.get('RAYS_MAILING_ADDRESS')?.trim(),
      password:Netlify.env.get('RAYS_GMAIL_APP_PASSWORD')?.replace(/\s/g,'')
    });
  } catch {
    // SMTP and Netlify errors can include the address. Never echo or log them.
    console.error('Rental email service could not complete the request.');
    return response(503);
  }
}
