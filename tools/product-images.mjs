import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';

const bucket='https://ejzwceuoxzwtpkoovoma.supabase.co/storage/v1/object/public/naya-product-images/';
const types={webp:'webp',jpg:'jpeg',jpeg:'jpeg',png:'png',avif:'avif',gif:'gif'};
async function copy(src){
  const url=new URL(src);
  const ext=url.pathname.split('.').pop().toLowerCase();
  if(!url.href.startsWith(bucket)||!Object.hasOwn(types,ext))throw Error('Invalid catalog image '+url.pathname);
  const file='catalog-images/'+createHash('sha256').update(src).digest('hex').slice(0,32)+'.'+ext;
  // Uploads use unique names. Never publish a partial response as a cached file.
  try{if((await readFile(file)).length)return '/'+file}catch(e){if(e.code!=='ENOENT')throw e}
  for(let attempt=1;;attempt++){
    try{
      const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(25000)});
      if(r.status!==200||r.headers.get('content-type')?.split(';')[0]!=='image/'+types[ext])throw Error('Unexpected image response '+r.status+' '+url.pathname);
      const data=Buffer.from(await r.arrayBuffer());
      if(data.length<16||data.length>24*1024*1024)throw Error('Invalid image size');
      await writeFile(file+'.tmp',data);
      await rename(file+'.tmp',file);
      return '/'+file;
    }catch(e){if(attempt>=3)throw e;await new Promise(resolve=>setTimeout(resolve,attempt*1000))}
  }
}

export async function localImages(products){
  await mkdir('catalog-images',{recursive:true});
  const paths=new Map(),queue=[...new Set(products.flatMap(p=>p.images||[]).filter(s=>s?.startsWith(bucket)))];
  await Promise.all(Array.from({length:6},async()=>{
    while(queue.length){
      const src=queue.pop();
      paths.set(src,await copy(src));
    }
  }));
  for(const p of products){
    const originals=p.images||[];
    p.imageMap=Object.fromEntries(originals.filter(src=>paths.has(src)).map(src=>[src,paths.get(src)]));
    p.images=originals.map(src=>paths.get(src)||src);
  }
}
