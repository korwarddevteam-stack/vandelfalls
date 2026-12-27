// Pezzi comuni degli strumenti che aprono il gioco nel browser: il server della build, i salvataggi di prova e le partite calcolate dal
// motore (src/logica), da rifare sullo schermo.
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';
import { attenta, equilibrata, peggiore } from '../src/logica/bot.ts';
import { creaCaso } from '../src/logica/caso.ts';
import { variabiliIniziali } from '../src/logica/condizioni.ts';
import { valutaEpisodio } from '../src/logica/episodi.ts';
import { chiamateAperte, chiudiOndata, concludiMissione, iniziaMissione, missioneFinita, opzioniValide, rispondi, schiera } from '../src/logica/missione.ts';
import { GAME_VERSION } from '../src/versione.ts';
import { pazienza } from './attese.mjs';
import { leggiDati } from './dati-disco.mjs';

const TIPI = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
export function servi(dir) {
  const srv = createServer((req, res) => {
    const u = decodeURIComponent((req.url ?? '/').split('?')[0]), p = join(dir, u === '/' ? 'index.html' : u);
    if (!existsSync(p)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TIPI[extname(p)] ?? 'application/octet-stream' });
    return res.end(readFileSync(p));
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok(srv)));
}

/** Chromium che disegna il 3D col processore: qui e in CI non c'è una scheda grafica. */
export const DISEGNO = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
export const CHROME = () => process.env.VALMORA_CHROME ?? (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
export const apriBrowser = async (altro = {}) => pazienza(await chromium.launch({ executablePath: CHROME(), args: DISEGNO, ...altro }));

export function missioniDai(dirDati = 'data') {
  const dati = leggiDati(dirDati);
  const missioni = Object.entries(dati).filter(([k]) => k.startsWith('missioni/')).map(([, x]) => x).sort((a, b) => a.episodio - b.episodio);
  return { missioni, v0: variabiliIniziali(dati['stato.json'].variabili) };
}

/** Salvataggio v2 con tutti gli episodi superati: ognuno parte dalle variabili iniziali. */
export function salvataggioTutti(missioni, v0) {
  const episodi = Object.fromEntries(missioni.map((m) => [m.id, { migliore: { esito: m.esiti[0].id, fallita: false, stelle: 1 }, tentativi: 1, variabili_prima: v0, variabili_dopo: v0 }]));
  return { save_version: 2, game_version: GAME_VERSION, seme: 1, caso: 1, variabili: v0, missioni_concluse: missioni.map((m) => m.id), episodi, genere: 'm', rapporto_aperto: null, in_corso: null };
}

export const SEME_PARTITA = 1; // D-241: seme di partita nel browser di prova (__VALMORA_SEME_PARTITA)
/** Una partita calcolata dal motore: schieramenti, risposte, esito. */
export function gioca(m, dich, g, iniziali = variabiliIniziali(dich.values())) {
  let s = iniziaMissione(m, iniziali, dich, SEME_PARTITA);
  const ondate = [];
  while (!missioneFinita(m, s)) {
    const disposizione = g.schiera(m, s), risposte = [];
    s = schiera(m, s, disposizione);
    for (let c = chiamateAperte(m, s)[0]; c; c = chiamateAperte(m, s)[0]) { const o = g.scegli(m, s, c); risposte.push([c.id, o]); s = rispondi(m, s, c.id, o, dich); }
    s = chiudiOndata(m, s, dich);
    ondate.push({ disposizione, risposte, rapporto: s.rapporti.at(-1) });
  }
  const fine = concludiMissione(m, s, dich);
  return { ondate, esito: fine.esito.id, stelle: valutaEpisodio(m, fine).stelle, fallita: !!fine.esito.fallita, variabili: fine.variabili, ic: s };
}

/** La partita che porta all'esito migliore: il giocatore attento di bot.ts; se non basta quello equilibrato; se no schieramento attento e
 *  risposte dal seme più piccolo che ci arriva. In più la partita del giocatore peggiore (fallimento). */
export function pianoAttento(dirDati = 'data', indice = 0, iniziali = null) {
  const dati = leggiDati(dirDati), { missioni, v0: base0 } = missioniDai(dirDati), m = missioni[indice];
  if (!m) return null;
  const dich = new Map(dati['stato.json'].variabili.map((d) => [d.id, d])), v0 = iniziali ?? base0, migliore = m.esiti[0].id;
  const testi = Object.assign({}, ...Object.entries(dati).filter(([k]) => k.startsWith('testi/it/')).map(([, v]) => v));
  const att = attenta(creaCaso(1), dich), comune = { m, dich, migliore, testi, fallimento: gioca(m, dich, peggiore(creaCaso(1), dich), v0) };
  for (const [giocatore, g] of [['attento', att], ['equilibrato', equilibrata(creaCaso(1), dich)]]) { const p = gioca(m, dich, g, v0); if (p.esito === migliore) return { ...comune, ...p, giocatore }; }
  for (let seme = 1; seme <= 1000; seme++) {
    const caso = creaCaso(`foto:${m.id}:${seme}`), p = gioca(m, dich, { schiera: att.schiera, scegli: (mm, st, c) => caso.scegli(opzioniValide(c, st, mm)).id }, v0);
    if (p.esito === migliore) return { ...comune, ...p, giocatore: `schieramento attento, risposte dal seme ${seme}` };
  }
  return { ...comune, ...gioca(m, dich, att, v0), giocatore: 'attento (nessun seme 1-1000 arriva al migliore)' };
}
