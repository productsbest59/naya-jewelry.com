const published = new Map(Array.from(document.querySelectorAll('#products [data-page-id]'),
  link => [link.dataset.pageId, link.getAttribute('href')]));
export function productUrl(id) {
  return published.get(String(id)) || '/product.html?id=' + encodeURIComponent(id);
}
