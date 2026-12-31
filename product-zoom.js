export const thumbSource=img=>img.dataset.src?new URL(img.dataset.src,document.baseURI).href:img.src;
export function setupZoom(page,language){
 const main=page.querySelector('.product-detail-main');
 const trigger=document.createElement('button');
 trigger.type='button';
 trigger.className='naya-enlarge';
 trigger.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6M10 7v6"/></svg>';
 main.before(trigger);
 trigger.prepend(main);
 const frame=main.closest('.naya-photo-frame');
 if(frame){
   const strip=page.querySelector('.product-detail-thumbs');
   const previous=frame.querySelector('.previous'),forward=frame.querySelector('.next');
   const sync=()=>{
     frame.dataset.multiple=String(strip.querySelectorAll('[data-detail-image]').length>1);
     const he=language()==='he';
     previous.setAttribute('aria-label',he?'תמונה קודמת':'Previous image');
     forward.setAttribute('aria-label',he?'תמונה הבאה':'Next image');
   };
   function step(delta){
     const items=[...strip.querySelectorAll('[data-detail-image]')];
     if(items.length<2)return;
     const index=items.findIndex(item=>item.classList.contains('active'));
     const target=items[(Math.max(0,index)+delta+items.length)%items.length];
     target.click();
     const box=target.getBoundingClientRect(),bounds=strip.getBoundingClientRect();
     if(box.left<bounds.left||box.right>bounds.right)strip.scrollLeft+=box.left-bounds.left+(box.width-bounds.width)/2;
   }
   previous.onclick=()=>step(-1);
   forward.onclick=()=>step(1);
   frame.addEventListener('keydown',event=>{
     if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
     event.preventDefault();
     step(event.key==='ArrowLeft'?-1:1);
   });
   function load(img){
     img.src=img.dataset.src;
     delete img.dataset.src;
   }
   const observer=window.IntersectionObserver&&new IntersectionObserver(entries=>{
     for(const entry of entries){
       if(!entry.isIntersecting||!entry.target.dataset.src)continue;
       observer.unobserve(entry.target);
       load(entry.target);
     }
   },{root:strip,rootMargin:'0px 65px'});
   function refreshStrip(){
     sync();
     observer?.disconnect();
     for(const img of strip.querySelectorAll('img[data-src]')){
       if(observer)observer.observe(img);
       else load(img);
     }
   }
   new MutationObserver(refreshStrip).observe(strip,{childList:true});
   refreshStrip();
   document.addEventListener('naya-language-change',sync);
   sync();
 }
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
 let scale=scales[1],drag;
 function resize(focus){
   if(!dialog.open||!photo.naturalWidth||!photo.complete)return;
   const w=stage.clientWidth,h=stage.clientHeight;
   const ratio=Math.min(w/photo.naturalWidth,h/photo.naturalHeight)*scale;
   const x=focus?.x??(stage.scrollLeft+w/2)/Math.max(w,stage.scrollWidth);
   const y=focus?.y??(stage.scrollTop+h/2)/Math.max(h,stage.scrollHeight);
   photo.style.width=Math.round(photo.naturalWidth*ratio)+'px';
   photo.style.height=Math.round(photo.naturalHeight*ratio)+'px';
   stage.scrollLeft=stage.scrollWidth*x-(focus?.left??w/2);
   stage.scrollTop=stage.scrollHeight*y-(focus?.top??h/2);
   minus.disabled=scale<=1;plus.disabled=scale>=4;
 }
 function change(amount){
   scale=amount>0 ? scales.find(v=>v>scale)??4 : [...scales].reverse().find(v=>v<scale)??1;
   resize();
 }
 minus.onclick=()=>change(-1);plus.onclick=()=>change(1);
 photo.onload=()=>resize();
 new ResizeObserver(()=>resize()).observe(stage);
 stage.style.touchAction='pan-x pan-y';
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
     const i=list.findIndex(x=>thumbSource(x)===photo.src);
     list[(i+step+list.length)%list.length].parentElement.click();
   }
   photo.style.width='1px';photo.style.height='1px';
   photo.src=main.src;
   photo.alt=main.alt;resize();
   const index=list.findIndex(x=>thumbSource(x)===main.src);
   prev.hidden=next.hidden=list.length<2;
   count.textContent=index<0?'':(index+1)+' / '+list.length;
 }
 trigger.onclick=()=>{
   if(!main.getAttribute('src'))return;
   const he=language()==='he';
   scale=scales[1];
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
 bindPinch(stage,photo,[trigger],()=>trigger.click(),()=>scale,(value,focus)=>{
   start=null;
   scale=value;
   resize(focus);
 });
 dialog.addEventListener('close',()=>{if(!dialog.open)photo.removeAttribute('src')});
 photo.ontouchstart=e=>{start=stage.scrollWidth<=stage.clientWidth&&e.touches.length===1?e.touches[0]:null};
 photo.ontouchend=e=>{
   if(!start)return;
   const end=e.changedTouches[0],dx=end.clientX-start.clientX;
   if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(end.clientY-start.clientY)*2&&!(window.visualViewport?.scale>1))display(dx<0?1:-1);
   start=null;
 };
}

// Limit two-finger zoom to the image. Leave page zoom and single-finger scrolling elsewhere intact.
function bindPinch(stage,photo,sources,open,getScale,setScale){
 let pinch;
 function points(touches){
   const [a,b]=touches;
   const box=stage.getBoundingClientRect();
   return {distance:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)),
     left:(a.clientX+b.clientX)/2-box.left,top:(a.clientY+b.clientY)/2-box.top};
 }
 function begin(e){
   if(e.touches.length!==2)return;
   const source=e.target.closest('img');
   const outside=e.currentTarget!==stage;
   if(outside&&(!source?.naturalWidth||!source.closest('.naya-enlarge,.model-gallery,.product-image-wrap')))return;
   e.preventDefault();
   if(outside)open(source);
   const p=points(e.touches);
   const rect=photo.getBoundingClientRect();
   if(!outside&&(!rect.width||!rect.height))return;
   const clamp=v=>Math.max(0,Math.min(1,v));
   pinch={distance:p.distance,scale:getScale(),
     x:outside ? 0.5 : clamp((stage.scrollLeft+p.left-Math.max(0,(stage.clientWidth-rect.width)/2))/rect.width),
     y:outside ? 0.5 : clamp((stage.scrollTop+p.top-Math.max(0,(stage.clientHeight-rect.height)/2))/rect.height)};
 }
 function move(e){
   if(!pinch||e.touches.length!==2)return;
   e.preventDefault();
   const p=points(e.touches);
   setScale(Math.min(4,Math.max(1,pinch.scale*p.distance/pinch.distance)),{...pinch,...p});
 }
 for(const el of [stage,...sources]){
   el.addEventListener('touchstart',begin,{passive:false});
   el.addEventListener('touchmove',move,{passive:false});
   el.addEventListener('touchend',()=>{pinch=null});
   el.addEventListener('touchcancel',()=>{pinch=null});
   el.addEventListener('gesturestart',e=>{
     if(el===stage||e.target.closest('img'))e.preventDefault();
   },{passive:false});
 }
}

export function setupGalleryZoom(){
 const gallery=document.querySelector('#modelGallery .model-gallery');
 const products=document.querySelector('#products');
 if(!gallery&&!products)return;
 const box=document.createElement('div');
 box.className='model-lightbox';
 box.setAttribute('aria-hidden','true');
 box.innerHTML='<button class="model-lightbox-close" type="button" aria-label="סגירת תמונה">×</button><div class="model-stage" dir="ltr"><img alt=""></div>';
 document.body.append(box);
 const stage=box.querySelector('.model-stage'),photo=box.querySelector('img'),close=box.querySelector('button');
 stage.style.cssText='width:100%;height:100%;overflow:auto;display:grid;place-items:safe center;overscroll-behavior:contain;touch-action:pan-x pan-y';
 close.style.zIndex='1';
 let scale=1,overflow;
 function resize(value,focus){
   scale=value;
   if(!photo.complete||!photo.naturalWidth||!box.classList.contains('open'))return;
   const w=stage.clientWidth,h=stage.clientHeight;
   const fit=Math.min(1,920/photo.naturalWidth,w/photo.naturalWidth,h/photo.naturalHeight);
   photo.style.cssText='max-width:none;max-height:none;width:'+Math.round(photo.naturalWidth*fit*scale)+'px;height:auto';
   stage.scrollLeft=focus?stage.scrollWidth*focus.x-focus.left:(stage.scrollWidth-w)/2;
   stage.scrollTop=focus?stage.scrollHeight*focus.y-focus.top:(stage.scrollHeight-h)/2;
 }
 photo.onload=()=>resize(scale);
 new ResizeObserver(()=>resize(scale)).observe(stage);
 function open(image){
   scale=1;
   photo.src=image.currentSrc||image.src;
   photo.alt=image.alt;
   box.classList.add('open');
   box.setAttribute('aria-hidden','false');
   overflow=document.body.style.overflow;
   document.body.style.overflow='hidden';
   resize(1);
 }
 gallery?.addEventListener('click',e=>{if(e.target.matches('img'))open(e.target)});
 box.addEventListener('click',e=>{
   if(e.target!==box&&e.target!==stage&&!close.contains(e.target))return;
   box.classList.remove('open');
   box.setAttribute('aria-hidden','true');
   photo.removeAttribute('src');
   document.body.style.overflow=overflow;
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&box.classList.contains('open'))close.click()});
 bindPinch(stage,photo,[gallery,products].filter(Boolean),open,()=>scale,resize);
}
