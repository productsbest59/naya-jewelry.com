export function defaultSummary(name,description,isJudaica){
  const prefix=name+' | NAYA. ';
  const sentences=description.match(/[^.!?]+[.!?]+(?=\s|$)/gu)||[];
  let text=description.startsWith(name)&&sentences.length?'':prefix;
  for(const sentence of sentences){
    const next=(text.trim()+' '+sentence.trim()).trim();
    if(next.length>160)break;
    text=next;
  }
  if(text.trim() && text!==prefix)return text.trim();
  return prefix+'צפו בתמונות, במחיר ובפרטי המוצר בחנות '+(isJudaica?'היודאיקה':'התכשיטים')+' של נאיה והזמינו אונליין.';
}
