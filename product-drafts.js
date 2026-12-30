// Text is committed synchronously. Large media stays out of localStorage.
let database;
function mediaStore(key, action, value){
  database ??= new Promise((resolve,reject)=>{
    const request=indexedDB.open('naya-product-drafts',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('media');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
  return database.then(db=>new Promise((resolve,reject)=>{
    const tx=db.transaction('media',action==='get'?'readonly':'readwrite');
    const store=tx.objectStore('media');
    const op=action==='put'?store.put(value,key):store[action](key);
    tx.oncomplete=()=>resolve(op.result);
    tx.onabort=()=>reject(tx.error);
  }));
}

export function setupDrafts({form,userId,editorId,read,restore,media}){
  const prefix='naya:product:v1:'+userId+':'+(editorId||'new')+':';
  const actions=form.querySelector('.modal-actions');
  actions.style.flexWrap='wrap';
  const note=document.createElement('span');
  note.style.cssText='font-size:14px;line-height:1.4;flex:1 1 180px';
  note.setAttribute('role','status');
  const manual=document.createElement('button');
  manual.type='button';
  manual.className='button secondary';
  manual.textContent='שמירה כטיוטה';
  actions.prepend(note,manual);
  const panel=document.createElement('div');
  panel.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0 16px';
  form.querySelector('#modalTitle').after(panel);
  let key,revision,dirty=false,failed=false,pending=false,closed=false,loading=false;
  let missingMedia=false,lastMedia=[],write=Promise.resolve(),incomplete=false;
  function message(text,error=false){
    note.textContent=text;
    note.style.color=error?'#ffb39f':'#efcc81';
  }
  const files=()=>Array.from(form.querySelectorAll('input[type=file]')).some(el=>el.files.length);
  function show(){
    if(failed)return message('הטיוטה לא נשמרה. בדקו מקום פנוי והעתיקו את הטקסט לפני סגירה.',true);
    if(files()||pending)return message('הטקסט נשמר. שמירת המדיה עדיין מתבצעת, נא לא לסגור.');
    if(incomplete||missingMedia)return message('הטקסט נשמר, אך המדיה לא גובתה במלואה. אין לסגור.',true);
    message('הטיוטה נשמרה בדפדפן זה ב־'+new Date().toLocaleTimeString('he-IL'));
  }
  function save(force=false){
    if(closed||loading)return;
    dirty=true;
    try{
      const data=read();
      const items=media();
      const previous=key&&JSON.parse(localStorage.getItem(key));
      // Never overwrite a different tab's newer copy.
      if(!key||previous?.revision!==revision){
        key=prefix+crypto.randomUUID();
        lastMedia=[];
      }
      const change=items.length!==lastMedia.length||items.some((v,i)=>v!==lastMedia[i]);
      if(change&&!files())missingMedia=false;
      const next=crypto.randomUUID();
      const record={data,time:Date.now(),revision:next,mediaVersion:change?next:previous?.mediaVersion,processing:files()||missingMedia};
      localStorage.setItem(key,JSON.stringify(record));
      revision=next;
      failed=false;
      if(change||(force&&incomplete&&!missingMedia)){
        lastMedia=items;
        const target=key,version=record.mediaVersion;
        pending=true;
        write=write.then(()=>mediaStore(target,'put',{version,items})).then(()=>{
          if(lastMedia===items){pending=false;incomplete=false;show()}
        }).catch(()=>{
          if(lastMedia===items){pending=false;incomplete=true;show()}
        });
      }
    }catch{failed=true}
    show();
  }
  function remove(id){
    localStorage.removeItem(id);
    return mediaStore(id,'delete').catch(()=>{});
  }
  function list(){
    panel.replaceChildren();
    let entries;
    try{
      entries=Object.keys(localStorage).filter(k=>k.startsWith(prefix)&&k!==key)
        .map(k=>[k,JSON.parse(localStorage.getItem(k))]).sort((a,b)=>b[1].time-a[1].time);
    }catch{return message('אין גישה לטיוטות בדפדפן הזה',true)}
    if(!entries.length)return;
    const select=document.createElement('select');
    select.style.cssText='max-width:100%;width:auto;flex:1 1 220px';
    select.setAttribute('aria-label','טיוטות במכשיר');
    for(const [id,r] of entries){
      select.add(new Option((r.data.fields.nameHe||r.data.fields.sku||'מוצר')+' | '+new Date(r.time).toLocaleString('he-IL'),id));
    }
    const button=(label,fn)=>{
      const b=document.createElement('button');
      b.type='button';b.className='button secondary';b.textContent=label;b.onclick=fn;panel.append(b);
    };
    panel.append('טיוטות במכשיר זה',select);
    button('שחזור טיוטה',async()=>{
      if(loading||pending||files()||failed){show();return}
      const id=select.value;
      loading=true;form.inert=true;
      try{
        const r=JSON.parse(localStorage.getItem(id));
        if(!r)throw Error();
        const stored=r.mediaVersion?await mediaStore(id,'get').catch(()=>null):null;
        const missing=r.processing||(r.mediaVersion&&stored?.version!==r.mediaVersion);
        const items=stored?.version===r.mediaVersion&&stored?stored.items: null;
        restore(r.data,items);
        missingMedia=!!missing;key=id;revision=r.revision;lastMedia=items||media();dirty=true;incomplete=!!missing;
        list();
        message(missing?'הטקסט שוחזר. חלק מהמדיה חסר, יש לבחור את הקבצים שוב.':'הטיוטה שוחזרה. בדקו את הפרטים לפני שמירה בחנות.',!!missing);
      }catch{message('שחזור הטיוטה נכשל. נסו שוב.',true)}
      finally{loading=false;form.inert=false}
    });
    button('מחיקת טיוטה',async()=>{
      if(confirm('למחוק את הטיוטה שנבחרה מהמכשיר?')){await remove(select.value);list()}
    });
  }
  manual.onclick=()=>save(true);
  form.addEventListener('input',()=>save());
  form.addEventListener('change',()=>save());
  form.addEventListener('click',e=>{
    if(e.target.closest('.rich-toolbar button,#generateVariants,#tagsReset,#seoReset'))save();
  });
  window.addEventListener('beforeunload',e=>{
    if(!closed&&(failed||pending||incomplete||files()||form.inert)){e.preventDefault();e.returnValue=true}
  });
  window.addEventListener('storage',e=>{if(e.key?.startsWith(prefix)&&!loading)list()});
  message('טיוטות נשמרות אוטומטית בדפדפן זה');
  list();
  return {
    save,
    async ready(){save(true);await write;return !files()&&(!missingMedia||confirm('חלק מהמדיה לא שוחזר. לשמור בחנות רק את הקבצים המוצגים כרגע?'))},
    async finish(){
      closed=true;await write;
      if(key&&JSON.parse(localStorage.getItem(key))?.revision===revision)await remove(key);
    },
    canClose:()=>!dirty||(!failed&&!pending&&!incomplete&&!files())
  };
}
