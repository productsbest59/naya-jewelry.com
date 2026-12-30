import {defaultSummary} from './seo-summary.js';
const categories={necklaces:'שרשראות, שרשרת, necklace',rings:'טבעות, טבעת, ring',bracelets:'צמידים, צמיד, bracelet',earrings:'עגילים, עגיל, earrings',judaica:'יודאיקה, judaica',other:'יודאיקה, judaica'};
const terms=[
 [/מג[ןנ]י? דוד|star of david/i,'מגן דוד, star of david'],
 [/שמע ישראל/,'שמע ישראל, shema israel, shema yisrael'],
 [/חמסה/,'חמסה, hamsa'],[/מזוז/,'בית מזוזה, מזוזה, בתי מזוזה, mezuzah'],
 [/תפילת הדרך/,'תפילת הדרך, travel prayer'],[/קידוש/,'כוס קידוש, גביע קידוש, kiddush cup'],
 [/ברכת הבית/,'ברכת הבית, home blessing'],[/כיפה|כיפת /,'כיפה, כיפות, kippah'],
 [/מנורת|מנורה/,'מנורה, menorah'],[/זירקון|זירקונים/,'זירקון, זירקונים, zircon'],
 [/פלדת אל חלד|נירוסטה|סטנלי סטיל|stainless steel/i,'פלדת אל חלד, נירוסטה, stainless steel'],
 [/כסף סטרלינג|sterling silver/i,'כסף סטרלינג, sterling silver'],
 [/מתכוונ[נן]/,'מתכוונן, מתכווננת, adjustable'],[/עגילים צמודים|עגילי[ם]? [^ ]+ צמודים/,'עגילים צמודים, studs'],
 [/עגילי חישוק|עגילים חישוק/,'עגילי חישוק, hoop earrings']
];
function suggest(name,category,description){
 const clean=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const text=clean(name+' '+description);
 const words=clean(name).split(' ').filter(w=>w.length>2&&!['עבור','בצבע','בגוון','משולב','בעיצוב','כולל','מתאים'].includes(w));
 const phrases=terms.filter(([re])=>re.test(text)).map(([,tags])=>tags);
 return [...new Set([categories[category],...phrases,...words].filter(Boolean).join(', ').split(', '))].join(', ');
}
export function createSeo(form){
 const field=name=>form.elements.namedItem(name);
 const title=field('seoTitle'),description=field('seoDescription');
 let current,autoTitle,autoDescription,autoTags,saved;
 const tags=field('seoTags');
 const value=k=>field(k).value.trim();
 function refresh(){
   const name=value('nameHe')||value('nameEn');
   const raw=['descriptionHe','descriptionEn'].map(k=>form.querySelector('[data-rich-field="'+k+'"] .rich-editor').innerHTML.trim()).find(Boolean)||name;
   const plain=raw.replace(/<[^>]*>/g,' ').replace(/&nbsp;|\s+/g,' ').trim();
   if(autoTitle)title.value=name?name+' | NAYA Fine Jewelry':'';
   if(autoTags)tags.value=suggest([value('nameHe'),value('nameEn')].join(' '),value('category'),plain);
   if(autoDescription)description.value=name?(saved?.sourceText===name+'\n'+plain?saved.summary:defaultSummary(name,plain,['judaica','other'].includes(value('category')))).replaceAll('סטנלי סטיל','פלדת אל־חלד'):'';
   form.querySelector('#seoCount').textContent=title.value.length+' תווים בכותרת, '+description.value.length+' בתיאור';
   form.querySelector('#seoHeading').textContent=title.value||'NAYA Fine Jewelry';
   form.querySelector('#seoSnippet').textContent=description.value;
 }
 form.addEventListener('input',e=>{
   if(e.target===tags)autoTags=false;
   if(e.target===title)autoTitle=false;
   if(e.target===description)autoDescription=false;
   refresh();
 });
 form.querySelector('#seoReset').onclick=()=>{autoTitle=autoDescription=true;refresh()};
 form.querySelector('#tagsReset').onclick=()=>{autoTags=true;refresh()};
 const meta=fetch('tools/product-meta.json').then(r=>r.json()).catch(()=>({}));
 return {
   async open(product){
     current=product;saved=null;
     autoTags=!product?.seoTags?.trim();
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
   draft:()=>({seoTitle:autoTitle?null:title.value,seoDescription:autoDescription?null:description.value,seoTags:autoTags?null:tags.value}),
   data:()=>({seoTitle:autoTitle?null:title.value.trim()||null,seoDescription:autoDescription?null:description.value.trim()||null,seoTags:value('seoTags')||null})
 };
}
