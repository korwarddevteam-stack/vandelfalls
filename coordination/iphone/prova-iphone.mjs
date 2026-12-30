// Gioca Vandel Falls sul simulatore di iPhone: prima l'app di prova (Capacitor, gioco dentro l'app), poi il sito in Safari.
// Guida Appium. Non misura fluidità, calore né suono: quelli si giudicano solo su un iPhone vero.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { request } from 'node:http';
import { resolve } from 'node:path';
import { atteso, attendi, conTesto, errori, finche, giocaFinoA, guarda, misure, nota, problemi, pronta, SPIA, stato } from './gioco.mjs';

const { UDID, TELEFONO } = process.env, APP = 'com.korward.vandelfalls', SITO = 'https://vandelfalls.pages.dev/';
const corto = TELEFONO.includes('SE') ? 'se' : TELEFONO.includes('Max') ? '17max' : '17', MARGINI = corto === 'se' ? [20, 0] : [62, 34]; // orologio in alto, linea in basso (punti)
mkdirSync('out/foto', { recursive: true });
// node:http e non fetch: fetch lascia cadere dopo 5 minuti senza risposta, e la prima apertura sul Mac in cloud può durare di più
async function http(metodo, via, corpo) {
  const testo = await new Promise((ok, no) => {
    const r = request({ host: '127.0.0.1', port: 4723, path: via, method: metodo, headers: { 'content-type': 'application/json' } }, (x) => { let b = ''; x.setEncoding('utf8'); x.on('data', (d) => { b += d; }); x.on('end', () => ok(b)); });
    r.setTimeout(1_200_000, () => r.destroy(new Error('Appium non risponde da 20 minuti'))); r.on('error', no); r.end(corpo ? JSON.stringify(corpo) : undefined);
  });
  const { value } = JSON.parse(testo); if (value?.error) throw new Error(`${value.error}: ${String(value.message).slice(0, 400)}`); return value;
}
async function sessione(nome, extra) {
  const { sessionId } = await http('POST', '/session', { capabilities: { alwaysMatch: { platformName: 'iOS', 'appium:automationName': 'XCUITest', 'appium:udid': UDID, 'appium:deviceName': TELEFONO, 'appium:newCommandTimeout': 900, 'appium:wdaLaunchTimeout': 600_000, 'appium:wdaConnectionTimeout': 600_000, 'appium:webviewConnectTimeout': 60_000, 'appium:simulatorStartupTimeout': 300_000, ...(process.env.WDA ? { 'appium:usePreinstalledWDA': true, 'appium:prebuiltWDAPath': process.env.WDA } : {}), ...extra } } });
  const s = (m, v, c) => http(m, `/session/${sessionId}${v}`, c);
  const t = {
    nome, conta: 1, margini: MARGINI,
    js: (testo) => s('POST', '/execute/sync', { script: `return (${testo})`, args: [] }),
    nativo: () => s('POST', '/context', { name: 'NATIVE_APP' }),
    async pagina() { for (let k = 0; k < 40; k++) { const c = (await s('GET', '/contexts')).find((x) => x.startsWith('WEBVIEW')); if (c) { await s('POST', '/context', { name: c }); return true; } await attendi(1500); } throw new Error('la pagina dell\'app non risponde'); },
    mobile: (cosa, x = {}) => s('POST', '/execute/sync', { script: `mobile: ${cosa}`, args: [x] }),
    scatta: (f) => execFileSync('xcrun', ['simctl', 'io', UDID, 'screenshot', resolve('out/foto', `${f}.png`)], { stdio: 'ignore' }),
    chiudi: () => s('DELETE', '').catch(() => {}),
  };
  return t;
}
const riprendi = (t) => t.js(`(() => { const e = ${conTesto('Riprendi')}; if (e) e.click(); return !!e; })()`);
/** Un tocco vero del dito, al centro di `quale`; dice dove la pagina l'ha sentito. */
async function dito(t, quale, cosa) {
  const r = await t.js(`(() => { const e = ${quale}; if (!e) return null; const r = e.getBoundingClientRect(); window.__spia.tocchi = []; return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
  if (!atteso(`${cosa}: il pulsante c'è`, !!r)) return;
  await t.nativo(); await t.mobile('tap', { x: Math.round(r[0]), y: Math.round(r[1]) }); await t.pagina();
  const [q] = await t.js('window.__spia.tocchi'); nota(`${cosa}: dito a ${r.map(Math.round)}, la pagina lo sente a ${q ?? 'niente'}`);
}

async function app() {
  const t = await sessione(`app-${corto}`, { 'appium:app': resolve('out/App.app'), 'appium:bundleId': APP });
  try {
    const finestra = await t.mobile('deviceScreenInfo').catch(() => null); nota(`schermo ${JSON.stringify(finestra)}`);
    await t.pagina(); await t.js(SPIA); nota(`motore ${await t.js('navigator.userAgent')}`);
    let s = await finche(t, (x) => (x.n === 'titolo' && x.pronta) || x.avviso, 90);
    atteso(`app: si apre in 3D (${s.n}, ${s.largo}×${s.alto}${s.avviso ? `, avviso ${s.avviso}` : ''})`, s.n === 'titolo' && s.pronta && s.tre);
    await guarda(t, `${t.nome}-0-home`);
    await dito(t, conTesto('Nuova partita'), 'app: «Nuova partita» col dito');
    s = await finche(t, (x) => x.n !== 'titolo', 20); atteso(`app: il tocco vero funziona (si va a «${s.n}»)`, s.n !== 'titolo');
    await giocaFinoA(t, 'schieramento');
    // il dito trascina la mappa e tocca due volte: la pagina non deve scorrere né ingrandirsi
    await t.nativo(); await t.mobile('dragFromToForDuration', { duration: 0.1, fromX: 180, fromY: 400, toX: 180, toY: 200 }); await t.mobile('doubleTap', { x: 180, y: 300 }).catch(() => {}); await t.pagina(); await attendi(1500);
    const z = await t.js('[visualViewport.scale, scrollY, visualViewport.offsetTop]'); atteso(`app: trascinando e toccando due volte la pagina resta ferma (ingrandimento ${z[0]}, scorsa di ${z[1]} px)`, z[0] === 1 && z[1] === 0);
    await t.scatta(`${t.nome}-${t.conta++}-dopo-il-dito`);
    await t.nativo(); await t.mobile('backgroundApp', { seconds: 8 }); await t.pagina(); await attendi(2000);
    s = await pronta(t, 30); atteso(`app: messa da parte 8 secondi e ripresa, si è ancora a «${s.n}», 3D pronto`, s.n === 'schieramento' && s.pronta); await t.scatta(`${t.nome}-${t.conta++}-tornata-davanti`);
    await errori(t, 'app, prima parte');
    await t.nativo(); await t.mobile('terminateApp', { bundleId: APP }); await attendi(1500); await t.mobile('activateApp', { bundleId: APP }); await attendi(3000); await t.pagina(); await t.js(SPIA);
    await finche(t, (x) => x.n === 'titolo' && x.pronta && x.ferma, 60); const c = await riprendi(t); s = await finche(t, (x) => x.n && x.n !== 'titolo', 40);
    atteso(`app: chiusa e riaperta, «Riprendi» ritrova la partita («${s.n}»)`, c && s.n === 'schieramento');
    const viste = await giocaFinoA(t, 'verbale'); atteso(`app: il primo episodio arriva al verbale (${[...viste].join(', ')})`, true);
    nota(`esito ${await t.js(`document.querySelector('[data-esito]') && document.querySelector('[data-esito]').dataset.esito`)}`);
    const casa = await t.js(`(() => { const e = document.querySelector('[data-azione="home"]'); if (e) e.click(); return !!e; })()`); await attendi(3000); nota(`tasto casa sul verbale: ${casa}, si va a «${(await stato(t)).n}»`);
    const fuori = await t.js(`performance.getEntriesByType('resource').map((r) => r.name).filter((n) => /^https?:/.test(n) && !/localhost/.test(n))`); atteso(`app: nessuna richiesta fuori dal gioco ${fuori.join(' ')}`, !fuori.length);
    await errori(t, 'app, fino al verbale');
  } finally { t.scatta(`${t.nome}-ultima`); await t.chiudi(); }
}
async function safari() {
  const t = await sessione(`safari-${corto}`, { browserName: 'Safari', 'appium:safariInitialUrl': SITO });
  t.margini = [0, 0]; // in Safari l'orologio e le barre sono fuori dalla pagina
  try {
    await t.pagina(); await t.js(SPIA);
    let s = await finche(t, (x) => (x.n === 'titolo' && x.pronta) || x.avviso, 120);
    atteso(`Safari: il sito si apre in 3D (${s.n}, ${s.largo}×${s.alto}), versione ${await t.js(`document.querySelector('[data-versione]') && document.querySelector('[data-versione]').dataset.versione`)}`, s.n === 'titolo' && s.pronta && s.tre);
    await guarda(t, `${t.nome}-0-home`); await t.js(`${conTesto('Nuova partita')}.click()`);
    const viste = await giocaFinoA(t, 'verbale'); atteso(`Safari: il primo episodio arriva al verbale (${[...viste].join(', ')})`, true);
    await errori(t, 'Safari');
  } finally { t.scatta(`${t.nome}-ultima`); await t.chiudi(); }
}
for (const [nome, prova] of [['app', app], ['Safari', safari]].filter(([n]) => !process.env.PROVA || n === process.env.PROVA)) { console.log(`== ${nome}, ${TELEFONO}`); try { await prova(); } catch (e) { atteso(`${nome}: prova interrotta: ${e.message}`, false); } }
console.log(problemi.length ? `${problemi.length} problemi:\n${problemi.map((x) => `✘ ${x}`).join('\n')}` : '✔ tutto verde'); console.log(`${misure.length} note`);
process.exit(problemi.length ? 1 : 0);
