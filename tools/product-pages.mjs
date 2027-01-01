import {localImages} from './product-images.mjs';
import {priceBounds,shekelPrice} from '../price-range.js';
import {defaultSummary} from '../seo-summary.js';
import {trail,related,benefits,share} from './shop-sections.mjs';
import {buildCollections} from './collections.mjs';
import {combinedSizeOptions,productVideoSource} from '../product-options.js';
function options(label,key,values){
 if(!values?.length)return '';
 return '<label><select required name="'+key+'" aria-label="'+label+'"><option value="">'+label+'</option>'+values.map(v=>'<option value="'+escape(v)+'">'+escape(String(v).replaceAll('סטנלי סטיל','פלדת אל־חלד'))+'</option>').join('')+'</select></label>';
}
import {createHash} from 'node:crypto';
import {mkdirSync,existsSync,readFileSync,writeFileSync,unlinkSync} from 'node:fs';
import {getProducts} from '../api-module.js';
const read=file=>readFileSync(file,'utf8').replaceAll('\r\n','\n');
const origin='https://naya-jewelry.com/';
const escape=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const catalog=(await getProducts()).filter(p=>p.active);
if(!catalog.length || catalog.some(p=>! /^(?:[a-f\d]{8}-[a-f\d-]{27})$/i.test(p.id)))throw Error('Unexpected catalog');
await localImages(catalog);
const ids=new Set(catalog.map(p=>p.id));
const judaica=p=>['judaica','other'].includes(p.category);
const legacy=p=>'product-'+p.id+'.html';
const routes=existsSync('product-routes.json')?JSON.parse(read('product-routes.json')):{};
const reserved=new Set(Object.values(routes));
for(const p of catalog){
  if(routes[p.id])continue;
  const slug=(p.nameHe||p.nameEn||p.sku).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu,'-').slice(0,75).replace(/^-|-$/g,'')||'naya';
  let file='product-'+slug+'.html';
  if(reserved.has(file))file='product-'+slug+'-'+p.id.slice(0,8)+'.html';
  routes[p.id]=file;
  reserved.add(file);
}
writeFileSync('product-routes.json',JSON.stringify(routes,null,2)+'\n');
const path=p=>routes[p.id];
mkdirSync('p',{recursive:true});
const short=id=>'p/'+id.slice(0,8)+'.html';
if(new Set(Object.keys(routes).map(short)).size!==Object.keys(routes).length)throw Error('Short link collision');
const lookup=Object.fromEntries(catalog.map(p=>[p.id,path(p)]));
const urlPath=p=>encodeURIComponent(path(p));
const home=read('index.html');
function section(start,end){
  const a=home.indexOf(start),b=home.indexOf(end,a);
  if(a<0||b<0)throw Error('Missing store template section '+start);
  return home.slice(a,b);
}
const shell=home
  .replace('collections.css?v=1','collections.css?v=video2')
  .replace('src="store.js?v=range1"','src="store.js?v=product-photos1"')
  .replace(section('<h1 class="seo-h1"','<div class="email-section">'),'<!-- PRODUCT -->\n')
  .replace(section('<section class="faq-section"','<footer class="site-footer">'),'')
  .replace(/<div class="naya-banner"[^>]*><span><\/span><\/div>/,'<a class="compact-brand" href="/"><img src="logo%20trans%20%2001.png" alt="NAYA Fine Jewelry"></a>')
  .replace('<link rel="stylesheet" href="naya-banner.css?v=1">\n','')
  .replace(/<script[^>]*src="gallery-store.js[^>]*><\/script>/,'')
  .replace(/<script[^>]*src="price-safety.js[^>]*><\/script>/,'')
  .replace('accessibility-dialog-fix.js?v=18','accessibility-dialog-fix.js?v=19')
  .replace(section('<title>','<!-- FAVICON'),'<!-- META -->\n<link rel="stylesheet" href="styles.css?v=97">\n')
  .replace(section('<!-- Open Graph -->','<!-- TikTok Pixel'),'')
  .replace('</head>','<link rel="stylesheet" href="product-page.css?v=8"></head>');
const summaries=JSON.parse(read('tools/product-meta.json'));
function summaryFor(p,name,description){
  const saved=summaries[p.id];
  const source=createHash('sha256').update(name+'\n'+description).digest('hex');
  if(saved?.source===source)return saved.summary;
  return defaultSummary(name,description,judaica(p));
}
function page(p){
  const name=p?.nameHe||p?.nameEn||'NAYA';
  const title=escape(p?.seoTitle?.trim()||name+' | NAYA Fine Jewelry');
  const url=p?origin+urlPath(p):'';
  const rawDescription=(p?.descriptionHe||p?.descriptionEn||name).replace(/<[^>]*>/g,' ').replace(/&nbsp;|\s+/g,' ').trim();
  const description=rawDescription.replaceAll('סטנלי סטיל','פלדת אל־חלד');
  const summary=p?.seoDescription?.trim()||(p?summaryFor(p,name,rawDescription).replaceAll('סטנלי סטיל','פלדת אל־חלד'):'');
  const video=p?productVideoSource(p):'';
  const images=(p?.images||[]).map(src=>new URL(src,origin).href).filter(src=>src.startsWith('https://'));
  const bounds=p&&priceBounds(p);
  const schema=p&&{'@context':'https://schema.org','@type':'Product',name,url,description,image:images,sku:p.sku,
    mainEntityOfPage:{'@type':'WebPage','@id':url,url,primaryImageOfPage:{'@type':'ImageObject',url:images[0]}},
    offers:{...(bounds.low===bounds.high?{'@type':'Offer',price:bounds.low}:{'@type':'AggregateOffer',lowPrice:bounds.low,highPrice:bounds.high}),url,priceCurrency:'ILS',availability:'https://schema.org/InStock'}};
  const meta=`<title>${title}</title>`+(p?`
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta name="description" content="${escape(summary)}">
  <meta property="og:type" content="product">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${escape(summary)}">
  <meta property="og:image" content="${escape(images[0]||origin+'logo.webp')}">
  <script type="application/json" id="pagePhotos">${JSON.stringify(p.imageMap).replaceAll('<','\\u003c')}</script>
  <script id="productSchema" type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>`:'<meta name="robots" content="noindex, follow">');
  const body=`<nav class="product-navigation" aria-label="ניווט" data-aria-he="ניווט" data-aria-en="Navigation">
    <a id="productBack" href="${p&&judaica(p)?'/judaica.html':'/'}#products" data-he="חזרה אחורה" data-en="Back">חזרה אחורה</a>
    <a href="/" data-he="דף הבית" data-en="Home">דף הבית</a>
  </nav>
  ${trail(p,url,origin)}
  <main id="productPage" data-share="${p?'/'+short(p.id):''}" data-product="${p?.id||''}">
    <article class="product-detail-card">
      <div class="product-detail-gallery">
        <div class="naya-photo-frame" data-multiple="${images.length>1}">
        <img fetchpriority="high" class="product-detail-main" ${images.length?'src="'+escape(images[0])+'"':''} alt="${escape(name)}">
        <button type="button" class="photo-arrow previous" aria-label="תמונה קודמת"></button>
        <button type="button" class="photo-arrow next" aria-label="תמונה הבאה"></button>
        </div>
        <div class="product-detail-thumbs">${images.map((src,i)=>`<button type="button" data-detail-image="${i}" class="${i===0?'active':''}"><img ${i<2?'src':'data-src'}="${escape(src)}" fetchpriority="low" decoding="async" alt="${escape(name)} ${i+1}"></button>`).join('')}</div>
        <div class="product-detail-video-wrap" style="display:${video?'block':'none'}">
          <video data-source="${escape(video)}" class="product-detail-video" controls playsinline muted preload="none"></video>
          <button class="product-detail-video-preview" type="button"><img ${video?'src="'+escape(images[0])+'"':''} alt=""><span>צפייה בסרטון</span></button>
        </div>
      </div>
      <div class="product-detail-copy">
        <h1>${escape(name)}</h1>
        <div class="product-detail-price" aria-live="polite">${p?shekelPrice(bounds):''}</div>
        <a${p?.category==='rings'?'':' hidden'} class="ring-help" href="/ring-size.html" target="_blank" rel="noopener" data-he="מדריך מידות לטבעות ↗" data-en="Ring size guide ↗">מדריך מידות לטבעות ↗</a>
        <div class="product-detail-options variant-fields">${p?options('בחירת צבע','color',p.colors)+options('בחירת מידה','size',combinedSizeOptions(p)):''}</div>
        <button class="button product-detail-add" type="button" ${p&&p.price>0?'':'disabled'}>הוספה לעגלה</button>
        <div role="status" class="product-status"></div>
        <script>
          // A click during startup waits for the current catalog and price.
          document.querySelector('.product-detail-add').addEventListener('click',event=>{
            const button=event.currentTarget;
            if(button.dataset.ready)return;
            event.stopPropagation();
            button.dataset.pending='true';
            button.setAttribute('aria-busy','true');
            button.textContent=localStorage.getItem('naya_store_language')==='en'?'Checking price…':'בודקים מחיר…';
          });
        </script>
        ${benefits}
        <div class="product-description">${escape(description)}</div>
        ${share(p?origin+short(p.id):'',name)}
      </div>
    </article>
    ${related(p,catalog,path)}
  </main>`;
  const redirect=p?'':`<script>
    const routes=${JSON.stringify(lookup)};
    const params=new URLSearchParams(location.search);
    const key=params.get('id')||params.get('p');
    const matches=Object.keys(routes).filter(id=>id===key||(key?.length===8&&id.startsWith(key)));
    if(matches.length===1)location.replace('/'+routes[matches[0]]);
  </script>`;
  return shell.replace('<!-- META -->',()=>meta+redirect).replace('<!-- PRODUCT -->',()=>body).replace(/^[ \t]+$/gm,'');
}
const previous=read('sitemap.xml');
const dates=new Map([...previous.matchAll(/<loc>[^<]*\/(product-[^/<]+\.html)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map(m=>[m[1],m[2]]));
const today=new Date().toISOString().slice(0,10);
for(const p of catalog){
  const file=path(p),html=page(p);
  if(!dates.has(urlPath(p))||!existsSync(file)||read(file)!==html)dates.set(urlPath(p),today);
  writeFileSync(file,html);
  const destination=origin+urlPath(p);
  const tags=html.match(/<meta property="og:[^>]+>/g).join('\n');
  writeFileSync(short(p.id),`<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>${escape(p.nameHe)} | NAYA</title>
    <link rel="canonical" href="${destination}">${tags}
    <meta http-equiv="refresh" content="0;url=${destination}"></head><body><a href="${destination}">${escape(p.nameHe)}</a></body></html>`);
  if(existsSync(legacy(p))){
    const target=origin+urlPath(p);
    writeFileSync(legacy(p),`<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>${escape(p.nameHe)}</title><link rel="canonical" href="${target}"><meta http-equiv="refresh" content="0;url=${target}"></head><body><a href="${target}">${escape(p.nameHe)}</a></body></html>`);
  }
}
writeFileSync('product.html',page(null));
for(const [id,file] of Object.entries(routes)){
  if(ids.has(id))continue;
  if(/^[a-f0-9]{8}-/.test(id)&&existsSync(short(id)))unlinkSync(short(id));
  for(const old of [file,legacy({id})]){
    if(/^product-[\p{L}\p{N}-]+\.html$/u.test(old)&&existsSync(old))unlinkSync(old);
  }
}
const collections=buildCollections(catalog,origin,path,escape);
const sitemap=previous.replace(/<urlset (?![^>]*xmlns:image)/,'<urlset xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" ').replace(/^.*<loc>https:\/\/naya-jewelry\.com\/category-[a-z]+\.html<\/loc>.*\n/gm,'').replace(/^.*<loc>https:\/\/naya-jewelry\.com\/product-[^/<]+\.html<\/loc>.*\n/gm,'');
writeFileSync('sitemap.xml',sitemap.replace('</urlset>',collections+catalog.map(p=>`  <url><loc>${origin}${urlPath(p)}</loc><lastmod>${dates.get(urlPath(p))}</lastmod>${[...new Set(p.images.filter(Boolean))].map(src=>`<image:image><image:loc>${escape(new URL(src,origin).href)}</image:loc></image:image>`).join('')}</url>`).join('\n')+'\n</urlset>'));
console.log('Published files generated:',catalog.length,'including Judaica/other:',catalog.filter(judaica).length);

