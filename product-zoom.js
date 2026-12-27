export function setupZoom(page,language){
 const main=page.querySelector('.product-detail-main');
 const trigger=document.createElement('button');
 trigger.type='button';
 trigger.className='naya-enlarge';
 trigger.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6M10 7v6"/></svg>';
 main.before(trigger);
 trigger.prepend(main);
 const dialog=document.createElement('dialog');
 dialog.className='naya-viewer';
 dialog.innerHTML='<button type="button" autofocus>×</button><img alt=""><div dir="ltr"><button type="button">‹</button><span aria-live="polite"></span><button type="button">›</button></div>';
 document.body.append(dialog);
 const [close,prev,next]=dialog.querySelectorAll('button'),photo=dialog.querySelector('img'),count=dialog.querySelector('span');
 const label=()=>trigger.setAttribute('aria-label',language()==='he'?'הגדלת תמונה':'Enlarge image');
 label();
 document.addEventListener('naya-language-change',label);
 const thumbs=()=>Array.from(page.querySelectorAll('[data-detail-image] img'));
 function display(step=0){
   const list=thumbs();
   if(step&&list.length){
     const i=list.findIndex(x=>x.src===photo.src);
     list[(i+step+list.length)%list.length].parentElement.click();
   }
   photo.src=main.src;
   photo.alt=main.alt;
   const index=list.findIndex(x=>x.src===main.src);
   count.parentElement.hidden=list.length<2;
   count.textContent=index<0?'':(index+1)+' / '+list.length;
 }
 trigger.onclick=()=>{
   if(!main.getAttribute('src'))return;
   const he=language()==='he';
   dialog.setAttribute('aria-label',he?'תמונות המוצר':'Product images');
   close.setAttribute('aria-label',he?'סגירה':'Close');
   prev.setAttribute('aria-label',he?'תמונה קודמת':'Previous image');
   next.setAttribute('aria-label',he?'תמונה הבאה':'Next image');
   display();
   dialog.showModal();
 };
 close.onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 prev.onclick=()=>display(-1);
 next.onclick=()=>display(1);
 dialog.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();display(e.key==='ArrowLeft'?-1:1)}
 };
 let start;
 photo.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null};
 photo.ontouchend=e=>{
   if(!start)return;
   const end=e.changedTouches[0],dx=end.clientX-start.clientX;
   if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(end.clientY-start.clientY)*2&&!(window.visualViewport?.scale>1))display(dx<0?1:-1);
   start=null;
 };
}
