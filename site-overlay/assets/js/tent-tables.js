// Count dining furniture only. Site suitability is an installer decision.
(()=>{
  const box=document.querySelector('[data-seat-count]');
  if(!box)return;
  const diners=document.getElementById('tj-diners');
  const extras=document.getElementById('tj-extra');
  const result=document.getElementById('tj-result');
  const label=(n,word)=>n+' '+word+(n===1?'':'s');
  function calculate(){
    const guests=diners.valueAsNumber,extra=extras.valueAsNumber;
    if(!Number.isInteger(guests)||guests<1||guests>999||!Number.isInteger(extra)||extra<0||extra>99){
      result.textContent='Use whole numbers from 1 to 999 people and 0 to 99 extra tables.';
      return;
    }
    const meals=Math.ceil(guests/6);
    result.textContent=label(meals,'dining table')+' + '+label(extra,'extra table')+' = '+label(meals+extra,'table')+' total. Plan for '+label(guests,'chair')+'.';
  }
  box.addEventListener('input',calculate);
  calculate();
  box.hidden=false;
})();
