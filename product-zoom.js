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
 dialog.innerHTML='<button type="button" autofocus>×</button><section class="zoom-stage" dir="ltr" tabindex="0"><img alt="" draggable="false"></section><div dir="ltr"><button type="button">‹</button><span aria-live="polite"></span><button type="button">›</button></div>';
 document.body.append(dialog);
 const [close,prev,next]=dialog.querySelectorAll('button'),photo=dialog.querySelector('img'),count=dialog.querySelector('span');
 const stage=photo.parentElement;
 const minus=document.createElement('button'),plus=document.createElement('button');
 minus.textContent='−';plus.textContent='+';
 count.before(minus);count.after(plus);
 const scales=[1,1.6,2.5,4];
 let level=1,drag;
 function resize(){
   if(!dialog.open||!photo.naturalWidth||!photo.complete)return;
   const w=stage.clientWidth,h=stage.clientHeight;
   const ratio=Math.min(w/photo.naturalWidth,h/photo.naturalHeight)*scales[level];
   const x=(stage.scrollLeft+w/2)/Math.max(w,stage.scrollWidth);
   const y=(stage.scrollTop+h/2)/Math.max(h,stage.scrollHeight);
   photo.style.width=Math.round(photo.naturalWidth*ratio)+'px';
   photo.style.height=Math.round(photo.naturalHeight*ratio)+'px';
   stage.scrollLeft=stage.scrollWidth*x-w/2;
   stage.scrollTop=stage.scrollHeight*y-h/2;
   minus.disabled=level===0;plus.disabled=level===scales.length-1;
 }
 function change(amount){
   level=Math.max(0,Math.min(scales.length-1,level+amount));
   resize();
 }
 minus.onclick=()=>change(-1);plus.onclick=()=>change(1);
 photo.onload=resize;
 new ResizeObserver(resize).observe(stage);
 stage.onpointerdown=e=>{
   if(e.pointerType!=='mouse'||e.button!==0)return;
   drag=[e.clientX+stage.scrollLeft,e.clientY+stage.scrollTop];
   stage.setPointerCapture(e.pointerId);
 };
 stage.onpointermove=e=>{
   if(!drag)return;
   stage.scrollLeft=drag[0]-e.clientX;stage.scrollTop=drag[1]-e.clientY;
 };
 stage.onlostpointercapture=()=>{drag=null};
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
   photo.style.width='1px';photo.style.height='1px';
   photo.src=main.src;
   photo.alt=main.alt;resize();
   const index=list.findIndex(x=>x.src===main.src);
   prev.hidden=next.hidden=list.length<2;
   count.textContent=index<0?'':(index+1)+' / '+list.length;
 }
 trigger.onclick=()=>{
   if(!main.getAttribute('src'))return;
   const he=language()==='he';
   level=1;
   minus.setAttribute('aria-label',he?'הקטנה':'Zoom out');
   plus.setAttribute('aria-label',he?'הגדלה':'Zoom in');
   stage.setAttribute('aria-label',he?'גרירה להזזת התמונה':'Drag to pan');
   dialog.setAttribute('aria-label',he?'תמונות המוצר':'Product images');
   close.setAttribute('aria-label',he?'סגירה':'Close');
   prev.setAttribute('aria-label',he?'תמונה קודמת':'Previous image');
   next.setAttribute('aria-label',he?'תמונה הבאה':'Next image');
   display();
   dialog.showModal();resize();
 };
 close.onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 prev.onclick=()=>display(-1);
 next.onclick=()=>display(1);
 dialog.onkeydown=e=>{
   if(e.key==='+'||e.key==='=')change(1);
   if(e.key==='-')change(-1);
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();display(e.key==='ArrowLeft'?-1:1)}
 };
 let start;
 photo.ontouchstart=e=>{start=stage.scrollWidth<=stage.clientWidth&&e.touches.length===1?e.touches[0]:null};
 photo.ontouchend=e=>{
   if(!start)return;
   const end=e.changedTouches[0],dx=end.clientX-start.clientX;
   if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(end.clientY-start.clientY)*2&&!(window.visualViewport?.scale>1))display(dx<0?1:-1);
   start=null;
 };
}
