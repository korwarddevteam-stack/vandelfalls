// Le schermate della scheda Play Store: per ognuna il salvataggio da cui si riprende e la scena dove si scatta.
// Gli stati li calcola il motore (seme di partita 1; risposte del giocatore attento di src/logica/bot.ts), nessuno è scritto a mano.
import { attenta } from '../../src/logica/bot.ts';
import { creaCaso } from '../../src/logica/caso.ts';
import { chiamateAperte, chiudiOndata, iniziaMissione, missioneFinita, rispondi, schiera } from '../../src/logica/missione.ts';
import { SAVE_VERSION } from '../../src/salvataggi/salvataggio.ts';
import { GAME_VERSION } from '../../src/versione.ts';
import { leggiDati } from '../dati-disco.mjs';
import { missioniDai, pianoAttento, SEME_PARTITA } from '../partite.mjs';

const SUPERATI = 6; // episodi già giocati nella schermata della città, con le stelle prese davvero dal giocatore di prova

/** Le unità sparse, una per posto a turno: qualcuno ovunque, invece dei blocchi compatti del giocatore attento. */
function sparse(m, d) {
  const posti = m.mappa.settori, out = {};
  for (const [r, x] of Object.entries(d)) {
    const e = m.mappa.risorse[r].efficacia, dove = posti.filter((s) => (e[s.tipo] ?? 0) > 0), quante = Object.values(x).reduce((a, q) => a + q, 0);
    out[r] = Object.fromEntries(Object.keys(x).map((s) => [s, 0])); if (dove.length) for (let i = 0; i < quante; i++) out[r][dove[i % dove.length].id]++; else out[r] = x;
  }
  return out;
}

/** Una partita dell'episodio fermata a ogni passo: «schiera-2», «chiamata-fumogeni_v», «rapporto-1». */
function momenti(m, dich, v0) {
  const g = attenta(creaCaso(1), dich), out = {};
  let s = iniziaMissione(m, v0, dich, SEME_PARTITA);
  for (let n = 1; !missioneFinita(m, s); n++) {
    const attento = g.schiera(m, s); out[`schiera-${n}`] = { in_corso: s, attento };
    s = schiera(m, s, sparse(m, attento));
    for (let c = chiamateAperte(m, s)[0]; c; c = chiamateAperte(m, s)[0]) { out[`chiamata-${c.id}`] = { in_corso: s }; s = rispondi(m, s, c.id, g.scegli(m, s, c), dich); }
    s = chiudiOndata(m, s, dich); out[`rapporto-${n}`] = { in_corso: s, rapporto_aperto: n };
  }
  return out;
}

/** Metà delle unità del giocatore attento: lo schieramento a metà, coi posti ancora scoperti. */
const meta = (d) => Object.fromEntries(Object.entries(d).map(([r, x]) => [r, Object.fromEntries(Object.entries(x).map(([s, q]) => [s, Math.floor(q / 2)]))]));

export function scatti() {
  const { missioni, v0 } = missioniDai('data'), dich = new Map(leggiDati('data')['stato.json'].variabili.map((d) => [d.id, d])), partite = {};
  /** La partita dell'episodio, ferma a quel momento. */
  const a = (ep, k) => {
    const q = (partite[ep] ??= momenti(missioni.find((m) => m.id === ep), dich, v0)); if (!q[k]) throw new Error(`${ep}: momento sconosciuto «${k}» (ci sono ${Object.keys(q).join(', ')})`);
    return q[k];
  };
  const base = { save_version: SAVE_VERSION, game_version: GAME_VERSION, seme: 1, caso: 1, variabili: v0, missioni_concluse: [], episodi: {}, genere: 'f', rapporto_aperto: null, in_corso: null };
  const avanti = { ...base, missioni_concluse: [], episodi: {} };
  for (let i = 0; i < SUPERATI; i++) {
    const p = pianoAttento('data', i, avanti.variabili), id = p.m.id;
    avanti.episodi[id] = { migliore: { esito: p.esito, fallita: p.fallita, stelle: p.stelle }, tentativi: 1, variabili_prima: avanti.variabili, variabili_dopo: p.variabili };
    avanti.missioni_concluse.push(id); avanti.variabili = p.variabili;
  }
  const ondata2 = a('e01', 'schiera-2'), chiamata = (nome, ep, id) => ({ nome, scena: 'chiamata', da: { ...base, ...a(ep, `chiamata-${id}`) } });
  return [ // nell'ordine della scheda: le prime tre si vedono senza scorrere
    { nome: 'schieramento', scena: 'schieramento', da: { ...base, in_corso: ondata2.in_corso, bozza: { missione: 'e01', ondata: 2, d: meta(ondata2.attento) } } },
    chiamata('fumogeni', 'e01', 'fumogeni_v'),
    { nome: 'partita', scena: 'film', da: { ...base, in_corso: ondata2.in_corso } },
    { nome: 'sala operativa', scena: 'sala', da: base },
    chiamata('concerto', 'e06', 'palco'),
    chiamata('striscione', 'e01', 'striscione'),
    chiamata('mercato', 'e04', 'arance'),
    { nome: 'città', scena: 'citta', da: avanti },
  ];
}
