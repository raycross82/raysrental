// Equipment counts, not venue plans. Produce sharp, screen-reader-labelled
// layouts for the three guides where a photo cannot show the calculation.
export function diagram(key) {
 const examples={
  chairs:['150 seats in rows','Ten rows of 15 chairs, grouped in five-seat blocks','One example · 150 chairs, no tables'],
  fair:['20 employers','Four groups of five booths. Two check-in tables at the entrance','22 tables · 40 exhibitor chairs'],
  buffet:['120 lunch guests','Twenty dining tables with six chairs each, plus five service tables','25 tables · 120 chairs']
 };
 if(!examples[key])return '';
 const [name,alt,caption]=examples[key];
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const rect=(x,y,w,h,color,r=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
 const seat=(x,y)=>rect(x,y,12,10,'#155f57');
 const table=(x,y)=>rect(x,y,60,22,'#18354d');
 const station=(x,y)=>rect(x,y,60,22,'#c88723');
 let shapes='';
 if(key==='chairs'){
   shapes=repeat(150,i=>seat(33+(i%15)*23+Math.floor(i%15/5)*32,18+Math.floor(i/15)*25));
 }else{
   const expo=key==='fair';
   shapes=repeat(20,i=>{
     const x=24+(i%5)*86, y=24+Math.floor(i/5)*61;
     return table(x,y)+(expo?seat(x+11,y-13)+seat(x+37,y-13):
       repeat(3,j=>seat(x+6+18*j,y-13)+seat(x+6+18*j,y+25)));
   })+repeat(expo?2:5,i=>station((expo?143:24)+i*(expo?106:86),265));
 }
 return `<figure class="co-diagram"><div><strong>${name}</strong><svg viewBox="0 0 452 ${key==='chairs'?270:302}" role="img" aria-label="${alt}">${shapes}</svg>
 <div class="co-key"><span>Chair</span>${key==='chairs'?'':'<span>Table</span><span>'+(key==='fair'?'Check-in':'Service')+'</span>'}</div></div>
 <figcaption>${caption} · Count illustration, not to scale</figcaption></figure>`;
}
