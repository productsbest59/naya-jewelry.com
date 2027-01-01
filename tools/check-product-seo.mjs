import {readFileSync,statSync} from 'node:fs';
import assert from 'node:assert/strict';
const xml=readFileSync('sitemap.xml','utf8');
const unescape=s=>s.replaceAll('&amp;','&');
let count=0;
for(const [,page,body] of xml.matchAll(/<url><loc>(https:\/\/[^/]+\/product-[^<]+)<\/loc>(.*?)<\/url>/gs)){
  const html=readFileSync(decodeURIComponent(new URL(page).pathname.slice(1)),'utf8');
  const data=[...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(m=>JSON.parse(m[1])).find(s=>s['@type']==='Product');
  assert(data,page);
  const primary=data.image[0];
  assert(primary&&data.mainEntityOfPage.primaryImageOfPage.url===primary,page);
  assert.equal(unescape(html.match(/property="og:image" content="([^"]+)/)[1]),primary,page);
  assert.equal(new URL(unescape(html.match(/class="product-detail-main" src="([^"]+)/)[1]),page).href,primary,page);
  const photos=[...body.matchAll(/<image:loc>(.*?)<\/image:loc>/g)].map(m=>unescape(m[1]));
  assert.deepEqual(photos,[...new Set(data.image)],page);
  for(const src of photos){
    const url=new URL(src);
    assert(!url.hostname.endsWith('.supabase.co'),page);
    if(url.origin===new URL(page).origin)assert(statSync(decodeURIComponent(url.pathname.slice(1))).size>0,page);
  }
  const offer=data.offers;
  assert((offer.price??offer.lowPrice)>0&&offer.priceCurrency==='ILS',page);
  assert(['https://schema.org/InStock','https://schema.org/OutOfStock'].includes(offer.availability),page);
  if(offer.availability.endsWith('OutOfStock'))console.warn('Unavailable',data.sku);
  count++;
}
assert(count>0);
console.log('Product SEO verified:',count);
