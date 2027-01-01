// Rota: yol eğrisi, kavşaklar, bölgeler ve hedef yerleri. Her şey yol boyunca geçen metre (s) ile ölçülür.
import * as T from '../lib/three.module.js';
export const CH = 32;
const DS = .5, MAXS = 16000, N = MAXS / DS + 4, mk = () => ({ y: new Float32Array(N), x: new Float32Array(N), z: new Float32Array(N) });
const M = mk(); let A = M;
// 0 şehir, 1 orman, 2 tünel, 3 sahil, 4 açık arazi, 9 U dönüşü boşluğu
export const kinds = [], hubs = new Map(), places = [];
export const R = { seed: 0, last: 0 };
const base = s => .6 / 170 * Math.cos(s / 170) + .35 / 71 * Math.cos(s / 71 + 1);
const flat = i => hubs.has(i) || kinds[i] == 9 || places.some(p => i >= p.i0 && i <= p.i1), ss = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
function plain(s) { const i = Math.floor(s / CH), f = s / CH - i; if (flat(i)) return 0; let w = 1; if (flat(i - 1)) w = ss(f); if (flat(i + 1)) w = Math.min(w, ss(1 - f)); const k = kinds[i]; return base(s + R.seed) * w * (k == 1 || k == 3 ? 1.35 : 1); }
// U dönüşü: önce hafif sağa, sonra geniş sola. Açı, aynı yola tam oturacak şekilde bulunur.
const UT = (() => { let a = .6, b = 1.4; for (let i = 0; i < 50; i++) { const t = (a + b) / 2; 13 / t * (1 - Math.cos(t)) - 62 / (Math.PI + 2 * t) * Math.cos(t) > 0 ? b = t : a = t; } return a; })();
function curv(s) {
  const i = Math.floor(s / CH); for (let q = i; q >= i - 3; q--) { const h = hubs.get(q); if (!h) continue; const u = s - q * CH, d = h.dir; if (d == 2) { if (u < 10 || u >= 54 && u < 64) return 0; if (u < 16.5 || u >= 47.5 && u < 54) return -UT / 6.5; if (u < 47.5) return (Math.PI + 2 * UT) / 31; if (u < 128) return -plain(2 * q * CH + 64 - s); } else if (q == i) return d && u >= 4 && u < 23 ? -d * Math.PI / 38 : 0; }
  return plain(s);
}
function bake(o, s0, s1 = MAXS) { let j = Math.max(0, Math.round(s0 / DS)); const e = Math.min(N - 1, Math.round(s1 / DS)); for (; j < e; j++) { const k = curv((j + .5) * DS), y = o.y[j], n = y + k * DS, a = (y + n) / 2; o.y[j + 1] = n; o.x[j + 1] = o.x[j] - Math.sin(a) * DS; o.z[j + 1] = o.z[j] - Math.cos(a) * DS; } }
let baked = 0; const lim = s => Math.min(MAXS, s, Math.max(0, kinds.length * CH - 64)); // yalnız planlanan yol hesaplanır, gerisi yaklaştıkça
export const rebake = s => { s = Math.max(0, s); baked = Math.max(s, lim(s + 1500)); bake(M, s, baked); };
const extend = s => { if (baked < Math.min(MAXS, s)) { const e = Math.max(baked, lim(s + 500)); if (e > baked) { bake(M, baked, e); baked = e; } } };
const at = s => { s = Math.max(0, Math.min(MAXS - 1, s)) / DS; const i = Math.floor(s); return [i, s - i]; };
export function yawAt(s) { const [i, f] = at(s); return A.y[i] + (A.y[i + 1] - A.y[i]) * f; }
export function curvAt(s) { return (yawAt(s + .5) - yawAt(s - .5)); }
export function roadPos(s, lat, out = new T.Vector3(), y = 0) { const [i, f] = at(s), a = A.y[i] + (A.y[i + 1] - A.y[i]) * f; return out.set(A.x[i] + (A.x[i + 1] - A.x[i]) * f + Math.cos(a) * lat, y, A.z[i] + (A.z[i + 1] - A.z[i]) * f - Math.sin(a) * lat); }
export function zoneAt(s) { const k = kinds[Math.floor(Math.max(0, s) / CH)] ?? 0; return k == 9 ? 0 : k; }
export const limitAt = s => { const z = zoneAt(s); return z == 0 || z == 2 ? 60 : 90; };
// Kavşağın bir koluna ait geçici yol
export function arm(h, d) { h.A ||= {}; if (h.A[d]) return h.A[d]; const o = { y: M.y.slice(), x: M.x.slice(), z: M.z.slice() }, was = h.dir; h.dir = d; bake(o, h.i * CH, (h.i + 6) * CH); h.dir = was; return h.A[d] = o; }
export function within(o, f) { const p = A; A = o; try { return f(); } finally { A = p; } }
// ---- Plan
const rn = n => Math.random() * n | 0, end = () => kinds.length, city = (n, k = 0) => { while (n-- > 0) kinds.push(k); };
export function addHub(want) { hubs.set(end(), { i: end(), want: want ?? (Math.random() < .08 ? 2 : rn(3) - 1), dir: null }); kinds.push(0); }
function pattern() { city(5 + rn(2)); const r = Math.random(); if (r < .5) { const k = r < .2 ? 1 : r < .32 ? 2 : 3; city(k == 2 ? 4 : 5 + rn(2), k); city(5); } addHub(); }
export function ensure(s) { if (R.net) return extend(s - 200); const n = Math.ceil(s / CH) + 1; let g = 0; while (end() < n && g++ < 90) pattern(); extend(s - 200); }
export function reset(first = 7) { R.net = false; kinds.length = 0; hubs.clear(); places.length = 0; R.seed = rn(4000) * 1; city(first); addHub(); ensure(1200); M.y[0] = M.x[0] = M.z[0] = 0; rebake(0); }
export function cut(i) { kinds.length = Math.min(kinds.length, i); for (const k of [...hubs.keys()]) if (k >= i) hubs.delete(k); for (let j = places.length; j--;) if (places[j].i1 >= i) places.splice(j, 1); }
// i. parçadan başlayan yolculuk. wants: kavşaklarda dönülecek yönler
export function ride(i, id, zone, wants, label) { ensure((i + 1) * CH); cut(i); city(3); wants.forEach((w, j) => { addHub(w); const h = hubs.get(end() - 1); h.label = label; city(4); if (j < wants.length - 1 && Math.random() < .35) { city(4, 1); city(4); } }); city(4, zone); const p = { id, i0: end(), i1: end() + 2, s: (end() + 1) * CH + 16, zone }; city(3, zone); places.push(p); city(2, zone); city(Math.random() < .5 ? 4 : 7); addHub(); ensure(end() * CH + 900); rebake((i - 1) * CH); return p; }
// Araya parça ekler, sonrası kayar
export function insert(i, arr) { const n = arr.length; kinds.splice(i, 0, ...arr.map(a => a.hub != null ? 0 : a)); const hs = [...hubs.values()]; hubs.clear(); for (const h of hs) { if (h.i >= i) h.i += n; hubs.set(h.i, h); } arr.forEach((a, k) => { if (a.hub != null) hubs.set(i + k, { i: i + k, want: a.hub, dir: null, label: a.label }); }); for (const p of places) if (p.i0 >= i) { p.i0 += n; p.i1 += n; p.s += n * CH; } return n * CH; }
export function nextHub(s) { let b = null; for (const h of hubs.values()) if (h.dir == null && h.i * CH + 8 > s && (!b || h.i < b.i)) b = h; return b; }
export function hubGap(s) { for (const h of hubs.values()) if (h.dir != null && s > h.i * CH - 2 && s < h.i * CH + (h.dir == 2 ? 62 : 26)) return 0; const h = nextHub(s); return h ? h.i * CH - s : 1e4; }
// Yolcu alınabilecek düz bir şehir parçası
export function spot(s) { for (let i = Math.ceil(s / CH); ; i++) { ensure((i + 8) * CH); if ([-1, 0, 1].every(k => (kinds[i + k] ?? 9) == 0) && ![-1, 0, 1, 2].some(k => hubs.has(i + k)) && !places.some(p => i >= p.i0 - 1 && i <= p.i1 + 1)) return i * CH + 16; if (i > MAXS / CH - 12) return s; } }
// Birlikte oyunda yolun f. parçadan sonrasını paketler / açar
export const paket = f => ({ f, seed: R.seed, k: kinds.slice(f), h: [...hubs.values()].filter(h => h.i >= f).map(h => [h.i, h.want, h.dir, h.label || '']), p: places.filter(p => p.i0 >= f).map(p => [p.id, p.i0, p.i1, p.s, p.zone]) });
export function ac(d, yerler) {
  const f = d?.f | 0, tam = Number.isInteger; if (!Array.isArray(d?.k) || d.k.length > 700 || f < 0 || f > kinds.length) return false; cut(f); R.seed = tam(d.seed) ? d.seed : R.seed; for (const k of d.k) kinds.push([0, 1, 2, 3, 4, 9].includes(k) ? k : 0); for (const [i, want, dir, label] of (d.h || []).slice(0, 80)) if (tam(i) && i >= f && i < kinds.length) hubs.set(i, { i, want: [-1, 0, 1, 2].includes(want) ? want : 0, dir: [-1, 0, 1, 2].includes(dir) ? dir : null, label: String(label || '').slice(0, 30) || undefined });
  for (const [id, i0, i1, s, zone] of (d.p || []).slice(0, 12)) if (yerler.includes(id) && tam(i0) && tam(i1) && tam(s)) places.push({ id, i0, i1, s, zone: zone | 0 }); return true;
}
// Isıtma turu: her bölgeden bir parça ve bir kavşak. Durulacak yerleri döndürür.
export function tour() { kinds.length = 0; hubs.clear(); places.length = 0; R.seed = 7; city(5); addHub(1); city(5); city(5, 1); city(5, 3); city(5, 4); city(5, 2); city(8); addHub(0); city(30); M.y[0] = M.x[0] = M.z[0] = 0; rebake(0); hubs.get(5).dir = 0; const o = [CH * 3.5]; hubs.get(5).dir = null; for (const i of [12.5, 17.5, 22.5, 27.5]) o.push(CH * i); return o; }
