// Review-only gallery. Phone layouts are static sketches of the built markup
// with no forms, scripts, tracking, or network navigation inside the sample.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {occasions,plans,pathFor,usd,tentRates} from './tent-plans.mjs';
if (!['deploy-preview','branch-deploy'].includes(process.env.CONTEXT)) process.exit(0);
const images = (p) => `<img src="${p.photo}" alt="">`;
const pages = [
  ['/tent-rentals/','Party tent rentals','Three sizes, sidewalls and event ideas','From '+usd(tentRates['10x20']),images({photo:'/assets/img/tent-planning/tent-on-lawn-1000.webp'})],
  [pathFor('packages'),'Tent packages','Compare five itemized setups',usd(plans[0].total)+' – '+usd(plans.at(-1).total),occasions.map(images).join('')],
  ...occasions.map(p=>[pathFor(p.slug),p.label,p.tent+' tent · '+p.tables+' tables · '+p.chairs+' chairs',usd(p.total),images(p)])
];
const localStyles={};
function phoneSample(path){
  const page=readFileSync('out'+path+'index.html','utf8');
  // Keep the phone sample independent of external stylesheets and web fonts.
  const styles=[...page.matchAll(/<link [^>]*href="(\/assets\/css\/[a-z-]+\.css)[^"]*"[^>]*>/g)].map(m=>m[1]);
  for(const file of styles) localStyles[file]??=readFileSync('out'+file,'utf8');
  const body=page.slice(page.indexOf('<body'),page.indexOf('<footer'))
    .replace(/<script[\s\S]*?<\/script>/g,'').replace(/<form[\s\S]*?<\/form>/g,'')
    .replace(/ onclick="[^"]*"/g,'').replace('id="rr-saving-bar" hidden','id="rr-saving-bar"');
  return {styles,body};
}
const snapshots=pages.map(p=>phoneSample(p[0]));
const gallery=`<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>Ray’s Rentals | Backyard tent previews</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<style>
*{box-sizing:border-box}body,h1,h2,p,figure{margin:0}body{font:16px/1.48 system-ui;color:#15263c;background:#f7f5ef}
header{background:#0e1c30;color:#fff;padding:35px 0 65px}main,header>div{width:min(1110px,92%);margin:auto}
header span{font-size:12px;font-weight:700;color:#eed29a;letter-spacing:2.5px;text-transform:uppercase}
h1,h2{font:normal clamp(36px,4.2vw,56px)/1.12 Georgia,serif;letter-spacing:-.035em;margin:10px 0}
h1 em{color:#fad38f}header p{color:#d5deea;font-size:15px}
main{margin-top:-36px;padding-bottom:34px}section{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
article{background:white;border-radius:16px;overflow:hidden;box-shadow:0 6px 21px #1e273411;border:1px solid #14213c13;display:flex;flex-direction:column}
figure{aspect-ratio:1.62;overflow:hidden;display:grid;gap:3px;background:#14213c}
figure.multi{grid-template:repeat(2,minmax(0,1fr))/repeat(2,minmax(0,1fr))}
img{width:100%;height:100%;object-fit:cover;display:block}
article>div{padding:17px 20px 20px;display:flex;flex-direction:column;flex:1}
h2{font-size:clamp(24px,2.1vw,29px);margin:0 0 6px}article p{font-size:14px;color:#4f6076;margin-bottom:12px}
a{color:#142942;text-decoration:none}a:hover h2{text-decoration:underline;text-underline-offset:4px}
b{display:block;font-weight:750;margin-top:auto;margin-bottom:14px;color:#182e46;font-size:19px}
nav{display:flex;gap:10px;align-items:center}nav a,button{padding:11px 15px;cursor:pointer;font:650 14px system-ui;border-radius:9px;min-height:43px;border:0}
nav a{background:#134f85;color:white}button{background:#ecf1f6;color:#183957}button:hover,nav a:hover{background:#1e3757;color:white}
footer{margin:24px 0 5px;color:#4f6076;font-size:14px}
dialog{border:0;border-radius:16px;color:#132940;padding:11px;background:#fff;max-width:95vw}dialog::backdrop{background:#0a1429ce}
dialog nav{margin-bottom:10px;justify-content:space-between}iframe{display:block;width:390px;height:min(78vh,844px);border:0;border-radius:8px}
@media(max-width:960px){section{grid-template-columns:1fr 1fr;gap:16px}}
@media(max-width:680px){section{grid-template-columns:1fr}header{padding-top:25px}button{display:none}nav a{width:100%;text-align:center}header span{font-size:10px}main{max-width:440px}}
</style></head><body><header><div><span>Ray’s Rentals &nbsp; / &nbsp; Design preview</span>
<h1>Backyard <em>tent rentals</em></h1><p>Six pages to review. Open any page to try its quote options. These changes are separate from the live website.</p></div></header>
<main><section>${pages.map(([path,name,desc,price,photo],i)=>`<article data-review="${i}">
<a href="${path}" aria-label="Open ${name}"><figure class="${i===1?'multi':'single'}">${photo}</figure></a>
<div><a href="${path}"><h2>${name}</h2></a><p>${desc}</p><b>${price}</b>
<nav><a href="${path}">Open page ↗</a><button type="button" data-phone="${i}">Phone layout</button></nav></div></article>`).join('')}</section>
<footer>Daily rental estimates include tent installation. Delivery and optional furniture setup are separate. The images show styling ideas. Décor is excluded.</footer></main>
<dialog aria-label="Phone layout"><nav><strong>Phone layout</strong><a href="/tent-rentals/">Open page ↗</a><button type="button">Close</button></nav><div id="sample"></div></dialog>
<script src="/preview/tent-rentals/layouts.js" defer></script></body></html>`;
const layouts=`'use strict';
const samples=${JSON.stringify({localStyles,snapshots}).replaceAll('<','\\u003c')};
const panel=document.querySelector('dialog');
document.querySelectorAll('[data-phone]').forEach(b=>b.onclick=()=>{
  panel.querySelector('a').href=b.closest('article').querySelector('a').href;
  const data=samples.snapshots[Number(b.dataset.phone)];
  const css=data.styles.map(path=>samples.localStyles[path]).join(' ');
  const frame=document.createElement('iframe');
  frame.setAttribute('sandbox','');
  frame.title='Phone layout sample';
  frame.tabIndex=-1;
  frame.srcdoc='<!doctype html><html lang="en"><head><meta charset="utf-8"><style>'+css+
    ' a,button,input,select,textarea{pointer-events:none}</style></head>'+data.body+'</body></html>';
  panel.showModal();
  document.getElementById('sample').replaceChildren(frame);
});
panel.querySelector('button').onclick=()=>panel.close();
panel.addEventListener('close',()=>document.getElementById('sample').replaceChildren());
`;
mkdirSync('out/preview/tent-rentals',{recursive:true});
writeFileSync('out/preview/tent-rentals/index.html',gallery);
writeFileSync('out/preview/tent-rentals/layouts.js',layouts);
