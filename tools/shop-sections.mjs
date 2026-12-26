const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const dual=(he,en,tag='span')=>`<${tag} data-he="${esc(he)}" data-en="${esc(en)}">${esc(he)}</${tag}>`;
export const groups={
 necklaces:['שרשראות','Necklaces','שרשראות עם סמלים יהודיים ותליונים ממבחר דגמי נאיה. בחרו את העיצוב והגוון שמתאימים לכם.'],
 rings:['טבעות','Rings','טבעות עם סמלים יהודיים בעיצובים עדינים ובולטים. בדקו את המידות והחומרים המפורטים בכל דגם.'],
 bracelets:['צמידים','Bracelets','גלו את קולקציית הצמידים של נאיה ובחרו צמיד עם משמעות אישית לעצמכם או למתנה.'],
 earrings:['עגילים','Earrings','קולקציית העגילים של נאיה. בחרו דגם לצפייה בתמונות, בחומרים ובאפשרויות ההזמנה.'],
 judaica:['יודאיקה','Judaica'],other:['שונות','Other']
};
export const categoryFile=k=>['other','judaica'].includes(k)?'judaica.html':'category-'+k+'.html';
export function navigation(keys,current){
 return '<nav class="collection-links" aria-label="NAYA">'+['',...keys].map(k=>`<a href="/${k?categoryFile(k):''}#catalog" ${k===current?'aria-current="page"':''}>${dual(...(groups[k]?.slice(0,2)||['כל התכשיטים','All jewelry']))}</a>`).join('')+'</nav>';
}
export function toolbar(keys,current,items){
 const choices=current==='judaica'?['judaica','other'].filter(k=>items.some(p=>p.category===k)):keys.filter(k=>k!=='judaica');
 return `<select id="category" aria-label="Category / קטגוריה"><option value="">כל הקטגוריות</option>${choices.map(k=>`<option value="${k}" ${current===k&&k!=='judaica'?'selected':''}>${groups[k][0]}</option>`).join('')}</select>
 <select id="sortPrice" aria-label="Sort / מיון"><option value="" data-he="מיון לפי מחיר" data-en="Sort by price">מיון לפי מחיר</option><option value="asc" data-he="מהזול ליקר" data-en="Low to high">מהזול ליקר</option><option value="desc" data-he="מהיקר לזול" data-en="High to low">מהיקר לזול</option></select>
 <output id="resultCount"></output>`;
}
export function trail(p,url,origin){
 if(!p)return '';
 const group=groups[p.category],entries=[['דף הבית','Home',origin]];
 if(group)entries.push([...group.slice(0,2),origin+categoryFile(p.category)]);
 entries.push([p.nameHe,p.nameEn||p.nameHe,url]);
 const schema={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:entries.map(([name,,item],i)=>({'@type':'ListItem',position:i+1,name,item}))};
 return `<nav class="crumbs" aria-label="Breadcrumb">${entries.map(([he,en,href],i)=>i===entries.length-1?dual(he,en):`<a href="${href}#catalog">${dual(he,en)}</a>`).join(' <span aria-hidden="true">/</span> ')}</nav><script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>`;
}
export function related(p,catalog,path){
 if(!p)return '';
 const items=catalog.filter(x=>x.id!==p.id&&x.category===p.category).slice(0,3);
 if(!items.length)return '';
 return `<section class="also">${dual('עוד מהקולקציה','More from this collection','h2')}<div>${items.map(x=>`<a href="/${path(x)}"><img loading="lazy" src="${esc(x.images?.[0])}" alt="">${dual(x.nameHe,x.nameEn||x.nameHe)}</a>`).join('')}</div></section>`;
}
export const benefits=`<div class="purchase-info">
${dual('משלוח חינם · אספקה תוך 7–20 ימי עסקים מיום הרכישה','Free shipping · 7–20 business days from purchase','strong')}
${dual('12 חודשי אחריות לפגמי ייצור בלבד, בכפוף לשימוש סביר ולהצגת הוכחת רכישה.','12-month warranty for manufacturing defects only, subject to reasonable use and proof of purchase.')}
<a href="/cancellation.html">${dual('בקשת ביטול בתוך 14 ימים מקבלת המוצר · לתנאי הביטול וההחזרה','Request cancellation within 14 days of receipt · Returns policy')}</a></div>`;
export function share(url,name){
 return `<div class="share-row"><a target="_blank" rel="noopener" id="shareWa" href="https://wa.me/?text=${encodeURIComponent(name+' '+url)}">${dual('שיתוף בוואטסאפ','Share on WhatsApp')}</a><button type="button" id="copyUrl">${dual('העתקת קישור','Copy link')}</button><span role="status" id="copyStatus"></span></div>`;
}
