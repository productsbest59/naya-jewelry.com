(()=>{
 const all=s=>[...document.querySelectorAll(s)]
 const t=(he,en)=>document.documentElement.lang==='en'?en:he
 all('[data-tab]').forEach(b=>b.onclick=()=>{
  all('[data-tab]').forEach(x=>x.setAttribute('aria-pressed',x===b))
  all('[data-section]').forEach(x=>x.hidden=b.dataset.tab!=='all'&&x.dataset.section!==b.dataset.tab)
 })
 const share=document.querySelector('.share')
 if(share)share.onclick=async()=>{
  const url=document.querySelector('link[rel=canonical]').href
  try{
   if(navigator.share)return await navigator.share({title:document.querySelector('h1').textContent,url})
   await navigator.clipboard.writeText(url)
   share.nextElementSibling.textContent=t('הקישור הועתק','Link copied')
  }catch(e){if(e.name!=='AbortError')share.nextElementSibling.textContent=url}
 }
 const form=document.querySelector('#measure')
 if(!form)return
 const field=form.querySelector('input'),result=form.querySelector('output')
 const rows=all('.sizing tbody tr')
 let finger=false
 function clear(){result.textContent='';rows.forEach(row=>row.classList.remove('match'))}
 function label(){
  form.querySelector('label span').textContent=finger?t('היקף האצבע במ״מ','Finger circumference in mm'):t('קוטר פנימי במ״מ','Inside diameter in mm')
 }
 all('[data-method]').forEach((b,i)=>b.onclick=()=>{
  if(finger===Boolean(i))return
  finger=Boolean(i)
  all('[data-method]').forEach(x=>x.setAttribute('aria-pressed',x===b))
  all('.method').forEach((el,j)=>el.hidden=i!==j)
  clear();field.value='';field.placeholder=finger?'54.4':'17.3';label()
 })
const ruler=document.querySelector('#ruler')
const scale=ruler.querySelector('.scale'),cal=ruler.querySelector('#calibrate'),range=ruler.querySelector('#ringRange'),ring=ruler.querySelector('#measureRing')
function resetScale(){
 ring.hidden=true
 cal.max=Math.floor(scale.clientWidth-8)
 ruler.querySelector('.reference').style.width=cal.value+'px'
}
function draw(){
 ruler.querySelector('.disk').style.width=(Number(range.value)*Number(cal.value)/50)+'px'
 ruler.querySelector('#reading').textContent=Number(range.value).toFixed(1)+' mm'
}
cal.oninput=resetScale
resetScale()
let w=innerWidth,zoom=window.visualViewport?.scale
function resized(){
 if(w!==innerWidth||zoom!==window.visualViewport?.scale){
  w=innerWidth;zoom=window.visualViewport?.scale;resetScale()
 }
}
window.addEventListener('resize',resized)
window.visualViewport?.addEventListener('resize',resized)
ruler.querySelector('#confirmScale').onclick=()=>{ring.hidden=false;draw();range.focus()}
range.oninput=draw
ruler.querySelector('#less').onclick=()=>{range.stepDown();draw()}
ruler.querySelector('#more').onclick=()=>{range.stepUp();draw()}
ruler.querySelector('#useReading').onclick=()=>{
 form.querySelector('[data-method=diameter]').click()
 field.value=range.value
 form.requestSubmit()
 form.scrollIntoView({block:'center'})
}


 field.oninput=clear
 form.onsubmit=e=>{
  e.preventDefault();clear()
  const input=field.value.trim().replace(',','.')
  const v=/^\d+(\.\d+)?$/.test(input)?Number(input):NaN
  const col=finger?2:1
  const values=rows.map(row=>Number(row.cells[col].textContent))
  const hi=values.findIndex(n=>n>=v)
  if(hi<0||v<values[0]){
   result.textContent=t('בדקו את סוג המדידה והזינו ערך במ״מ בטווח ','Check the method and enter millimeters between ')+values[0]+' - '+values.at(-1)
   return
  }
  const indexes=values[hi]===v?[hi]:[hi-1,hi]
  indexes.forEach(i=>rows[i].classList.add('match'))
  const us=indexes.map(i=>rows[i].cells[0].textContent).join(' / ')
  const other=finger?v/Math.PI:v*Math.PI
  result.textContent=(finger?t('קוטר משוער','Approx. diameter'):t('היקף משוער','Approx. circumference'))+' '+other.toFixed(1)+t(' מ״מ',' mm')+' • '+(indexes.length===2?t('בין מידות','Between sizes'):t('מידה משוערת','Approx. size'))+' US '+us+'. '+t('בדקו את מידות הדגם לפני ההזמנה.','Check the model sizing before ordering.')
 }
 document.getElementById('langToggle').addEventListener('click',()=>{label();if(result.textContent)form.requestSubmit()})
})()
