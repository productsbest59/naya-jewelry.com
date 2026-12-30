// Run from the site root with node tools/journal.mjs after editing the bilingual articles.
import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8').replaceAll('\r',''),save=(f,s)=>writeFileSync(f,s)
const base='https://naya-jewelry.com/',home=read('blog.html')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const dual=([h,e],tag='span')=>`<${tag} data-he="${esc(h)}" data-en="${esc(e)}">${esc(h)}</${tag}>`
const routes=JSON.parse(read('product-routes.json'))
const listings=read('index.html')+read('judaica.html')
function product(prefix){
 const id=Object.keys(routes).find(id=>id.startsWith(prefix))
 const card=listings.split('data-page-id="'+id+'"')[1]?.split('</article>')[0]
 if(!card)throw Error('Choose an active product instead of '+prefix)
 const [_,he,en]=card.match(/data-he="([^"]+)" data-en="([^"]+)"/)
 return {url:'/'+routes[id],img:new URL(card.match(/<img src="([^"]+)"/)[1].replaceAll('&amp;','&'),base).href,he,en}
}
const posts=['articles','jewelry'].flatMap(f=>read('tools/'+f+'.txt').trim().split('\n#\n')).map(block=>{
 const [[slug,group,refs],title,desc,...body]=block.split('\n').map(x=>x.split('|'))
 if(body.length!==6||[title,desc,...body].some(pair=>pair.length!==2)||/[–—]/.test(block))throw Error(slug)
 const items=refs.split(' ').map(product)
 return {slug,group,title,desc,body,items,img:base+'journal-covers/'+slug+'.jpg'}
})
const guide={slug:'ring-size',title:['מדריך מידות לטבעות','Ring size guide'],desc:['מדדו קוטר פנימי של טבעת או היקף אצבע במילימטרים, חשבו מידה אמריקאית משוערת והשוו בטבלת המידות לפני בחירת טבעת בנאיה.','Measure a ring or finger in millimeters, estimate a US size and compare it with the chart.'],img:base+'journal-covers/ring-size.jpg'}
const index={slug:'blog',title:['תכשיטים ויודאיקה','Jewelry and Judaica'],desc:['מדריכים לבחירת תכשיטים ויודאיקה, רעיונות למתנות לחנוכת בית ולבר מצווה, וסיפורים מאחורי הסמלים שתענדו או שתכניסו הביתה.','Explore jewelry and Judaica, meaningful gifts and the stories behind familiar symbols.'],img:base+'journal-covers/journal.jpg'}
const tag=p=>dual(p.group==='home'?['יודאיקה','Judaica']:['תכשיטים','Jewelry'])
const card=p=>`<a class="story" data-section="${p.group}" href="/${p.slug}.html"><img loading="lazy" width="1200" height="630" src="${esc(p.img)}" alt=""><div><small>${tag(p)}</small>${dual(p.title,'h2')}${dual(p.desc,'p')}<b>${dual(['לקריאת הכתבה','Read article'])} ‹</b></div></a>`
const sizeLink=`<a class="gold" href="/ring-size.html">${dual(['מדריך מידות לטבעות','Ring size guide'])}</a>`
const crumb=`<nav class="trail"><a href="/">${dual(['דף הבית','Home'])}</a> / <a href="/blog.html">${dual(['הבלוג','Journal'])}</a></nav>`
const homeButton=`<a href="/">${dual(['לדף הבית','Home'])}</a>`
const backBlog=`<a href="/blog.html">${dual(['חזרה לבלוג','Back to journal'])}</a>`
const footer=read('index.html').match(/<footer class="site-footer">[\s\S]*?<\/footer>/)[0]
 .replace('href="#" onclick="openContactPopup(); return false;"','href="/#contactPopupOpen"')
const shop=`<a class="gold" href="/category-rings.html#catalog">${dual(['לקולקציית הטבעות','Shop rings'])}</a>`
function landing(){
 return `<header class="intro"><small>NAYA JOURNAL</small>${dual(index.title,'h1')}${dual(index.desc,'p')}${sizeLink}</header>
 <nav class="tabs">${[['all','הכל','All'],['home','יודאיקה','Judaica'],['jewelry','תכשיטים','Jewelry']].map(([key,h,e])=>`<button type="button" data-tab="${key}" aria-pressed="${key==='all'}">${dual([h,e])}</button>`).join('')}</nav>
 <div class="stories">${posts.map(card).join('\n')}</div><div class="actions">${homeButton}</div>`
}
function article(p){
 const related=posts.filter(a=>a!==p&&a.group===p.group).sort((a,b)=>Number(b.items.some(i=>p.items.some(x=>x.url===i.url)))-Number(a.items.some(i=>p.items.some(x=>x.url===i.url)))).slice(0,2)
 return `${crumb}<article><header class="cover"><div><small>${tag(p)}</small>${dual(p.title,'h1')}${dual(p.desc,'p')}</div><img src="${esc(p.img)}" alt="${p.items[0].he} • ${p.items[1].he}" fetchpriority="high"></header>
 <div class="copy">${p.body.map((pair,i)=>dual(pair,i%2?'p':'h2')).join('\n')}
 <div class="actions"><button type="button" class="share">${dual(['שיתוף הכתבה','Share article'])}</button> <span role="status"></span></div></div></article>
 <section>${dual(['מתוך הקולקציה','From the collection'],'h2')}<div class="picks">${p.items.map(i=>`<a href="${i.url}"><img src="${esc(i.img)}" loading="lazy" alt=""><span data-he="${i.he}" data-en="${i.en}">${i.he}</span></a>`).join('')}</div></section>
 <section>${dual(['עוד בבלוג','Keep reading'],'h2')}<div class="stories more">${related.map(card).join('')}</div></section>
 <div class="actions"><a class="gold" href="/blog.html">${dual(['חזרה לבלוג','Back to journal'])}</a>${p.group==='home'?'<a href="/judaica.html#catalog">'+dual(['לחנות היודאיקה','Shop Judaica'])+'</a>':sizeLink}<a href="/#catalog">${dual(['לחנות התכשיטים','Shop jewelry'])}</a>${homeButton}</div>`
}
const sizes=[44.2,45.5,46.8,48,49.3,50.6,51.9,53.1,54.4,55.7,57,58.3,59.5,60.8,62.1,63.4,64.6,65.9,67.2,68.5,69.7]
function ruler(){
 return `<section id="ruler" class="ruler"><h2>${dual(['סרגל מדידה לטבעת','On-screen ring ruler'])}</h2>
 ${dual(['שלב 1. הצמידו סרגל אמיתי למסך והזיזו את המחוון עד שהקו בין שתי השנתות חופף בדיוק ל-5 ס״מ. אין למדוד לפני הכיול.','Step 1. Hold a physical ruler to the screen. Adjust until the marks are exactly 5 cm apart. Calibrate before measuring.'],'p')}
 <div class="scale"><div class="reference"></div></div>
 <label>${dual(['כיול אורך הקו','Adjust line length'])}<input id="calibrate" type="range" min="70" max="510" step="0.5" value="189"></label>
 <button type="button" id="confirmScale" class="gold">${dual(['וידאתי שהקו באורך 5 ס״מ','Line matches 5 cm'])}</button>
 <div id="measureRing" hidden>
 ${dual(['שלב 2. הניחו טבעת על העיגול. התאימו את העיגול לפתח הפנימי כך ששולי העיגול יגעו בטבעת מבפנים, בלי לכלול את המתכת.','Step 2. Place your ring on the circle. Adjust until the circle fills the opening up to the inside edge, excluding the metal.'],'p')}
 <div class="disk"></div>
 <label>${dual(['התאמת הקוטר','Adjust diameter'])}<input id="ringRange" type="range" min="14.1" max="22.2" step="0.1" value="17.3"></label>
 <div dir="ltr"><button type="button" id="less">− 0.1 mm</button> <strong id="reading" aria-live="polite"></strong> <button type="button" id="more">+ 0.1 mm</button></div>
 <button class="gold" id="useReading" type="button">${dual(['העברה למחשבון','Use in calculator'])}</button></div>
 <p class="caution">${dual(['התוצאה משוערת בלבד. שינוי זום, סיבוב מסך או מעבר למכשיר אחר מחייבים כיול מחדש. ייתכנו הבדלים בין יצרנים ודגמים. אין התחייבות לדיוק של מילימטר.','Estimates only. Recalibrate after zooming, rotating or switching devices. Manufacturers and models vary. Millimeter accuracy cannot be guaranteed.'])}</p>
 <div class="actions">${backBlog}${homeButton}</div>
 </section>`
}


function calculator(){
 const caution=dual(['המידות להכוונה בלבד. ייתכנו הבדלים בין יצרנים, דגמים ורוחבי טבעת, וגם במדידה ביתית יש טווח טעות. אין התחייבות לדיוק של מילימטר או להתאמה מלאה.','Sizes are estimates. Manufacturers, designs, band widths and home measurements vary. Millimeter accuracy and a perfect fit cannot be guaranteed.'])
 return `${crumb}<div class="sizing"><small>NAYA • SIZE GUIDE</small>${dual(guide.title,'h1')}
 <form id="measure">
 <div class="tabs"><button type="button" data-method="diameter" aria-pressed="true">${dual(['טבעת קיימת','Existing ring'])}</button><button type="button" data-method="finger" aria-pressed="false">${dual(['היקף אצבע','Finger'])}</button></div>
 <div class="method"><svg viewBox="0 0 140 100" aria-hidden="true"><circle cx="70" cy="50" r="42"/><circle cx="70" cy="50" r="35"/><path d="M35 50h70m-7-5 7 5-7 5m-56-10-7 5 7 5"/></svg>${dual(['בחרו טבעת שיושבת בנוח על אותה אצבע. הניחו אותה על סרגל ומדדו בקו ישר דרך המרכז, משפה פנימית לשפה פנימית, בלי עובי המתכת.','Use a ring that fits the same finger. Measure straight through its center from inner edge to inner edge, excluding the metal.'],'p')}</div>
 <div class="method" hidden><svg viewBox="0 0 140 100" aria-hidden="true"><path d="M47 95V27a23 23 0 0 1 46 0v23m0 18v27M34 50q35 9 72 0v18q-36 9-72 0zM47 44q-23 4-7 8m53-8q22 2 10 7M43 53v8m10-6v5m10-4v7m10-7v5m10-6v8m10-10v6"/></svg>${dual(['כרכו רצועת נייר סביב בסיס האצבע בלי להדק. סמנו את נקודת המפגש, פרשו ומדדו עד לסימון בסרגל. ודאו שהטבעת תוכל לעבור גם מעל מפרק האצבע.','Wrap paper around the base of your finger without tightening it. Mark the overlap, lay it flat and measure to the mark. Allow room for your knuckle.'],'p')}</div>
 <label for="millimeters">${dual(['קוטר פנימי במ״מ','Inside diameter in mm'])}</label>
 <div class="entry"><input id="millimeters" inputmode="decimal" dir="ltr" placeholder="17.3" autocomplete="off" required><button class="gold">${dual(['חישוב מידה','Calculate'])}</button></div>
 <output for="millimeters" aria-live="polite"></output>
 <p class="caution">${caution}</p></form>${ruler()}
 ${dual(['איך לקרוא את המידה בדף המוצר?','How to read the product size'],'h2')}
 ${dual(['אם מצוין היקף במ״מ, השוו אותו לעמודת ההיקף. השתמשו בעמודת US רק כשהדגם מסומן במידות אמריקאיות. מספרים כמו 1 עד 8 עשויים להיות קוד של היצרן. אם השיטה לא מצוינת, בררו איתנו לפני ההזמנה.','Compare a circumference in mm with the circumference column. Use US sizes only for models marked as US. Numbers such as 1 to 8 may be manufacturer codes. If the system is unclear, check with us before ordering.'],'p')}
 <table><caption>${dual(['טבלת המרה משוערת לטבעות','Approximate ring size chart'])}</caption><thead><tr><th>US</th><th>${dual(['קוטר פנימי במ״מ','Diameter (mm)'])}</th><th>${dual(['היקף במ״מ','Circumference (mm)'])}</th></tr></thead><tbody>${sizes.map((c,i)=>`<tr><td>${3+i/2}</td><td>${(c/Math.PI).toFixed(1)}</td><td>${c.toFixed(1)}</td></tr>`).join('')}</tbody></table>
 <p class="caution">${caution}</p><div class="actions">${shop}${backBlog}${homeButton}</div></div>`
}


const urls=[index,guide,...posts]
const publisher={'@type':'Organization',name:'NAYA Fine Jewelry',url:base}
for(const p of urls){
 const file=p.slug+'.html',url=base+file,isPost=posts.includes(p)
 const title=(p===index?'בלוג נאיה | מדריכי תכשיטים, יודאיקה ומתנות':p===guide?'מדריך מידות לטבעות | מחשבון קוטר והיקף אצבע':p.title[0])+' | NAYA'
 const info={'@type':isPost?'BlogPosting':p===index?'Blog':'WebPage',url,name:title,description:p.desc[0],image:p.img,inLanguage:'he',publisher}
 if(isPost)Object.assign(info,{headline:p.title[0],author:publisher,mainEntityOfPage:url,isPartOf:{'@type':'Blog',url:base+'blog.html'}})
 if(p===index)info.blogPost=posts.map(a=>({'@type':'BlogPosting',url:base+a.slug+'.html',headline:a.title[0]}))
 const crumbs=[['דף הבית',''],...(p!==index?[['הבלוג','blog.html']]:[]),[p===index?'הבלוג':p.title[0],file]]
 const schema={'@context':'https://schema.org','@graph':[info,{'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:base+path}))}]}
 const meta=`<title>${esc(title)}</title>
 <meta name="description" content="${esc(p.desc[0])}">
 <meta name="robots" content="index, follow, max-image-preview:large">
 <link rel="canonical" href="${url}">
 <meta property="og:url" content="${url}">
 <meta property="og:type" content="${isPost?'article':'website'}">
 <meta property="og:locale" content="he_IL">
 <meta property="og:site_name" content="NAYA Fine Jewelry">
 <meta name="twitter:card" content="summary_large_image">
 ${Object.entries({title,description:p.desc[0],image:p.img}).map(([k,v])=>`<meta property="og:${k}" content="${esc(v)}"><meta name="twitter:${k}" content="${esc(v)}">`).join('\n ')}
 <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
 `
 const main=`<div class="container">
 <a class="naya-banner" href="/" aria-label="NAYA Fine Jewelry"><span></span></a>
 <main class="journal">${p===index?landing():isPost?article(p):calculator()}</main>
 </div>
 `
 const html=home.replace(/<title>[\s\S]*?<link rel="icon"/,()=>meta+'<link rel="icon"')
 .replace(/<div class="container">[\s\S]*?<footer class="site-footer"/,()=>main+'<footer class="site-footer"')
 .replace(/<footer class="site-footer">[\s\S]*?<\/footer>/,()=>footer)
 if(!html.includes('class="journal"')||html.split('rel="canonical"').length!==2)throw Error(file)
 save(file,html)
}
const sitemap=read('sitemap.xml').split('\n').filter(line=>!urls.some(p=>line.includes('<loc>'+base+p.slug+'.html</loc>'))).join('\n')
save('sitemap.xml',sitemap.replace('</urlset>',urls.map(p=>`  <url><loc>${base}${p.slug}.html</loc></url>`).join('\n')+'\n</urlset>'))


// Keep the links in the static menu in sync with the editorial index.
const menuGroup=(key,label)=>`<details><summary>${dual(label)}</summary>${posts.filter(p=>p.group===key).map(p=>`<a href="/${p.slug}.html">${dual(p.title)}</a>`).join('\n')}</details>`
const directory=`<details class="menu-social journal-nav">
 <summary>${dual(['הבלוג','Blog'])}</summary>
 <a href="/blog.html">${dual(['כל הכתבות','All articles'])}</a>
 ${menuGroup('home',['יודאיקה','Judaica'])}
 ${menuGroup('jewelry',['תכשיטים','Jewelry'])}
</details><!-- journal-end -->`
for(const file of readdirSync('.').filter(f=>f.endsWith('.html'))){
 const page=read(file)
 if(!page.includes('class="size-shortcut"'))continue
 const updated=page.replace(/<nav class="main-menu-links"[\s\S]*?<\/nav>/,nav=>nav
 .replace(/<details class="menu-social journal-nav">[\s\S]*?<!-- journal-end -->\s*/,'')
 .replace(/<a href="\/?blog.html"[^>]*>.*?<\/a>/g,'')
 .replace('<details class="menu-social">',()=>directory+'\n      <details class="menu-social">'))
 if(page!==updated)save(file,updated)
}
