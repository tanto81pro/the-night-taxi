// Cloudflare Worker: her taksi odası ayrı bir Durable Object
import { DurableObject } from 'cloudflare:workers';
import { Oda } from './oda.mjs';
const IZIN = 'https://tanto81pro.github.io';
export class TaksiDO extends DurableObject {
  async fetch(q) {
    const u = new URL(q.url), k = Object.fromEntries(u.searchParams); k.ip = q.headers.get('cf-connecting-ip') || ''; if (!this.o) this.o = new Oda(k.k, () => { clearInterval(this.h); this.h = 0; this.o = null; });
    const [a, b] = Object.values(new WebSocketPair()); b.accept(); const o = this.o, s = o.gir(k, d => { try { b.send(d); } catch { } }, () => { try { b.close(1000); } catch { } }); if (!this.h && this.o) this.h = setInterval(() => o.temizle(), 15000);
    if (s) { const c = () => o.cik(s); b.addEventListener('message', e => { try { o.gelen(s, e.data); } catch { o.ayril(s.p, 'bozuk'); } }); b.addEventListener('close', c); b.addEventListener('error', c); } else if (!o.K.size) { clearInterval(this.h); this.h = 0; this.o = null; }
    return new Response(null, { status: 101, webSocket: a });
  }
}
export default { async fetch(q, env) {
  const u = new URL(q.url); if (u.pathname != '/ws') return new Response('The Night Taxi', { headers: { 'x-content-type-options': 'nosniff' } }); if (q.headers.get('upgrade') != 'websocket') return new Response('ws', { status: 426 }); if (q.headers.get('origin') !== IZIN) return new Response('origin', { status: 403 });
  const ip = q.headers.get('cf-connecting-ip') || 'x'; if (env.SINIR && !(await env.SINIR.limit({ key: ip })).success) return new Response('yavas', { status: 429 }); const k = (u.searchParams.get('k') || '').toUpperCase(); if (!/^[A-HJ-NP-Z2-9]{6}$/.test(k)) return new Response('kod', { status: 400 });
  const v = new URL('https://oda/ws'); v.searchParams.set('k', k); for (const n of ['ad', 'key', 'yeni']) if (u.searchParams.has(n)) v.searchParams.set(n, u.searchParams.get(n).slice(0, 40)); return env.TAKSI.get(env.TAKSI.idFromName(k), { locationHint: 'weur' }).fetch(new Request(v, q));
} };
