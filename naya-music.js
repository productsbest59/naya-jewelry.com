(()=>{
  const bar = document.querySelector('.topbar-left-controls') || document.querySelector('.topbar .language-picker')?.parentElement;
  if (!bar || document.getElementById('nayaMusic')) return;
  bar.insertAdjacentHTML('afterbegin', `<style>
#nayaMusic{display:grid;place-items:center;padding:0;width:44px;min-width:44px;color:#f6d378}
#nayaMusic[aria-pressed=true]{background:#efc363;color:#191207}
#nayaMusic:focus-visible{outline:2px solid white}
#nayaMusic[aria-pressed=false] .stop,#nayaMusic[aria-pressed=true] .notes{display:none}
@media(max-width:360px){.site-topbar .topbar-left-controls{gap:4px}#nayaMusic{width:38px;min-width:38px}}

.journal #ruler{scroll-margin-top:78px!important}
.naya-player-anchor{position:relative;display:grid;place-items:center;flex:none;width:max-content;overflow:visible;pointer-events:auto}
.topbar .naya-player-anchor{position:fixed;left:calc(max(0px,(100% - 1320px)/2) + 123px);top:9px}
.topbar #nayaMusic{width:44px!important;height:44px!important;pointer-events:auto}
.topbar #nayaMusic[aria-pressed=true]{background:#efc363!important;color:#191207!important}
#nayaMusic[aria-pressed=true],.topbar #nayaMusic[aria-pressed=true]{color:#ffda7e!important;background:#130f08!important;border:1px solid #e2b45b!important}
#nayaMusic .stop{display:flex;align-items:center;justify-content:center;gap:2px;width:24px;height:24px}
#nayaMusic .stop i{display:block;width:3px;height:21px;border-radius:2px;background:currentColor;animation:nayaBars .53s ease-in-out infinite alternate}
#nayaMusic .stop i:nth-child(2){height:16px;animation-delay:-.4s;animation-duration:.69s}
#nayaMusic .stop i:nth-child(3){animation-delay:-.27s;animation-duration:.48s}
#nayaMusic .stop i:nth-child(4){height:17px;animation-delay:-.61s;animation-duration:.76s}
#nayaMusic .stop i:nth-child(5){animation-delay:-.15s;animation-duration:.4s}
@keyframes nayaBars{from{transform:scaleY(.29)}to{transform:scaleY(1)}}
#nayaMusic.silent .stop i{animation:none;transform:scaleY(.16)}
@media(max-width:640px){
  #nayaMusic[aria-pressed=true] .stop i{will-change:transform}
}
@media(prefers-reduced-motion:reduce) and (max-width:640px){
  #nayaMusic[aria-pressed=true]:not(.silent) .stop i{animation-duration:1.1s}
  #nayaMusic[aria-pressed=true]:not(.silent) .stop i:nth-child(even){animation-duration:1.4s}
}
@media(prefers-reduced-motion:reduce) and (min-width:641px){#nayaMusic .stop i{animation:none}}
.naya-mixer{position:absolute;left:50%;transform:translateX(-50%);top:calc(100% - 3px);z-index:10;width:40px;height:26px;pointer-events:auto!important}
.naya-mixer #nayaVolumePanel{position:absolute;left:50%;transform:translateX(-50%);top:27px;flex-direction:column;gap:3px;width:44px;height:196px;padding:10px 0;border-radius:23px;font:600 13px Arial,sans-serif}
#nayaVolumePanel span{width:38px;text-align:center;color:#ffdf9a}
#nayaVolumePanel #nayaVolume{appearance:none;-webkit-appearance:none;cursor:pointer;writing-mode:vertical-lr;touch-action:none;width:38px;min-width:0;height:144px;min-height:0;padding:0;margin:0;border:none;direction:rtl;background:linear-gradient(to top,#f5c869 var(--level),#65533a var(--level)) center/4px 100% no-repeat}
#nayaVolume::-webkit-slider-thumb{appearance:none;width:16px;height:16px;background:#ffdf92;border-radius:50%}
#nayaVolume::-moz-range-thumb{width:16px;height:16px;background:#ffdf92;border:0;border-radius:50%}
.naya-mixer :focus-visible{outline:2px solid #ffde91;outline-offset:2px}

.naya-mixer .naya-chevron{display:grid;place-items:center;width:40px;height:26px;min-height:0;-webkit-tap-highlight-color:transparent;background:transparent!important;border:none;box-shadow:none;color:#ffd878;padding:0 0 2px;cursor:pointer}
.naya-chevron svg{filter:drop-shadow(0 1px 1px black) drop-shadow(0 0 2px black)}
.naya-chevron[aria-expanded=true] svg{transform:rotate(180deg)}
.naya-mixer #nayaVolumePanel[hidden]{display:none}
.naya-mixer #nayaVolumePanel{display:flex;align-items:center;justify-content:center;background:#100c07fa;border:1px solid #ae873a;color:#f8cf70;box-shadow:0 4px 14px #0007;box-sizing:border-box}

</style>
<button type="button" id="nayaMusic" class="lang-toggle" aria-pressed="false" aria-label="מוזיקת רקע">
<svg class="notes" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><g><path d="M9 17V5l12-3v13M9 9l12-3"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="18" cy="15" rx="3" ry="2.5"/></g></svg><span class="stop" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
</button>`);
  const button = document.getElementById('nayaMusic');
  // Embedded storefront pages only control the top document's audio.
  if (window !== window.top) {
    if (window.frameElement?.hasAttribute('data-naya-view') && typeof parent.nayaConnect === 'function') {
      parent.nayaConnect(window,button);
    } else {
      button.remove();
    }
    return;
  }
  const audio = new Audio();
  audio.id = 'nayaSound';
  audio.loop = true;
  audio.preload = 'none';
  audio.hidden = true;
  audio.src = '/NAYA_.mp3';
  document.body.append(audio);
  const key = 'naya.music.';
  function read(name) { try { return sessionStorage.getItem(key+name); } catch { return null; } }
  function write(name,value) { try { sessionStorage.setItem(key+name,value); } catch {} }
  const first=read('welcomed')!=='yes';
  let enabled=!first && read('enabled')==='on';
  let level=100;
  try{
    const saved=localStorage.getItem(key+'volume');
    if(saved!==null && Number.isFinite(+saved))level=Math.max(0,Math.min(100,+saved));
  }catch{}
  let context,gain;
  function applyLevel(){
    const value=level/100;
    const touch=navigator.maxTouchPoints>0;
    if(!gain){
      if(!touch)try{audio.volume=value}catch{}
      // Some mobile browsers expose a read-only media volume.
      if((touch || Math.abs(audio.volume-value)>.001) && (window.AudioContext||window.webkitAudioContext)){
        try{
          context=new (window.AudioContext||window.webkitAudioContext)();
          const volume=context.createGain();
          volume.gain.value=value;
          volume.connect(context.destination);
          context.createMediaElementSource(audio).connect(volume);
          gain=volume;
        }catch{context?.close().catch(()=>{});context=null}
      }
    }
    if(!gain && touch)try{audio.volume=value}catch{}
    if(gain){
      gain.gain.setTargetAtTime(value,context.currentTime,.012);
      if(context.state!=='running')context.resume().catch(()=>{});
    }
    audio.muted=level===0;
  }
  function addVolume(win,control){
    const doc=win.document;
    const holder=doc.createElement('div');
    holder.className='naya-mixer';
    holder.dir='ltr';
    holder.innerHTML=`<button type="button" class="naya-chevron" aria-expanded="false" aria-controls="nayaVolumePanel">
    <svg viewBox="0 0 16 9" width="16" height="9" aria-hidden="true"><path d="M2 1.5 8 7l6-5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button><div id="nayaVolumePanel" hidden><input type="range" aria-orientation="vertical" min="0" max="100" step="1" id="nayaVolume"><span></span></div>`;
    const anchor=doc.createElement('div');
    anchor.className='naya-player-anchor';
    control.before(anchor);
    anchor.append(control,holder);
    const toggle=holder.querySelector('button'),panel=holder.lastElementChild,slider=panel.firstElementChild;
    function draw(){
      const name=doc.documentElement.lang.startsWith('en')?'Music volume':'עוצמת המוזיקה';
      slider.value=level;
      slider.setAttribute('aria-label',name);
      slider.setAttribute('aria-valuetext',level+'%');
      toggle.title=name;
      toggle.setAttribute('aria-label',name+' '+level+'%');
      panel.lastElementChild.textContent=level+'%';

      slider.style.setProperty('--level',level+'%');
      control.classList.toggle('silent',level===0);
    }
    function show(open){
      toggle.setAttribute('aria-expanded',String(open));panel.hidden=!open;
      if(open){draw();slider.focus({preventScroll:true})}
    }
    toggle.onclick=()=>show(panel.hidden);
    win.addEventListener('scroll',()=>{if(!panel.hidden)show(false)},{passive:true});
    slider.oninput=()=>{
      level=Number(slider.value);
      try{localStorage.setItem(key+'volume',level)}catch{}
      applyLevel();draw();
    };
    doc.addEventListener('pointerdown',e=>{if(!holder.contains(e.target))show(false)},true);
    doc.addEventListener('focusin',e=>{if(!holder.contains(e.target))show(false)});
    holder.onkeydown=e=>{if(e.key==='Escape'){show(false);toggle.focus()}};
    new win.MutationObserver(draw).observe(doc.documentElement,{attributes:true,attributeFilter:['lang','dir']});
    draw();
    return draw;
  }
  const updateVolume=addVolume(window,button);


  let failed = false;
  function render() {
    const en = document.documentElement.lang.startsWith('en');
    button.setAttribute('aria-pressed',String(!audio.paused));
    button.title = failed ? (en?'Retry music':'ניסיון חוזר להפעלת מוזיקה') :
      audio.paused ? (en?'Play music':'הפעלת מוזיקה') : (en?'Pause music':'השהיית מוזיקה');
    button.setAttribute('aria-label',en?'Background music':'מוזיקת רקע');
  }
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  audio.addEventListener('loadedmetadata',()=>{
    const at = Number(read('position'));
    if (at > 0 && at < audio.duration) audio.currentTime = at;
  },{once:true});
  async function play() {
    failed = false;
    applyLevel();
    try { await audio.play(); }
    catch(error) {
      if (!enabled || !audio.paused) return;
      failed = !['NotAllowedError','AbortError'].includes(error.name);

      render();
    }
  }
  // When playback starts in another tab, relinquish playback until explicitly requested.
  const ownerKey = key+'owner';
  const tabId = Date.now()+'-'+Math.random();
  window.addEventListener('storage',event=>{
    if (event.key !== ownerKey || !event.newValue || event.newValue === tabId || !enabled) return;
    try { if (localStorage.getItem(ownerKey) !== event.newValue) return; } catch { return; }
    enabled = false;
    write('enabled','off');
    if(audio.readyState) write('position',audio.currentTime);
    audio.pause();
    render();
  });
  audio.addEventListener('playing',()=>{
    if(!enabled || audio.paused){audio.pause();return}
    try { localStorage.setItem(ownerKey,tabId); } catch {}
    render();
  });
  audio.addEventListener('pause',render);
  button.addEventListener('click',()=>{
    enabled = audio.paused;
    write('enabled',enabled?'on':'off');
    if (enabled) play();
    else { audio.pause(); write('position',audio.currentTime); }
  });
  function unlock(event) {
    if (!enabled || !event.isTrusted) return;
    if(context && context.state!=='running')context.resume().catch(()=>{});
    if(!audio.paused)return;
    if (event.target instanceof Element && (button.contains(event.target) || event.target.closest('video,.naya-mixer'))) return;
    if (event.type === 'pointerdown' && event.pointerType === 'touch') return;
    play();
  }
  const options = {capture:true, passive:true};
  for (const type of ['touchstart','pointerdown','pointerup','touchend','click','keydown']) {
    window.addEventListener(type,unlock,options);
  }
  window.addEventListener('scroll',unlock,{once:true, passive:true});
  window.addEventListener('pagehide',()=>{
    if (audio.readyState) write('position',audio.currentTime);
    audio.pause();
  });
  window.addEventListener('pageshow',event=>{
    if (!event.persisted) return;
    enabled = read('enabled') !== 'off';
    if (audio.readyState) audio.currentTime = Number(read('position')) || 0;
    if (enabled) play();
  });
  function welcome(){
    const en=document.documentElement.lang.startsWith('en');
    const box=document.createElement('dialog');
    box.id='nayaWelcome';
    box.setAttribute('aria-labelledby','nayaWelcomeTitle');
    box.dir=en?'ltr':'rtl';
    box.innerHTML=`
    <style>
    #nayaWelcome{box-sizing:border-box;width:min(392px,92vw);max-height:94dvh;padding:0 0 17px;margin:auto;background:linear-gradient(#050402,#151008);text-align:center;border:1px solid #bd9348;border-radius:22px;color:#fff6df;box-shadow:0 22px 65px #000b;font-family:Arial,sans-serif;overflow:auto}
    #nayaWelcome::backdrop{background:#050301b8;backdrop-filter:blur(5px)}
    #nayaWelcome img{width:100%;height:auto;display:block;aspect-ratio:3.12}
    #nayaWelcome h2{margin:20px 5px 7px;font:600 24px/1.25 Arial,sans-serif;color:#ffdf98}
    #nayaWelcome p{font:16px/1.5 Arial,sans-serif;margin:0 12px 20px;color:#efdfc4}
    #nayaWelcome button{cursor:pointer;font:bold 17px Arial,sans-serif;width:82%;min-height:46px;padding:9px;border-radius:28px;color:#211606;border:0;background:linear-gradient(105deg,#c59540,#ffe4a1,#d5a54a)}
    #nayaWelcome button:last-child{font:15px Arial,sans-serif;background:none;color:#f1dab1;margin-top:4px;text-decoration:underline;text-underline-offset:4px}
    #nayaWelcome button:focus-visible{outline:2px solid white;outline-offset:3px}
    </style>
    <img src="/naya-banner-mobile.webp" alt="NAYA Fine Jewelry">
    <h2 id="nayaWelcomeTitle">${en?'Welcome to NAYA':'ברוכים הבאים ל־NAYA'}</h2>
    <p>${en?'Discover jewelry with meaning':'לגלות את היופי שמאחורי כל תכשיט'}</p>
    <button type="button" autofocus>${en?'Enter with music':'כניסה עם מוזיקה'} ♫</button>
    <button type="button">${en?'Enter without music':'כניסה ללא מוזיקה'}</button>`;
    document.body.append(box);
    function choose(on){
      enabled=on;
      write('welcomed','yes');
      write('enabled',on?'on':'off');
      if(on)play();
      box.close();box.remove();
    }
    const choices=box.querySelectorAll('button');
    choices[0].onclick=()=>choose(true);
    choices[1].onclick=()=>choose(false);
    box.oncancel=e=>{e.preventDefault();choose(false)};
    box.showModal();
  }

  // Keep the original player connected during same-site browsing.
  const routes=/^\/(?:index|judaica|category-[\w-]+|product(?:-[^/]+)?|about-naya|blog-post|blog|hamsa|housewarming|jewelry-gifts|kiddush|mezuzah|mitzvah-gifts|modern-judaica|pendant|ring-size|roots|styling)\.html$/;
  const baseTitle=document.title;
  let frame, savedY, focusBefore;
  function navigate(url,push=true){
    if(!frame){
      savedY=scrollY;
      focusBefore=document.activeElement;
      document.querySelector('#mainMenu.open') && document.querySelector('#menuToggle')?.click();
      document.documentElement.style.overflow='hidden';
      for(const el of document.body.children)if(el instanceof HTMLElement && !el.inert && el!==audio){el.inert=true;el.dataset.musicHidden=''}
    }
    const previous=frame;
    const next=document.createElement('iframe');
    next.allow = "autoplay 'none'";
    next.dataset.nayaView=''; next.title='NAYA';
    next.style.cssText='position:fixed;inset:0;border:0;width:100%;height:100%;background:#080603;z-index:2147483647';
    next.onload=()=>{
      if(frame!==next)return;
      try{
        const doc=next.contentDocument;
        if(!doc?.getElementById('nayaMusic'))throw Error();
        const child=next.contentWindow;
        const old=doc.getElementById('nayaSound');
        if(old){
          // A cached page can still have its own legacy player. Disable it permanently.
          old.muted=true;
          old.pause();
          old.removeAttribute('src');
          old.load();
          old.remove();
          const legacy=doc.getElementById('nayaMusic');
          const shared=legacy.cloneNode(true);
          legacy.replaceWith(shared);
          bind(child,shared);
        }
        const clean=new URL(doc.location.href);
        if(clean.searchParams.has('_nayaView')){
          clean.searchParams.delete('_nayaView');
          child.history.replaceState(child.history.state,'',clean.href);
        }
        document.title=next.title=doc.title;
        if(doc.location.href!==location.href)history.replaceState({nayaView:true},'',doc.location.href);
      }catch{location.replace(url)}
    };
    // Bypass pre-player cached HTML when opening an internal view.
    const request = new URL(url,location.href);
    request.searchParams.set('_nayaView','5');
    next.src=request.href;
    if(push)history.pushState({nayaView:true},'',url);
    frame=next;
    document.body.append(next);
    previous?.remove();
    next.focus();
  }
  function bind(win,control){
    win.addEventListener('click',e=>{
      if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
      const el=e.target;
      if(win!==window && el.closest('#checkout')){
        e.preventDefault();e.stopImmediatePropagation();location.assign('/checkout.html');return;
      }
      if(el.closest('button,select,input,textarea,label'))return;
      const link=el.closest('a[href]')||el.closest('#products article.product')?.querySelector('a.product-image-wrap');
      if(!link||link.target||link.hasAttribute('download')||link.getAttribute('href').startsWith('#'))return;
      if(link.id==='productBack' && win!==window){e.preventDefault();e.stopImmediatePropagation();history.back();return}
      if(link.origin!==location.origin||!(link.pathname==='/'||routes.test(link.pathname))){
        if(win!==window && /^https?:$/.test(link.protocol)){e.preventDefault();location.assign(link.href)}
        return;
      }
      if(!frame && !enabled)return;
      e.preventDefault();e.stopImmediatePropagation();
      navigate(link.href);
    },true);
    win.addEventListener('change',e=>{
      if(e.target.id!=='category'||win.location.pathname==='/judaica.html'||(!frame&&!enabled))return;
      e.stopImmediatePropagation();
      navigate((e.target.value?'/category-'+encodeURIComponent(e.target.value)+'.html':'/')+'#catalog');
    },true);
    if(win===window)return;
    addVolume(win,control);
    function sync(){
      control.setAttribute('aria-pressed',String(!audio.paused));
      control.title=button.title;
    }
    sync();
    control.onclick=()=>{button.click();sync()};
    audio.addEventListener('playing',sync);
    audio.addEventListener('pause',sync);
    win.addEventListener('pagehide',()=>{
      audio.removeEventListener('playing',sync);
      audio.removeEventListener('pause',sync);
    },{once:true});
  }
  window.nayaConnect=bind;
  bind(window,button);
  window.addEventListener('popstate',e=>{
    if(e.state?.nayaView){navigate(location.href,false);return}
    if(!frame)return;
    frame.remove();frame=null;
    document.querySelectorAll('[data-music-hidden]').forEach(el=>{el.inert=false;delete el.dataset.musicHidden});
    document.documentElement.style.overflow='';
    document.title=baseTitle;
    focusBefore?.focus({preventScroll:true});
    window.dispatchEvent(new Event('naya:return'));
    window.scrollTo(0,savedY);
    updateVolume();
  });

  render();
  if(first)welcome();else if(enabled)play();
})();
