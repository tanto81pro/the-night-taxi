// Bir taksi odası. En çok 3 kişi: 0 şoför (oyunu onun cihazı yürütür), 1 ön koltuk, 2 arka koltuk.
// Kimden ne gelebileceğine burası karar verir: koltuğu sunucu damgalar, tanımadığı mesajı atar, imkânsız değerleri hile sayar.
const EN = 3, TUS = new Set(['Digit1', 'Digit2', 'Digit3', 'Digit7', 'KeyE', 'KeyQ', 'KeyR', 'KeyT', 'KeyH', 'Tam']), TUT = new Set(['KeyX', 'KeyE']);
const OP = new Set(['gece', 'sub', 'note', 'snd', 'cab', 'dark', 'dec', 'tail', 'kart', 'engel', 'temiz', 'park', 'title', 'fl', 'res', 'mola', 'menu', 'pl']);
const sayi = (v, a, b) => typeof v == 'number' && Number.isFinite(v) && v >= a && v <= b;
export const temizAd = s => String(s || '').normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);
const anahtar = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
const ayni = (a, b) => { if (typeof a != 'string' || a.length != b.length) return false; let f = 0; for (let i = 0; i < a.length; i++) f |= a.charCodeAt(i) ^ b.charCodeAt(i); return !f; };
export class Oda {
  constructor(kod, bitti) { this.kod = kod; this.bitti = bitti; this.K = new Map(); this.atilan = new Set(); this.t0 = this.son = Date.now(); this.h = { s: null, t: 0, m: 0, art: [], suc: 0, mermi: 2, mT: 0, gece: 0 }; this.yok = 0; }
  // k: bağlantı bilgisi, yaz: karşıya yaz, kapat: bağlantıyı kes
  gir(k, yaz, kapat) {
    const ad = temizAd(k.ad) || 'Oyuncu', red = x => { yaz(JSON.stringify(['x', x])); kapat(); return null; }; const iz = k.ip + '|' + ad.toLocaleLowerCase('tr'); if (this.atilan.has(iz)) return red('atildin');
    let p = k.key && [...this.K.values()].find(q => ayni(k.key, q.key)); if (p) { p.kapat?.(); } else { const ilk = !this.K.size; if (ilk && !k.yeni) return red('yok'); if (!ilk && k.yeni) return red('dolu'); let s = 0; while ([...this.K.values()].some(q => q.s == s)) s++; if (s >= EN) return red('dolu'); p = { id: anahtar().slice(0, 8), s, key: ilk && /^[0-9a-f]{24}$/.test(k.key || '') ? k.key : anahtar() }; this.K.set(p.id, p); }
    Object.assign(p, { ad, iz, yaz, kapat, on: true, kova: p.s ? 40 : 140, kt: Date.now(), ates: 0, soz: 0, off: 0 }); p.tok = {}; yaz(JSON.stringify(['hi', { s: p.s, key: p.key, kod: this.kod }])); this.liste(); if (p.s) this.sofor()?.yaz(JSON.stringify(['gir', p.s])); else for (const q of this.K.values()) if (q.s && q.on) yaz(JSON.stringify(['gir', q.s])); return { p, tok: p.tok };
  }
  sofor() { const p = [...this.K.values()].find(q => q.s == 0); return p?.on ? p : null; }
  cik(b) { const { p, tok } = b; if (p.tok !== tok) return; p.on = false; p.off = Date.now(); this.liste(); if (![...this.K.values()].some(q => q.on)) this.yok = Date.now(); }
  ayril(p, x) { this.K.delete(p.id); if (x) p.yaz(JSON.stringify(['x', x])); p.tok = null; p.kapat(); if (p.s == 0) return this.kapan('kapandi'); this.liste(); }
  kapan(x) { for (const p of this.K.values()) { if (p.on) { p.yaz(JSON.stringify(['x', x])); p.tok = null; p.kapat(); } } this.K.clear(); this.bitti?.(); }
  herkes(m, haric) { const s = typeof m == 'string' ? m : JSON.stringify(m); for (const p of this.K.values()) if (p.on && p.s !== haric) p.yaz(s); }
  liste() { this.herkes(['oda', [...this.K.values()].sort((a, b) => a.s - b.s).map(p => [p.s, p.ad, p.on ? 1 : 0])]); }
  // 15 saniyede bir: kopanları ve boş odayı temizler
  temizle() { const t = Date.now(); for (const p of [...this.K.values()]) if (!p.on && t - p.off > (p.s ? 60000 : 45000)) { this.K.delete(p.id); if (p.s == 0) return this.kapan('kapandi'); this.liste(); } if (!this.K.size || t - this.son > 20 * 60000) this.kapan('bosta'); }
  suc(n, neden) { this.h.suc += n; this.h.neden = neden; if (this.h.suc >= 4) this.kapan('hile'); }
  gelen(b, ham) {
    const { p, tok } = b; if (p.tok !== tok) return; const t = Date.now(); p.kova = Math.min(p.s ? 60 : 140, p.kova + (t - p.kt) / 1000 * (p.s ? 22 : 45)); p.kt = t; if (--p.kova < 0) { if (p.kova < -150) this.ayril(p, 'hizli'); return; }
    if (typeof ham != 'string' || ham.length > (p.s ? 200 : 40000)) return this.ayril(p, 'bozuk'); let m; try { m = JSON.parse(ham); } catch { return this.ayril(p, 'bozuk'); } if (!Array.isArray(m)) return; const [a, x, y, z] = m;
    if (a == 'z') { if (Number.isInteger(x) && x >= 0 && x < 6 && t - p.soz > 900) { p.soz = t; this.son = t; this.herkes(['z', p.s, x]); } return; }
    if (a == 'cik') return this.ayril(p); if (a == 'pn') return p.yaz(JSON.stringify(['pn', sayi(x, 0, 1e15) ? x : 0]));
    if (p.s) { const S = this.sofor(); if (!S) return; this.son = t;
      if (a == 'a') { if (TUS.has(x)) S.yaz(JSON.stringify(['a', p.s, x])); } else if (a == 'h') { if (TUT.has(x)) S.yaz(JSON.stringify(['h', p.s, x, y ? 1 : 0])); }
      else if (a == 'g') { if (sayi(x, -3.2, 3.2) && sayi(y, -1.3, 1.3) && Number.isInteger(z) && z >= 0 && z < 8) S.yaz(JSON.stringify(['g', p.s, x, y, z])); }
      else if (a == 'f') { const u = [x, y, z]; if (u.every(v => sayi(v, -1.01, 1.01)) && Math.abs(Math.hypot(...u) - 1) < .03 && t - p.ates > 350) { p.ates = t; S.yaz(JSON.stringify(['f', p.s, x, y, z])); } } return; }
    // şoför
    if (a == 'at') { const q = [...this.K.values()].find(q => q.s === x && q.s); if (q) { this.atilan.add(q.iz); this.ayril(q, 'atildin'); } return; }
    if (a == 'dir') { const q = [...this.K.values()].find(q => q.s === x && q.s && q.on); if (q && !this.h.gece) { p.s = q.s; q.s = 0; for (const r of [p, q]) r.yaz(JSON.stringify(['hi', { s: r.s, key: r.key, kod: this.kod }])); this.liste(); } return; }
    if (a == 'o') { if (!OP.has(x)) return; this.son = t; const H = this.h; if (x == 'gece') { if (!Number.isInteger(y?.n) || y.n < 1 || y.n > 6) return; H.gece = y.n; if (!y.ara) Object.assign(H, { m: 0, mermi: 2, art: [] }); H.s = null; } if (x == 'res' || x == 'menu') H.gece = 0; const s = JSON.stringify(['o', x, y]); if (Number.isInteger(m[4]) && m[4] > 0) { for (const q of this.K.values()) if (q.s == m[4] && q.on) q.yaz(s); } else for (const q of this.K.values()) if (q.s && q.on && q.s !== z) q.yaz(s); return; }
    if (a == 'd' && x && typeof x == 'object') { this.son = t; if (!this.denetle(x, t)) return; const s = Number.isInteger(y) && y > 0 ? y : 0, j = JSON.stringify(['d', x]); for (const q of this.K.values()) if (q.s && q.on && (!s || q.s == s)) q.yaz(j); }
  }
  // Oyunun kuralları içinde olamayacak değerler
  denetle(d, t) {
    const H = this.h, c = d.c, g = d.g || {}; if (c) { if (!Array.isArray(c) || c.length > 16 || !c.every(v => sayi(v, -20000, 20000))) { this.suc(1, 'veri'); return false; } if (c[4] > 47) { this.suc(1, 'hiz'); return false; } if (H.s != null) { const dt = Math.max(.25, (t - H.t) / 1000 + .6); if (c[1] - H.s > 50 * dt + 6) { this.suc(1, 'yol'); H.s = c[1]; H.t = t; return false; } } H.s = c[1]; H.t = t; }
    if (g.money !== undefined) { if (!Number.isInteger(g.money) || Math.abs(g.money) > 100000) { this.suc(4, 'para'); return false; } const f = g.money - H.m; H.m = g.money; if (f > 0) { H.art.push([t, f]); H.art = H.art.filter(q => t - q[0] < 20000); if (H.art.reduce((a, q) => a + q[1], 0) > 700) { this.suc(4, 'para'); return false; } } }
    if (g.shots !== undefined) { if (!Number.isInteger(g.shots) || g.shots < 0 || g.shots > 2) { this.suc(4, 'mermi'); return false; } if (g.shots > H.mermi) { if (H.gece != 6 || t - H.mT < 45000) { this.suc(4, 'mermi'); return false; } H.mT = t; } H.mermi = g.shots; } return true;
  }
}
