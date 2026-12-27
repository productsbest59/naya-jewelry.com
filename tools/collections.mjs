import {readFileSync,writeFileSync,existsSync,unlinkSync} from 'node:fs';
import {groups,categoryFile,toolbar,navigation} from './shop-sections.mjs';
export function buildCollections(catalog,origin,path,escape){
 const keys=Object.keys(groups).filter(k=>k!=='other'&&(k==='judaica'||k==='earrings'||catalog.some(p=>p.category===k)));
 const categories=keys.filter(k=>k!=='judaica');
 const read=f=>readFileSync(f,'utf8').replaceAll('\r\n','\n');
 const home=read('index.html');
 for(const k of Object.keys(groups)){
   if(k==='other'||keys.includes(k))continue;
   const file=categoryFile(k);
   if(existsSync(file)&&read(file).includes('data-collection='))unlinkSync(file);
 }
 for(const k of ['',...keys]){
  const file=k?categoryFile(k):'index.html';
  let html=k==='judaica'?read(file):home;
  const items=catalog.filter(p=>k==='judaica'?['judaica','other'].includes(p.category):k?p.category===k:!['judaica','other'].includes(p.category));
  const links=items.map(p=>`<a data-page-id="${p.id}" href="/${path(p)}">${escape(p.nameHe)}</a>`).join('\n');
  if(categories.includes(k)){
    const [he,en,description]=groups[k],title=he+' | NAYA Fine Jewelry';
    html=html.replace('<body>',`<body data-collection="${k}">`)
     .replace(/<title>.*?<\/title>/,`<title>${title}</title>`)
     .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*/g,'$1'+description)
     .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*/g,'$1'+title)
     .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]*/g,'$1'+origin+file)
     .replace(/<h1 class="seo-h1"[\s\S]*?<\/h1>/,`<h1 class="collection-title" data-he="${he}" data-en="${en}">${he}</h1>`)
     .replace(/<section class="intro-section">[\s\S]*?<section class="store-toolbar"/,'<section class="store-toolbar"')
     .replace(/<nav class="collection-links"[\s\S]*?<\/nav>/,'');
  }
  html=html.replace(/(?:<nav class="collection-links"[\s\S]*?<\/nav>\s*)?<section class="store-toolbar"[^>]*>[\s\S]*?<\/section>/,
    navigation(keys,k)+'\n<section class="store-toolbar" id="catalog"><input id="search" type="search" placeholder="חיפוש מוצר" aria-label="Search / חיפוש">'+toolbar(keys,k,items)+'</section>')
    .replace(/(<section id="products"[^>]*>)[\s\S]*?<\/section>/,(_,start)=>start+'\n'+links+'\n</section>');
  if(k==='earrings'&&!items.length)html=html.replace('content="index, follow"','content="noindex, follow"');
  writeFileSync(file,k && k!=='judaica'?html.replace(/^[ \t]+$/gm,''):html);
 }
 return categories.filter(k=>catalog.some(p=>p.category===k)).map(k=>`  <url><loc>${origin}${categoryFile(k)}</loc></url>\n`).join('');
}
