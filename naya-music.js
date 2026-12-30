(()=>{
  const bar = document.querySelector('.topbar-left-controls');
  if (!bar || document.getElementById('nayaMusic')) return;
  bar.insertAdjacentHTML('afterbegin', `<style>
#nayaMusic{display:grid;place-items:center;padding:0;width:44px;min-width:44px;color:#f6d378}
#nayaMusic[aria-pressed=true]{background:#efc363;color:#191207}
#nayaMusic:focus-visible{outline:2px solid white}
#nayaMusic[aria-pressed=false] .stop,#nayaMusic[aria-pressed=true] .notes{display:none}
@media(max-width:360px){.site-topbar .topbar-left-controls{gap:4px}#nayaMusic{width:38px;min-width:38px}}
</style>
<button type="button" id="nayaMusic" class="lang-toggle" aria-pressed="false" aria-label="מוזיקת רקע">
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><g class="notes"><path d="M9 17V5l12-3v13M9 9l12-3"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="18" cy="15" rx="3" ry="2.5"/></g><rect class="stop" x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>
</button>`);
  const button = document.getElementById('nayaMusic');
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
  const navigation = performance.getEntriesByType('navigation')[0];
  const freshVisit = navigation?.type === 'reload' ||
    (navigation?.type === 'navigate' && !document.referrer.startsWith(location.origin + '/'));
  if (freshVisit) write('enabled','on');
  let enabled = freshVisit || read('enabled') !== 'off';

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
    try { await audio.play(); }
    catch(error) {
      if (!enabled || !audio.paused) return;
      failed = !['NotAllowedError','AbortError'].includes(error.name);

      render();
    }
  }
  audio.addEventListener('playing',render);
  audio.addEventListener('pause',render);
  button.addEventListener('click',()=>{
    enabled = audio.paused;
    write('enabled',enabled?'on':'off');
    if (enabled) play();
    else { audio.pause(); write('position',audio.currentTime); }
  });
  function unlock(event) {
    if (!enabled || !audio.paused || !event.isTrusted) return;
    if (event.target instanceof Element && (button.contains(event.target) || event.target.closest('video'))) return;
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
  render();
  if (enabled) play();
})();
