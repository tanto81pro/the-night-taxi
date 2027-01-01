// Birlikte oyun: bağlantı, oda ekranı ve şoförün dünyasını öbür cihazlara aktaran katman.
// Oyunu şoförün cihazı yürütür. Misafirler gördüğünü çizer, isteklerini gönderir. Gelen her şey kullanılmadan önce süzülür.
const $ = i => document.getElementById(i), yerel = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), SRV = yerel ? 'ws://127.0.0.1:8124/ws' : 'wss://night-taxi-oda.tanto81pro.workers.dev/ws';
export const co = { on: false, host: false, guest: false, seat: 0, n: 1, L: 0, P: [], kod: '', own: null, eq: null, rem: {}, skip: -1, uygun: yerel || /\.github\.io$/.test(location.hostname) };
let ws = null, api = null, key = '', ad = '', dene = 0, son = 0, derin = 0, kapali = true, tt = 0, sT = 0; const t = (a, b) => co.L ? b : a, AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const num = (v, a, b, d = 0) => typeof v == 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d, yazi = (s, n) => String(s ?? '').slice(0, n);
export const SOZ = [['Alma onu!', 'Do not let them in!'], ['Bence güvenli', 'Looks safe to me'], ['Arkana bak!', 'Look behind you!'], ['Yavaşla!', 'Slow down!'], ['Vur onu!', 'Shoot it!'], ['Çok korktum', 'I am so scared']];
const KOL = [['Şoför', 'Driver'], ['Ön koltuk', 'Front seat'], ['Arka koltuk', 'Back seat']];
export const isim = s => co.P.find(p => p[0] == s)?.[1] || '';
const yolla = m => { if (ws?.readyState == 1) { ws.send(JSON.stringify(m)); return true; } };
export const gonder = (...m) => yolla(m);
// Şoförden herkese tek seferlik olay. haric: o koltuğa gitmez, kime: yalnız ona gider
export const op = (ad, v, haric = co.skip, kime = 0) => { if (co.host && co.n > 1) yolla(['o', ad, v, haric, kime]); };
// Nesnenin dış çağrılarını öbür cihazlarda da çalıştırır. İç içe çağrılar bir kez gider.
export function sar(o, grup, L) { for (const k of L) { const f = o[k].bind(o); o[k] = (...a) => { if (!derin && co.host && co.n > 1) op(grup, [k, ...a]); derin++; try { return f(...a); } finally { derin--; } }; } }
export const SES = ['thunder', 'gun', 'bone', 'crash', 'sting', 'riser', 'scream', 'growl', 'breath', 'bang', 'screech', 'bell', 'fogHorn', 'powerDown', 'horn', 'starter', 'glass', 'fx', 'hush', 'whisper', 'cash', 'door', 'window', 'music', 'speak', 'voices', 'noise', 'tone'], KAB = ['crack', 'fixGlass', 'write'];
// Gelen ses ve kabin çağrıları: yalnız bilinen adlar, sınırlı sayılar
const arg = v => typeof v == 'number' ? num(v, -2, 12000) : typeof v == 'string' ? v.slice(0, 400) : typeof v == 'boolean' ? v : v && typeof v == 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).slice(0, 14).filter(([k]) => /^[a-zA-Z]{1,6}$/.test(k)).map(([k, q]) => [k, k == 'g' ? num(q, 0, 2.5) : typeof q == 'string' ? q.slice(0, 20) : typeof q == 'number' ? num(q, -10, 12000) : !!q])) : undefined;
export function cagir(o, L, [k, ...a]) { if (!L.includes(k)) return; a = a.slice(0, 6).map(arg); if (k == 'noise') { a[0] = num(a[0], .01, 6, .1); a[3] = num(a[3], 0, 2.5); } if (k == 'tone') { a[1] = num(a[1], .01, 8, .1); a[2] = num(a[2], 0, 2); } if (k == 'scream' || k == 'riser' || k == 'growl' || k == 'hush' || k == 'bell') a[0] = a[0] === undefined ? undefined : num(a[0], .2, 8, 1); if (k == 'voices' || k == 'speak') { if (!/^[a-z0-9_]{2,24}$/.test(a[0])) return; if (k == 'voices') a[1] = a[1] ? 1 : 0; } try { o[k](...a); } catch { } }
// ---- Şoför: dünyanın özeti. Yalnız değişenler gider.
let eski = {}; export const sifirla = () => { eski = {}; };
export function yay(o, kime) { const d = { c: o.c }; for (const g in o) { if (g == 'c') continue; const e = eski[g] ||= {}; let v = null; for (const k in o[g]) { const s = JSON.stringify(o[g][k]); if (kime || e[k] !== s) { (v ||= {})[k] = o[g][k]; if (!kime) e[k] = s; } } if (v) d[g] = v; } yolla(['d', d, kime || 0]); }
// ---- Bağlantı
function bagla(yeni) {
  kapali = false; const q = new URLSearchParams({ k: co.kod, ad }); if (key) q.set('key', key); if (yeni) q.set('yeni', 1); let hi = false; const w = ws = new WebSocket(SRV + '?' + q); durum(t('Bağlanıyor…', 'Connecting…'));
  w.onmessage = e => { if (w !== ws) return; son = performance.now(); let m; try { m = JSON.parse(e.data); } catch { return; } if (!Array.isArray(m)) return; if (m[0] == 'hi') { hi = true; dene = 0; const a = co.on; key = m[1].key; co.on = true; co.seat = m[1].s | 0; co.host = co.seat == 0; co.guest = !co.host; durum(''); if (!a) api.basla(); oda(); return; } try { gel(m); } catch (x) { console.warn('oda', m[0], x); } };
  w.onclose = () => { if (w !== ws || kapali) return; if (!hi && !co.on) { ws = null; kapali = true; if (!$('odD').textContent || /…$/.test($('odD').textContent)) durum(t('Bağlanılamadı. Kodu ve internetini kontrol et.', 'Could not connect. Check the code and your internet.'), 1); return; } if (++dene > 8) return bitir(t('Bağlantı koptu', 'Connection lost')); co.kopuk = 1; api.kopuk(true); setTimeout(() => { if (!kapali) bagla(co.host); }, Math.min(5000, 500 * dene)); };
}
const SEBEP = { yok: ['Bu kodla açık bir taksi yok', 'No taxi is open with this code'], dolu: ['Bu taksi dolu', 'This taxi is full'], atildin: ['Şoför seni taksiden indirdi', 'The driver removed you'], kapandi: ['Şoför taksiyi kapattı', 'The driver closed the taxi'], bosta: ['Uzun süre kimse oynamadı, taksi kapandı', 'The taxi was idle and closed'], hile: ['Hile algılandı, taksi kapatıldı', 'Cheating detected, the taxi was closed'], hizli: ['Çok hızlı istek gönderildi', 'Too many requests'], bozuk: ['Bağlantı hatası', 'Connection error'] };
function bitir(x) { const vardi = co.on; kapali = true; const w = ws; ws = null; try { w?.close(); } catch { } const g = co.guest; Object.assign(co, { on: false, host: false, guest: false, n: 1, P: [], own: null, eq: null, rem: {}, kopuk: 0, seat: 0 }); key = ''; sifirla(); document.body.classList.remove('misafir', 'birlik'); ekip(); if (vardi) api.bitti(g); durum(x || '', !!x); if (vardi && x) { oda(); if (g || !api.oyunda()) api.goster('oda'); else api.not(x); } }
export function ayril() { if (!co.on) return; yolla(['cik']); bitir(''); }
function gel(m) {
  const [a, x, y, z, w, v] = m; if (a == 'x') return bitir(t(...(SEBEP[x] || SEBEP.bozuk))); if (a == 'pn') { co.ms = Math.round(performance.now() - num(x, 0, 1e12)); return; }
  if (a == 'oda') { const n0 = co.P; co.P = (Array.isArray(x) ? x : []).slice(0, 3).map(p => [p[0] | 0, yazi(p[1], 14), p[2] ? 1 : 0]); co.n = co.P.filter(p => p[2]).length; for (const p of co.P) { const q = n0.find(q => q[0] == p[0]); if (n0.length && p[0] != co.seat && (!q || q[2] != p[2])) api.not(p[1] + t(p[2] ? ' taksiye bindi' : ' bağlantısı koptu', p[2] ? ' got in' : ' lost connection')); } for (const q of n0) if (!co.P.some(p => p[0] == q[0]) && q[0] != co.seat) { api.not(q[1] + t(' ayrıldı', ' left')); delete co.rem[q[0]]; } if (co.kopuk) { co.kopuk = 0; api.kopuk(false); } const S = co.P.find(p => p[0] == 0); if (co.guest) api.kopuk(!S?.[2]); document.body.classList.toggle('misafir', co.guest); document.body.classList.toggle('birlik', co.on); ekip(); oda(); return; }
  if (a == 'z') { if (SOZ[y]) api.soz(x | 0, t(...SOZ[y])); return; }
  if (co.host) { const r = co.rem[x] ||= { y: 0, p: 0, f: 0, K: {} }; if (a == 'gir') { api.tam(x); } else if (a == 'g') { r.y = num(y, -3.2, 3.2); r.p = num(z, -1.3, 1.3); r.f = w | 0; } else if (a == 'h') r.K[y] = z ? 1 : 0; else if (a == 'a') api.istek(x, y); else if (a == 'f') api.ates(x, [num(y, -1, 1), num(z, -1, 1), num(w, -1, 1)]); return; }
  if (a == 'o') api.olay(x, y); else if (a == 'd') { co.sonD = performance.now(); api.durum(x); }
}
// Misafirin bakışı ve bağlantı sağlığı
let g0 = ''; export function kare(dt, look, fl) {
  if (!co.on) return; if ((tt -= dt) < 0) { tt = 2; yolla(['pn', performance.now()]); } if (co.guest && (sT -= dt) < 0) { sT = .11; const a = Math.round(look.y * 50) / 50, b = Math.round(look.p * 50) / 50, s = a + ',' + b + ',' + fl; if (s !== g0) { g0 = s; yolla(['g', a, b, fl]); } }
  co.don = co.guest && !co.kopuk && performance.now() - (co.sonD || 0) > 2500;
}
let tut = {}; export const tus = (k, v) => { if (!!tut[k] == !!v) return; tut[k] = v; yolla(['h', k, v ? 1 : 0]); };
export const basili = k => co.host && Object.values(co.rem).some(r => r.K[k]);
// ---- Ekran
const durum = (x, kotu) => { $('odD').textContent = x; $('odD').className = 'foot' + (kotu ? ' kotu' : ''); }, el = (e, x, c) => { const q = document.createElement(e); if (x != null) q.textContent = x; if (c) q.className = c; return q; };
function ekip() { const e = $('ekip'); e.replaceChildren(); if (co.on && co.P.length > 1) for (const [s, n, on] of co.P) { const q = el('span', n); if (!on) q.className = 'yok'; if (s == co.seat) q.classList.add('ben'); e.append(q); } }
const link = () => location.origin + location.pathname + '?oda=' + co.kod;
export function oda() {
  const ic = co.on; $('odG').hidden = ic; $('odI').hidden = !ic; $('odAd').value ||= ad; if (!co.uygun) { $('odG').hidden = true; durum(t('Birlikte oyun sadece oyunun kendi sitesinde çalışıyor: tanto81pro.github.io/the-night-taxi', 'Playing together works only on the game site: tanto81pro.github.io/the-night-taxi')); return; } if (!ic) return; $('odK').textContent = co.kod; const L = $('odL'); L.replaceChildren();
  for (const s of [0, 1, 2]) { const p = co.P.find(p => p[0] == s), r = el('div', null, 'kl' + (p ? '' : ' bos')); r.append(el('b', t(...KOL[s])), el('span', p ? p[1] + (s == co.seat ? t(' (sen)', ' (you)') : '') + (p[2] ? '' : t(' · koptu', ' · offline')) : t('Boş', 'Empty'))); if (p && co.host && s) { if (!api.oyunda()) { const a = el('button', t('Direksiyonu ver', 'Give the wheel')); a.onclick = () => yolla(['dir', s]); r.append(a); } const b = el('button', t('İndir', 'Remove')); b.onclick = () => yolla(['at', s]); r.append(b); } L.append(r); }
  const N = $('odN'); N.replaceChildren(); if (co.host) { const a = api.acik(); for (let i = 1; i <= 6; i++) { if (i == 6 && a < 3) break; const b = el('button', i == 6 ? t('Sonsuz', 'Endless') : i); b.disabled = i < 6 && i > a; b.onclick = () => api.gece(i); N.append(b); } $('odH').textContent = co.n > 1 ? t('Geceyi seç, hep birlikte başlayın.', 'Pick a night and start together.') : t('Kodu ya da linki arkadaşına gönder. Binince geceyi seç.', 'Send the code or link to a friend. Pick a night once they are in.'); } else $('odH').textContent = t('Şoför geceyi seçince oyun başlayacak.', 'The game starts when the driver picks a night.');
  $('odP').textContent = navigator.share ? t('Davet et', 'Invite') : t('Linki kopyala', 'Copy link');
}
export function kur(a) {
  api = a; try { ad = localStorage.getItem('nt_ad') || ''; } catch { } $('odAd').value = ad; const oku = () => { ad = $('odAd').value.replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 14); if (!ad) { durum(t('Önce adını yaz', 'Enter your name first'), 1); $('odAd').focus(); return false; } try { localStorage.setItem('nt_ad', ad); } catch { } return true; };
  $('birB').onclick = () => { oda(); api.goster('oda'); }; $('odX').onclick = () => { ayril(); api.goster('menu'); };
  $('odY').onclick = () => { if (!kapali && ws || !oku()) return; api.ses(); co.kod = [...crypto.getRandomValues(new Uint8Array(6))].map(b => AB[b % 32]).join(''); key = ''; bagla(true); };
  const kat = () => { if (!kapali && ws || !oku()) return; const k = ($('odC').value.match(/oda=([a-z0-9]{6})/i)?.[1] || $('odC').value).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!/^[A-HJ-NP-Z2-9]{6}$/.test(k)) return durum(t('Kod 6 harf ya da rakam olmalı', 'The code has 6 letters or digits'), 1); api.ses(); co.kod = k; key = ''; bagla(false); }; $('odB').onclick = kat; for (const i of ['odC', 'odAd']) $(i).addEventListener('keydown', e => { e.stopPropagation(); if (e.key == 'Enter' && i == 'odC') kat(); });
  $('odP').onclick = async () => { const u = link(); try { if (navigator.share) return await navigator.share({ title: 'The Night Taxi', text: t('Taksime bin! Kod: ', 'Get in my taxi! Code: ') + co.kod, url: u }); await navigator.clipboard.writeText(u); durum(t('Link kopyalandı', 'Link copied')); } catch (e) { if (e.name != 'AbortError') durum(u); } };
  const sz = $('soz'); SOZ.forEach((_, i) => { const b = el('button'); b.addEventListener('pointerdown', e => { e.preventDefault(); sozYolla(i); }); sz.append(b); }); $('odBirak').onclick = () => api.birak();
}
// Davet linkiyle gelindiyse oda ekranı açılır
export function davet() { const k = new URLSearchParams(location.search).get('oda'); if (k && co.uygun && !co.on) { $('odC').value = k.slice(0, 6).toUpperCase(); oda(); api.goster('oda'); durum(ad ? '' : t('Adını yaz ve Katıl’a bas', 'Enter your name and press Join')); }
}
export function sozAc(v) { const s = $('soz'); if (v === undefined) v = s.hidden; if (!co.on) v = false; s.hidden = !v; if (v) [...s.children].forEach((b, i) => { b.replaceChildren(el('kbd', i + 1), t(...SOZ[i])); }); return !s.hidden; }
export const sozAcik = () => !$('soz').hidden; export function sozYolla(i) { if (SOZ[i]) yolla(['z', i]); sozAc(false); }
if (yerel) co.kes = () => ws?.close();
// Oyun ekranı gizlense de bağlantı ölmesin
addEventListener('pagehide', () => { if (co.on && co.guest) yolla(['g', 0, 0, 0]); });
export { num, yazi };
