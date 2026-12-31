// Il Mac che guida la prova: apre il gioco sul simulatore, fa le foto dello schermo intero, mette l'app da parte, la chiude, tocca lo schermo.
// Chi gioca è pilota.mjs, dentro la pagina. Non misura fluidità, calore né suono: quelli si giudicano solo su un iPhone vero.
// Uso: node guida.mjs [app,safari]   ·   LOCALE=1: stesso giro in Chromium, per controllare lo strumento senza un Mac.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer, request } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const { UDID, TELEFONO = 'iPhone 17', LOCALE, WDA } = process.env, APP = 'com.korward.vandelfalls', FOTO = LOCALE ? '/tmp/foto' : 'out/foto';
const corto = TELEFONO.includes('SE') ? 'se' : TELEFONO.includes('Max') ? '17max' : '17', attendi = (ms) => new Promise((ok) => setTimeout(ok, ms));
const sim = (...a) => execFileSync('xcrun', ['simctl', ...a], { encoding: 'utf8', timeout: 240_000 });
let giro = null, rossi = 0; mkdirSync(FOTO, { recursive: true });
const ora = () => new Date().toISOString().slice(11, 19), dico = (riga) => { if (riga.startsWith('✘')) rossi++; console.log(`${ora()} ${riga}`); giro && (giro.vivo = Date.now()); };

const telefono = LOCALE ? null : {
  apri: (dove) => (dove === 'app' ? sim('launch', UDID, APP) : sim('openurl', UDID, 'http://localhost:9000/index.html')),
  chiudi: (dove) => { try { sim('terminate', UDID, dove === 'app' ? APP : 'com.apple.mobilesafari'); } catch { /* già chiusa */ } },
  foto: (f) => sim('io', UDID, 'screenshot', resolve(FOTO, `${f}.png`)),
  async sfondo() { sim('launch', UDID, 'com.apple.Preferences'); await attendi(8000); sim('launch', UDID, APP); },
  dito: tocca,
};
async function finto() {
  const { apriBrowser } = await import('../../tools/partite.mjs'), b = await apriBrowser(), c = await b.newContext({ viewport: { width: 402, height: 874 } }); let p;
  return { apri: async () => { p = await c.newPage(); await p.goto('http://localhost:9000/index.html'); }, chiudi: async () => p?.close(), foto: (f) => p.screenshot({ path: `${FOTO}/${f}.png` }), sfondo: () => {}, dito: ([x, y]) => p.mouse.click(x, y), fine: () => b.close() };
}
/** Un tocco vero, con Appium: node:http e non fetch, che lascia cadere dopo 5 minuti. */
async function tocca([x, y]) {
  const http = (metodo, via, corpo) => new Promise((ok, no) => {
    const r = request({ host: '127.0.0.1', port: 4723, path: via, method: metodo, headers: { 'content-type': 'application/json' } }, (q) => { let b = ''; q.on('data', (d) => { b += d; }); q.on('end', () => { const { value } = JSON.parse(b); value?.error ? no(new Error(String(value.message).slice(0, 200))) : ok(value); }); });
    r.setTimeout(900_000, () => r.destroy(new Error('Appium non risponde'))); r.on('error', no); r.end(corpo && JSON.stringify(corpo));
  });
  const { sessionId } = await http('POST', '/session', { capabilities: { alwaysMatch: { platformName: 'iOS', 'appium:automationName': 'XCUITest', 'appium:udid': UDID, 'appium:deviceName': TELEFONO, 'appium:noReset': true, 'appium:wdaLaunchTimeout': 600_000, 'appium:wdaConnectionTimeout': 600_000, ...(WDA ? { 'appium:usePreinstalledWDA': true, 'appium:prebuiltWDAPath': WDA } : {}) } } });
  try { await http('POST', `/session/${sessionId}/execute/sync`, { script: 'mobile: tap', args: [{ x, y }] }); } finally { setTimeout(() => http('DELETE', `/session/${sessionId}`).catch(() => {}), 60_000).unref(); } // chiudere la sessione chiude anche l'app: prima la pagina deve rispondere
}
const guidato = telefono ?? await finto(), SITO = resolve('out-sito'), TIPI = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const COMANDI = {
  inizio: () => ({ dove: giro.dove, corto, margini: giro.dove === 'app' ? (corto === 'se' ? [20, 0] : [62, 17]) : [0, 0], fase: giro.fase, conta: giro.conta }), // orologio in alto e linea in basso (basta metà dello spazio di iOS, PO-215), in punti
  riga: (x) => dico(x), foto: (x) => guidato.foto(x), sfondo: () => guidato.sfondo(),
  dito: async (x) => { try { await guidato.dito(JSON.parse(x)); return { ok: true }; } catch (e) { return { ok: false, perche: e.message }; } },
  fase: (x) => { Object.assign(giro, JSON.parse(x)); giro.cambia(); },
};
const server = createServer((q, r) => {
  r.setHeader('access-control-allow-origin', '*'); const via = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (q.method !== 'POST') { try { const f = readFileSync(join(SITO, normalize(via === '/' ? '/index.html' : via))); r.setHeader('content-type', TIPI[extname(via)] ?? 'application/octet-stream'); r.end(f); } catch { r.statusCode = 404; r.end(); } return; }
  let b = ''; q.setEncoding('utf8'); q.on('data', (d) => { b += d; });
  q.on('end', async () => { giro.vivo = Date.now(); let x; try { x = await COMANDI[via.slice(1)](b); } catch (e) { dico(`  · comando ${via}: ${e.message.split('\n')[0]}`); } r.setHeader('content-type', 'application/json'); r.end(JSON.stringify(x ?? {})); });
}).listen(9000);

for (const dove of (process.argv[2] ?? 'app,safari').split(',')) {
  console.log(`== ${dove}, ${TELEFONO}`); giro = { dove, fase: 0, conta: 1, vivo: Date.now() };
  for (const ultima = dove === 'app' ? 3 : 2; giro.fase < ultima;) {
    const cambio = new Promise((ok) => { giro.cambia = () => ok(true); }), prima = giro.fase; let fermo;
    await guidato.chiudi(dove); await attendi(1500);
    try { await guidato.apri(dove); } catch (e) { dico(`  · apertura: ${e.message.split('\n')[0]}`); }
    giro.vivo = Date.now(); const muto = new Promise((ok) => { fermo = setInterval(() => { if (Date.now() - giro.vivo > 20 * 60_000) ok(false); }, 5000); });
    if (!await Promise.race([cambio, muto])) { dico(`✘ ${dove}: la pagina non parla da 20 minuti, alla fase ${prima}`); try { await guidato.foto(`${dove}-${corto}-muta`); } catch { /* niente foto */ } giro.fase = 9; }
    clearInterval(fermo);
  }
  await guidato.chiudi(dove);
}
await guidato.fine?.(); server.close(); console.log(rossi ? `✘ ${rossi} problemi` : '✔ tutto verde'); process.exit(rossi ? 1 : 0);
