// Gira dentro la pagina del gioco, solo nella copia di prova: gioca, e chiede al Mac (guida.mjs) foto, sfondo, chiusura e tocchi veri.
import { atteso, attendi, conTesto, errori, finche, giocaFinoA, guarda, nota, pronta, SPIA, stato } from './gioco.mjs';

const MAC = 'http://localhost:9000', chiedi = (cosa, corpo = '') => fetch(`${MAC}/${cosa}`, { method: 'POST', body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo) }).then((r) => r.json());
let coda = Promise.resolve(); globalThis.__dico = (riga) => { coda = coda.then(() => chiedi('riga', riga)).catch(() => {}); };
const { dove, corto, margini, fase, conta } = await chiedi('inizio'), voce = dove === 'app' ? 'app' : 'Safari';
const t = { nome: `${dove}-${corto}`, conta, margini, js: async (testo) => (0, eval)(testo), scatta: (f) => chiedi('foto', f) };
await t.js(SPIA);
const passa = async (dopo) => { await coda; await attendi(1500); await chiedi('fase', { fase: dopo, conta: t.conta }); };
const clic = (testo) => t.js(`(() => { const e = ${conTesto(testo)}; if (e) e.click(); return !!e; })()`);
const FASI = [
  async function apertura() {
    nota(`motore ${navigator.userAgent}`); let s = await finche(t, (x) => (x.n === 'titolo' && x.pronta) || x.avviso, 90);
    atteso(`${voce}: si apre in 3D (${s.n}, ${s.largo}×${s.alto}${s.avviso ? `, avviso ${s.avviso}` : ''})`, s.n === 'titolo' && s.pronta && s.tre);
    await guarda(t, `${t.nome}-0-home`); await attendi(15_000); await t.scatta(`${t.nome}-0-home-dopo`); await clic('Nuova partita'); await giocaFinoA(t, 'schieramento');
    if (dove === 'app') {
      await chiedi('sfondo'); await attendi(2000); s = await pronta(t, 30);
      atteso(`app: messa da parte 8 secondi e ripresa, si è ancora a «${s.n}», 3D pronto`, s.n === 'schieramento' && s.pronta); await t.scatta(`${t.nome}-${t.conta++}-tornata-davanti`); await attendi(10_000); await t.scatta(`${t.nome}-${t.conta++}-tornata-davanti-dopo`);
    }
    await errori(t, `${voce}, prima parte`); await passa(1);
  },
  async function ripresa() {
    let s = await finche(t, (x) => x.n === 'titolo' && x.pronta && x.ferma, 60); const c = await clic('Riprendi'); s = await finche(t, (x) => x.n && x.n !== 'titolo', 40);
    atteso(`${voce}: chiusa e riaperta, «Riprendi» ritrova la partita («${s.n}»)`, c && s.n && s.n !== 'titolo');
    const viste = await giocaFinoA(t, 'verbale'); atteso(`${voce}: il primo episodio arriva al verbale (${[...viste].join(', ')})`, true);
    nota(`esito ${document.querySelector('[data-esito]')?.dataset.esito}`);
    const fuori = performance.getEntriesByType('resource').map((r) => r.name).filter((n) => /^https?:/.test(n) && !/^https?:\/\/localhost/.test(n)); atteso(`${voce}: nessuna richiesta fuori dal gioco ${fuori.join(' ')}`, !fuori.length);
    await errori(t, `${voce}, fino al verbale`); await passa(2);
  },
  async function dito() {
    await finche(t, (x) => x.n === 'titolo' && x.pronta && x.ferma, 60);
    const e = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('Nuova partita')), r = e.getBoundingClientRect(), qui = [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)];
    const { ok, perche } = await chiedi('dito', qui); await attendi(3000); const [q] = window.__spia.tocchi, s = await stato(t);
    if (!ok) nota(`tocco vero non provato: ${perche}`); else atteso(`app: un tocco vero in ${qui} arriva alla pagina in ${q ?? 'niente'} e porta a «${s.n}»`, !!q && s.n !== 'titolo');
    await passa(3);
  },
];
try { await FASI[fase]?.(); } catch (e) { atteso(`${voce}: prova interrotta alla fase «${FASI[fase].name}»: ${e.message}`, false); await t.scatta(`${t.nome}-interrotta`); await passa(9); }
