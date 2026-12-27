// Guardiano della scena 3D (PO-171, D-287): gioca un episodio in Chromium sulla build del gioco (dist) e in
// ogni schermata misura quello che serve per giocare col dito: niente scorrimento laterale, pulsanti da almeno 44 px, cartelli
// staccati e dentro lo spazio libero, ogni settore con un quadrato di 44 px tutto suo, pulsante principale in vista, scena
// disegnata, nessun errore in console. Non misura i fotogrammi al secondo: qui non c'è una scheda grafica vera.
// L'episodio 1 si gioca da partita nuova, gli altri dalla città con un salvataggio di prova (tools/partite.mjs).
// Uso: node tools/misura-3d.mjs [--episodio e01] [--build dist] [--larghezze 360,375,412] [--fino verbale] [--foto cartella] [--serata si] [--rosso tocco|cartelli|leggibile|vuota|scorre|largo|urgenze|ultima-mossa|evidenza]
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { bisogni, cheCedono, perUrgenza, statoChiamata } from '../src/logica/urgenze.ts';
import { arrivi, spostabili } from '../src/logica/mossa.ts';
import { leggiDati } from './dati-disco.mjs';
import { missioniDai, salvataggioTutti } from './partite.mjs';

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]; };
const build = resolve(arg('build', 'dist')), foto = arg('foto', ''), rosso = arg('rosso', ''), fino = arg('fino', 'verbale'), ep = arg('episodio', 'e01');
const { missioni, v0 } = missioniDai('data'), missione = missioni.find((m) => m.id === ep);
if (!missione) { console.error(`episodio sconosciuto: ${ep}`); process.exit(2); }
const dich = new Map(leggiDati('data')['stato.json'].variabili.map((x) => [x.id, x]));
const ALTEZZE = { 360: 760, 375: 667, 412: 915, 1575: 945 }, TIPI = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
if (!existsSync(join(build, 'index.html'))) { console.error(`Manca ${build}: npx vite build`); process.exit(2); }
if (foto) mkdirSync(foto, { recursive: true });
const server = createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]), p = join(build, u === '/' ? 'index.html' : u); if (!existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': TIPI[extname(p)] ?? 'application/octet-stream' }); return s.end(readFileSync(p)); });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const ROSSI = { tocco: '.palco-tasto, .opzione { min-height: 20px !important; height: 20px !important; padding: 0 !important }', cartelli: '.palco .cartello { left: 0 !important; top: 200px !important }',
  vuota: '.stasera > :not(.etichetta) { display: none !important }', leggibile: 'main.tre :is(.scheda, .messaggio) p { color: #fff !important }',
  urgenze: '', /* PO-193: __NO_C193U01 */ 'ultima-mossa': '', evidenza: '', /* PO-198: __NO_C198E01 */ /* PO-194: __NO_C194M01 */ scorre: 'main.tre > .scena :is(.passi-nav, .decidi-risposta)::before { inset: 50% -16px -24px !important }', largo: 'main.tre { max-width: 480px !important }' }; // com'era prima di PO-176 e di PO-175

/** Nella pagina: aspetta che la schermata sia ferma (pulsanti e cartelli allo stesso posto per 5 letture di fila), al massimo 8 secondi:
 *  a macchina carica 350 ms non bastavano e si misurava l'entrata a metà (PO-174). Un difetto vero resta lì anche da fermo. */
async function ferma() {
  const dove = () => [...document.querySelectorAll('main.tre button, main.tre .cartello-nome, main.tre .tocco-pastiglia, .punto3d')].map((e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map((v) => Math.round(v * 2)).join(); }).join(';');
  let prima = '', uguali = 0; const fine = performance.now() + 8000;
  while (uguali < 5 && performance.now() < fine) { await new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 40))); const ora = dove(); uguali = ora === prima ? uguali + 1 : 0; prima = ora; }
}

/** Nella pagina: i problemi della schermata che si vede adesso. */
function guarda() {
  const guai = [], W = innerWidth, H = innerHeight, palco = document.querySelector('.palco'), r = (e) => e.getBoundingClientRect();
  const visto = (e) => { const b = r(e), c = getComputedStyle(e); return b.width > 0 && b.height > 0 && c.visibility !== 'hidden' && !e.closest('[hidden]'); };
  // Ogni scritta si legge (PO-173, WCAG 1.4.3: 4,5:1; 3:1 se grande): colore contro il primo fondo pieno che ha dietro, il velo scuro se non ne ha
  const rgb = (c) => { const m = c.match(/[\d.]+/g)?.map(Number); return m && (m[3] ?? 1) > 0.9 && c.startsWith('rgb') ? m : null; };
  const lume = (m) => { const [a, b, c] = m.slice(0, 3).map((v) => { const q = v / 255; return q <= 0.03928 ? q / 12.92 : ((q + 0.055) / 1.055) ** 2.4; }); return 0.2126 * a + 0.7152 * b + 0.0722 * c; };
  for (const e of document.querySelectorAll('main.tre > :is(.scena, .testata, .fiducia) *')) {
    if (!visto(e) || !e.checkVisibility({ opacityProperty: true }) || e.closest('.solo-lettore, :disabled, [aria-hidden="true"].riserva') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue;
    let fondo = null; for (let q = e; q && !fondo && !q.matches('main'); q = q.parentElement) fondo = rgb(getComputedStyle(q).backgroundColor);
    const s = getComputedStyle(e), testo = rgb(s.color); if (!testo) continue;
    const [p, q] = [lume(testo), lume(fondo ?? [48, 45, 58])].sort((x, y) => y - x), k = (p + 0.05) / (q + 0.05), grande = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && Number(s.fontWeight) >= 700);
    if (k < (grande ? 3 : 4.5)) guai.push(`scritta poco leggibile (${k.toFixed(1)}:1): «${e.textContent.trim().slice(0, 30)}» .${e.className}`);
  }
  for (const e of document.querySelectorAll('main.tre .scheda')) if (visto(e) && ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && ![...e.children].some((x) => visto(x) && !x.matches('.etichetta'))) guai.push(`scheda vuota: «${e.textContent.trim().slice(0, 30)}»`); // PO-174
  // PO-175: su schermo largo la città riempie la finestra; il fondo dei pulsanti fissi resta attaccato ai pulsanti, non alla pagina
  const casa = document.querySelector('main.tre'); if (innerWidth >= innerHeight * 1.25 && casa && casa.clientWidth < innerWidth - 20) guai.push(`la scena non riempie lo schermo: ${casa.clientWidth} px su ${innerWidth}`);
  for (const e of document.querySelectorAll('main.tre > .scena :is(.passi-nav, .decidi-risposta)')) if (visto(e) && getComputedStyle(e).position === 'static') guai.push(`fondo dei pulsanti steso sulla pagina: .${e.className}`);
  // PO-176: niente scorrimento dove non serve. Di lato mai; in giù solo dove il testo è davvero più lungo dello spazio
  for (const e of document.querySelectorAll('html, body, #app, #app *')) {
    const c = getComputedStyle(e), giuPx = e.scrollHeight - e.clientHeight, latoPx = e.scrollWidth - e.clientWidth, radice = e === document.documentElement;
    if (!e.clientHeight || !radice && !/auto|scroll/.test(c.overflowY + c.overflowX)) continue; if (radice && /hidden|clip/.test(c.overflowY)) continue;
    const b0 = r(e), chi = (lato) => { const x = [...e.querySelectorAll('*')].filter((q) => visto(q) && (lato ? r(q).right - b0.left + e.scrollLeft - e.clientLeft > e.clientWidth + 0.5 : r(q).bottom - b0.top + e.scrollTop - e.clientTop > e.clientHeight + 0.5)).at(-1); return x ? ` per .${x.className?.baseVal ?? x.className}` : ''; };
    if (latoPx > 0 && (radice || /auto|scroll/.test(c.overflowX))) guai.push(`scorre di lato di ${latoPx} px: .${e.className || e.tagName}${chi(true)}`);
    if (giuPx > 0) guai.push(`scorre in giù di ${giuPx} px: .${e.className || e.tagName}${chi(false)}`);
  }
  if (document.documentElement.scrollWidth > W + 1) guai.push(`scorrimento laterale di ${document.documentElement.scrollWidth - W} px`);
  if (!palco) return guai;
  if (palco.dataset.pronta !== 'si') guai.push('scena non pronta');
  for (const e of document.querySelectorAll('main.tre button')) {
    if (!visto(e) || e.disabled) continue; const b = r(e);
    if (e.classList.contains('settore-punto')) continue; // controllato sotto, insieme al nome
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2, preso = [[-21, 0], [21, 0], [0, -21], [0, 21]].every(([x, y]) => { const q = document.elementFromPoint(cx + x, cy + y); return q && (e === q || e.contains(q)); });
    if ((b.width < 43.5 || b.height < 43.5) && !preso) guai.push(`pulsante piccolo ${Math.round(b.width)}×${Math.round(b.height)}: ${(e.getAttribute('aria-label') || e.textContent).slice(0, 40)}`);
    if (b.left < -1 || b.right > W + 1) guai.push(`pulsante fuori dallo schermo: ${(e.getAttribute('aria-label') || e.textContent).slice(0, 40)}`);
  }
  for (const e of document.querySelectorAll('.riga-regola')) if (visto(e) && e.parentElement.scrollWidth > e.parentElement.clientWidth + 0.5) guai.push(`regola della serata tagliata: «${e.textContent}»`); // PO-192
  for (const c of document.querySelectorAll('.manda-carta')) for (const e of c.querySelectorAll('small, strong, button')) if (visto(e) && (r(e).right > r(c).right + 0.5 || r(e).left < r(c).left - 0.5 || e.scrollWidth > e.clientWidth + 1 && e.clientWidth)) guai.push(`carta dell'unità tagliata: «${e.textContent || e.getAttribute('aria-label')}»`); // PO-198
  // PO-188: il tasto dei suoni c'è sempre, uno solo, sempre in alto a destra, e non copre niente
  const audio = [...document.querySelectorAll('[data-azione="suoni"]')].filter(visto); if (audio.length !== 1) guai.push(`tasti dei suoni: ${audio.length}`);
  else { const a = r(audio[0]); if (W - a.right > 20 || a.top > 20) guai.push('tasto dei suoni fuori dal suo angolo'); for (const e of document.querySelectorAll('main.tre :is(button, .testata, .fiducia, h1, h2, h3, p)')) if (e !== audio[0] && visto(e) && !e.closest('.solo-lettore')) { const b = r(e); if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) guai.push(`il tasto dei suoni copre: ${(e.getAttribute('aria-label') || e.textContent || e.className).slice(0, 30)}`); } }
  const su = parseFloat(palco.style.getPropertyValue('--libero-su')) || 0, giu = parseFloat(palco.style.getPropertyValue('--libero-giu')) || H;
  const xs = [...palco.querySelectorAll(document.querySelector('main.tre [data-aiuto]') ? '.nessuno' : '.luogo:not([hidden])')] /* PO-185: con l'aiuto aperto i cartelli sono nascosti apposta */.map((l) => ({ l, id: l.dataset.settore, pezzi: [...l.querySelectorAll('.cartello-nome, .tocco-pastiglia')].map(r) }));
  for (const { id, pezzi } of xs) for (const b of pezzi) if (b.left < -1 || b.right > W + 1 || b.top < su - 1 || b.bottom > Math.max(giu, su + 90) + 1) guai.push(`cartello fuori dallo spazio libero: ${id}`);
  for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) if (xs[i].pezzi.some((a) => xs[j].pezzi.some((b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1))) guai.push(`cartelli sovrapposti: ${xs[i].id} e ${xs[j].id}`);
  for (const b of [...palco.querySelectorAll('.palco-comandi .palco-tasto')].filter(visto).map(r)) for (const { id, pezzi } of xs) if (pezzi.some((a) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)) guai.push(`cartello sotto un pulsante: ${id}`);
  // PO-173: gli episodi sulla città: ognuno dentro lo schermo e nessuno sopra un altro
  const punti = [...document.querySelectorAll('.punto3d')].map((e) => ({ id: e.dataset.episodio, b: r(e) }));
  if (punti.length && !document.querySelector('.punti3d[data-pronti]')) guai.push('episodi sulla città non pronti');
  punti.forEach((a, i) => { if (a.b.left < -1 || a.b.right > W + 1 || a.b.top < 0) guai.push(`episodio fuori dallo schermo: ${a.id}`); for (const c of punti.slice(i + 1)) if (a.b.left < c.b.right && c.b.left < a.b.right && a.b.top < c.b.bottom && c.b.top < a.b.bottom) guai.push(`episodi sovrapposti: ${a.id} e ${c.id}`); });
  // Un quadrato di 44 px dove il dito prende proprio quel settore (il punto o il nome)
  for (const { l, id } of xs) {
    const p = l.querySelector('.settore-punto'); if (p.disabled) continue;
    const mio = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && l.contains(e) && (!!document.querySelector('[data-posto]') || !e.closest('.tocco-pastiglia')); /* PO-187: qui anche le unità aprono il posto, non si tolgono */ }, n = r(l.querySelector('.cartello-nome')), z = r(p);
    const x0 = Math.min(n.left, z.left), x1 = Math.max(n.right, z.right), y0 = Math.min(n.top - 20, z.top), y1 = Math.max(n.bottom + 20, z.bottom); /* PO-198: i 44 px possono scendere anche sotto il nome */ let ok = false;
    for (let y = y0; y <= y1 - 43 && !ok; y += 1) for (let x = x0; x <= x1 - 43 && !ok; x += 4) ok = [1, 22, 43].every((dy) => [1, 22, 43].every((dx) => mio(x + dx, y + dy)));
    if (!ok) guai.push(`settore senza 44 px liberi: ${id}`);
  }
  const pulsanti = [...document.querySelectorAll('main.tre .scena .pulsante:not([disabled])')].filter(visto), primo = pulsanti.find((e) => e.closest('.passi-nav')) ?? pulsanti[0]; // nel verbale il principale è «Avanti» fisso in basso; «Condividi» scorre col testo, e all'ultimo passo anche i pulsanti finali (C17-22)
  if (primo && !primo.closest('[data-ultimo="si"]')) { const b = r(primo); if (b.top < 0 || b.bottom > H + 1) guai.push(`pulsante principale fuori vista (${Math.round(b.bottom - H)} px sotto)`); }
  const risposte = [...document.querySelectorAll('main.tre .opzione')].filter(visto); if (risposte.length && r(risposte.at(-1)).bottom > H + 1) guai.push(`ultima risposta sotto lo schermo di ${Math.round(r(risposte.at(-1)).bottom - H)} px`);
  return guai;
}

const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'], executablePath: process.env.CHROMIUM ?? (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
// Ogni unità dove serve di più, a turno fra i settori dove ha effetto
const SCHIERA = Object.entries(missione.mappa.risorse).flatMap(([r, x]) => { const dove = missione.mappa.settori.filter((s) => (x.efficacia[s.tipo] ?? 0) > 0 || !Object.keys(x.efficacia).length).sort((p, q) => (x.efficacia[q.tipo] ?? 0) - (x.efficacia[p.tipo] ?? 0)); return dove.length ? Array.from({ length: x.quantita }, (_, i) => [r, dove[i % dove.length].id]) : []; });
// Salvataggio di prova: tutto superato tranne l'episodio da misurare, che così si apre come la prima volta
const prova = salvataggioTutti(missioni, v0); prova.missioni_concluse = prova.missioni_concluse.filter((x) => x !== ep); delete prova.episodi[ep];
// PO-181: «--gioco male» non schiera niente e dà sempre l'ultima risposta: così si misurano anche rapporto e verbale di chi perde
const male = arg('gioco', '') === 'male'; if (male) SCHIERA.length = 0;
const esiti = [];
// Due larghezze alla volta: quattro scene 3D disegnate insieme dal processore si fermavano a vicenda (0.75.0: «fermo su chiamata» a
// macchina carica, a larghezze sempre diverse, verde al giro dopo)
const coda = arg('larghezze', '360,375,412').split(',').map(Number);
await Promise.all([0, 1].map(async () => { for (let w = coda.shift(); w; w = coda.shift()) await gira(w); }));
async function gira(w) {
  const guai = [], viste = new Set(), p = await browser.newPage({ viewport: { width: w, height: ALTEZZE[w] ?? 800 }, deviceScaleFactor: Number(arg('dsf', '1')), reducedMotion: 'reduce', hasTouch: true });
  p.on('console', (m) => m.type() === 'error' && guai.push(`console: ${m.text().slice(0, 160)}`)); p.on('pageerror', (e) => guai.push(`errore: ${e.message}`));
  await p.addInitScript(() => { globalThis.__VALMORA_SECONDO_MS = 1; globalThis.__VALMORA_SEME_PARTITA = 1; }); if (rosso === 'urgenze') await p.addInitScript(() => { globalThis.__NO_C193U01 = true; }); if (rosso === 'evidenza') await p.addInitScript(() => { globalThis.__NO_C198E01 = true; }); if (rosso === 'ultima-mossa') await p.addInitScript(() => { globalThis.__NO_C194M01 = true; });
  await p.goto(`http://127.0.0.1:${server.address().port}/`); if (ROSSI[rosso]) await p.addStyleTag({ content: ROSSI[rosso] });
  const clic = (sel) => p.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => !x.disabled && x.getClientRects().length); e?.click(); return !!e; }, sel);
  if (ep !== 'e01') {
    await p.evaluate((v) => localStorage.setItem('vandelfalls-salvataggio', v), JSON.stringify(prova)); await p.reload(); if (ROSSI[rosso]) await p.addStyleTag({ content: ROSSI[rosso] });
    for (const passo of [['main button[data-azione="continua"], main .pulsante'], [`[data-stagione="${missione.stagione}"]`], [`[data-episodio="${ep}"] .settore-punto, button[data-episodio="${ep}"]`], ['[data-azione="avvia-episodio"]']]) { await p.waitForSelector(passo[0], { state: 'attached', timeout: 40_000 }).catch(() => guai.push(`manca ${passo[0]}`)); await p.waitForTimeout(120); await clic(passo[0]); }
    await p.waitForSelector('main.tre', { state: 'attached', timeout: 40_000 }).catch(() => guai.push('la mappa 3D non si apre'));
  }
  const controlla = async (nome) => { if (viste.has(nome)) return; viste.add(nome); await p.waitForSelector('main:not(.tre), .palco[data-pronta="si"]', { state: 'attached', timeout: 15000 }).catch(() => {}); await p.waitForTimeout(350); await p.evaluate(ferma); for (const g of await p.evaluate(guarda)) guai.push(`${nome}: ${g}`); if (foto) await p.screenshot({ path: join(foto, `${w}-${String(viste.size).padStart(2, '0')}-${nome}.png`) }); };
  const inCorso = () => p.evaluate(() => JSON.parse(localStorage.getItem('vandelfalls-salvataggio')).in_corso);
  let ultima = '', fermi = 0, inSerata = false; // PO-178 C: con «--serata si», dopo il verbale: carriera e serata a sorpresa fino in fondo
  for (let i = 0; i < 260; i++) {
    // «Fermo» si conta in quadri disegnati dalla pagina, non in tempo: a macchina carica 25 letture passavano prima di un quadro solo
    await p.waitForTimeout(60); await p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok()))));
    const s = await p.evaluate(() => { const m = document.querySelector('main'); return { n: m?.dataset.schermata, o: m?.dataset.ondata, q: document.querySelector('.film-quadro')?.dataset.quadro?.replace('/', 'di') ?? document.querySelector('[data-messaggio^="chiamata-"]')?.dataset.messaggio?.slice(9) ?? (m?.dataset.schermata === 'sala' ? document.querySelector('.scena .passi')?.dataset.passo?.replace('/', 'di') : null) ?? '', firma: document.querySelector('main')?.innerText }; });
    if (s.n === 'film' && !s.q) continue; // il film sta entrando
    fermi = s.firma === ultima ? fermi + 1 : 0; ultima = s.firma; if (fermi > 25) { guai.push(`fermo su ${s.n}`); break; }
    if (s.n === 'briefing') s.q = await p.evaluate(() => [...document.querySelectorAll('.scena[data-scena="briefing"] .passi')].at(-1)?.dataset.passo?.replace('/', 'di')); // PO-192: ogni fonte, e la regola sotto l'ultima
    await controlla([inSerata ? 'serata' : '', s.n, s.o, s.q].filter(Boolean).join('-'));
    if (inSerata && s.n === 'serata') { if (!await p.evaluate(() => document.querySelector('[data-serata="finita"]'))) guai.push('la serata non arriva al risultato'); await controlla('serata-finita'); break; }
    if (s.n === fino) { // PO-174: il verbale fino in fondo (fine stagione compresa), poi il fischio e il finale dove ci sono
      for (let k = 2; s.n === 'verbale' && k < 9 && await clic('.scena [data-azione="passo"]'); k++) { await p.waitForTimeout(80); await controlla(`verbale-passo-${k}`); }
      if (s.n === 'verbale' && missione.episodio === 36 && await clic('.scena [data-azione="epilogo"]')) for (let k = 1; k < 12; k++) {
        await p.waitForTimeout(400); const n = await p.evaluate(() => `${document.querySelector('main')?.dataset.schermata}`); if (!['fischio', 'epilogo'].includes(n)) break;
        await controlla(`${n}-${k}`); if (!(await clic('[data-azione="film-avanti"]') || await clic('.scena [data-azione="avanti"]'))) break;
      }
      if (!arg('serata', '')) break;
      for (const [tasto, nome] of [['citta', 'citta'], ['carriera', 'carriera'], ['citta', 'citta-di-nuovo'], ['serata', 'serata-pronta'], ['gioca-serata', '']]) {
        if (!await p.waitForFunction((a) => { const e = [...document.querySelectorAll(`[data-azione="${a}"]`)].find((x) => !x.disabled && x.getClientRects().length); e?.click(); return !!e; }, tasto, { timeout: 40_000 }).catch(() => false)) guai.push(`manca il pulsante «${tasto}»`);
        await p.waitForTimeout(300); if (nome) await controlla(nome);
      }
      inSerata = true; continue;
    }
    if (s.n === 'chiamata' && !inSerata) { // PO-193: «Urgente!», «Regge» o «Dipende da te» come dice la logica
      const ic = await inCorso(), c = missione.ondate[ic.ondata - 1].chiamate.find((x) => x.id === s.q), vuole = c && statoChiamata(missione, ic, c, dich), vede = await p.evaluate(() => { const m = document.querySelector('[data-messaggio^="chiamata-"]'); return m?.querySelector('.timbro') ? 'urgente' : m?.querySelector('[data-stato-posto]')?.dataset.statoPosto ?? null; });
      if (c && !ic.risposte?.[c.id] && vede !== vuole) guai.push(`chiamata ${s.q}: si legge ${vede}, la logica dice ${vuole}`);
    }
    if (s.n === 'schieramento' && !inSerata && !(await p.$('[data-azione="conferma-davvero"]'))) { // PO-193: i posti in pericolo si vedono prima di schierare, e si parte dal primo
      const b = bisogni(missione, await inCorso(), {}, dich), vuole = missione.mappa.settori.map((x) => `${x.id} ${b[x.id].pericolo === 'calmo' ? null : b[x.id].regge ? 'regge' : b[x.id].pericolo}`).join(), [vede, posto, testata] = await p.evaluate(() => [[...document.querySelectorAll('.palco [data-settore]')].map((e) => `${e.dataset.settore} ${e.querySelector('[data-bisogno]')?.dataset.bisogno ?? null}`).join(), document.querySelector('[data-posto]')?.dataset.posto, document.querySelector('[data-pericolo]')?.dataset.pericolo]);
      if (vede !== vuole) guai.push(`ondata ${s.o}: segni «${vede}», la logica dice «${vuole}»`); // PO-198: ogni posto è in evidenza: un cartello alto almeno 30 px, col nome intero e un colore per ogni situazione
      const smorti = await p.evaluate(() => { const dentro = (n) => { const q = document.createRange(), a = n.getBoundingClientRect(); return [...n.childNodes].filter((x) => x.nodeType === 3).every((x) => { q.selectNodeContents(x); const b = q.getBoundingClientRect(); return b.top >= a.top && b.bottom <= a.bottom && b.left >= a.left && b.right <= a.right; }); }, xs = [...document.querySelectorAll('.palco .luogo')].map((e) => { const n = e.querySelector('.cartello-nome'), c = n && getComputedStyle(n), chi = e.classList.contains('scelto') ? 'scelto' : e.dataset.come; return { id: e.dataset.settore, chi, tinta: c?.backgroundColor, ok: !!n?.offsetHeight && !!chi && n.offsetHeight >= 30 && dentro(n) }; }), tinte = {}; for (const x of xs) (tinte[x.tinta] ??= new Set()).add(x.chi); return [...xs.filter((x) => !x.ok).map((x) => x.id), ...Object.values(tinte).filter((x) => x.size > 1).map((x) => `stesso colore per ${[...x].join(' e ')}`)]; });
      if (smorti.length) guai.push(`ondata ${s.o}: posti poco in evidenza: ${smorti.join(', ')}`);
      if (s.o === '1' && (posto !== perUrgenza(b)[0] || testata !== b[posto].pericolo)) guai.push(`si parte da ${posto} (${testata}), il più urgente è ${perUrgenza(b)[0]}`);
    }
    if (s.n === 'schieramento') {
      if (await clic('[data-azione="conferma-davvero"]')) continue;
      if (inSerata) { await clic('[data-azione="conferma"]'); continue; } // le unità dell'episodio misurato qui non valgono
      if (s.o === '1') { // PO-185: con ogni unità in mano (riga che dice a cosa serve, «×2» sui settori) e con l'aiuto aperto
        for (const x of missione.mappa.settori) { // PO-187: ogni posto si apre dalla mappa, e di ogni unità si legge l'effetto lì
          await clic(`[data-settore="${x.id}"] .settore-punto`); await p.waitForTimeout(40); await controlla(`posto-${x.id}`);
          const mute = await p.evaluate((id) => document.querySelector('[data-posto]')?.dataset.posto !== id ? ['posto non aperto'] : !document.querySelector(`.luogo.scelto[data-settore="${id}"] .luogo-freccia`) ? ['posto scelto senza segno sulla mappa'] : [...document.querySelectorAll('[data-serve]')].filter((e) => e.textContent.length < 8 || !(Number(document.querySelector(`[data-libere="${e.dataset.serve}"]`)?.textContent) >= 0)).map((e) => e.dataset.serve), x.id); if (mute.length) guai.push(`posto ${x.id}: ${mute}`);
        }
        await clic('[data-azione="aiuto"]'); await controlla('aiuto-unita'); await clic('[data-azione="aiuto"]');
      }
      for (const [r, x] of SCHIERA) { await clic(`[data-settore="${x}"] .settore-punto`); await p.waitForTimeout(20); const restano = await p.evaluate((q) => Number(document.querySelector(`[data-libere="${q}"]`)?.textContent), r); /* a riposo o impegnate: possono finire prima */ if (!await clic(`[data-metti="${r}"]`) && restano !== 0 && !(missione.regola?.tipo === 'massimo' && await p.evaluate(() => !!document.querySelector('.riga-regola.attento')))) /* PO-192: posto pieno per regola */ guai.push(`non si manda ${r} in ${x} (ne restano ${restano})`); await p.waitForTimeout(20); }
      if (s.o === '1' && SCHIERA.length) { // «−» riprende, «+» rimanda: il conto torna
        const [r, x] = SCHIERA[0], n = () => p.evaluate((q) => Number(document.querySelector(`[data-qui="${q}"]`)?.textContent), r); await clic(`[data-settore="${x}"] .settore-punto`); await p.waitForTimeout(20);
        const prima = await n(); await clic(`[data-togli="${r}"]`); await p.waitForTimeout(20); const meno = await n(); await clic(`[data-metti="${r}"]`); await p.waitForTimeout(20); if (meno !== prima - 1 || await n() !== prima) guai.push(`«−» e «+» non tornano: ${prima}, ${meno}, ${await n()}`);
      }
      await controlla(`schierato-${s.o}`); await clic('[data-azione="conferma"]'); continue;
    }
    if (s.n === 'chiusura' && !inSerata) { // PO-194: chi sta per cedere è chi cede davvero, e l'ultima mossa si fa coi due tocchi della mappa
      const riga = () => p.evaluate(() => { const e = document.querySelector('[data-ultima-mossa]'); return e ? { stato: e.dataset.ultimaMossa, cedono: e.dataset.cedono } : null; });
      const ic = await inCorso(), vuole = cheCedono(bisogni(missione, ic, ic.disposizione, dich)).join(' '), usata = ic.mosse?.some((x) => x.endsWith(':chiusura')), vede = await riga();
      if ((vede?.cedono ?? '') !== vuole) guai.push(`chiusura ${s.o}: si legge che cede «${vede?.cedono ?? 'nessuno'}», la logica dice «${vuole}»`);
      if (vede?.stato === 'puoi' && !usata) {
        const primo = vuole.split(' ')[0], prova = spostabili(missione, ic).find((x) => arrivi(missione, ic, x).includes(primo));
        if (prova) {
          await clic(`[data-presenza="${prova.risorsa}@${prova.settore}"]`); await p.waitForTimeout(40); await controlla(`ultima-in-mano-${s.o}`); if ((await riga())?.stato !== 'dove') guai.push(`chiusura ${s.o}: l'unità non si prende`);
          await clic(`[data-settore="${primo}"] .settore-punto`); await p.waitForTimeout(40); await controlla(`ultima-fatta-${s.o}`);
          const dopo = await inCorso(), ora = cheCedono(bisogni(missione, dopo, dopo.disposizione, dich)).join(' '), r = await riga();
          if (r?.stato !== 'fatta' || r.cedono !== ora) guai.push(`chiusura ${s.o}: dopo la mossa si legge ${JSON.stringify(r)}, la logica dice «${ora}»`);
        }
      }
    }
    // PO-181: la scena del tono passa da sola al rapporto; il tocco dato qui cadeva sul rapporto e lo chiudeva prima del controllo
    if (s.n === 'tono') { await p.waitForFunction(() => document.querySelector('main')?.dataset.schermata !== 'tono', null, { timeout: 1500 }).catch(() => clic('.scena [data-azione="avanti"]')); continue; }
    if (s.n === 'genere') { await clic('[data-genere]'); continue; }
    if (s.n === 'titolo') { await p.getByRole('button', { name: 'Nuova partita' }).evaluate((e) => e.click()); continue; }
    if (s.n === 'guida') { // PO-173: la guida giocata davvero, prova per prova
      for (let g = 1; g < 10; g++) {
        const passo = await p.evaluate(() => document.querySelector('[data-passo]')?.dataset.passo ?? ''); if (!passo) break; await controlla(`guida-${g}-${passo}`);
        if (passo === 'gira') { await p.mouse.move(w / 2, 200); await p.mouse.down(); await p.mouse.move(w / 2 + 60, 205, { steps: 4 }); await p.mouse.up(); }
        if (passo === 'schiera') await clic('[data-metti]'); if (passo === 'settore') { await p.waitForTimeout(40); await clic('[data-settore="piazzale"] .settore-punto'); }
        if (passo === 'chiamata') await clic(`[data-opzione="${w === 375 ? 'aspetta' : 'apri'}"]`);
        if (['gira', 'settore', 'schiera', 'chiamata'].includes(passo)) { await p.waitForTimeout(80); if (!await p.evaluate(() => 'fatta' in document.querySelector('[data-passo]').dataset)) guai.push(`guida: la prova «${passo}» non riesce`); await controlla(`guida-${g}-${passo}-fatta`); }
        if (await clic('[data-azione="guida-fine"]')) break; await clic('[data-azione="guida-avanti"]'); await p.waitForTimeout(80);
      }
      continue;
    }
    if (await clic('[data-azione="film-avanti"]') || await clic('[data-conferma]') || (s.n === 'chiamata' && await clic(male ? '.opzione:not(:disabled):not(:has(~ .opzione:not(:disabled)))' : '.opzione')) || await clic('.scena [data-azione="avvia-episodio"]')) continue;
    for (const a of ['passo', 'rapporto', 'avanti', 'inizia', 'prossimo', 'continua']) if (await clic(`.scena [data-azione="${a}"]`)) { s.fatto = true; break; }
    if (!s.fatto) await clic('.scena button.pulsante');
  }
  if (!viste.has(fino) && ![...viste].some((v) => v.startsWith(fino))) guai.push(`non arriva a «${fino}»`);
  esiti.push({ larghezza: w, schermate: viste.size, guai: [...new Set(guai)] }); await p.close();
}
await browser.close(); server.close();
for (const e of esiti) { console.log(`${ep}, ${e.larghezza} px: ${e.schermate} schermate, ${e.guai.length} problemi`); e.guai.forEach((g) => console.log(`  - ${g}`)); }
const rossi = esiti.reduce((a, e) => a + e.guai.length, 0);
if (rosso) { console.log(rossi ? `rosso «${rosso}»: visto` : `rosso «${rosso}»: CIECO`); process.exit(rossi ? 0 : 1); }
process.exit(rossi ? 1 : 0);
