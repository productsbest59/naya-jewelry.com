import('./api-module.js?v=drafts1').then(async api=>{
  const {prepareImageUpload}=await import('./image-upload.js?v=1');
  const session=await api.getSession();if(!session){location.replace('naya-login-b7k4m9q2.html');return}try{if(!await api.isAdmin(session)){api.signOut();location.replace('naya-login-b7k4m9q2.html');return}}catch{location.replace('naya-login-b7k4m9q2.html');return}
  let products=await api.getProducts(session),primaryImage='',additionalImages=[],imageColors=[],productVideos=[],currentVariants=[];const list=document.querySelector('#list'),modal=document.querySelector('#modal'),form=document.querySelector('#form'),statusEl=document.querySelector('#status'),formStatusEl=document.querySelector('#formStatus'),primaryPreview=document.querySelector('#primaryImagePreview'),additionalPreview=document.querySelector('#additionalImagesPreview'),variantsList=document.querySelector('#variantsList'),categoryFilter=document.querySelector('#adminCategoryFilter');
  const pageParams=new URLSearchParams(location.search),editorId=pageParams.get('edit'),editorMode=pageParams.has('new')||!!editorId;const editorUrl=id=>`${location.pathname}?editorBuild=20260930-1&${id?`edit=${encodeURIComponent(id)}`:'new=1'}`;if(editorMode)document.body.classList.add('product-editor-page');
  const videoField=document.createElement('div');videoField.className='field upload-field';videoField.innerHTML='<span>סרטון מוצר</span><input id="productVideoFiles" type="file" accept="video/mp4,video/webm,video/quicktime"><small>אפשר להעלות MP4, WebM או MOV. מומלץ סרטון קצר ודחוס.</small>';const videoPreview=document.createElement('div');videoPreview.id='productVideosPreview';videoPreview.className='video-preview field';document.querySelector('#productVideoSlot').append(videoField,videoPreview);
  const logout=document.createElement('button');logout.className='button danger';logout.textContent='יציאה';logout.onclick=()=>{api.signOut();location.replace('naya-login-b7k4m9q2.html')};document.querySelector('.head-actions').append(logout);
  const ordersLink=document.createElement('a');ordersLink.className='button secondary';ordersLink.href='naya-orders-p5t9w2z7.html';ordersLink.textContent='ניהול הזמנות';document.querySelector('.head-actions').prepend(ordersLink);
  const usdField=document.createElement('label');usdField.className='field price-field';usdField.innerHTML='<span>מחיר בדולרים - אופציונלי</span><input name="priceUsd" type="number" min="0" step="0.01" placeholder="יחושב אוטומטית אם יישאר ריק"><small>ניתן לקבוע מחיר ידני או להשאיר ריק להמרה אוטומטית</small>';document.querySelector('.price-fields-row').append(usdField);
  function status(message,type='ok'){const target=modal.classList.contains('open')?formStatusEl:statusEl;target.textContent=message;target.className=`status show ${type}${target===formStatusEl?' form-status':''}`;clearTimeout(target.hideTimer);target.hideTimer=setTimeout(()=>target.className=`status${target===formStatusEl?' form-status':''}`,4000)}
  import('./gallery-admin.js?v=7').then(module=>module.initGalleryAdmin({api,session,getProducts:()=>products,status}));
  const optimizeButton=document.createElement('button');optimizeButton.className='button secondary';optimizeButton.type='button';optimizeButton.textContent='ייעול תמונות האחסון';
  const optimizeNotice=document.createElement('p');optimizeNotice.setAttribute('role','status');optimizeNotice.setAttribute('aria-live','polite');optimizeNotice.style.cssText='color:#222;background:#fff8e8;padding:12px;border:1px solid #b8914a;border-radius:10px;line-height:1.6;white-space:normal';
  const reportButton=document.createElement('button');reportButton.className='button secondary';reportButton.type='button';reportButton.textContent='הורדת דוח הייעול האחרון';reportButton.hidden=true;
  const reportSummary=report=>`הטיפול הסתיים: ${report.converted} תמונות ב-WebP, ${report.updatedReferences} הפניות עודכנו, ${report.kept} נשארו במקור. נחסכו ${(report.savedBytes/1024/1024).toFixed(1)}MB. המקורות נשמרו. ${report.errors.length?'יש '+report.errors.length+' שגיאות בדוח.':''}`;
  let lastOptimizationReport;try{lastOptimizationReport=JSON.parse(localStorage.getItem('naya_storage_optimization_report')||'null')}catch{}
  if(lastOptimizationReport){reportButton.hidden=false;optimizeNotice.textContent=lastOptimizationReport.converted+lastOptimizationReport.kept+lastOptimizationReport.errors.length>=lastOptimizationReport.total?reportSummary(lastOptimizationReport):'קיים דוח ריצה קודמת שלא הסתיימה. המקורות נשמרו.'}else optimizeNotice.hidden=true;
  reportButton.onclick=async()=>{const {downloadOptimizationReport}=await import('./storage-image-optimizer.js?v=1');downloadOptimizationReport(lastOptimizationReport)};
  const optimizationTools=document.createElement('section');optimizationTools.append(optimizeNotice,optimizeButton,reportButton);document.querySelector('.admin-top').after(optimizationTools);
  optimizeButton.onclick=async()=>{
    optimizeButton.disabled=true;optimizeNotice.hidden=false;optimizeNotice.textContent='מכין את סריקת האחסון. יש להשאיר את החלון פתוח עד לסיום.';
    try{
      const {optimizeStorageImages,downloadOptimizationReport}=await import('./storage-image-optimizer.js?v=1');
      const report=await optimizeStorageImages(session,message=>{optimizeNotice.textContent=message+' יש להשאיר את החלון פתוח עד לסיום.'});
      lastOptimizationReport=report;reportButton.hidden=false;optimizeNotice.textContent=reportSummary(report);
      downloadOptimizationReport(report);products=await api.getProducts(session);render();
    }catch(error){optimizeNotice.textContent='הטיפול נעצר: '+error.message+' המקורות נשמרו וניתן להריץ שוב.'}
    finally{optimizeButton.disabled=false}
  };
  import('./row-drag.js?v=1').then(({enableRowDrag})=>enableRowDrag(list,'.admin-row',async(from,to)=>{const previous=[...products];products.splice(to,0,products.splice(from,1)[0]);render();try{await api.setProductOrder(session,products.map(p=>p.id));status('סדר המוצרים נשמר')}catch(error){products=previous;render();status(error.message,'error')}}));
  const promotionToggle=document.querySelector('#promotionEnabled');try{promotionToggle.checked=(await api.getPromotionSettings(session)).enabled}catch{promotionToggle.checked=true}promotionToggle.addEventListener('change',async()=>{promotionToggle.disabled=true;try{await api.setPromotionEnabled(session,promotionToggle.checked);status(promotionToggle.checked?'המבצע הופעל':'המבצע כובה')}catch(error){promotionToggle.checked=!promotionToggle.checked;status(error.message,'error')}finally{promotionToggle.disabled=false}});
  function render(){document.dispatchEvent(new CustomEvent('naya-products-updated'));const visibleProducts=categoryFilter.value==='all'?products:products.filter(product=>product.category===categoryFilter.value);list.innerHTML=visibleProducts.length?visibleProducts.map(p=>`<div class="admin-row"><img src="${p.images[0]||''}" alt=""><div><strong>${p.nameHe}</strong><br><small>${p.sku}</small></div><div>${p.price} ש״ח</div><div>${[...(p.colors||[]),...(p.sizes||[]),...(p.styles||[])].join(', ')||'ללא בחירה'}</div><div>${p.active?'מוצג':'מוסתר'}</div><div class="actions"><button class="button secondary move-product" data-up="${p.id}" aria-label="הזזה למעלה">↑</button><button class="button secondary move-product" data-down="${p.id}" aria-label="הזזה למטה">↓</button><button class="button secondary" data-edit="${p.id}">עריכה</button><button class="button danger" data-delete="${p.id}">מחיקה</button></div></div>`).join(''):'<div class="empty">אין מוצרים בקטגוריה הזו</div>'}
  const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const imageColorSelect=index=>`<select data-image-color="${index}" aria-label="צבע לתמונה"><option value="">ללא שיוך לצבע</option>${values(form.elements.colors.value).map(color=>`<option value="${escapeHtml(color)}" ${imageColors[index]===color?'selected':''}>${escapeHtml(color)}</option>`).join('')}</select>`;
  let drafts;
  function renderImages(){drafts?.save();primaryPreview.innerHTML=primaryImage?`<div class="preview-image primary"><div class="preview-image-frame"><img src="${primaryImage}" alt="תמונה ראשית"><button type="button" data-remove-primary aria-label="הסרת התמונה הראשית" title="מחיקת התמונה">×</button></div><strong>ראשית</strong>${imageColorSelect(0)}</div>`:'';additionalPreview.innerHTML=additionalImages.map((src,i)=>`<div class="preview-image"><div class="preview-image-frame"><img src="${src}" alt="תמונה נוספת ${i+1}"><button type="button" data-remove-additional="${i}" aria-label="הסרת תמונה ${i+1}" title="מחיקת התמונה">×</button><span class="image-order-number">${i+1}</span></div>${imageColorSelect(i+1)}<div class="image-order-controls"><button type="button" data-move-additional="${i}" data-direction="previous" ${i===0?'disabled':''}>קודם</button><button type="button" data-move-additional="${i}" data-direction="next" ${i===additionalImages.length-1?'disabled':''}>הבא</button></div></div>`).join('');videoPreview.innerHTML=productVideos.map((src,i)=>`<div class="preview-video"><video src="${src}" controls preload="metadata"></video><button type="button" data-remove-video="${i}" aria-label="הסרת סרטון">×</button><strong>סרטון ${i+1}</strong></div>`).join('')}
  const variantKey=variant=>[variant.color||'',variant.size||'',variant.style||''].join('|');
  function createVariantCombinations(){const colors=values(form.elements.colors.value),sizes=values(form.elements.sizes.value),styles=values(form.elements.styles.value),axes=[colors.length?colors:[''],sizes.length?sizes:[''],styles.length?styles:['']],old=new Map(currentVariants.map(item=>[variantKey(item),item]));currentVariants=[];for(const color of axes[0])for(const size of axes[1])for(const style of axes[2]){if(!color&&!size&&!style)continue;const base={color,size,style},saved=old.get(variantKey(base));currentVariants.push({...base,price:saved?.price??''})}renderVariants()}
  function renderVariants(){variantsList.innerHTML=currentVariants.length?`<p class="variants-count">נוצרו ${currentVariants.length} שילובים</p>`+currentVariants.map((variant,index)=>`<div class="variant-row"><div class="variant-values">${variant.color?`<span><b>צבע:</b> ${escapeHtml(variant.color)}</span>`:''}${variant.size?`<span><b>מידה:</b> ${escapeHtml(variant.size)}</span>`:''}${variant.style?`<span><b>אפשרות:</b> ${escapeHtml(variant.style)}</span>`:''}</div><label>מחיר ש״ח<input type="number" min="0" step="0.01" data-variant-price="${index}" value="${escapeHtml(variant.price??'')}" placeholder="מחיר רגיל"></label></div>`).join(''):'<p class="variants-empty">הוסף צבעים, מידות או אפשרויות ולחץ „יצירת כל השילובים”.</p>'}
  function setRichValue(name,value=''){const wrapper=document.querySelector(`[data-rich-field="${name}"]`),editor=wrapper.querySelector('.rich-editor'),field=form.elements[name];const looksHtml=/<\/?[a-z][\s\S]*>/i.test(value);editor.innerHTML=looksHtml?value:escapeHtml(value).replace(/\n/g,'<br>');field.value=editor.innerHTML}
  function syncRichEditors(){document.querySelectorAll('[data-rich-field]').forEach(wrapper=>{form.elements[wrapper.dataset.richField].value=wrapper.querySelector('.rich-editor').innerHTML.trim()})}
  const seo=(await import("./seo-editor.js?v=3")).createSeo(form);
  function nextSku(){const highest=products.reduce((max,product)=>{const match=String(product.sku||'').match(/^NAYA-(\d+)$/i);return match?Math.max(max,Number(match[1])):max},0);return `NAYA-${String(highest+1).padStart(3,'0')}`}
  function openForm(product){form.reset();formStatusEl.className='status form-status';formStatusEl.textContent='';primaryImage=product?.images?.[0]||'';additionalImages=product?.images?.slice(1)||[];imageColors=product?.imageColors?.slice()||Array(product?.images?.length||0).fill('');productVideos=product?.videos?.slice()||[];currentVariants=product?.variants?.map(item=>({...item}))||[];document.querySelector('#modalTitle').textContent=product?'עריכת מוצר':'הוספת מוצר';if(product){for(const [key,value] of Object.entries(product)){const field=form.elements[key];if(!field||['images','imageColors','videos','variants','descriptionHe','descriptionEn'].includes(key))continue;if(field.type==='checkbox')field.checked=!!value;else field.value=Array.isArray(value)?value.join('\n'):value}if(product.regularPrice<=product.price)form.elements.price.value=''}else{form.elements.id.value='';form.elements.sku.value=nextSku();form.elements.active.checked=true}setRichValue('descriptionHe',product?.descriptionHe||'');setRichValue('descriptionEn',product?.descriptionEn||'');seo.open(product);renderImages();renderVariants();modal.classList.add('open')}
  const readFile=file=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});
  let preparing=0;
  function onFiles(id,prepare){
    document.getElementById(id).addEventListener('change',async event=>{
      const input=event.target,files=Array.from(input.files);
      if(!files.length)return;
      input.disabled=true;
      preparing++;
      status('מכין את הקבצים...');
      try{
        await prepare(files);
        status('הקבצים מוכנים');
      }catch(error){
        status(error.message||'הכנת הקובץ נכשלה. בחרו אותו שוב.','error');
      }finally{
        preparing--;
        input.value='';
        input.disabled=false;
        renderImages();
      }
    });
  }
  onFiles('primaryImageFile',async ([file])=>{
    primaryImage=await prepareImageUpload(file);
    imageColors[0]='';
  });
  onFiles('additionalImageFiles',async files=>{
    additionalImages.push(...await Promise.all(files.map(file=>prepareImageUpload(file))));
    imageColors.push(...files.map(()=>''));
  });
  onFiles('productVideoFiles',async ([file])=>{
    if(file.size>50*1024*1024)throw Error('הסרטון חייב להיות קטן מ-50MB');
    productVideos=[await readFile(file)];
  });
  const setImageColor=e=>{const select=e.target.closest('[data-image-color]');if(select)imageColors[Number(select.dataset.imageColor)]=select.value};primaryPreview.addEventListener('change',setImageColor);additionalPreview.addEventListener('change',setImageColor);form.elements.colors.addEventListener('change',renderImages);primaryPreview.addEventListener('click',e=>{if(e.target.closest('[data-remove-primary]')){primaryImage='';imageColors[0]='';renderImages()}});additionalPreview.addEventListener('click',e=>{const remove=e.target.closest('[data-remove-additional]'),move=e.target.closest('[data-move-additional]');if(remove){const index=Number(remove.dataset.removeAdditional);additionalImages.splice(index,1);imageColors.splice(index+1,1);renderImages();return}if(move){const from=Number(move.dataset.moveAdditional),to=from+(move.dataset.direction==='previous'?-1:1);if(to<0||to>=additionalImages.length)return;[additionalImages[from],additionalImages[to]]=[additionalImages[to],additionalImages[from]];[imageColors[from+1],imageColors[to+1]]=[imageColors[to+1],imageColors[from+1]];renderImages()}});videoPreview.addEventListener('click',e=>{const b=e.target.closest('[data-remove-video]');if(!b)return;productVideos.splice(Number(b.dataset.removeVideo),1);renderImages()});
  document.querySelector('#generateVariants').onclick=createVariantCombinations;variantsList.addEventListener('input',e=>{const input=e.target.closest('[data-variant-price]');if(input)currentVariants[Number(input.dataset.variantPrice)].price=input.value});
  document.querySelectorAll('.rich-toolbar').forEach(toolbar=>toolbar.addEventListener('click',e=>{const button=e.target.closest('[data-command]');if(!button)return;const editor=toolbar.parentElement.querySelector('.rich-editor'),command=button.dataset.command;editor.focus();if(command==='createLink'){const url=prompt('כתובת הקישור');if(url)document.execCommand(command,false,url)}else document.execCommand(command,false,null)}));
  document.querySelector('#add').onclick=()=>window.open(editorUrl(),'_blank');document.querySelector('#cancel').onclick=()=>{if(drafts&&!drafts.canClose()&&!confirm('הגיבוי לא הושלם. לסגור בכל זאת?'))return;if(editorMode){window.close();if(!window.closed)location.href=location.pathname}else modal.classList.remove('open')};list.addEventListener('click',async e=>{const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]'),up=e.target.closest('[data-up]'),down=e.target.closest('[data-down]');if(up||down){const id=(up||down).dataset[up?'up':'down'],from=products.findIndex(p=>p.id===id),to=from+(up?-1:1);if(to>=0&&to<products.length){[products[from],products[to]]=[products[to],products[from]];render();try{await api.setProductOrder(session,products.map(p=>p.id));status('סדר המוצרים נשמר')}catch(error){products=await api.getProducts(session);render();status(error.message,'error')}}return}if(edit)window.open(editorUrl(edit.dataset.edit),'_blank');if(del&&confirm('למחוק את המוצר?')){try{await api.deleteProductRemote(session,del.dataset.delete);products=await api.getProducts(session);render();status('המוצר נמחק')}catch(error){status(error.message,'error')}}});const values=value=>String(value||'').split(/[,\n]/).map(x=>x.trim()).filter(Boolean);
  ['colors','sizes','styles'].forEach(name=>form.elements[name].addEventListener('change',()=>{createVariantCombinations();if(name==='colors')renderImages()}));
  const owner=session.user.id;
  async function freshSession(rejectedToken){
    const current=await api.getSession({minValidity:300000,rejectedToken});
    if(!current||current.user.id!==owner)throw Error('JWT expired');
    Object.assign(session,current);
  }
  const authError=error=>/JWT.*expir|expired.*JWT|PGRST303|invalid refresh token|refresh token not found/i.test(error.message);
  function showLogin(){
    status('יש להתחבר שוב באותו חשבון בלשונית חדשה, לחזור לכאן וללחוץ על שמירה. ','error');
    const link=document.createElement('a');
    link.href='naya-login-b7k4m9q2.html';link.target='_blank';link.rel='noopener';
    link.style.cssText='color:inherit;text-decoration:underline';link.textContent='התחברות מחדש';
    formStatusEl.append(link);
  }
  let saving=false;
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(saving||!drafts)return;
    syncRichEditors();
    const saveButton=form.querySelector('button:not([type="button"])');
    const data=new FormData(form);
    const id=data.get('id')||`product-${crypto.randomUUID()}`;
    if(preparing){status('יש להמתין לסיום הכנת הקבצים','error');return}
    if(!primaryImage){status('יש לבחור תמונה ראשית','error');return}
    const regularPrice=Number(data.get('regularPrice'));
    const salePrice=data.get('price')?Number(data.get('price')):null;
    const product={
      ...seo.data(),id,sku:data.get('sku').trim(),nameHe:data.get('nameHe').trim(),nameEn:data.get('nameEn').trim(),
      descriptionHe:data.get('descriptionHe').trim(),descriptionEn:data.get('descriptionEn').trim(),
      category:data.get('category'),regularPrice,price:salePrice??regularPrice,
      priceUsd:data.get('priceUsd')?Number(data.get('priceUsd')):null,active:data.get('active')==='on',
      colors:values(data.get('colors')),sizes:values(data.get('sizes')),styles:values(data.get('styles')),
      variants:currentVariants.map(item=>({...item,price:item.price===''?null:Number(item.price)})),
      images:[primaryImage,...additionalImages],imageColors:[...imageColors],videos:productVideos
    };
    saveButton.disabled=true;saveButton.textContent='שומר...';
    saving=true;form.inert=true;
    try{
      status('שומר את המוצר...');
      if(!await drafts.ready())throw Error('יש להמתין לסיום הכנת הקבצים ולנסות שוב');
      await freshSession();
      let rowWritten=false;
      const remember=row=>{
        rowWritten=true;
        if(!form.elements.id.value){
          form.elements.id.value=row.id;
          drafts.save();
        }
      };
      try{await api.saveProductRemote(session,product,remember)}
      catch(error){
        if(rowWritten||!authError(error))throw error;
        await freshSession(session.accessToken);
        await api.saveProductRemote(session,product,remember);
      }
      await drafts.finish().catch(()=>{});
      form.reset();status('המוצר נשמר ב-Supabase');if(editorMode){window.opener?.postMessage({type:'naya-product-saved'},location.origin);setTimeout(()=>{window.close();if(!window.closed)location.href=location.pathname},650)}else{modal.classList.remove('open');products=await api.getProducts(session);render()}}
    catch(error){if(authError(error)){showLogin();return}const message=/duplicate key|products_sku_key/i.test(error.message||'')?'לא ניתן לשמור: המק״ט הזה כבר קיים. יש לבחור מק״ט אחר.':error.message;status(message,'error')}
    finally{form.inert=false;saving=false;saveButton.disabled=false;saveButton.textContent='שמירה'}
  });
  window.addEventListener('message',async event=>{if(event.origin!==location.origin||event.data?.type!=='naya-product-saved')return;await freshSession();products=await api.getProducts(session);render();status('רשימת המוצרים עודכנה')});
  categoryFilter.addEventListener('change',render);render();if(editorMode){document.querySelector('.product-admin-header .head-actions').hidden=true;document.querySelector('.admin-shell').hidden=true;const product=editorId?products.find(item=>item.id===editorId):null;if(editorId&&!product){modal.classList.add('open');status('המוצר לא נמצא','error')}else{
    const {setupDrafts}=await import('./product-drafts.js?v=1');
    openForm(product);
    drafts=setupDrafts({
      form,userId:owner,editorId,
      media:()=>[primaryImage,...additionalImages,...productVideos],
      read(){
        syncRichEditors();
        const fields={};
        for(const el of form.elements){
          if(!el.name||el.type==='file')continue;
          fields[el.name]=el.type==='checkbox'?el.checked:el.value;
        }
        return {fields,seo:seo.draft(),imageColors,variants:currentVariants,additional:additionalImages.length};
      },
      restore(data,items){
        for(const [name,value] of Object.entries(data.fields)){
          const el=form.elements.namedItem(name);
          if(!el||el.type==='file')continue;
          if(el.type==='checkbox')el.checked=value;else el.value=value;
        }
        for(const name of ['descriptionHe','descriptionEn'])setRichValue(name,data.fields[name]);
        primaryImage=items?.[0]||'';
        additionalImages=items?.slice(1,1+data.additional)||[];
        productVideos=items?.slice(1+data.additional)||[];
        imageColors=data.imageColors;currentVariants=data.variants;
        seo.open({...data.fields,...data.seo});
        renderImages();renderVariants();
        formStatusEl.textContent='';
      }
    });

    window.addEventListener('focus',()=>{
      if(!saving&&Date.now()>session.expiresAt-300000)freshSession().catch(()=>{});
    });
  }}
});
