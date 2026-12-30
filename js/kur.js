// Uygulama olarak ekleme: Chrome/Edge/Android'de tek dokunuş, iPhone'da kısa tarif. İnternetsiz oynama sw.js'te.
const $ = i => document.getElementById(i), ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || /Mac/.test(ua) && navigator.maxTouchPoints > 1, android = /Android/.test(ua);
const uyg = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement && (android || ios);
const kendi = window.top === window && 'serviceWorker' in navigator && (location.protocol == 'https:' || location.hostname == '127.0.0.1') && !/claude/.test(location.hostname), en = () => document.documentElement.lang == 'en', t = (a, b) => en() ? b : a;
let kuruldu = false;
export function goster() { const b = $('kur'); if (b) b.hidden = !kendi || uyg() || kuruldu; }
function tarif() {
  const L = ios ? [t('Alttaki ya da üstteki <b>Paylaş</b> düğmesine dokun (kareden çıkan ok).', 'Tap the <b>Share</b> button (the arrow coming out of a box).'), t('Listeyi kaydır, <b>Ana Ekrana Ekle</b> seç.', 'Scroll the list and choose <b>Add to Home Screen</b>.'), t('<b>Ekle</b> de. Oyun artık simgesinden tam ekran açılır.', 'Tap <b>Add</b>. The game now opens full screen from its icon.')]
    : android ? [t('Tarayıcının sağ üstündeki <b>⋮</b> menüsünü aç.', 'Open the <b>⋮</b> menu of your browser.'), t('<b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b> seç.', 'Choose <b>Add to Home screen</b> or <b>Install app</b>.'), t('Oyun artık simgesinden tam ekran açılır.', 'The game now opens full screen from its icon.')]
      : [t('Oyunu <b>Chrome</b> ya da <b>Edge</b> ile aç.', 'Open the game in <b>Chrome</b> or <b>Edge</b>.'), t('Adres çubuğunun sağındaki <b>yükle</b> simgesine bas. Simge yoksa <b>⋮</b> menüsünden sayfayı uygulama olarak yükle.', 'Press the <b>install</b> icon at the right of the address bar. If it is not there, install the page as an app from the <b>⋮</b> menu.'), t('Oyun kendi penceresinde, masaüstü simgesiyle açılır.', 'The game opens in its own window with a desktop icon.')];
  $('kurL').innerHTML = L.map(x => '<li>' + x + '</li>').join(''); $('kurK').hidden = false; $('kurT').focus();
}
async function bas() {
  const e = window.__kur; if (!e) return tarif(); window.__kur = null;
  try { await e.prompt(); const r = await e.userChoice; if (r.outcome == 'accepted') { kuruldu = true; goster(); indir(); } } catch { tarif(); }
}
// Uygulama kurulduysa kalan dosyalar da yavaş yavaş iner, oyun internetsiz de açılır
async function indir() {
  const c = navigator.connection; if (c?.saveData || c?.type == 'cellular') return; try { const r = await navigator.serviceWorker.ready; r.active?.postMessage({ indir: 1, hafif: !!window.__hafif, dil: en() ? 1 : 0 }); navigator.storage?.persist?.(); } catch { }
}
export function baslat() {
  if (!kendi) return goster(); $('kur').onclick = bas; $('kurT').onclick = () => $('kurK').hidden = true; $('kurK').onclick = e => { if (e.target.id == 'kurK') $('kurK').hidden = true; };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__kur = e; goster(); }); addEventListener('appinstalled', () => { kuruldu = true; window.__kur = null; goster(); indir(); });
  navigator.serviceWorker.addEventListener('message', e => { const d = e.data || {}, i = $('kurI'); if (!i || !d.toplam) return; i.hidden = false; i.textContent = d.bitti ? t('İnternetsiz oynamaya hazır.', 'Ready to play offline.') : t('İnternetsiz oynamak için iniyor: ', 'Downloading for offline play: ') + Math.round(d.n / d.toplam * 100) + '%'; });
  navigator.serviceWorker.register('sw.js').then(() => { if (uyg()) setTimeout(indir, 8000); }).catch(() => { }); goster();
}
