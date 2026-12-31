import {combinedSizeOptions} from './product-options.js';
import {selectedPrice} from './supabase/functions/shared/pricing.js?v=1';

// Enumerate the same choices the storefront allows, including base-price fallbacks.
export function priceBounds(product,choice={},convert=Number){
  const colors=product.colors?.length?product.colors:[''];
  const sizes=combinedSizeOptions(product);
  const complete=(!colors[0]||choice.color)&&(!sizes.length||choice.size);
  if(complete||!product.variants?.length){
    const value=convert(selectedPrice(product,choice));
    return {low:value,high:value};
  }
  let low=Infinity,high=-Infinity;
  for(const color of colors)for(const size of sizes.length?sizes:['']){
    const value=convert(selectedPrice(product,{color,size}));
    low=Math.min(low,value);
    high=Math.max(high,value);
  }
  return {low,high};
}

export function shekelPrice({low,high}){
  const format=value=>value.toLocaleString('he-IL');
  return low===high?format(low)+' ש״ח':'₪'+format(low)+' - ₪'+format(high);
}
