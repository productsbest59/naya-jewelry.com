import {defaultSummary} from './seo-summary.js';
export function createSeo(form){
 const field=name=>form.elements.namedItem(name);
 const title=field('seoTitle'),description=field('seoDescription');
 let current,autoTitle,autoDescription,saved;
 const value=k=>field(k).value.trim();
 function refresh(){
   const name=value('nameHe')||value('nameEn');
   const raw=['descriptionHe','descriptionEn'].map(k=>form.querySelector('[data-rich-field="'+k+'"] .rich-editor').innerHTML.trim()).find(Boolean)||name;
   const plain=raw.replace(/<[^>]*>/g,' ').replace(/&nbsp;|\s+/g,' ').trim();
   if(autoTitle)title.value=name?name+' | NAYA Fine Jewelry':'';
   if(autoDescription)description.value=name?(saved?.sourceText===name+'\n'+plain?saved.summary:defaultSummary(name,plain,['judaica','other'].includes(value('category')))).replaceAll('סטנלי סטיל','פלדת אל־חלד'):'';
   form.querySelector('#seoCount').textContent=title.value.length+' תווים בכותרת, '+description.value.length+' בתיאור';
   form.querySelector('#seoHeading').textContent=title.value||'NAYA Fine Jewelry';
   form.querySelector('#seoSnippet').textContent=description.value;
 }
 form.addEventListener('input',e=>{
   if(e.target===title)autoTitle=false;
   if(e.target===description)autoDescription=false;
   refresh();
 });
 form.querySelector('#seoReset').onclick=()=>{autoTitle=autoDescription=true;refresh()};
 const meta=fetch('tools/product-meta.json').then(r=>r.json()).catch(()=>({}));
 return {
   async open(product){
     current=product;saved=null;
     autoTitle=!product?.seoTitle;autoDescription=!product?.seoDescription;
     refresh();
     if(!product)return;
     const row=(await meta)[product.id];
     if(!row||!crypto.subtle)return;
     const name=product.nameHe||product.nameEn;
     const plain=(product.descriptionHe||product.descriptionEn||name).replace(/<[^>]*>/g,' ').replace(/&nbsp;|\s+/g,' ').trim();
     const sourceText=name+'\n'+plain;
     const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sourceText));
     if(current===product&&Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')===row.source){
       saved={sourceText,summary:row.summary};refresh();
     }
   },
   data:()=>({seoTitle:autoTitle?null:title.value.trim()||null,seoDescription:autoDescription?null:description.value.trim()||null,seoTags:value('seoTags')||null})
 };
}
