const published = new Map(Array.from(document.querySelectorAll('#products [data-page-id]'),
  link => [link.dataset.pageId, link.getAttribute('href')]));
export function productUrl(id,product) {
  const path=published.get(String(id));
  if(path)return path;
  const name=product?.nameHe||product?.nameEn;
  if(!name)return '/product.html?id='+encodeURIComponent(id);
  const slug=name.normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,'-').slice(0,75);
  return '/product.html?name='+encodeURIComponent(slug)+'&p='+encodeURIComponent(id.slice(0,8));
}
