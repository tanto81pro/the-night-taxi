// sw.js içindeki dosya listesini yeniler. Her yüklemeden önce: node arac/surum.mjs
import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto';
const kok = path.resolve(import.meta.dirname, '..'), F = {}; let top = '';
const gez = d => { for (const n of fs.readdirSync(path.join(kok, d)).sort()) { const p = d ? d + '/' + n : n; if (/^\.|^arac$|^sunucu$|sitemap|README|sw\.js$|LICENSE|ekran-/.test(n)) continue; if (fs.statSync(path.join(kok, p)).isDirectory()) gez(p); else F[p] = createHash('sha256').update(fs.readFileSync(path.join(kok, p))).digest('hex').slice(0, 8); } }; gez('');
const s = fs.readFileSync(path.join(kok, 'sw.js'), 'utf8'), y = s.replace(/const F = \{[^]*?\};/, 'const F = ' + JSON.stringify(F) + ';'); fs.writeFileSync(path.join(kok, 'sw.js'), y); console.log(Object.keys(F).length + ' dosya');
