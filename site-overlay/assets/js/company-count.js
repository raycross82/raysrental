(() => {
 const count=document.getElementById('rr-guests'), link=document.getElementById('co-calc');
 const update=()=>{
   const target=new URL(link.href);
   if(count.validity.valid && count.valueAsNumber>0)target.searchParams.set('seats',count.valueAsNumber);
   else target.searchParams.delete('seats');
   link.href=target.pathname+target.search+target.hash;
 };
 count.addEventListener('input',update);
 window.addEventListener('pageshow',update);
 link.addEventListener('click',update);
 update();
})();
