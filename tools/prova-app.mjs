// PO-195: gioca l'APK vero su un emulatore Android, senza rete: installa, apre, guida, film e primo schieramento in 3D coi segni delle
// urgenze, poi chiude l'app e la riapre per ritrovare la partita. PO-207: tasto indietro e gesto dal bordo, veri, restano nel gioco e solo dalla home escono. Si parla con la WebView dell'app via adb (la build di debug lo permette).
// Non misura la fluidità: l'emulatore disegna col processore. Quella si vede solo su un telefono vero.
// Uso: node tools/prova-app.mjs <file.apk> [--foto cartella] [--larghezze 360,375,412]
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const APP = 'com.korward.vandelfalls', PORTA = 9333, ADB = process.env.ADB ?? 'adb';
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]; };
const apk = process.argv[2], foto = arg('foto', 'out/app');
const ALTEZZE = { 360: 760, 375: 667, 412: 915 }, PUNTI = Number(arg('punti', '2')); // pixel dello schermo per ogni px della pagina (densità = 160 × punti)
const COLORI = 100;
const adb = (...a) => execFileSync(ADB, a, { encoding: 'utf8', timeout: 180_000, maxBuffer: 1e8 });
const attendi = (ms) => new Promise((ok) => setTimeout(ok, ms));
// Messaggio di Capacitor (SystemBars.java, injectSafeAreaCSS) quando i margini arrivano prima della pagina: li rimanda da solo, il gioco non li usa.
const DI_CAPACITOR = /^Error injecting safe area CSS/;
const problemi = [];
const atteso = (cosa, ok) => { console.log(`${ok ? '✔' : '✘'} ${cosa}`); if (!ok) problemi.push(cosa); };
mkdirSync(foto, { recursive: true });

/** Collegamento alla pagina dell'app (protocollo di Chrome DevTools). */
async function collega() {
  for (let k = 0; k < 60; k++) {
    try {
      const pid = adb('shell', 'pidof', APP).trim();
      adb('forward', `tcp:${PORTA}`, `localabstract:webview_devtools_remote_${pid}`);
      const pagina = (await (await fetch(`http://127.0.0.1:${PORTA}/json`)).json()).find((x) => x.type === 'page' && x.url.startsWith('https://localhost'));
      if (pagina) return await apri(pagina.webSocketDebuggerUrl);
    } catch { /* l'app sta partendo */ }
    await attendi(1000);
  }
  throw new Error('la pagina dell\'app non risponde');
}
async function apri(url) {
  const ws = new WebSocket(url), attese = new Map(); let n = 0;
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('WebView non raggiungibile')); });
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { attese.get(m.id)?.(m); attese.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') problemi.push(`errore: ${m.params.exceptionDetails.exception?.description?.slice(0, 200) ?? m.params.exceptionDetails.text}`);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error' && !DI_CAPACITOR.test(m.params.args[0]?.value ?? '')) problemi.push(`console: ${m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 200)}`);
  };
  let chiusa = false; ws.onclose = () => { chiusa = true; for (const f of attese.values()) f(null); };
  const manda = (method, params = {}) => new Promise((ok, no) => { const id = ++n; if (chiusa) { no(new Error('la pagina dell\'app si è chiusa da sola')); return; } attese.set(id, (m) => (m ? ok(m) : no(new Error('la pagina dell\'app si è chiusa da sola')))); ws.send(JSON.stringify({ id, method, params })); });
  await manda('Runtime.enable');
  const js = async (testo) => (await manda('Runtime.evaluate', { expression: testo, returnByValue: true, awaitPromise: true })).result?.result?.value;
  return { js, chiudi: () => ws.close() };
}

/** Aspetta che la scena sia entrata del tutto e l'inquadratura sia arrivata (finché vola i cartelli sono nascosti): qui il 3D è lento, e la foto verrebbe a metà dell'entrata. */
const entrata = async (p) => { await attendi(4000); for (let k = 0; k < 80 && !await p.js(`(() => { const s = document.querySelectorAll('.scena'); return s.length === 1 && getComputedStyle(s[0]).opacity === '1' && !document.querySelector('.palco[data-vola]'); })()`); k++) await attendi(500); };
const scatta = (nome) => writeFileSync(join(foto, `${nome}.png`), execFileSync(ADB, ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8 }));
/** Quanti colori diversi ci sono nella fascia della scena (dal 20 al 40% dello schermo): col 3D disegnato sono centinaia, col solo fondo pochi. */
function coloriScena() {
  const b = execFileSync(ADB, ['exec-out', 'screencap'], { maxBuffer: 1e8 }), larga = b.readUInt32LE(0), alta = b.readUInt32LE(4), inizio = b.length - larga * alta * 4, visti = new Set();
  for (let y = Math.round(alta * 0.2); y < alta * 0.4; y += 3) for (let x = 0; x < larga; x += 3) { const q = inizio + (y * larga + x) * 4; visti.add((b[q] >> 3) << 10 | (b[q + 1] >> 3) << 5 | b[q + 2] >> 3); }
  return visti.size;
}
async function disegnata(secondi = 60) { let n = 0; for (let k = 0; k < secondi / 2; k++) { n = coloriScena(); if (n > COLORI) return n; await attendi(2000); } return n; }
const STATO = `(() => { const m = document.querySelector('main'), p = document.querySelector('.palco'); return { n: m?.dataset.schermata, tre: p?.dataset.mappa === '3d', pronta: p?.dataset.pronta === 'si', quadro: document.querySelector('.film-quadro')?.dataset.quadro, passo: document.querySelector('[data-passo]')?.dataset.passo, largo: innerWidth, alto: innerHeight, scorre: document.documentElement.scrollWidth - innerWidth, urgenti: [...document.querySelectorAll('.palco [data-bisogno]')].filter((e) => e.getClientRects().length && e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map((e) => e.dataset.bisogno).join() }; })()`;
const clic = (p, ...scelte) => p.js(`(() => { for (const s of ${JSON.stringify(scelte)}) { const e = [...document.querySelectorAll(s)].find((x) => !x.disabled && x.getClientRects().length); if (e) { e.click(); return s; } } return ''; })()`);
async function finche(p, prova, secondi = 60) { let s; for (let k = 0; k < secondi * 2; k++) { s = await p.js(STATO); if (s && prova(s)) return s; await attendi(500); } return s ?? {}; }
const riprendi = (p) => p.js(`(() => { const e = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('Riprendi')); e?.click(); return !!e; })()`);
/** È l'app quella davanti? (Android la mette in secondo piano quando il tasto indietro esce) */
const davanti = () => adb('shell', 'dumpsys', 'activity', 'activities').split('\n').some((r) => /topResumedActivity|mResumedActivity|ResumedActivity:/.test(r) && r.includes(APP));
async function diventa(prova, secondi = 20) { for (let k = 0; k < secondi * 2; k++) { if (prova()) return true; await attendi(500); } return false; }
const avvia = () => adb('shell', 'am', 'start', '-W', '-n', `${APP}/.MainActivity`);

async function gira(w) {
  adb('shell', 'am', 'force-stop', APP); adb('shell', 'pm', 'clear', APP);
  adb('shell', 'wm', 'size', `${w * PUNTI}x${ALTEZZE[w] * PUNTI}`); adb('shell', 'wm', 'density', String(160 * PUNTI)); await attendi(3000);
  avvia();
  let p = await collega(), s = await finche(p, (x) => x.n === 'titolo' && x.pronta);
  atteso(`${w}: l'app si apre senza rete, larga ${s.largo} px (alta ${s.alto})`, s.n === 'titolo' && s.largo === w);
  const colori = await disegnata(); atteso(`${w}: schermata iniziale in 3D, disegnata (${colori} colori)`, !!(s.tre && s.pronta) && colori > COLORI);
  await entrata(p); scatta(`${w}-1-home`);
  let visti = '';
  for (let i = 0; i < 80; i++) {
    s = await p.js(STATO) ?? {}; if (s.scorre > 0) atteso(`${w}: «${s.n}» scorre di lato di ${s.scorre} px`, false);
    if (s.n === 'schieramento') break;
    if (s.n && s.n !== visti) { visti = s.n; if (['guida', 'film', 'briefing'].includes(s.n)) { await finche(p, (x) => x.pronta, 30); await entrata(p); scatta(`${w}-2-${s.n}`); } }
    if (s.n === 'titolo') await p.js(`[...document.querySelectorAll('button')].find((e) => e.textContent.includes('Nuova partita'))?.click()`);
    else await clic(p, '[data-genere="m"]', '[data-azione="guida-salta"]', '[data-azione="film-avanti"]', '[data-conferma]', '[data-episodio="e01"] .settore-punto', 'button[data-episodio="e01"]', '.scena [data-azione="avvia-episodio"]', '.scena [data-azione="passo"]', '.scena [data-azione="inizia"]', '.scena [data-azione="avanti"]', '.scena [data-azione="continua"]', '.scena button.pulsante');
    await attendi(700);
  }
  s = await finche(p, (x) => x.n === 'schieramento' && x.pronta && x.urgenti, 60);
  atteso(`${w}: si arriva al primo schieramento`, s.n === 'schieramento');
  atteso(`${w}: schieramento in 3D, segni delle urgenze che si vedono sui posti: ${s.urgenti || 'nessuno'}`, !!(s.tre && s.pronta && s.urgenti));
  await entrata(p); await finche(p, (x) => x.urgenti, 30); await attendi(4000); scatta(`${w}-3-schieramento`);
  // PO-207: il tasto indietro del telefono
  const tasto = () => adb('shell', 'input', 'keyevent', '4');
  tasto(); s = await finche(p, (x) => x.n === 'titolo', 40); atteso(`${w}: tasto indietro dallo schieramento: si resta nel gioco, alla home (${s.n})`, s.n === 'titolo' && davanti());
  await entrata(p); tasto(); atteso(`${w}: tasto indietro dalla home: si esce`, await diventa(() => !davanti()));
  p.chiudi(); avvia(); p = await collega(); await finche(p, (x) => x.n === 'titolo'); await riprendi(p); await finche(p, (x) => x.n === 'schieramento', 40); await entrata(p);
  await p.js('globalThis.__NO_C207I01 = true'); tasto(); atteso(`${w}: rosso C207I01, come prima: dallo schieramento il tasto indietro usciva dal gioco`, await diventa(() => !davanti()));
  // il gesto dal bordo: la navigazione a gesti si accende ad app chiusa, perché cambia i margini dello schermo
  p.chiudi(); await attendi(1500); adb('shell', 'am', 'force-stop', APP); adb('shell', 'cmd', 'overlay', 'enable-exclusive', '--category', 'com.android.internal.systemui.navbar.gestural'); 
  const aGesti = await diventa(() => adb('shell', 'settings', 'get', 'secure', 'navigation_mode').trim() === '2', 30); atteso(`${w}: navigazione a gesti accesa`, aGesti);
  await attendi(4000); avvia(); p = await collega();
  await finche(p, (x) => x.n === 'titolo'); const dove = await riprendi(p); s = await finche(p, (x) => x.n && x.n !== 'titolo', 40);
  atteso(`${w}: chiusa e riaperta, «Riprendi» ritrova la partita (${s.n})`, dove === true && !!s.n && s.n !== 'titolo');
  // L'emulatore lento a volte non riconosce il gesto e lo passa alla pagina come un tocco (giro 52319574889, 2 volte su 3): si ripete solo se
  // Android non ha chiamato il gioco. Se l'ha chiamato e non si è alla home, o se l'app è uscita, è un difetto e non si ripete.
  await p.js('(() => { const f = window.__indietro; window.__chiamate = 0; window.__indietro = () => { window.__chiamate++; return f(); }; })()');
  const alto = Math.round(ALTEZZE[w] * PUNTI * 0.45); let chiamate = 0;
  for (let k = 1; k <= 4 && !chiamate && davanti(); k++) {
    await entrata(p); adb('shell', 'input', 'swipe', '0', String(alto), String(Math.round(w * PUNTI * 0.6)), String(alto), '200');
    for (let q = 0; q < 20 && !chiamate; q++) { await attendi(500); chiamate = await p.js('window.__chiamate') ?? 0; }
    console.log(`  ${w}: gesto dal bordo, prova ${k}: Android ha chiamato il gioco ${chiamate} volte, app ${davanti() ? 'davanti' : 'uscita'}`);
  }
  s = await finche(p, (x) => x.n === 'titolo', 40); atteso(`${w}: gesto dal bordo: si resta nel gioco, alla home (${s.n})`, chiamate === 1 && s.n === 'titolo' && davanti());
  p.chiudi();
}

try {
  try { adb('uninstall', APP); } catch { /* non c'era */ }
  adb('install', '-r', apk);
  adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1'); // gli avvisi delle altre app dell'emulatore coprivano il gioco
  adb('shell', 'cmd', 'connectivity', 'airplane-mode', 'enable'); // il gioco è offline
  console.log(`Android ${adb('shell', 'getprop', 'ro.build.version.release').trim()}, WebView ${/versionName=(\S+)/.exec(adb('shell', 'dumpsys', 'package', 'com.google.android.webview'))?.[1] ?? 'sconosciuta'}`);
  for (const w of arg('larghezze', '360,375,412').split(',').map(Number)) await gira(w);
} catch (e) {
  // Se è caduto l'emulatore (il suo disegno col processore ogni tanto si ferma: visto in 4 giri di messa a punto il 27/12) l'app non c'entra: esce 3 e la CI lo riavvia.
  let vivo = false; try { vivo = adb('devices').includes('\tdevice') && adb('shell', 'echo', 'vivo').includes('vivo'); } catch { /* caduto */ }
  if (!vivo) { console.log(`emulatore caduto: ${e.message.split('\n')[0]}`); process.exit(3); }
  atteso(`giro interrotto: ${e.message.split('\n')[0]}`, false);
  try { console.log(adb('logcat', '-d', '-v', 'brief', '*:W').split('\n').filter((r) => /vandelfalls|chromium|DEBUG|AndroidRuntime|lowmemory|cr_|Capacitor/i.test(r)).slice(-60).join('\n')); scatta('interrotto'); } catch { /* niente registro */ }
}
for (const p of new Set(problemi)) console.log(`✘ ${p}`);
console.log(problemi.length ? `${new Set(problemi).size} problemi` : '✔ prova dell\'app verde');
process.exit(problemi.length ? 1 : 0);
