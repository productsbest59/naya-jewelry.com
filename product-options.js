export const combinedSizeOptions=product=>{const sizes=(product.sizes||[]).filter(Boolean),styles=(product.styles||[]).filter(Boolean);if(!styles.length)return sizes;if(!sizes.length)return styles;if(styles.length===1)return sizes.map(size=>`${size} - ${styles[0]}`);if(styles.length===sizes.length)return sizes.map((size,index)=>`${size} - ${styles[index]}`);return sizes.flatMap(size=>styles.map(style=>`${size} - ${style}`))};

const legacyProductVideos=new Set([1,2,3,5,6,7,11,12,13,16]);
export function productVideoSource(product){
  const uploaded=product.videos?.find(source=>typeof source==='string'&&source.trim());
  if(uploaded)return uploaded;
  if(['judaica','other'].includes(product.category))return '';
  const number=Number(String(product.sku||'').match(/(\d+)$/)?.[1]);
  return legacyProductVideos.has(number)?`products-images/product${String(number).padStart(2,'0')}-video.mp4`:'';
}
