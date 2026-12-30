// Controllo dello strumento qui, senza iPhone: la stessa partita in Chromium.
import { mkdirSync } from 'node:fs';
import { apriBrowser, servi } from '../../tools/partite.mjs';
import { conTesto, errori, finche, giocaFinoA, guarda, SPIA } from './gioco.mjs';
mkdirSync('/tmp/foto', { recursive: true });
const srv = await servi('dist'), b = await apriBrowser(), p = await b.newPage({ viewport: { width: 402, height: 874 } });
await p.goto(`http://127.0.0.1:${srv.address().port}/`);
const t = { nome: 'locale', conta: 1, margini: [62, 34], js: (x) => p.evaluate(x), scatta: (f) => p.screenshot({ path: `/tmp/foto/${f}.png` }) };
try { await t.js(SPIA); await finche(t, (s) => s.n === 'titolo' && s.pronta); await guarda(t, 'locale-0-home'); await t.js(`${conTesto('Nuova partita')}.click()`); await giocaFinoA(t, 'verbale'); await errori(t, 'locale'); } finally { await b.close(); srv.close(); }
