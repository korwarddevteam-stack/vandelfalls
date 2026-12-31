// Il gioco funziona, giocato dall'inizio alla fine sulla scena 3D (PO-196). misura-3d.mjs guarda come sta ogni schermata; qui si guarda che
// cosa succede: l'esito sullo schermo è quello del motore, una ricarica non perde niente, chi perde riparte, il salvataggio si porta via e si
// rimette, e dove il 3D non parte si legge un avviso. Ogni prova ha i suoi interruttori rossi (ROSSI, in fondo).
// Uso: node tools/partita-3d.mjs [--build dist] [--larghezza 360] [--prove avviso,home,partita,seguito,perso,riaperta,indietro,sigla,archivio,bordi,corto,scheda,ritratti] [--rossi C321A01,…]
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { attenta, peggiore } from '../src/logica/bot.ts';
import { creaCaso } from '../src/logica/caso.ts';
import { variabiliIniziali } from '../src/logica/condizioni.ts';
import { ondataVincibile } from '../src/logica/ripartenza.ts';
import { migra } from '../src/salvataggi/salvataggio.ts';
import { GAME_VERSION } from '../src/versione.ts';
import { PROVE_IPHONE, ROSSI_IPHONE } from './partita-iphone.mjs';
import { apriBrowser, gioca, pianoAttento, SEME_PARTITA, servi } from './partite.mjs';

const CHIAVE = 'vandelfalls-salvataggio', RISERVA = `${CHIAVE}-riserva`, ATTESA = 60_000; // la scena la disegna il processore: si aspetta, non si misura il tempo
const AVANTI = ['[data-azione="film-avanti"]', '[data-azione="guida-salta"]', '.scena [data-azione="passo"]', '.scena [data-azione="prossimo"]', '.scena [data-azione="inizia"]', '.scena [data-azione="continua"]', '.scena [data-azione="avanti"]'];
const visibile = (sel) => { const e = [...document.querySelectorAll(sel)].find((x) => !x.disabled && x.getClientRects().length); e?.click(); return !!e; };

export async function giraPartita({ build = 'dist', larghezza = 360, prove = Object.keys(PROVE), rossi = [] } = {}) {
  const srv = await servi(build), url = `http://127.0.0.1:${srv.address().port}/`, browser = await apriBrowser(), problemi = [];
  try {
    for (const nome of prove) {
      const atteso = (cosa, ok) => { if (!ok) problemi.push(`${larghezza}px, ${nome}: ${cosa}`); return ok; };
      try { await PROVE[nome]({ atteso, larghezza, apri: (prima) => apri(browser, url, { atteso, larghezza, rossi, prima }) }); } catch (e) { const p = browser.contexts().at(-1)?.pages()[0]; atteso(`prova interrotta: ${e.message.split('\n')[0]} (${p ? await dove(p) : 'nessuna pagina'})`, false); } finally { for (const c of browser.contexts()) await c.close(); }
    }
  } finally { await browser.close(); srv.close(); }
  return problemi;
}

/** Dov'era la pagina quando la prova si è fermata. */
const dove = (p) => p.evaluate(() => `scene ${[...document.querySelectorAll('.scena')].map((s) => s.dataset.scena).join('+') || 'nessuna'}, ondata ${document.querySelector('main')?.dataset.ondata ?? '—'}, palco ${document.querySelector('.palco')?.dataset.pronta ?? 'assente'}, avviso ${document.querySelector('[data-errore-carica]')?.dataset.erroreCarica ?? 'nessuno'}`).catch(() => 'pagina chiusa');

/** Una pagina nuova sul gioco, coi gesti che servono alle prove. `prima` gira nella pagina prima del gioco. */
async function apri(browser, url, { atteso, larghezza, rossi, prima }) {
  const p = await browser.newPage({ viewport: { width: larghezza, height: 760 }, reducedMotion: 'reduce', hasTouch: true, acceptDownloads: true });
  p.on('pageerror', (e) => atteso(`errore nella pagina: ${e.message}`, false));
  await p.addInitScript(([xs, seme]) => { globalThis.__VALMORA_SECONDO_MS = 1; globalThis.__VALMORA_SEME_PARTITA = seme; for (const x of xs) globalThis[`__NO_${x}`] = true; }, [rossi, SEME_PARTITA]);
  if (prima) await p.addInitScript(prima);
  await p.goto(url);
  const g = {
    p, ricarica: async () => { await p.reload(); await g.su('titolo'); },
    leggi: (k = CHIAVE) => p.evaluate((x) => localStorage.getItem(x), k),
    scrivi: (k, v) => p.evaluate(([a, b]) => (b === null ? localStorage.removeItem(a) : localStorage.setItem(a, b)), [k, v]),
    inCorso: async () => JSON.parse(await g.leggi()).in_corso,
    /** la scena che si vede, una sola e ferma, e il palco 3D pronto dietro */
    su: (...nomi) => p.waitForFunction((xs) => { const s = document.querySelectorAll('.scena'), c = document.querySelector('.palco'); return s.length === 1 && xs.includes(s[0].dataset.scena) && getComputedStyle(s[0]).opacity === '1' && c?.dataset.pronta === 'si' && s[0].dataset.scena; }, nomi, { timeout: ATTESA }).then((h) => h.jsonValue()),
    tocca: (sel) => p.waitForFunction(visibile, sel, { timeout: ATTESA, polling: 50 }).catch(() => { throw new Error(`manca ${sel}`); }),
    seC_e: (sel) => p.evaluate(visibile, sel),
    /** va avanti fra film e passi finché non arriva a una di queste scene */
    finoA: async (...nomi) => {
      for (let i = 0; i < 80; i++) {
        const n = await g.su('titolo', 'genere', 'guida', 'citta', 'film', 'sala', 'briefing', 'schieramento', 'chiamata', 'risposta', 'chiusura', 'tono', 'rapporto', 'verbale', 'fischio', 'epilogo');
        if (nomi.includes(n)) return n;
        // un tocco solo se la scena è ancora quella, poi si aspetta che qualcosa cambi: un tocco di troppo cadrebbe sulla scena dopo
        const firma = await p.evaluate(([sel, qui]) => {
          const s = document.querySelectorAll('.scena'); if (s.length !== 1 || s[0].dataset.scena !== qui) return null;
          const f = s[0].innerHTML; for (const x of sel) { const e = [...document.querySelectorAll(x)].find((y) => !y.disabled && y.getClientRects().length); if (e) { e.click(); return f; } } return f;
        }, [AVANTI, n]);
        if (firma) await p.waitForFunction((f) => document.querySelector('.scena')?.innerHTML !== f, firma, { timeout: 2000 }).catch(() => {});
      }
      throw new Error(`non si arriva a ${nomi.join(' o ')}`);
    },
  };
  return g;
}

/** Chiude e riapre il gioco: con «Riprendi» si torna alla stessa scena. */
async function riprende(g, scena, atteso, quando) {
  await g.ricarica(); await g.p.getByRole('button', { name: 'Riprendi' }).click();
  const torna = await g.finoA('schieramento', 'chiamata', 'chiusura', 'rapporto', 'citta', 'verbale');
  return atteso(`${quando}: riaprendo il gioco si torna a «${torna}», non a «${scena}»`, torna === scena);
}

/** Gioca un episodio come lo ha giocato il motore, dalla sala al verbale. `prova`: con ricariche, doppio tocco, togli e annulla. */
async function giocaEpisodio(g, piano, atteso, prova = false) {
  const { p } = g, { m } = piano;
  for (const [i, o] of piano.ondate.entries()) {
    const n = i + 1; await g.finoA('schieramento');
    atteso(`ondata ${n}: lo schermo è all'ondata ${await p.getAttribute('main', 'data-ondata')}`, (await p.getAttribute('main', 'data-ondata')) === String(n));
    const unita = Object.entries(o.disposizione).flatMap(([r, dove]) => Object.entries(dove).flatMap(([s, q]) => Array(q).fill([r, s]))), quante = (r) => p.locator(`[data-qui="${r}"]`).textContent().then(Number);
    const fisse = n > 1 ? (await g.inCorso()).fisse ?? {} : {}; // le transenne montate prima sono già lì
    for (const [r, s] of unita) {
      if ((fisse[r]?.[s] ?? 0) > 0) { fisse[r][s]--; continue; }
      await g.tocca(`[data-settore="${s}"] .settore-punto`); await p.waitForSelector(`[data-posto="${s}"]`, { state: 'attached', timeout: ATTESA }).catch(() => { throw new Error(`ondata ${n}: il posto «${s}» non si apre`); }); await g.tocca(`[data-metti="${r}"]`);
    }
    if (prova && n === 1 && unita.length) {
      const [r] = unita.at(-1), ora = await quante(r);
      await g.tocca(`[data-togli="${r}"]`); await p.waitForTimeout(80); atteso(`«−» su ${r}: ${ora} → ${await quante(r)}`, (await quante(r)) === ora - 1);
      await g.tocca('[data-azione="annulla"]'); await p.waitForTimeout(80); atteso(`«Annulla» dopo «−» su ${r}: ${await quante(r)} invece di ${ora}`, (await quante(r)) === ora);
    }
    if (prova && n === 2) { // C17-16: le unità messe e non confermate restano
      const conta = () => p.evaluate(() => [...document.querySelectorAll('[data-presenza] .pastiglia')].reduce((a, e) => a + Number(e.textContent.replace(/\D/g, '') || 0), 0)), prima = await conta();
      if (await riprende(g, 'schieramento', atteso, 'prima di confermare')) atteso(`riaprendo il gioco le unità sulla mappa sono ${await conta()}, erano ${prima}`, (await conta()) === prima);
    }
    await g.tocca('[data-azione="conferma"]'); await p.waitForTimeout(80); await g.seC_e('[data-azione="conferma-davvero"]');
    await g.su('chiamata', 'chiusura');
    const { disposizione } = await g.inCorso(), firma = (d) => JSON.stringify(Object.entries(d).flatMap(([r, x]) => Object.entries(x).filter(([, q]) => q > 0).map(([s, q]) => `${r}@${s}:${q}`)).sort());
    atteso(`ondata ${n}: schierato ${firma(disposizione)}, il motore ${firma(o.disposizione)}`, firma(disposizione) === firma(o.disposizione));
    for (const [j, [c, op]] of o.risposte.entries()) {
      let vista = ''; // la chiamata di prima può essere ancora sullo schermo: si va avanti finché non c'è questa
      for (let k = 0; k < 100 && vista !== `chiamata-${c}`; k++) { await g.finoA('chiamata'); vista = await p.evaluate(() => document.querySelector('[data-messaggio^="chiamata-"]')?.dataset.messaggio); if (vista !== `chiamata-${c}`) await p.waitForTimeout(100); }
      if (vista !== `chiamata-${c}`) throw new Error(`ondata ${n}: aspettavo la chiamata «${c}», si vede «${vista}»`);
      const altra = m.ondate[i].chiamate?.find((x) => x.id === c)?.opzioni.find((x) => x.id !== op)?.id;
      if (prova && n === 1 && j === 0 && altra) { // C-005 R01: due tocchi a 40 ms su due risposte: vale il primo
        await p.evaluate(([a, b]) => new Promise((ok) => { document.querySelector(`[data-opzione="${a}"]`).click(); setTimeout(() => { document.querySelector(`[data-opzione="${b}"]`)?.click(); setTimeout(ok, 60); }, 40); }), [op, altra]);
      } else await g.tocca(`[data-opzione="${op}"]`);
      atteso(`«${c}»: la risposta vale prima di «Conferma»`, (await g.inCorso()).risposte[c] === undefined);
      await g.tocca('[data-conferma]'); await p.waitForFunction(([k, x]) => JSON.parse(localStorage.getItem(k)).in_corso?.risposte?.[x] !== undefined, [CHIAVE, c], { timeout: ATTESA });
      const salvata = (await g.inCorso()).risposte[c]; atteso(`«${c}»: salvata «${salvata}», scelta «${op}»`, salvata === op);
      if (prova && n === 1 && j === 0) await riprende(g, o.risposte.length > 1 ? 'chiamata' : 'chiusura', atteso, 'dopo la prima risposta');
    }
    await g.finoA('chiusura'); await g.tocca('.scena [data-azione="rapporto"]'); await g.finoA('rapporto');
    if (prova && n === 1) await riprende(g, 'rapporto', atteso, 'sul rapporto');
    atteso(`rapporto ${n}: la tensione si legge in numeri (D-055)`, !/\d/.test(await p.locator('.elenco-settori').textContent()));
    await g.tocca('.scena [data-azione="avanti"]');
  }
  await g.finoA('verbale');
  const esito = await p.getAttribute('[data-esito]', 'data-esito'); atteso(`il verbale dice «${esito}», il motore «${piano.esito}»`, esito === piano.esito);
}

const SENZA_WEBGL = () => { const vero = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...x) { return /webgl/.test(t) ? null : vero.call(this, t, ...x); }; };
const SI_FERMA = () => { const vero = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...x) { return /webgl/.test(t) && this.isConnected ? null : vero.call(this, t, ...x); }; };
const conPartita = (testo) => `localStorage.setItem('${CHIAVE}', ${JSON.stringify(testo)});`;

/** Da quale ondata si può ancora vincere, per il motore. */
const daDove = (f, dich) => ondataVincibile(f.m, { rapporti: f.ondate.map((o) => o.rapporto), variabili: f.variabili }, f.ic, dich);
/** Una serata persa da cui si riparte a metà: bene le prime ondate, poi il giocatore peggiore. */
function persaDopo({ m, dich, fallimento }) {
  const bene = attenta(creaCaso(1), dich), male = peggiore(creaCaso(1), dich);
  for (let k = 1; k < m.ondate.length; k++) {
    const chi = (s) => (s.ondata <= k ? bene : male), f = { ...gioca(m, dich, { schiera: (a, s) => chi(s).schiera(a, s), scegli: (a, s, c) => chi(s).scegli(a, s, c) }), m };
    if (f.fallita && daDove(f, dich) > 1) return f;
  }
  const f = { ...fallimento, m }; return f.fallita && daDove(f, dich) > 1 ? f : null;
}

const PROVE = {
  ...PROVE_IPHONE,
  /** PO-196: niente WebGL, o motore che non parte: un avviso, mai una schermata vuota né un'altra versione del gioco; la partita resta. */
  async avviso({ atteso, apri }) {
    const testi = JSON.parse(readFileSync('data/testi/it/comune.json', 'utf8'));
    for (const [caso, rompi] of [['senza WebGL', SENZA_WEBGL], ['motore che non parte', SI_FERMA]]) {
      const salvata = JSON.stringify({ prova: 1 }), g = await apri(`(${rompi})(); ${conPartita(salvata)}`);
      await g.p.waitForSelector('[data-errore-carica]', { timeout: ATTESA }).catch(() => {});
      const visto = await g.p.evaluate(() => ({ tipo: document.querySelector('[data-errore-carica]')?.dataset.erroreCarica, testo: document.querySelector('[role="alert"]')?.textContent ?? '', gioco: document.querySelectorAll('main, canvas').length, largo: document.documentElement.scrollWidth - innerWidth }));
      atteso(`${caso}: avviso «${visto.tipo ?? 'nessuno'}»`, visto.tipo === 'senza-3d' && visto.testo.includes(testi['senza3d.titolo']) && visto.testo.includes(testi['senza3d.testo']));
      atteso(`${caso}: sotto l'avviso resta il gioco`, visto.gioco === 0); atteso(`${caso}: scorre di lato di ${visto.largo} px`, visto.largo <= 0);
      atteso(`${caso}: la partita salvata è cambiata`, (await g.leggi()) === salvata); await g.p.close();
    }
  },

  /** La home: versione vera, logo, crediti e privacy si aprono e tornano; nessuna richiesta fuori dal gioco. */
  async home({ atteso, apri }) {
    const g = await apri(), { p } = g, fuori = []; p.on('request', (r) => { if (/^(https?|wss?):/.test(r.url()) && new URL(r.url()).hostname !== '127.0.0.1') fuori.push(r.url()); });
    await g.su('titolo'); const riga = await p.locator('[data-versione]').textContent();
    atteso(`versione «${await p.getAttribute('[data-versione]', 'data-versione')}» invece di «${GAME_VERSION}»`, (await p.getAttribute('[data-versione]', 'data-versione')) === GAME_VERSION);
    atteso(`build non valida in «${riga}»`, /build \S+/.test(riga) && !/build sviluppo/.test(riga)); atteso('manca il logo', (await p.locator('[data-logo]').count()) === 1);
    for (const x of ['crediti', 'privacy']) {
      await g.tocca('[data-azione="altro"]'); await g.tocca(`[data-azione="${x}"]`); await g.su(x);
      await p.getByRole('button', { name: 'Torna al titolo' }).click(); await g.su('titolo');
    }
    atteso(`richieste fuori dal gioco: ${fuori.join(', ')}`, !fuori.length); await p.close();
  },

  /** e01 giocato come il motore: stesso esito e stelle; ogni ricarica torna dov'era. */
  async partita({ atteso, apri, larghezza }) {
    const piano = pianoAttento(), g = await apri(), { p } = g, genere = larghezza === 375 ? 'f' : 'm';
    await g.su('titolo'); await p.getByRole('button', { name: 'Nuova partita' }).click(); await g.su('genere'); await g.tocca(`[data-genere="${genere}"]`); await g.finoA('film', 'sala', 'citta');
    atteso(`genere salvato «${JSON.parse(await g.leggi()).genere}» invece di «${genere}»`, JSON.parse(await g.leggi()).genere === genere);
    atteso('il primo episodio non si apre col film', (await g.finoA('film', 'sala')) === 'film'); await g.finoA('sala');
    const chiave = piano.m.introduzione.map((k) => k.replace(/^testi:/, '')).find((k) => piano.testi[`${k}@f`]), frase = piano.testi[genere === 'f' ? `${chiave}@f` : chiave], lette = [];
    for (let i = 0; i < 8 && (await g.su('sala', 'briefing')) === 'sala'; i++) { lette.push(await p.locator('.scena').textContent()); await g.seC_e('.scena [data-azione="passo"]') || await g.tocca('.scena [data-azione="avanti"]'); await p.waitForTimeout(400); }
    if (chiave) atteso(`genere «${genere}»: in sala non si legge «${frase.slice(0, 40)}…»`, lette.some((x) => x.includes(frase)));
    await giocaEpisodio(g, piano, atteso, true);
    const stelle = await p.locator('.scena [data-stelle]').first().getAttribute('data-stelle'); atteso(`${stelle} stelle, il motore dice ${piano.stelle}`, stelle === String(piano.stelle));
    for (let i = 0; i < 8 && !(await g.seC_e('.scena [data-azione="prossimo"]')); i++) { await g.seC_e('.scena [data-azione="passo"]'); await p.waitForTimeout(400); }
    await g.su('film', 'sala'); const s = JSON.parse(await g.leggi()); atteso(`${piano.m.id} non è fra gli episodi superati`, s.missioni_concluse.includes(piano.m.id));
    await g.ricarica(); const prima = await g.leggi(); await p.getByRole('button', { name: 'Nuova partita' }).click(); // C-005 R02, PO-066
    if (atteso('«Nuova partita» con una partita salvata non chiede conferma', (await g.su('conferma', 'genere')) === 'conferma')) { await g.tocca('[data-azione="annulla-nuova"]'); await g.su('titolo'); }
    atteso('il «No» alla nuova partita ha cambiato il salvataggio', (await g.leggi()) === prima); await p.close();
  },

  /** Due episodi di fila senza mai chiudere il gioco: anche il secondo si apre col suo film (le ricariche di «partita» lo nasconderebbero). */
  async seguito({ atteso, apri }) {
    const piano = pianoAttento(), g = await apri(), { p } = g;
    await g.su('titolo'); await p.getByRole('button', { name: 'Nuova partita' }).click(); await g.su('genere'); await g.tocca('[data-genere="m"]');
    await giocaEpisodio(g, piano, atteso);
    for (let i = 0; i < 8 && !(await g.seC_e('.scena [data-azione="prossimo"]')); i++) { await g.seC_e('.scena [data-azione="passo"]'); await p.waitForTimeout(400); }
    await p.waitForFunction(() => !document.querySelector('[data-esito]') && document.querySelectorAll('.scena').length === 1, null, { timeout: ATTESA });
    atteso('il secondo episodio della stessa seduta si apre senza il suo film', (await g.su('film', 'sala')) === 'film'); await p.close();
  },

  /** Chi perde: il verbale lo dice, e si riparte dall'ondata che dice il motore, o da capo. */
  async perso({ atteso, apri }) {
    const piano = pianoAttento(), f = persaDopo(piano), g = await apri(), { p } = g;
    if (!atteso(`nessuna serata di ${piano.m.id} persa dopo la prima ondata: la prova non vale`, f)) return;
    await g.su('titolo'); await p.getByRole('button', { name: 'Nuova partita' }).click(); await g.su('genere'); await g.tocca('[data-genere="m"]');
    await giocaEpisodio(g, f, atteso);
    atteso('il verbale non dice che la serata è persa', (await p.locator('[data-fallita="si"]').count()) === 1);
    const n = daDove(f, piano.dich);
    for (let i = 0; i < 8 && !(await p.locator('[data-azione="rigioca"]').count()); i++) { await g.seC_e('.scena [data-azione="passo"]'); await p.waitForTimeout(400); }
    const visto = await p.locator('[data-azione="riparti"]').first().getAttribute('data-ondata', { timeout: 1000 }).catch(() => null);
    atteso(`si riparte dall'ondata ${visto ?? '—'}, il motore dice ${n > 1 ? n : 'da capo'}`, n > 1 ? visto === String(n) : visto === null);
    await g.tocca(`[data-azione="${visto ? 'riparti' : 'rigioca'}"]`); await g.finoA(visto ? 'schieramento' : 'sala');
    if (visto) atteso(`dopo «Riparti» l'ondata è ${await p.getAttribute('main', 'data-ondata')}`, (await p.getAttribute('main', 'data-ondata')) === visto);
    await p.close();
  },

  /** PO-205: gioco chiuso sull'ultimo rapporto e riaperto, serata vinta e persa; poi richiuso sul verbale di chi ha perso. Il finale c'è, e a
   *  ogni passo del verbale i pulsanti stanno in fondo allo schermo, anche basso (prima: a metà, con la città della home sotto). */
  async riaperta({ atteso, apri }) {
    const piano = pianoAttento();
    for (const [caso, ic] of [['vinta', piano.ic], ['persa', piano.fallimento.ic]]) {
      const partita = JSON.stringify(migra({ save_version: 2, game_version: GAME_VERSION, seme: 1, caso: 1, variabili: variabiliIniziali(piano.dich.values()), missioni_concluse: [], episodi: {}, genere: 'f', rapporto_aperto: ic.rapporti.length, in_corso: ic }));
      const g = await apri(), { p } = g; await g.su('titolo'); await g.scrivi(CHIAVE, partita); await g.ricarica();
      const guarda = async (quando) => {
        for (let k = 1; k < 12; k++) {
          for (const height of [640, 760]) {
            await p.setViewportSize({ width: p.viewportSize().width, height }); await p.waitForTimeout(150);
            const sotto = await p.evaluate(() => Math.round(innerHeight - document.querySelector('.scena .passi-nav').getBoundingClientRect().bottom));
            atteso(`${quando}, passo ${k}, alto ${height}: sotto i pulsanti del verbale restano ${sotto} px`, sotto >= 0 && sotto <= 24);
          }
          if (!await g.seC_e('.scena [data-azione="passo"]')) return;
          await p.waitForTimeout(150);
        }
      };
      await p.getByRole('button', { name: 'Riprendi' }).click(); await g.finoA('rapporto'); await g.tocca('.scena [data-azione="avanti"]');
      atteso(`${caso}: dopo l'ultimo rapporto manca il film finale`, (await g.su('film', 'verbale')) === 'film'); await g.finoA('verbale'); await guarda(caso);
      if (caso === 'persa') { await g.ricarica(); await p.getByRole('button', { name: 'Riprendi' }).click(); await g.finoA('verbale'); await guarda('persa e riaperta sul verbale'); }
      await p.close();
    }
  },

  /** PO-207: il tasto indietro. L'app Android lo chiede a window.__indietro (MainActivity.java), il browser passa dalla cronologia: stesse mosse.
   *  Alla home esce (falso); altrove chiude quello che sta sopra, rilegge il passo prima o torna alla schermata prima, e il salvataggio non cambia. */
  async indietro({ atteso, apri }) {
    const g = await apri(), { p } = g; await g.su('titolo');
    /** com'è la scena, senza gli stili in linea che cambiano da soli durante l'entrata */
    const FIRMA = `(() => { const s = document.querySelectorAll('.scena'); return s.length === 1 ? s[0].dataset.scena + s[0].innerHTML.replace(/ style="[^"]*"/g, '') : ''; })()`;
    /** aspetta che la scena sia cambiata: su una macchina lenta quella di prima resta a schermo oltre mezzo secondo (giro 52306492117) */
    const cambiata = (firma) => p.waitForFunction(([js, f]) => { const x = eval(js); return x && x !== f; }, [FIRMA, firma], { timeout: ATTESA, polling: 50 }).catch(() => {});
    const premi = async (quando, ...scene) => {
      const firma = await p.evaluate(FIRMA), prima = await g.leggi(), preso = await p.evaluate(() => window.__indietro());
      if (!atteso(`${quando}: il tasto indietro esce dal gioco`, preso)) return '';
      await cambiata(firma); const ora = await g.su('titolo', 'genere', 'guida', 'citta', 'film', 'sala', 'briefing', 'schieramento', 'chiamata', 'verbale', 'crediti');
      atteso(`${quando}: il tasto indietro porta a «${ora}», non a «${scene.join(' o ')}»`, scene.includes(ora)); atteso(`${quando}: il tasto indietro ha cambiato la partita salvata`, (await g.leggi()) === prima);
      return ora;
    };
    const chiuso = async (cosa, sel) => atteso(`${cosa}: il tasto indietro non lo chiude`, (await p.locator(sel).count()) === 0);
    /** dalla schermata a passi si rilegge fino all'inizio, poi si esce verso `dopo` */
    const finche = async (qui, dopo) => { for (let i = 0; i < 12; i++) { const ora = await premi(qui, qui, dopo); if (ora !== qui) return; } atteso(`${qui}: col tasto indietro non se ne esce`, false); };
    atteso('alla home il tasto indietro non esce', (await p.evaluate(() => window.__indietro())) === false);
    await g.tocca('[data-azione="altro"]'); await premi('menu «Altro»', 'titolo'); await chiuso('menu «Altro»', '[data-altro]:not([hidden])');
    if (await p.locator('[data-altro][hidden]').count()) await g.tocca('[data-azione="altro"]');
    await g.tocca('[data-azione="crediti"]'); await g.su('crediti'); await premi('crediti', 'titolo');
    await p.getByRole('button', { name: 'Nuova partita' }).click(); await g.su('genere'); await premi('scelta di chi gioca', 'titolo');
    await p.getByRole('button', { name: 'Nuova partita' }).click(); await g.su('genere'); await g.tocca('[data-genere="m"]'); await g.finoA('film');
    const quadro = () => p.getAttribute('.film-quadro', 'data-quadro'), primo = await quadro();
    if (!primo.endsWith('/1')) { const f = await p.evaluate(FIRMA); await g.tocca('[data-azione="film-avanti"]'); await cambiata(f); await premi('secondo quadro del film', 'film'); atteso(`film: dal secondo quadro si torna a ${await quadro()}, non a ${primo}`, (await quadro()) === primo); }
    await g.finoA('sala'); await finche('sala', 'citta');
    if (await p.locator('.scena[data-scena="citta"]').count()) await g.tocca('.scena [data-azione="avvia-episodio"]'); else { await p.getByRole('button', { name: 'Riprendi' }).click(); await g.su('citta'); await g.tocca('.scena [data-azione="avvia-episodio"]'); }
    await g.finoA('briefing'); await finche('briefing', 'sala');
    if (await p.locator('.scena[data-scena="titolo"]').count()) { await p.getByRole('button', { name: 'Riprendi' }).click(); await g.su('citta'); await g.tocca('.scena [data-azione="avvia-episodio"]'); }
    await g.finoA('schieramento');
    await g.tocca('[data-azione="aiuto"]'); await p.waitForSelector('[data-aiuto]'); await premi('aiuto', 'schieramento'); await chiuso('aiuto', '[data-aiuto]');
    if (await p.locator('.scena[data-scena="titolo"]').count()) { await p.getByRole('button', { name: 'Riprendi' }).click(); await g.su('schieramento'); }
    await g.tocca('[data-azione="conferma"]'); await p.waitForSelector('[data-riepilogo]'); await premi('riepilogo', 'schieramento'); await chiuso('riepilogo', '[data-riepilogo]');
    if (await p.locator('.scena[data-scena="titolo"]').count()) { await p.getByRole('button', { name: 'Riprendi' }).click(); await g.su('schieramento'); }
    await g.tocca('[data-azione="conferma"]'); await g.tocca('[data-azione="conferma-davvero"]'); await g.su('chiamata');
    await g.tocca('.opzione'); await p.waitForSelector('[data-azione="conferma-risposta"]'); await premi('risposta non confermata', 'chiamata'); await chiuso('risposta non confermata', '[data-azione="conferma-risposta"]');
    if (await p.locator('.scena[data-scena="chiamata"]').count()) {
      const prima = await g.leggi(); await p.goBack({ waitUntil: 'commit' }).catch(() => {}); // dal browser, con la cronologia
      atteso('browser, chiamata: il tasto indietro non porta alla home', await p.waitForSelector('.scena[data-scena="titolo"]', { timeout: ATTESA }).then(() => true, () => false)); await g.su('titolo'); atteso('browser, chiamata: la partita salvata è cambiata', (await g.leggi()) === prima);
    }
    await p.getByRole('button', { name: 'Riprendi' }).click(); await g.su('chiamata'); await premi('chiamata', 'titolo');
    // dal verbale alla città, dove si sceglie l'episodio dopo
    const piano = pianoAttento(), ic = piano.ic;
    await g.scrivi(CHIAVE, JSON.stringify(migra({ save_version: 2, game_version: GAME_VERSION, seme: 1, caso: 1, variabili: variabiliIniziali(piano.dich.values()), missioni_concluse: [], episodi: {}, genere: 'f', rapporto_aperto: ic.rapporti.length, in_corso: ic })));
    await g.ricarica(); await p.getByRole('button', { name: 'Riprendi' }).click(); await g.finoA('verbale'); const f = await p.evaluate(FIRMA); await g.tocca('.scena [data-azione="passo"]'); await cambiata(f); await finche('verbale', 'citta');
    await p.close();
  },

  /** PO-211: la sigla parte al primo tocco, resta sulle schermate di apertura, tace entrando in partita e coi suoni spenti non parte. */
  async sigla({ atteso, apri }) {
    const g = await apri(), { p } = g, stato = () => p.getAttribute('html', 'data-sigla'), arriva = (s) => p.waitForFunction((x) => document.documentElement.dataset.sigla === x, s, { timeout: 15_000 }).then(() => true, () => false);
    await g.su('titolo'); atteso('la sigla suona prima di un tocco', (await stato()) === null);
    await p.locator('[data-azione="altro"]').click(); atteso('al primo tocco la sigla non parte', await arriva('suona'));
    await g.tocca('[data-azione="crediti"]'); await g.su('crediti'); atteso(`nei crediti la sigla è «${await stato()}»`, (await stato()) === 'suona'); await p.getByRole('button', { name: 'Torna al titolo' }).click(); await g.su('titolo');
    await p.getByRole('button', { name: 'Nuova partita' }).click(); await g.su('genere'); await g.tocca('[data-genere="m"]'); await g.finoA('film', 'sala');
    atteso(`in partita la sigla è «${await stato()}»`, (await stato()) === 'finita'); await p.close();
    const m = await apri("localStorage.setItem('vandelfalls-suoni', 'no');"); await m.su('titolo'); await m.p.locator('[data-azione="altro"]').click(); await m.p.waitForTimeout(1500);
    atteso('coi suoni spenti la sigla parte', (await m.p.getAttribute('html', 'data-sigla')) === null); await m.p.close();
  },

  /** Esporta, importa, file sbagliati, salvataggi rovinati (S-20, C15-08, C15-09). */
  async archivio({ atteso, apri }) {
    const piano = pianoAttento(), g = await apri(), { p } = g; await g.su('titolo');
    const partita = JSON.stringify(migra({ save_version: 2, game_version: GAME_VERSION, seme: 1, caso: 1, variabili: piano.variabili, missioni_concluse: [piano.m.id], episodi: {}, genere: 'f', rapporto_aperto: null, in_corso: null }));
    await g.scrivi(CHIAVE, partita); await g.ricarica(); const prima = await g.leggi();
    await g.tocca('[data-azione="altro"]'); const [file] = await Promise.all([p.waitForEvent('download'), g.tocca('[data-azione="esporta"]')]);
    atteso(`il file si chiama «${file.suggestedFilename()}»`, /^vandelfalls-\d{4}-\d{2}-\d{2}\.json$/.test(file.suggestedFilename()));
    const dove = join(mkdtempSync(join(tmpdir(), 'archivio-')), 'partita.json'); await file.saveAs(dove);
    const uguale = (a, b) => JSON.stringify(JSON.parse(a ?? 'null')) === JSON.stringify(JSON.parse(b ?? 'null')); atteso('il file esportato non è il salvataggio', uguale(readFileSync(dove, 'utf8'), prima));
    await p.evaluate(() => localStorage.clear()); await g.ricarica(); await p.setInputFiles('[data-importa]', dove); await p.waitForSelector('[data-importata]', { timeout: ATTESA }).catch(() => {});
    atteso('esporta e importa non ridà la stessa partita', uguale(await g.leggi(), prima)); const ora = await g.leggi();
    for (const [n, x] of [['estraneo', '{"ciao": 1}'], ['futuro', '{"save_version": 99}'], ['rotto', '{rotto']]) {
      await p.setInputFiles('[data-importa]', { name: `${n}.json`, mimeType: 'application/json', buffer: Buffer.from(x) }); await p.waitForTimeout(200);
      const detto = await p.locator('[data-errore-importa]').textContent({ timeout: 5000 }).catch(() => ''); atteso(`file ${n}: si legge «${detto}»`, /non è cambiata/.test(detto) && !/save_version|JSON|undefined|oggetto/.test(detto)); atteso(`file ${n}: la partita è cambiata`, (await g.leggi()) === ora);
    }
    await p.setInputFiles('[data-importa]', dove); await p.waitForSelector('[data-conferma-importa="1"]', { timeout: ATTESA }); await g.tocca('[data-azione="si-importa"]'); atteso('sopra una partita si importa con una conferma sola', (await p.locator('[data-conferma-importa="2"]').count()) === 1);
    await g.scrivi(CHIAVE, '{rotto'); await g.scrivi(RISERVA, prima); await p.reload(); await g.su('titolo'); atteso('salvataggio rovinato: non torna la copia di riserva', (await p.locator('[data-riserva]').count()) === 1 && uguale(await g.leggi(RISERVA), prima));
    await g.scrivi(CHIAVE, '{rotto'); await g.scrivi(RISERVA, '{rotta'); await p.reload(); await g.su('titolo'); const avviso = await p.locator('[data-persa]').textContent({ timeout: 5000 }).catch(() => ''); atteso(`salvataggio e copia rovinati: si legge «${avviso}»`, /rovinat/.test(avviso) && /Importa/.test(avviso)); await p.close();
  },
};

/** Rosso → la prova che lo deve vedere e le parole con cui lo dice. */
export const ROSSI = {
  ...ROSSI_IPHONE,
  C321A01: ['avviso', 'avviso «pezzo»'], C05S09: ['home', 'build non valida'], C321F01: ['seguito', 'senza il suo film'], C05R04: ['partita', 'sul rapporto'], C35B01: ['partita', 'le unità sulla mappa sono'], C05R02: ['partita', 'non chiede conferma'],
  C21R01: ['perso', 'si riparte dall\'ondata'], C205V01: ['riaperta', 'sotto i pulsanti del verbale restano'],
  C207I01: ['indietro', 'esce dal gioco'], C207I02: ['indietro', 'il tasto indietro non lo chiude'], C207I03: ['indietro', 'non a «sala o citta»'], C211S01: ['sigla', 'al primo tocco la sigla non parte'], C211S02: ['sigla', 'in partita la sigla è'], C34S01: ['archivio', 'copia rovinati'], C34I01: ['archivio', 'file estraneo'],
};
/** I rossi: insieme quelli della stessa prova che non si disturbano (C05R04 e C35B01 cambiano il resto della partita). Restituisce i ciechi. */
export async function partitaCiechi(build = 'dist', larghezza = 360) {
  const ciechi = [];
  for (const gruppo of [['C321A01'], ['C05S09'], ['C321F01'], ['C05R02'], ['C05R04'], ['C35B01'], ['C21R01'], ['C205V01'], ['C207I01'], ['C207I02'], ['C207I03'], ['C211S01'], ['C211S02'], ['C34S01', 'C34I01'], ['C215T01'], ['C215N01'], ['C215G01'], ['C215R01']]) {
    const detto = await giraPartita({ build, larghezza, prove: [ROSSI[gruppo[0]][0]], rossi: gruppo });
    for (const r of gruppo) if (!detto.some((x) => x.includes(ROSSI[r][1]))) ciechi.push(`partita-3d/${r} è cieco: ${detto.join(' · ').slice(0, 300) || 'nessun problema visto'}`);
  }
  return ciechi;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]; }, build = arg('build', 'dist'), larghezza = Number(arg('larghezza', '360'));
  const p = arg('ciechi', '') ? await partitaCiechi(build, larghezza) : await giraPartita({ build, larghezza, prove: arg('prove', Object.keys(PROVE).join()).split(','), rossi: arg('rossi', '').split(',').filter(Boolean) });
  console.log(p.length ? p.join('\n') : 'partita-3d: verde'); process.exit(p.length ? 1 : 0);
}
