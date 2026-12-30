import {productUrl} from './product-links.js?v=2';
const productPage=document.querySelector('#productPage');
import {setupZoom} from './product-zoom.js?v=2';
const shortId=new URLSearchParams(location.search).get('p');
let pageId=productPage && (productPage.dataset.product || new URLSearchParams(location.search).get('id'));
const backLink=document.querySelector('#productBack');
if(backLink && document.referrer && new URL(document.referrer).origin===location.origin && history.length>1){
  backLink.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    history.back();
  });
}
import {usdAmount as calculateUsd,selectedPrice,priceTotals,FALLBACK_USD_ILS_RATE,validRate} from './supabase/functions/shared/pricing.js?v=1';
const productsEl=document.querySelector('#products'),searchEl=document.querySelector('#search'),categoryEl=document.querySelector('#category'),drawer=document.querySelector('#cartDrawer');
const storeScope=document.body.dataset.storeScope==='non-jewelry'?'non-jewelry':'jewelry';
const requestedCategory=document.body.dataset.collection||new URLSearchParams(location.search).get('category')||'';
if(categoryEl&&requestedCategory&&[...categoryEl.options].some(option=>option.value===requestedCategory))categoryEl.value=requestedCategory;
const CART_KEY='naya_new_store_cart_v2',RATE_KEY='naya_usd_ils_rate';let products=[],productsLoaded=false,cart=JSON.parse(localStorage.getItem(CART_KEY)||'{}'),language=localStorage.getItem('naya_store_language')||'he',usdRate=Number(localStorage.getItem(RATE_KEY))||null,promotionEnabled=true;
import('./api-module.js?v=product-check1').then(async api=>{
  const catalog=await api.getProducts();
  const id=productPage?.dataset.product;
  if(id&&!catalog.some(item=>item.id===id&&item.active)){
    const current=await api.getPublishedProduct(id);
    if(current?.active&&current.id===id)return [...catalog.filter(item=>item.id!==id),current];
  }
  return catalog;
}).then(remote=>{products=(productPage||remote.length?remote:NayaCatalog.get()).map(mergeProductSizes);if(productPage&&!pageId&&/^[a-f0-9]{8}$/.test(shortId)){
 const hits=products.filter(p=>p.id.startsWith(shortId));
 if(hits.length===1)pageId=hits[0].id;
}
productsLoaded=true;renderProducts();renderCart()}).catch(()=>{if(productPage){const button=productPage.querySelector('.product-detail-add');if(!button)return;button.disabled=true;button.removeAttribute('aria-busy');button.textContent=t('add');productPage.querySelector('.product-status').textContent=language==='he'?'לא ניתן לטעון אפשרויות רכישה כרגע. נסו לרענן את הדף.':'Unable to load purchase options. Please refresh.';return}products=NayaCatalog.get().map(mergeProductSizes);productsLoaded=true;renderProducts();renderCart()});
import('./api-module.js?v=seo1').then(api=>api.getPromotionSettings()).then(settings=>{promotionEnabled=settings.enabled;renderCart()}).catch(()=>{promotionEnabled=true;renderCart()});
const languageButton=document.querySelector('#langToggle');
document.querySelector('#checkout').addEventListener('click',e=>{e.stopImmediatePropagation();location.href='checkout.html'},true);
const text={he:{shop:'התכשיט שלך מחכה לך',sub:'החנות החדשה של Naya - סביבת בדיקה פרטית',search:'חיפוש מוצר',all:'כל הקטגוריות',necklaces:'שרשראות',rings:'טבעות',bracelets:'צמידים',color:'צבע',size:'מידה',style:'אפשרות',choose:'נא לבחור',add:'הוספה לעגלה',empty:'לא נמצאו מוצרים',cart:'סל הקניות',remove:'הסרה',total:'סה״כ',emptyCart:'הסל עדיין ריק',checkout:"המשך לצ'ק אאוט",notice:'מצב בדיקה - לא מתבצע חיוב',continueShopping:'חזרה לחנות',lang:'English'},en:{shop:'Find your perfect jewelry',sub:'The new Naya store - private test environment',search:'Search products',all:'All categories',necklaces:'Necklaces',rings:'Rings',bracelets:'Bracelets',color:'Color',size:'Size',style:'Option',choose:'Please choose',add:'Add to cart',empty:'No products found',cart:'Shopping cart',remove:'Remove',total:'Estimated total',emptyCart:'Your cart is empty',checkout:'Continue to checkout',notice:'English checkout is charged in USD through PayPal.',continueShopping:'Continue Shopping',lang:'עברית'}};
const t=key=>text[language][key];
const usdAmount=(amount,product)=>calculateUsd(amount,product,usdRate||FALLBACK_USD_ILS_RATE);
const usdPrice=p=>usdAmount(p.price,p);
const money=(amount,product)=>{if(language==='he')return `${Number(amount).toLocaleString('he-IL')} ש״ח`;const usd=usdAmount(amount,product);return usd!==null?`$${usd.toFixed(2)}`:'$--'};
const optionTranslations={'זהב':'Gold','צבע זהב':'Gold','מוזהב':'Gold','כסף':'Silver','כסוף':'Silver','צבע כסף':'Silver','מוכסף':'Silver','רוז גולד':'Rose Gold','זהב ורוד':'Rose Gold','שחור':'Black','לבן':'White','כחול':'Blue','אדום':'Red','ירוק':'Green','קצר':'Short','קצרה':'Short','ארוך':'Long','ארוכה':'Long','קטן':'Small','קטנה':'Small','בינוני':'Medium','בינונית':'Medium','גדול':'Large','גדולה':'Large','מתכוונן':'Adjustable','מתכווננת':'Adjustable','נשים':'Women','גברים':'Men'};
const optionText=value=>{const raw=String(value).trim();if(raw==='סטנלי סטיל כסוף')return language==='en'?'Silver-tone stainless steel':'פלדת אל־חלד בגוון כסף';if(language!=='en')return raw;return optionTranslations[raw]||raw.replace(/מילימטרים/g,'millimeters').replace(/מילימטר/g,'millimeter').replace(/ס\s*["״']?\s*מ/g,'cm').replace(/מ\s*["״']?\s*מ/g,'mm').replace(/קצרה|קצר/g,'Short').replace(/ארוכה|ארוך/g,'Long').replace(/קטנה|קטן/g,'Small').replace(/בינונית|בינוני/g,'Medium').replace(/גדולה|גדול/g,'Large').replace(/מתכווננת|מתכוונן/g,'Adjustable')};
const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const productImageAlt=(product,index=0)=>{const name=language==='he'?product.nameHe:product.nameEn;if(index===0)return name;return language==='he'?`${name} – תמונה ${index+1}`:`${name} – image ${index+1}`};
const variantSelect=(label,name,values)=>values?.length?`<label><select name="${name}" required aria-label="${escapeHtml(label)}"><option value="" selected>${escapeHtml(label)}</option>${values.map(v=>`<option value="${escapeHtml(v)}">${escapeHtml(optionText(v))}</option>`).join('')}</select></label>`:'';
import {combinedSizeOptions,productVideoSource} from './product-options.js';
function mergeProductSizes(product){return {...product,sizes:combinedSizeOptions(product),styles:[]}}
products=products.map(mergeProductSizes);
const imageForColor=(product,color)=>{const index=(product.imageColors||[]).findIndex(value=>value===color);return index>=0?product.images[index]:product.images[0]};
const promotionBox=document.createElement('div');promotionBox.id='cartPromotion';promotionBox.className='cart-promotion';document.querySelector('#cartLines').after(promotionBox);
const promotionFor=prices=>priceTotals(prices,promotionEnabled);
const promotionMessage=promo=>language==='he'?(promo.rate===1?'המבצע הופעל: המוצר החמישי במתנה - הזול מביניהם! 🎁':promo.rate===.5?'המבצע הופעל: המוצר הרביעי ב 50% הנחה - הזול מביניהם! 🎉':'בקניית 3 פריטים קבל את המוצר הרביעי ב 50% הנחה - הזול מביניהם. בקניית 4 פריטים קבל את החמישי במתנה - הזול מביניהם!'):(promo.rate===1?'Offer applied: the fifth item is free - the cheapest item! 🎁':promo.rate===.5?'Offer applied: the fourth item is 50% off - the cheapest item! 🎉':'Buy 3 items and get the fourth at 50% off - the cheapest item. Buy 4 items and get the fifth free - the cheapest item!');
const cleanDescription=value=>{const template=document.createElement('template');const source=String(value||'').replaceAll('סטנלי סטיל','פלדת אל־חלד');template.innerHTML=/<\/?[a-z][^>]*>/i.test(source)?source:source.replace(/\r?\n/g,'<br>');template.content.querySelectorAll('*').forEach(node=>{if(!['BR','B','STRONG','I','EM','U','UL','OL','LI','A','P','DIV'].includes(node.tagName)){node.replaceWith(...node.childNodes);return}[...node.attributes].forEach(attribute=>{if(!(node.tagName==='A'&&attribute.name==='href'))node.removeAttribute(attribute.name)});if(node.tagName==='A'&&!/^https?:\/\//i.test(node.getAttribute('href')||''))node.removeAttribute('href')});return template.innerHTML};
async function loadRate(){try{const api=await import('./api-module.js?v=seo1'),data=await api.getPayPalConfig();if(validRate(data.usd_ils_rate)){usdRate=Number(data.usd_ils_rate);localStorage.setItem(RATE_KEY,String(usdRate));if(language==='en'){if(!productPage)renderProducts();
else if(productsLoaded){
  const p=products.find(item=>item.active && item.id===pageId);
  const choice=Object.fromEntries([...productPage.querySelectorAll('select')].map(el=>[el.name,el.value]));
  if(p)productPage.querySelector('.product-detail-price').textContent=money(selectedPrice(p,choice),p);
}
renderCart();}}}catch{}}
function applyLanguage(){document.documentElement.lang=language;document.documentElement.dir=language==='he'?'rtl':'ltr';if(searchEl){searchEl.placeholder=t('search');categoryEl.options[0].text=t('all');for(const [value,he,en] of [['necklaces','שרשראות','Necklaces'],['rings','טבעות','Rings'],['bracelets','צמידים','Bracelets'],['earrings','עגילים','Earrings'],['judaica','יודאיקה','Judaica'],['other','שונות','Other']]){const option=[...categoryEl.options].find(o=>o.value===value);if(option)option.text=language==='he'?he:en;}}document.querySelector('.drawer-head h2').textContent=t('cart');document.querySelector('#checkout').textContent=t('checkout');document.querySelector('.notice').textContent=t('notice');renderProducts();renderCart()}
// Returning from a product can restore a cached catalog with an outdated cart.
window.addEventListener('naya:return', refreshAfterReturn);
window.addEventListener('pageshow',event=>{ if(event.persisted) refreshAfterReturn(); });
function refreshAfterReturn(){
  cart=JSON.parse(localStorage.getItem(CART_KEY)||'{}');
  const saved=localStorage.getItem('naya_store_language')||'he';
  if(saved!==language){
    if(typeof window.applyLang==='function')window.applyLang(saved);
    language=saved;
    applyLanguage();
  }else renderCart();
}
function saveCart(){localStorage.setItem(CART_KEY,JSON.stringify(cart));renderCart()}
function renderProducts(){
  if(productPage){
    if(!productsLoaded)return;
    const product=products.find(p=>p.active && p.id===pageId);
    if(!product){
      document.querySelector('meta[name="robots"]').content='noindex, follow';
      document.querySelector('#productSchema')?.remove();
      productPage.textContent=language==='he'?'המוצר אינו זמין':'Product unavailable';
      return;
    }
    if(['judaica','other'].includes(product.category))backLink.href='/judaica.html#products';
    openProduct(product);
    if(!productPage.dataset.share){
      document.title=productPage.querySelector('h1').textContent+' | NAYA Fine Jewelry';
      updateShare();
    }
    return;
  }
if(!productsLoaded){if(productsEl.querySelector('[data-page-id]'))return;productsEl.innerHTML=`<div class="empty">${language==='he'?'טוען מוצרים...':'Loading products...'}</div>`;return}const q=searchEl.value.trim().toLowerCase(),cat=categoryEl.value,isNonJewelry=product=>['judaica','other'].includes(product.category),inStore=product=>storeScope==='non-jewelry'?isNonJewelry(product):!isNonJewelry(product);const list=products.filter(p=>p.active&&inStore(p)&&(!cat||p.category===cat)&&(!q||p.nameHe.toLowerCase().includes(q)||p.nameEn.toLowerCase().includes(q)||p.sku.toLowerCase().includes(q)||(p.seoTags||"").toLowerCase().includes(q)));
const sort=document.getElementById('sortPrice')?.value;
if(sort)list.sort((a,b)=>(sort==='asc'?1:-1)*(a.price-b.price));
const count=document.getElementById('resultCount');
if(count)count.textContent=language==='he'?(list.length===1?'מוצר אחד':list.length+' מוצרים'):(list.length===1?'1 product':list.length+' products');
productsEl.innerHTML=list.length?list.map(p=>`<article class="product" data-product="${p.id}"><a class="product-image-wrap" style="display:block" href="${productUrl(p.id,p)}"><img src="${p.images[0]}" alt="${escapeHtml(productImageAlt(p))}" loading="lazy"><span class="product-info-badge" aria-hidden="true">i</span></a><div class="product-body"><h2><a style="color:inherit;text-decoration:none" href="${productUrl(p.id,p)}">${escapeHtml(language==="he"?p.nameHe:p.nameEn||p.nameHe)}</a></h2><div class="variant-fields">${variantSelect(t('color'),'color',p.colors)}${variantSelect(t('size'),'size',p.sizes)}</div><div class="price-row"><div class="card-prices">${p.regularPrice>p.price?`<span class="old">${money(p.regularPrice,p)}</span>`:''}<span class="price">${money(p.price,p)}</span></div><button type="button" class="product-cart-add add" data-id="${p.id}" aria-label="${t('add')}" title="${t('add')}"><svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h3l3 14h13M7 9h9M24 13l-2 3H9"/><circle cx="11" cy="23" r="1.3"/><circle cx="21" cy="23" r="1.3"/><path d="M22 3v8M18 7h8"/></svg><span class="product-cart-count" hidden aria-hidden="true"></span></button></div></div></article>`).join(''):`<div class="empty" style="grid-column:1/-1;text-align:center;width:100%;box-sizing:border-box">${cat==='earrings'&&!q?(language==='he'?'קולקציית העגילים תעלה בקרוב':'Our earring collection is coming soon'):t('empty')}</div>`;updateProductCartCounts()}
function renderCart(){updateProductCartCounts();
  for(const item of Object.values(cart)){const product=products.find(p=>p.id===item.productId);if(product&&Number(item.price)===0)item.price=selectedPrice(product,item)}
  const validItems=Object.entries(cart).map(([key,item])=>({key,item,product:products.find(product=>product.id===item.productId)})).filter(line=>line.product);
  document.querySelector('#cartLines').innerHTML=validItems.map(({key,item,product})=>{const safeKey=escapeHtml(key),choices=[item.color,item.size,item.style].filter(Boolean).map(optionText).join(' | '),price=Number(item.price??product.price);return `<div class="cart-line"><img src="${item.image||product.images[0]}" alt="${escapeHtml(productImageAlt(product))}"><div><strong>${language==='he'?product.nameHe:product.nameEn}</strong>${choices?`<small><br>${choices}</small>`:''}<div>${money(price,product)}</div><div class="qty"><button data-action="minus" data-key="${safeKey}">−</button><span>${item.qty}</span><button data-action="plus" data-key="${safeKey}">+</button></div></div><button class="remove" data-action="remove" data-key="${safeKey}">${t('remove')}</button></div>`}).join('')||`<div class="empty">${t('emptyCart')}</div>`;
  const pricesIls=[],pricesUsd=[];for(const {item,product} of validItems){const ils=Number(item.price??product.price),usd=usdAmount(ils,product)||0;for(let i=0;i<item.qty;i++){pricesIls.push(ils);pricesUsd.push(usd)}}
  const promoIls=promotionFor(pricesIls),promoUsd=promotionFor(pricesUsd),subtotalIls=promoIls.subtotal,subtotalUsd=promoUsd.subtotal,totalIls=promoIls.total,totalUsd=promoUsd.total,count=pricesIls.length;
  promotionBox.hidden=!promotionEnabled;promotionBox.innerHTML=promotionEnabled?`<strong>${promotionMessage(language==='he'?promoIls:promoUsd)}</strong>${promoIls.discount?`<span>${language==='he'?`חסכת ${promoIls.discount.toLocaleString('he-IL')} ש״ח`:`You saved $${promoUsd.discount.toFixed(2)}`}</span>`:''}`:'';
  if(productsLoaded)document.querySelector('#cartCount').textContent=count;document.querySelector('#cartTotal').innerHTML=(promotionEnabled&&promoIls.discount?`<small>${language==='he'?'סכום לפני הנחה':'Subtotal'}: ${language==='he'?`${subtotalIls.toLocaleString('he-IL')} ש״ח`:`$${subtotalUsd.toFixed(2)}`}</small><small class="discount">${language==='he'?'הנחת מבצע':'Offer discount'}: −${language==='he'?`${promoIls.discount.toLocaleString('he-IL')} ש״ח`:`$${promoUsd.discount.toFixed(2)}`}</small>`:'')+`<span>${t('total')}</span><span>${language==='he'?`${totalIls.toLocaleString('he-IL')} ש״ח`:`$${totalUsd.toFixed(2)}`}</span>`;document.querySelector('#checkout').disabled=!count
}

// Only these legacy jewelry videos actually exist in the repository.
function openProduct(p){
 const guide=productPage.querySelector('.ring-help');
 if(guide){
   guide.hidden=p.category!=='rings';
   guide.textContent=language==='he'?guide.dataset.he:guide.dataset.en;
 }
 const selections=Object.fromEntries([...productPage.querySelectorAll('select')].map(x=>[x.name,x.value]));
 const originalPrice=productPage.querySelector('.product-detail-price').textContent;
 const beforeImage=productPage.querySelector('.product-detail-main').getAttribute('src');
 const button=productPage.querySelector('.product-detail-add');
 const pending=button.dataset.pending;
 delete button.dataset.pending;
 button.dataset.ready='true';
 button.removeAttribute('aria-busy');
 const images=p.images?.filter(Boolean)||[],main=productPage.querySelector('.product-detail-main'),thumbs=productPage.querySelector('.product-detail-thumbs'),video=productPage.querySelector('.product-detail-video'),videoWrap=productPage.querySelector('.product-detail-video-wrap'),videoPreview=productPage.querySelector('.product-detail-video-preview'),previewImage=videoPreview.querySelector('img');main.src=images[0]||'';main.alt=productImageAlt(p);thumbs.innerHTML=images.map((src,i)=>`<button class="${i===0?'active':''}" data-detail-image="${i}"><img src="${src}" alt="${escapeHtml(productImageAlt(p,i))}"></button>`).join('');const videoSrc=productVideoSource(p);
 const playing=!video.paused;video.muted=true;video.defaultMuted=true;video.poster=images[0]||'';previewImage.src=images[0]||'';previewImage.alt=language==='he'?`סרטון של ${p.nameHe}`:`Video of ${p.nameEn}`;videoPreview.querySelector('span').textContent=language==='he'?'צפייה בסרטון':'Watch video';const videoName=language==='he'?`סרטון הדגמה של ${p.nameHe}`:`Demonstration video of ${p.nameEn||p.nameHe}`;video.setAttribute('aria-label',videoName);video.title=videoName;videoPreview.setAttribute('aria-label',language==='he'?`צפייה בסרטון של ${p.nameHe}`:`Watch the video of ${p.nameEn||p.nameHe}`);videoPreview.hidden=playing;videoWrap.style.display=videoSrc?'block':'none';if(!playing){video.removeAttribute('src');video.load();}video.dataset.source=videoSrc;if(!videoSrc)video.removeAttribute('poster');video.onerror=()=>{videoWrap.style.display='none';video.removeAttribute('src')};productPage.querySelector('h1').textContent=language==='he'?p.nameHe:p.nameEn||p.nameHe;productPage.querySelector('.product-detail-price').textContent=money(p.price,p);productPage.querySelector('.product-description').innerHTML=cleanDescription(language==='he'?(p.descriptionHe||''):(p.descriptionEn||p.descriptionHe||''));productPage.querySelector('.product-detail-options').innerHTML=variantSelect(t('color'),'color',p.colors)+variantSelect(t('size'),'size',p.sizes);productPage.querySelector('.product-detail-add').textContent=t('add');productPage.dataset.product=p.id;
  button.disabled=!(p.price>0);
  for(const select of productPage.querySelectorAll('select')){
    if(selections[select.name])select.value=selections[select.name];
  }
  const current=Object.fromEntries([...productPage.querySelectorAll('select')].map(x=>[x.name,x.value]));
  const selected=selectedPrice(p,current);
  productPage.querySelector('.product-detail-price').textContent=money(selected,p);
  if(current.color)main.src=imageForColor(p,current.color);
  else if(beforeImage&&[...thumbs.querySelectorAll('img')].some(img=>img.src===new URL(beforeImage,location.href).href))main.src=beforeImage;
  for(const thumb of thumbs.children)thumb.classList.toggle('active',thumb.querySelector('img').src===main.src);
  if(pending){
    if(!button.disabled&&Number(originalPrice.split(' ')[0])===selected&&language==='he')button.click();
    else productPage.querySelector('.product-status').textContent=language==='he'?'נא לבדוק את המחיר המעודכן ולאשר שוב.':'Please review the current price and confirm.';
  }
  document.title=productPage.querySelector('h1').textContent+' | NAYA Fine Jewelry';
}
productPage?.addEventListener('click',e=>{
 const preview=e.target.closest('.product-detail-video-preview');if(preview){const video=productPage.querySelector('.product-detail-video');if(!video.dataset.source)return;preview.hidden=true;video.muted=true;if(!video.getAttribute('src'))video.src=video.dataset.source;video.play().catch(()=>{preview.hidden=false});return}const add=e.target.closest('.product-detail-add');if(add){const p=products.find(x=>x.id===productPage.dataset.product),selects=[...productPage.querySelectorAll('.product-detail-options select')];if(requireOptions(selects))return;const choice=Object.fromEntries(selects.map(s=>[s.name,s.value])),key=[p.id,choice.color,choice.size,choice.style].filter(Boolean).join('::');cart[key]??={productId:p.id,qty:0,...choice,price:selectedPrice(p,choice),image:imageForColor(p,choice.color)};cart[key].qty+=1;saveCart();drawer.classList.add('open');return}const thumb=e.target.closest('[data-detail-image]');if(thumb){const selected=thumb.querySelector('img'),main=productPage.querySelector('.product-detail-main');main.src=selected.src;main.alt=selected.alt;productPage.querySelectorAll('[data-detail-image]').forEach(x=>x.classList.toggle('active',x===thumb));return}});
productsEl?.addEventListener('click',e=>{const b=e.target.closest('.add');if(!b){if(e.target.closest('select,a,label'))return;const card=e.target.closest('[data-product]');if(card)location.assign(productUrl(card.dataset.product,products.find(p=>p.id===card.dataset.product)));return}const card=b.closest('[data-product]'),p=products.find(x=>x.id===b.dataset.id),selects=[...card.querySelectorAll('select')];if(requireOptions(selects))return;const choice=Object.fromEntries(selects.map(s=>[s.name,s.value])),key=[p.id,choice.color,choice.size,choice.style].filter(Boolean).join('::');cart[key]??={productId:p.id,qty:0,...choice,price:selectedPrice(p,choice),image:imageForColor(p,choice.color)};cart[key].qty+=1;saveCart();drawer.classList.add('open')});
document.querySelector('#cartLines').addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const {key,action}=b.dataset,item=cart[key];if(action==='plus')item.qty+=1;if(action==='minus')item.qty=Math.max(item.qty-1,0);if(action==='remove'||item.qty===0)delete cart[key];saveCart()});
productsEl?.addEventListener('change',event=>{const select=event.target.closest('.variant-fields select');if(!select)return;const card=select.closest('[data-product]'),product=products.find(item=>item.id===card?.dataset.product),choice=Object.fromEntries([...card.querySelectorAll('.variant-fields select')].map(item=>[item.name,item.value])),image=card?.querySelector('.product-image-wrap>img');if(product&&image&&select.name==='color')image.src=imageForColor(product,select.value);if(product)card.querySelector('.price').textContent=money(selectedPrice(product,choice),product)});
productPage?.addEventListener('change',event=>{const select=event.target.closest('.product-detail-options select');if(!select||!productsLoaded)return;const product=products.find(item=>item.id===productPage.dataset.product),choice=Object.fromEntries([...productPage.querySelectorAll('.product-detail-options select')].map(item=>[item.name,item.value])),src=product&&imageForColor(product,choice.color);if(src&&select.name==='color'){productPage.querySelector('.product-detail-main').src=src;productPage.querySelectorAll('[data-detail-image]').forEach(button=>button.classList.toggle('active',button.querySelector('img').src===new URL(src,location.href).href))}if(product)productPage.querySelector('.product-detail-price').textContent=money(selectedPrice(product,choice),product)});
document.addEventListener('naya-language-change',event=>{language=event.detail;localStorage.setItem('naya_store_language',language);applyLanguage()});searchEl?.addEventListener('input',renderProducts);document.getElementById('sortPrice')?.addEventListener('change',renderProducts);
categoryEl?.addEventListener('change',()=>{
 if(storeScope==='non-jewelry'){renderProducts();return}
 location.assign((categoryEl.value?'/category-'+categoryEl.value+'.html':'/')+'#catalog');
});
document.querySelector('#cartButton').onclick=()=>drawer.classList.add('open');document.querySelector('#closeCart').onclick=()=>drawer.classList.remove('open');document.querySelector('#checkout').onclick=()=>alert(language==='he'?'העגלה והסכום מוכנים. חיבור התשלום יופעל לאחר העברת מסוף טרנזילה.':'The cart and total are ready. Payment will be enabled after the Tranzila terminal is transferred.');applyLanguage();loadRate();
const modelLightbox=document.createElement('div');modelLightbox.className='model-lightbox';modelLightbox.setAttribute('aria-hidden','true');modelLightbox.innerHTML='<button class="model-lightbox-close" type="button" aria-label="סגירת תמונה">×</button><img alt="">';document.body.append(modelLightbox);document.querySelector('#modelGallery')?.addEventListener('click',event=>{const image=event.target.closest('.model-gallery img');if(!image)return;const lightboxImage=modelLightbox.querySelector('img');lightboxImage.src=image.src;lightboxImage.alt=image.alt;modelLightbox.classList.add('open');modelLightbox.setAttribute('aria-hidden','false');document.body.style.overflow='hidden'});modelLightbox.addEventListener('click',event=>{if(event.target===modelLightbox||event.target.closest('.model-lightbox-close')){modelLightbox.classList.remove('open');modelLightbox.setAttribute('aria-hidden','true');modelLightbox.querySelector('img').removeAttribute('src');document.body.style.overflow=''}});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&modelLightbox.classList.contains('open'))modelLightbox.querySelector('.model-lightbox-close').click()});

document.addEventListener('change',event=>{const select=event.target.closest('.variant-fields select');if(!select)return;if(select.value)select.removeAttribute('aria-invalid');const container=select.closest('[data-product]');const product=products.find(p=>p.id===(container?.dataset.product));if(!product)return;container.querySelector('.choice-message')?.remove();const choices=Object.fromEntries([...container.querySelectorAll('.variant-fields select')].map(s=>[s.name,s.value]));const priceEl=container.querySelector('.product-detail-price')||container.querySelector('.price');if(priceEl)priceEl.textContent=money(selectedPrice(product,choices),product)});
function updateProductCartCounts(){
  const counts=new Map();
  for(const item of Object.values(cart)){const qty=Number(item.qty)||0;counts.set(String(item.productId),(counts.get(String(item.productId))||0)+qty)}
  productsEl?.querySelectorAll('.product-cart-add').forEach(button=>{
    const qty=counts.get(button.dataset.id)||0,badge=button.querySelector('.product-cart-count');
    if(!badge)return;
    badge.textContent=String(qty);badge.hidden=qty<=0;
    const label=t('add')+(qty>0?(language==='he'?`, ${qty} בעגלה`:`, ${qty} in cart`):'');
    button.setAttribute('aria-label',label);button.title=label;
  });
}

function requireOptions(selects){
  const missing=selects.filter(select=>!select.value);
  if(!missing.length)return false;
  const fields=missing[0].closest('.variant-fields');
  fields.parentElement.querySelector('.choice-message')?.remove();
  const message=document.createElement('div');
  message.className='choice-message';
  message.setAttribute('role','alert');
  const he=language==='he';
  const labels=missing.map(select=>select.name==='color'?(he?'צבע':'color'):(he?'מידה':'size'));
  message.textContent=he?'יש לבחור '+labels.join(' ו')+' לפני ההוספה לסל.':'Please select '+labels.join(' and ')+' before adding to cart.';
  fields.after(message);
  for(const select of missing)select.setAttribute('aria-invalid','true');
  missing[0].focus();
  return true;
}

function shareLink(){
  if(productPage?.dataset.share)return new URL(productPage.dataset.share,location.origin).href;
  return pageId?location.origin+'/product.html?p='+pageId.slice(0,8):location.href;
}
function updateShare(){
 const wa=document.getElementById('shareWa');
 if(wa)wa.href='https://wa.me/?text='+encodeURIComponent((productPage.querySelector('h1')?.textContent||'NAYA')+' '+shareLink());
}
const copyUrl=document.getElementById('copyUrl');
copyUrl?.addEventListener('click',async()=>{
  const link=shareLink();
  const status=document.getElementById('copyStatus');
  try{
    await navigator.clipboard.writeText(link);
    status.textContent=language==='he'?'הקישור הועתק':'Link copied';
  }catch{window.prompt(language==='he'?'העתקת קישור':'Copy link',link)}
});
if(productPage){
 setupZoom(productPage,()=>language);
 updateShare();
 document.addEventListener('naya-language-change',updateShare);
}
