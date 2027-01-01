// Evde deneme sunucusu: node sunucu/yerel.mjs (ws paketi gerekir)
import { createRequire } from 'module'; import { Oda } from './oda.mjs';
const { WebSocketServer } = createRequire((process.env.WS_DIR || process.cwd()) + '/x.js')('ws'), O = new Map();
new WebSocketServer({ port: +(process.env.PORT || 8124) }).on('connection', (w, q) => { const k = Object.fromEntries(new URL(q.url, 'http://x').searchParams); if (!O.has(k.k)) O.set(k.k, new Oda(k.k, () => O.delete(k.k))); const o = O.get(k.k), s = o.gir(k, d => w.readyState == 1 && w.send(d), () => w.close()); if (!s) { if (!o.K.size) O.delete(k.k); return; } w.on('message', (d, bin) => o.gelen(s, bin ? null : d.toString())); w.on('close', () => o.cik(s)); });
setInterval(() => O.forEach(o => o.temizle()), 5000);
