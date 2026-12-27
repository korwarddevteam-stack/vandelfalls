// Guardiano offline (S-22, C14-01: pagina bianca offline). Su http://localhost (dove il service worker si
// registra), con la build in dist/:
//  O1 service worker installato online, poi offline: home → «Nuova partita» → città e film del primo episodio con la scena 3D, nessun errore;
//  O2 offline, uno script che non esiste non riceve index.html (prima: pagina HTML al posto del modulo);
//  O3 offline, modulo della scena 3D tolto dalla cache → avviso con «Riprova», non una pagina bianca;
//  O4 rilascio nuovo (sw.js con un'altra versione) aperto online → la cache della build vecchia non c'è più.
//  O5 online durante un rilascio, un file della build vecchia risponde 404 ma è in cache: si usa la cache (C16-03).
// Uso a mano: node tools/offline.mjs [dist]; VALMORA_ROSSI=C14O01,… accende i rossi.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { apriBrowser } from './partite.mjs';

const TIPI = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json' };

export async function giraOffline(build = 'dist', rossi = (process.env.VALMORA_ROSSI ?? '').split(',').filter(Boolean)) {
  const radice = resolve(build), ATTESA = 48_000; // il 3D qui lo disegna il processore: si aspetta di più, i controlli sono gli stessi
  let rete = true, versioneFinta = null, sparito = null; // sparito: file che il server non ha più (rilascio nuovo)
  const srv = createServer((q, r) => {
    if (!rete) { r.destroy(); return; }
    const u = decodeURIComponent((q.url ?? '/').split('?')[0]);
    if (u === '/vuota') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!doctype html><title>vuota</title>'); }
    const p = join(radice, u === '/' ? 'index.html' : u);
    if (!existsSync(p) || (sparito && sparito.test(u))) { r.writeHead(404); return r.end(); }
    let corpo = readFileSync(p);
    if (versioneFinta && u === '/sw.js') corpo = Buffer.from(corpo.toString().replace(/const VERSIONE = '[^']*'/, `const VERSIONE = '${versioneFinta}'`));
    r.writeHead(200, { 'content-type': TIPI[extname(p)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); r.end(corpo);
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const URL = `http://localhost:${srv.address().port}/`;
  const browser = await apriBrowser();
  const problemi = [];
  const atteso = (cosa, ok) => { if (!ok) problemi.push(`offline: ${cosa}`); };
  const scena = (p, n) => p.waitForFunction((n) => { const s = document.querySelectorAll('.scena'); return s.length === 1 && s[0].dataset.scena === n && getComputedStyle(s[0]).opacity === '1'; }, n, { timeout: ATTESA });
  async function contesto(soloWorker = false) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 760 }, reducedMotion: 'reduce' });
    if (rossi.length) await ctx.addInitScript((xs) => { for (const x of xs) globalThis[`__NO_${x}`] = true; }, rossi);
    const p = await ctx.newPage(); p.errori = [];
    p.on('pageerror', (e) => p.errori.push(e.message.slice(0, 120)));
    rete = true; versioneFinta = null; sparito = null;
    if (soloWorker) {
      // Il worker si installa da una pagina vuota: in cache c'è solo quello che mette da parte lui. Dalla home, su una macchina lenta, la
      // scena si scaricava col worker già attivo e finiva in cache lo stesso: il rosso C14O01 non si vedeva (CI 52143473036, 27/12/2026).
      await p.goto(`${URL}vuota`); await p.evaluate(async (x) => { await navigator.serviceWorker.register(`./sw.js${x}`); await navigator.serviceWorker.ready; }, rossi.length ? `?rossi=${rossi.join(',')}` : '');
      await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: ATTESA }); return { ctx, p };
    }
    await p.goto(URL); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(300); await p.reload(); await scena(p, 'titolo');
    return { ctx, p };
  }
  const offline = async (ctx) => { rete = false; await ctx.setOffline(true); };
  const nuova = async (p) => {
    await p.getByRole('button', { name: 'Nuova partita' }).click({ timeout: ATTESA }); await scena(p, 'genere'); await p.click('[data-genere="m"]');
    await p.waitForFunction(() => ['guida', 'citta'].includes(document.querySelector('.scena')?.dataset.scena) || document.querySelector('[data-errore-carica]'), null, { timeout: ATTESA }).catch(() => {});
    if (await p.locator('[data-azione="guida-salta"]').count()) await p.click('[data-azione="guida-salta"]');
  };
  try {
    { // O1
      const { ctx, p } = await contesto(true); await offline(ctx);
      await p.goto(URL);
      const home = await scena(p, 'titolo').then(() => nuova(p)).then(() => true, () => false); // senza la scena la home lascia il posto all'avviso
      // 0.78.0 (C181I01): la guida porta dritti al primo episodio, che si apre col film sulla scena 3D
      const citta = home && await p.waitForFunction(() => document.querySelector('.scena')?.dataset.scena === 'citta' || !!document.querySelector('main.tre .scena[data-scena="film"]'), null, { timeout: ATTESA }).then(() => true, () => false);
      const mappa = citta && await p.waitForSelector('.palco[data-pronta="si"]', { timeout: ATTESA }).then(() => true, () => false);
      atteso(`O1 home online, poi offline «Nuova partita»: città ${citta ? 'sì' : 'no'}, mappa ${mappa ? 'sì' : 'no'}, errori: ${p.errori.slice(0, 2).join(' | ')}`, citta && mappa && !p.errori.length);
      // O2: offline uno script che manca non deve ricevere la pagina
      const r = await p.evaluate(() => fetch('./assets/non-esiste.js').then((x) => x.headers.get('content-type') ?? 'nessun tipo', () => 'errore di rete'));
      atteso(`O2 offline uno script mancante riceve «${r}» invece di un errore`, r === 'errore di rete' || !/html/.test(r));
      await ctx.close();
    }
    { // O3: modulo della scena 3D tolto dalla cache → avviso con «Riprova»
      const { ctx, p } = await contesto();
      await p.evaluate(async () => { for (const n of await caches.keys()) { const c = await caches.open(n); for (const r of await c.keys()) if (/Mappa3D/.test(r.url)) await c.delete(r); } });
      await offline(ctx); await p.reload();
      const avviso = await p.waitForSelector('[data-errore-carica] [data-azione="riprova"]', { timeout: 30_000 }).then(() => true, () => false); // PO-196: la scena 3D sta già dietro la home: l'avviso arriva subito
      atteso('O3 modulo mancante offline: niente «Riprova», pagina bianca', avviso);
      await ctx.close();
    }
    { // O5 (C16-03): online, scheda della build vecchia aperta, il server non ha più il modulo della scena 3D (404)
      const { ctx, p } = await contesto();
      sparito = /Mappa3D/; await p.reload();
      const citta = await p.waitForSelector('.palco[data-pronta="si"]', { timeout: ATTESA }).then(() => true, () => false);
      atteso(`O5 online durante un rilascio: modulo vecchio 404 sul server ma in cache, la città ${citta ? 'si apre' : 'non si apre'} (C16-03)`, citta && !(await p.locator('[data-errore-carica]').count()));
      await ctx.close();
    }
    { // O4: rilascio nuovo → via la cache vecchia
      const { ctx, p } = await contesto();
      await p.evaluate(() => Promise.all([caches.open('valmora-0.54.0'), caches.open('varcalda-0.56.0')])); // D-244, D-249: le cache coi nomi di prima spariscono
      const prima = await p.evaluate(() => caches.keys());
      versioneFinta = 'rilascio-nuovo';
      await p.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()));
      for (let k = 0; k < 60; k++) { const n = await p.evaluate(() => caches.keys()); if (n.length === 1 && n[0] === 'vandelfalls-rilascio-nuovo') break; await p.waitForTimeout(250); } // fino a 15 s
      const dopo = await p.evaluate(() => caches.keys());
      atteso(`O4 dopo il rilascio nuovo le cache sono «${dopo.join(', ')}» (prima «${prima.join(', ')}»): la vecchia doveva sparire`, dopo.length === 1 && dopo[0] === 'vandelfalls-rilascio-nuovo');
      await ctx.close();
    }
  } catch (e) { problemi.push(`offline: giro interrotto: ${e.message.split('\n')[0]}`); }
  await browser.close(); srv.close();
  return problemi;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const p = await giraOffline(process.argv[2] ?? 'dist');
  console.log(p.length ? p.join('\n') : 'offline: verde (O1-O4)');
  process.exit(p.length ? 1 : 0);
}
