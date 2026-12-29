// SOLO VERIFICA (PO-207), da non unire su main: ripete tante volte l'uscita col tasto indietro sull'emulatore e, se Android dichiara
// l'app bloccata (ANR), salva che cosa stava facendo il filo principale. Uso: node tools/prova-uscita.mjs <file.apk> [--minuti 30] [--larghezze 375]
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

const minuti = Number(arg('minuti', '30')), fine = Date.now() + minuti * 60_000, w = Number(arg('larghezze', '375'));
const conta = { uscite: 0, nonUscita: 0, anr: 0, chiusa: 0, senzaSchieramento: 0, tempi: [], avvii: [] };
const prova = (f) => { try { return f(); } catch { return ''; } };
const pid = () => prova(() => adb('shell', 'pidof', APP).trim());
const vivo = () => prova(() => adb('devices').includes('\tdevice') && adb('shell', 'echo', 'vivo').includes('vivo')) === true;
/** Le tracce dei blocchi: che cosa faceva il filo principale dell'app. */
function blocchi() {
  const righe = prova(() => adb('logcat', '-d', '-v', 'time')).split('\n');
  const anr = righe.filter((r) => /ANR in com\.korward|Reason: |is unresponsive|Load: |% [0-9]+\/|CPU usage|Fatal signal|FATAL|lowmemory|am_anr/.test(r) && !/Render count/.test(r));
  if (!righe.some((r) => r.includes(`ANR in ${APP}`))) return false;
  console.log('--- registro del blocco'); console.log(anr.slice(0, 60).join('\n'));
  const f = prova(() => adb('shell', 'ls', '-t', '/data/anr')).split('\n').map((x) => x.trim()).filter(Boolean);
  for (const x of f.slice(0, 1)) {
    const t = prova(() => adb('shell', 'cat', `/data/anr/${x}`)), k = t.indexOf(`Cmd line: ${APP}`);
    writeFileSync(join(foto, `anr-${conta.anr + 1}.txt`), t);
    const mio = k < 0 ? t : t.slice(k), m = mio.indexOf('"main"');
    console.log(`--- traccia ${x}: filo principale`); console.log(mio.slice(m, m + 5000));
    for (const n of ['Chrome_InProcGp', 'RenderThread', 'CrGpuMain', 'GpuMemoryThread', 'Chrome_IOThread']) { const q = mio.indexOf(`"${n}`); if (q >= 0) { console.log(`--- ${n}`); console.log(mio.slice(q, q + 2200).split('\n\n')[0]); } }
  }
  prova(() => adb('shell', 'rm', '-rf', '/data/anr/*')); prova(() => adb('logcat', '-c')); return true;
}
/** La strada della prova che si è bloccata: dalla home allo schieramento (la prima volta giocando, poi «Riprendi»), indietro, di nuovo home. */
async function giroLungo(p) {
  if (!await riprendi(p)) for (let i = 0; i < 80; i++) {
    const s = await p.js(STATO) ?? {}; if (s.n === 'schieramento') break;
    if (s.n === 'titolo') await p.js(`[...document.querySelectorAll('button')].find((e) => e.textContent.includes('Nuova partita'))?.click()`);
    else await clic(p, '[data-genere="m"]', '[data-azione="guida-salta"]', '[data-azione="film-avanti"]', '[data-conferma]', '[data-episodio="e01"] .settore-punto', 'button[data-episodio="e01"]', '.scena [data-azione="avvia-episodio"]', '.scena [data-azione="passo"]', '.scena [data-azione="inizia"]', '.scena [data-azione="avanti"]');
    await attendi(700);
  }
  for (let i = 0; i < 40; i++) { const s = await p.js(STATO) ?? {}; if (s.n === 'schieramento' && s.pronta) break; await clic(p, '[data-azione="film-avanti"]', '.scena [data-azione="passo"]', '.scena [data-azione="avanti"]'); await attendi(700); }
  const s = await p.js(STATO) ?? {}; if (s.n !== 'schieramento') { conta.senzaSchieramento++; console.log(`  fermo a «${s.n}», niente schieramento`); return; }
  await entrata(p); adb('shell', 'input', 'keyevent', '4'); const h = await finche(p, (x) => x.n === 'titolo', 40); if (h.n !== 'titolo') { conta.senzaSchieramento++; console.log(`  indietro dallo schieramento: «${h.n}»`); } await entrata(p);
}
async function apriApp() { const t = Date.now(); avvia(); const p = await collega(); await finche(p, (x) => x.n === 'titolo' && x.pronta); conta.avvii.push(Date.now() - t); await entrata(p); return p; }

prova(() => adb('root')); await attendi(4000); adb('wait-for-device');
prova(() => adb('uninstall', APP)); adb('install', '-r', apk); adb('logcat', '-G', '8M');
adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1'); adb('shell', 'cmd', 'connectivity', 'airplane-mode', 'enable');
adb('shell', 'wm', 'size', `${w * PUNTI}x${ALTEZZE[w] * PUNTI}`); adb('shell', 'wm', 'density', String(160 * PUNTI)); await attendi(3000);
prova(() => adb('shell', 'rm', '-rf', '/data/anr/*')); prova(() => adb('logcat', '-c'));
// PO-212: due bracci alternati sullo stesso emulatore, processo sempre nuovo. «prima» = rosso C212G01 (si disegna sempre), «dopo» = correzione.
let p = null, uscita = 0; const braccio = { prima: { uscite: 0, anr: 0, tempi: [] }, dopo: { uscite: 0, anr: 0, tempi: [] } }, sfasa = Number(arg('sfasa', '0'));
for (let k = 1; Date.now() < fine; k++) {
  const nome = [0, 1, 1, 0][(k + sfasa) % 4] ? 'prima' : 'dopo', b = braccio[nome]; let t = Date.now(), ms = -1, fase = 'apertura';
  try {
    prova(() => adb('shell', 'am', 'force-stop', APP)); await attendi(1500); avvia(); p = await collega();
    await p.js(`globalThis.__NO_C212G01 = ${nome === 'prima'}`);
    await finche(p, (x) => x.n === 'titolo' && x.pronta); await entrata(p); fase = 'schieramento'; await giroLungo(p); fase = 'uscita';
    t = Date.now(); adb('shell', 'input', 'keyevent', '4'); const uscito = await diventa(() => !davanti(), 30); ms = Date.now() - t; if (!uscito) conta.nonUscita++;
    b.uscite++; b.tempi.push(ms); avvia(); await attendi(7000); // si riapre subito, come nella prova che si è bloccata
    p.chiudi(); const bloc = blocchi(); if (bloc) { b.anr++; conta.anr++; }
    console.log(`${bloc ? '✘' : ' '} giro ${k} ${nome}: uscita in ${ms} ms${bloc ? ' BLOCCO' : ''}`);
  } catch (e) {
    if (!vivo()) { console.log(`emulatore caduto al giro ${k} ${nome}: ${e.message.split('\n')[0]}`); uscita = 3; break; }
    const bloc = blocchi(); if (fase !== 'uscita' || ms < 0) b.uscite++; if (bloc) { b.anr++; conta.anr++; }
    console.log(`✘ giro ${k} ${nome}: ${bloc ? 'BLOCCO' : 'interrotto'} in ${fase}: ${e.message.split('\n')[0]}`);
  }
}
const q = (a, x) => [...a].sort((u, v) => u - v)[Math.min(a.length - 1, Math.floor(a.length * x))];
for (const [n, b] of Object.entries(braccio)) console.log(`RISULTATO ${n}: giri ${b.uscite}, blocchi ${b.anr}; uscita mediana ${q(b.tempi, 0.5)} ms, nove su dieci entro ${q(b.tempi, 0.9)} ms, massimo ${q(b.tempi, 1)} ms`);
console.log(`giri senza schieramento ${conta.senzaSchieramento}, non uscita ${conta.nonUscita}`);
process.exit(uscita);
