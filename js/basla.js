// Açılış
import * as g from './game.js';
import { baslat, goster } from './kur.js';
const $ = i => document.getElementById(i); if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.game = g; // deneme kapısı yalnız kendi bilgisayarında açık
baslat();
try { await g.boot(p => { $('bi').style.width = p * 100 + '%'; }); g.menu(); goster(); g.davet(); window.hazir = 1; }
catch (e) { console.error(e); $('lt').textContent = 'Oyun açılamadı. Tarayıcında 3B grafik (WebGL 2) açık olmalı. ' + e.message; window.hazir = -1; }
